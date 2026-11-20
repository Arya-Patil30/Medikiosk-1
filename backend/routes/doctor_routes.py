from flask import Blueprint, request, jsonify
from models import db, User, PatientProfile, Doctor, Appointment, MedicalReport, AuditLog
from auth_helper import token_required
from datetime import datetime

doctor_bp = Blueprint('doctor_bp', __name__)

def get_patient_urgency(patient_id):
    """Computes a patient's clinical urgency level based on their medical reports."""
    reports = MedicalReport.query.filter_by(patient_id=patient_id).all()
    if not reports:
        return 'Routine'
    
    severities = [r.severity.lower() for r in reports if r.severity]
    if any('critical' in s for s in severities):
        return 'Critical'
    if any('severe' in s for s in severities):
        return 'Severe'
    if any('moderate' in s for s in severities):
        return 'Moderate'
    return 'Routine'


@doctor_bp.route('/dashboard', methods=['GET'])
@token_required
def get_doctor_dashboard(current_user):
    # Only doctors and admins can view the doctor dashboard
    if current_user.role not in ['doctor', 'admin']:
        return jsonify({'error': 'Unauthorized. Doctor access required.'}), 403

    # Find the doctor record associated with this user
    doc = Doctor.query.filter_by(user_id=current_user.id).first()
    if not doc:
        # Fallback for admin or unlinked doctor
        doc = Doctor.query.filter(Doctor.name.ilike(f"%{current_user.full_name.split()[0]}%")).first()
        if not doc:
            doc = Doctor.query.first()

    if not doc:
        return jsonify({'error': 'Doctor profile not found in system.'}), 404

    # Fetch all appointments for this doctor
    appointments = Appointment.query.filter_by(doctor_id=doc.id).order_by(Appointment.appointment_date.desc()).all()
    
    # Extract unique enrolled patient IDs
    patient_ids = list(dict.fromkeys([a.patient_id for a in appointments]))
    
    enrolled_patients = []
    all_patient_reports = []

    for pid in patient_ids:
        patient_user = User.query.get(pid)
        if not patient_user:
            continue
        
        profile = patient_user.patient_profile
        patient_reports = MedicalReport.query.filter_by(patient_id=pid).order_by(MedicalReport.uploaded_at.desc()).all()
        all_patient_reports.extend(patient_reports)
        
        urgency = get_patient_urgency(pid)
        latest_report = patient_reports[0].to_dict() if patient_reports else None
        latest_appt = next((a for a in appointments if a.patient_id == pid), None)

        enrolled_patients.append({
            'id': patient_user.id,
            'full_name': patient_user.full_name,
            'email': patient_user.email,
            'phone': patient_user.phone or (profile.emergency_contact_phone if profile else ''),
            'gender': profile.gender if profile else 'Not Specified',
            'date_of_birth': profile.date_of_birth if profile else '',
            'blood_group': profile.blood_group if profile else 'Unknown',
            'village_town': profile.village_town if profile else '',
            'district': profile.district if profile else 'Sangli',
            'chronic_conditions': profile.chronic_conditions if profile else 'None recorded',
            'allergies': profile.allergies if profile else 'None recorded',
            'emergency_contact_name': profile.emergency_contact_name if profile else '',
            'emergency_contact_phone': profile.emergency_contact_phone if profile else '',
            'urgency': urgency,
            'reports_count': len(patient_reports),
            'latest_report': latest_report,
            'latest_appointment': latest_appt.to_dict() if latest_appt else None
        })

    # Sort enrolled patients: Critical first, then Severe, Moderate, Routine
    urgency_weights = {'Critical': 1, 'Severe': 2, 'Moderate': 3, 'Routine': 4}
    enrolled_patients.sort(key=lambda p: urgency_weights.get(p['urgency'], 5))

    stats = {
        'total_enrolled_patients': len(enrolled_patients),
        'critical_cases': sum(1 for p in enrolled_patients if p['urgency'] == 'Critical'),
        'severe_cases': sum(1 for p in enrolled_patients if p['urgency'] == 'Severe'),
        'moderate_cases': sum(1 for p in enrolled_patients if p['urgency'] == 'Moderate'),
        'routine_cases': sum(1 for p in enrolled_patients if p['urgency'] == 'Routine'),
        'total_appointments': len(appointments),
        'pending_appointments': sum(1 for a in appointments if a.status == 'booked'),
        'completed_appointments': sum(1 for a in appointments if a.status == 'completed'),
        'total_lab_reports': len(all_patient_reports)
    }

    return jsonify({
        'doctor': doc.to_dict(),
        'stats': stats,
        'enrolled_patients': enrolled_patients,
        'appointments': [a.to_dict() for a in appointments],
        'reports': [r.to_dict() for r in all_patient_reports]
    }), 200


