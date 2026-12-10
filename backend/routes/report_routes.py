import os
import json
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from models import db, MedicalReport, AuditLog
from auth_helper import token_required, optional_token
from services.ocr_service import extract_text_from_file
from services.medical_ai_service import process_medical_report, DEMO_SCENARIOS
from services.firebase_service import save_doc_to_firestore
from datetime import datetime

report_bp = Blueprint('report_bp', __name__)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']


def is_radiograph_image(file_path):
    """Lightweight visual check to distinguish dark grayscale X-ray/MRI images from white lab sheets."""
    ext = os.path.splitext(file_path or '')[1].lower()
    if ext not in {'.png', '.jpg', '.jpeg', '.webp'}:
        return False
    try:
        import cv2
        import numpy as np
        img = cv2.imread(file_path)
        if img is None:
            return False
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        mean_sat = float(np.mean(hsv[:, :, 1]))
        dark_frac = float(np.mean(gray < 70))
        mean_gray = float(np.mean(gray))
        return mean_sat < 18.0 and dark_frac > 0.35 and mean_gray < 145.0
    except Exception:
        return False


def infer_xray_bone_part_from_image(file_path):
    """
    Lightweight structural cue detector for raw X-ray images lacking body-part captions:
    distinguishes dual-shaft forearm/wrist radiographs vs multi-ray hand radiographs.
    """
    try:
        import cv2
        import numpy as np
        img = cv2.imread(file_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return None
        row_means = np.mean(img, axis=1)
        xray_rows = np.where(row_means < 190)[0]
        roi = img[xray_rows[0]:xray_rows[-1] + 1, :] if len(xray_rows) > 10 else img
        _, rw = roi.shape
        if rw < 40 or roi.shape[0] < 40:
            return None

        mid_band = np.mean(roi[:, rw // 3:2 * rw // 3], axis=0)
        min_col = int(np.argmin(mid_band)) + rw // 3
        sub = roi[:, min_col:] if float(np.min(mid_band)) < 40.0 else roi
        sh = sub.shape[0]
        if sh < 30 or sub.shape[1] < 30:
            return None

        thresh = max(float(np.percentile(sub, 72)), 85.0)
        mask = (sub > thresh).astype(np.uint8)

        def _runs(y0, y1):
            counts = []
            for y in range(y0, y1):
                row = mask[y]
                c = int(np.sum((row[1:] == 1) & (row[:-1] == 0)) + (1 if row[0] == 1 else 0))
                counts.append(c)
            return (float(np.mean(counts)) if counts else 0.0), (int(np.max(counts)) if counts else 0)

        top_avg, top_max = _runs(0, int(0.30 * sh))
        mid_avg, _ = _runs(int(0.35 * sh), int(0.75 * sh))

        if top_avg >= 3.2 and top_max >= 5 and 1.7 <= mid_avg <= 3.3:
            return 'forearm'
        if top_avg >= 3.6 and mid_avg >= 3.2:
            return 'hand'
        return None
    except Exception:
        return None


@report_bp.route('/upload', methods=['POST'])
@report_bp.route('/analyze', methods=['POST'])
@optional_token
def upload_and_analyze_report(current_user):
    json_data = request.get_json(silent=True) or {}
    title = json_data.get('title') or request.form.get('title', 'Medical Investigation Report')
    report_type = json_data.get('report_type') or request.form.get('report_type')
    modality = json_data.get('modality') or request.form.get('modality')
    bone_part_hint = json_data.get('bone_part') or request.form.get('bone_part')
    firebase_url = json_data.get('firebase_url') or request.form.get('firebase_url')
    manual_text = json_data.get('text', '') or request.form.get('text', '')
    
    raw_manual_data = json_data.get('manual_data') or request.form.get('manual_data')
    manual_dict = None
    if isinstance(raw_manual_data, dict):
        manual_dict = raw_manual_data
    elif isinstance(raw_manual_data, str) and raw_manual_data.strip():
        try:
            manual_dict = json.loads(raw_manual_data)
        except Exception:
            manual_dict = None

    file = request.files.get('file')
    extracted_text = manual_text or ""
    file_path = firebase_url if firebase_url else None
    filename_hint = f"{file.filename} {title}".strip() if file else (title or "")
    is_radiograph = False
    visual_bone_part = None

    if file and allowed_file(file.filename):
        os.makedirs(current_app.config['UPLOAD_FOLDER'], exist_ok=True)
        user_prefix = f"user_{current_user.id}_" if current_user else "guest_"
        filename = f"{user_prefix}{secure_filename(file.filename)}"
        full_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(full_path)
        file_path = filename
        is_radiograph = is_radiograph_image(full_path)
        if is_radiograph and not bone_part_hint:
            visual_bone_part = infer_xray_bone_part_from_image(full_path)

        # Extract text via PDF/OCR
        file_text = extract_text_from_file(full_path)
        if file_text and not file_text.startswith("Error"):
            extracted_text = f"{extracted_text}\n{file_text}".strip()

    # Process through Medical AI Service (guarantees modality-appropriate analysis)
    analysis = process_medical_report(
        text=extracted_text,
        filename=filename_hint,
        user_specified_modality=modality or report_type,
        manual_data=manual_dict,
        is_radiograph=is_radiograph,
        bone_part_hint=bone_part_hint,
        visual_bone_part=visual_bone_part
    )

    detected_modality = analysis.get('modality', 'blood_test')
    severity = analysis.get('severity', 'Normal')
    affected_organ = analysis.get('affected_organ', 'heart')
    condition_name = analysis.get('condition_name', 'Medical Report Finding')
    specialist_recommended = analysis.get('specialist_recommended', 'General Physician')
    parameters = analysis.get('parameters', [])
    multilingual_summary = analysis.get('simple_explanation', {})

    # If user is authenticated, save to database and write audit log
    if current_user:
        report = MedicalReport(
            patient_id=current_user.id,
            title=title or condition_name,
            report_type=analysis.get('modality_display', detected_modality.capitalize()),
            modality=detected_modality,
            severity=severity,
            affected_organ=affected_organ,
            condition_name=condition_name,
            specialist_recommended=specialist_recommended,
            file_path=file_path,
            extracted_text=extracted_text,
            structured_data=json.dumps(parameters),
            multilingual_summary=json.dumps(multilingual_summary),
            analysis_json=json.dumps(analysis),
            disclaimer=analysis.get('disclaimer')
        )
        db.session.add(report)
        db.session.flush()

        log = AuditLog(
            user_id=current_user.id,
            action='REPORT_ANALYZED',
            target_table='medical_reports',
            record_id=report.id,
            ip_address=request.remote_addr,
            details=f"Analyzed {detected_modality.upper()} report: {condition_name} ({severity})"
        )
        db.session.add(log)
        db.session.commit()

        report_dict = report.to_dict()
        report_dict['comprehensive_explanation'] = analysis.get('comprehensive_explanation')
        report_dict['ocr_status'] = analysis.get('ocr_status', 'success')
        if firebase_url:
            report_dict['firebase_url'] = firebase_url

        # Mirror report record directly to Cloud Firestore
        save_doc_to_firestore('medical_reports', report.id, report_dict)

        return jsonify({
            'message': 'Report processed and analyzed successfully',
            'report': report_dict
        }), 201

    # Guest mode - return complete analysis without saving to persistent DB
    guest_report = {
        'id': None,
        'patient_id': None,
        'title': title or condition_name,
        'report_type': analysis.get('modality_display', detected_modality.capitalize()),
        'modality': detected_modality,
        'severity': severity,
        'affected_organ': affected_organ,
        'organ_display': analysis.get('organ_display'),
        'bone_part': analysis.get('bone_part'),
        'condition_name': condition_name,
        'specialist_recommended': specialist_recommended,
        'file_path': file_path or firebase_url,
        'firebase_url': firebase_url,
        'parameters': parameters,
        'multilingual_summary': multilingual_summary,
        'analysis': analysis,
        'primary_finding': analysis.get('primary_finding'),
        'simple_explanation': analysis.get('simple_explanation'),
        'comprehensive_explanation': analysis.get('comprehensive_explanation'),
        'ocr_status': analysis.get('ocr_status', 'success'),
        'pathological_details': analysis.get('pathological_details'),
        'specialist_qualification': analysis.get('specialist_qualification'),
        'specialist_reason': analysis.get('specialist_reason'),
        'urgency': analysis.get('urgency'),
        'care_level': analysis.get('care_level'),
        'consultation_window': analysis.get('consultation_window'),
        'severity_tier': analysis.get('severity_tier'),
        'severity_triage': analysis.get('severity_triage'),
        'emergency_notice': analysis.get('emergency_notice'),
        'suggested_doctors': analysis.get('suggested_doctors', []),
        'recommended_organ_3d': analysis.get('recommended_organ_3d'),
        'disclaimer': analysis.get('disclaimer'),
        'uploaded_at': datetime.utcnow().isoformat()
    }
    return jsonify({
        'message': 'Report analyzed successfully (Guest mode: Not saved to database)',
        'report': guest_report
    }), 200


@report_bp.route('', methods=['GET'])
@token_required
def get_user_reports(current_user):
    reports = MedicalReport.query.filter_by(patient_id=current_user.id).order_by(MedicalReport.uploaded_at.desc()).all()
    return jsonify({
        'count': len(reports),
        'reports': [r.to_dict() for r in reports]
    }), 200


@report_bp.route('/<int:report_id>', methods=['GET'])
@token_required
def get_report_detail(current_user, report_id):
    report = MedicalReport.query.get_or_404(report_id)
    if current_user.role == 'patient' and report.patient_id != current_user.id:
        return jsonify({'error': 'Unauthorized to view this report. Access is restricted to the enrolled patient.'}), 403
    elif current_user.role == 'doctor':
        from models import Doctor, Appointment
        doc = Doctor.query.filter_by(user_id=current_user.id).first()
        if doc:
            has_appt = Appointment.query.filter_by(doctor_id=doc.id, patient_id=report.patient_id).first()
            if not has_appt:
                return jsonify({'error': 'Unauthorized. Patient is not enrolled in your clinical practice.'}), 403
    return jsonify({'report': report.to_dict()}), 200


@report_bp.route('/<int:report_id>', methods=['DELETE'])
@token_required
def delete_report(current_user, report_id):
    report = MedicalReport.query.get_or_404(report_id)
    if current_user.role != 'admin' and report.patient_id != current_user.id:
        return jsonify({'error': 'Unauthorized to delete this report'}), 403

    db.session.delete(report)
    db.session.commit()
    return jsonify({'message': 'Report deleted successfully'}), 200


@report_bp.route('/scenarios', methods=['GET'])
def get_demo_scenarios():
    """Returns available authentic clinical scenarios for user demonstration."""
    scenario_list = []
    for s_id, s_data in DEMO_SCENARIOS.items():
        scenario_list.append({
            'id': s_id,
            'title': s_data['title'],
            'modality': s_data['modality'],
            'filename': s_data['filename']
        })
    return jsonify({'scenarios': scenario_list}), 200


def run_scenario_analysis(current_user, scenario_id):
    scenario = DEMO_SCENARIOS.get(scenario_id)
    if not scenario:
        return jsonify({'error': 'Scenario not found', 'valid_ids': list(DEMO_SCENARIOS.keys())}), 404

    analysis = process_medical_report(
        text=scenario['text'],
        filename=scenario['filename'],
        user_specified_modality=scenario['modality']
    )

    detected_modality = analysis.get('modality', scenario['modality'])
    severity = analysis.get('severity', 'Normal')
    affected_organ = analysis.get('affected_organ', 'heart')
    condition_name = analysis.get('condition_name', scenario['title'])
    specialist_recommended = analysis.get('specialist_recommended', 'General Physician')
    parameters = analysis.get('parameters', [])
    multilingual_summary = analysis.get('simple_explanation', {})

    if current_user:
        report = MedicalReport(
            patient_id=current_user.id,
            title=scenario['title'],
            report_type=analysis.get('modality_display', detected_modality.capitalize()),
            modality=detected_modality,
            severity=severity,
            affected_organ=affected_organ,
            condition_name=condition_name,
            specialist_recommended=specialist_recommended,
            file_path=f"demo_{scenario['filename']}",
            extracted_text=scenario['text'],
            structured_data=json.dumps(parameters),
            multilingual_summary=json.dumps(multilingual_summary),
            analysis_json=json.dumps(analysis),
            disclaimer=analysis.get('disclaimer')
        )
        db.session.add(report)
        db.session.commit()

        report_dict = report.to_dict()
        save_doc_to_firestore('medical_reports', report.id, report_dict)

        return jsonify({
            'message': 'Demo report analyzed and saved successfully',
            'report': report_dict
        }), 201

    guest_report = {
        'id': None,
        'patient_id': None,
        'title': scenario['title'],
        'report_type': analysis.get('modality_display', detected_modality.capitalize()),
        'modality': detected_modality,
        'severity': severity,
        'affected_organ': affected_organ,
        'organ_display': analysis.get('organ_display'),
        'bone_part': analysis.get('bone_part'),
        'condition_name': condition_name,
        'specialist_recommended': specialist_recommended,
        'file_path': f"demo_{scenario['filename']}",
        'parameters': parameters,
        'multilingual_summary': multilingual_summary,
        'analysis': analysis,
        'primary_finding': analysis.get('primary_finding'),
        'simple_explanation': analysis.get('simple_explanation'),
        'pathological_details': analysis.get('pathological_details'),
        'specialist_qualification': analysis.get('specialist_qualification'),
        'specialist_reason': analysis.get('specialist_reason'),
        'urgency': analysis.get('urgency'),
        'care_level': analysis.get('care_level'),
        'consultation_window': analysis.get('consultation_window'),
        'severity_tier': analysis.get('severity_tier'),
        'severity_triage': analysis.get('severity_triage'),
        'emergency_notice': analysis.get('emergency_notice'),
        'suggested_doctors': analysis.get('suggested_doctors', []),
        'recommended_organ_3d': analysis.get('recommended_organ_3d'),
        'disclaimer': analysis.get('disclaimer'),
        'uploaded_at': datetime.utcnow().isoformat()
    }
    return jsonify({
        'message': 'Demo report analyzed successfully (Guest mode)',
        'report': guest_report
    }), 200


@report_bp.route('/analyze-scenario/<scenario_id>', methods=['POST', 'GET'])
@optional_token
def analyze_demo_scenario(current_user, scenario_id):
    return run_scenario_analysis(current_user, scenario_id)


@report_bp.route('/demo-sample', methods=['GET'])
@optional_token
def get_legacy_demo_sample(current_user):
    """Maintains backward compatibility with earlier frontend requests."""
    scenario = request.args.get('scenario', 'metabolic_lipid')
    mapping = {
        'metabolic_lipid': 'blood_diabetic_panel',
        'cbc_anemia': 'blood_diabetic_panel',
        'hepatorenal': 'usg_fatty_liver',
        'xray_pneumonia': 'xray_pneumonia',
        'xray_fracture': 'xray_fracture',
        'mri_spine': 'mri_spine',
        'mri_brain': 'mri_brain_stroke',
        'ct_appendicitis': 'ct_appendicitis',
        'usg_fatty_liver': 'usg_fatty_liver',
        'ecg_stemi': 'ecg_stemi'
    }
    target_id = mapping.get(scenario, 'blood_diabetic_panel')
    return run_scenario_analysis(current_user, target_id)