@doctor_bp.route('/patients/<int:patient_id>/history', methods=['GET'])
@token_required
def get_patient_history(current_user, patient_id):
    if current_user.role not in ['doctor', 'admin']:
        return jsonify({'error': 'Unauthorized. Doctor access required.'}), 403

    doc = Doctor.query.filter_by(user_id=current_user.id).first()
    patient = User.query.get_or_404(patient_id)
    profile = patient.patient_profile

    # Verify patient has an appointment or consultation with this doctor (or admin)
    if current_user.role != 'admin' and doc:
        has_appt = Appointment.query.filter_by(doctor_id=doc.id, patient_id=patient_id).first()
        if not has_appt:
            return jsonify({'error': 'Unauthorized. Patient is not enrolled in your practice.'}), 403

    doctor_id_filter = doc.id if doc else None
    appts_query = Appointment.query.filter_by(patient_id=patient_id)
    if doctor_id_filter and current_user.role != 'admin':
        appts_query = appts_query.filter_by(doctor_id=doctor_id_filter)
    
    appts = appts_query.order_by(Appointment.appointment_date.desc()).all()
    reports = MedicalReport.query.filter_by(patient_id=patient_id).order_by(MedicalReport.uploaded_at.desc()).all()
    urgency = get_patient_urgency(patient_id)

    return jsonify({
        'patient': patient.to_dict(),
        'profile': profile.to_dict() if profile else None,
        'urgency': urgency,
        'appointments': [a.to_dict() for a in appts],
        'reports': [r.to_dict() for r in reports]
    }), 200


@doctor_bp.route('/appointments/<int:appointment_id>/notes', methods=['PUT'])
@token_required
def update_consultation_notes(current_user, appointment_id):
    if current_user.role not in ['doctor', 'admin']:
        return jsonify({'error': 'Unauthorized. Doctor access required.'}), 403

    appt = Appointment.query.get_or_404(appointment_id)
    doc = Doctor.query.filter_by(user_id=current_user.id).first()

    if current_user.role != 'admin' and doc and appt.doctor_id != doc.id:
        return jsonify({'error': 'Unauthorized. You can only update notes for your own appointments.'}), 403

    data = request.get_json() or {}
    new_notes = data.get('notes')
    new_status = data.get('status')

    if new_notes is not None:
        appt.notes = new_notes
    if new_status and new_status in ['booked', 'rescheduled', 'completed', 'cancelled']:
        appt.status = new_status

    log = AuditLog(
        user_id=current_user.id,
        action='DOCTOR_NOTES_UPDATED',
        target_table='appointments',
        record_id=appt.id,
        ip_address=request.remote_addr,
        details=f"Dr. {current_user.full_name} updated notes and status for appointment #{appt.id}"
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({
        'message': 'Consultation notes updated successfully',
        'appointment': appt.to_dict()
    }), 200


@doctor_bp.route('/reports', methods=['GET'])
@token_required
def get_doctor_patient_reports(current_user):
    if current_user.role not in ['doctor', 'admin']:
        return jsonify({'error': 'Unauthorized. Doctor access required.'}), 403

    doc = Doctor.query.filter_by(user_id=current_user.id).first()
    if not doc and current_user.role == 'doctor':
        return jsonify({'reports': []}), 200

    if doc:
        appts = Appointment.query.filter_by(doctor_id=doc.id).all()
        patient_ids = list(dict.fromkeys([a.patient_id for a in appts]))
        reports = MedicalReport.query.filter(MedicalReport.patient_id.in_(patient_ids)).order_by(MedicalReport.uploaded_at.desc()).all()
    else:
        reports = MedicalReport.query.order_by(MedicalReport.uploaded_at.desc()).all()

    return jsonify({
        'count': len(reports),
        'reports': [r.to_dict() for r in reports]
    }), 200
