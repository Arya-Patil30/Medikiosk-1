from flask import Blueprint, request, jsonify
from models import db, Doctor, DoctorSpecialization, Appointment, AuditLog
from auth_helper import token_required

appointment_bp = Blueprint('appointment_bp', __name__)

@appointment_bp.route('/specializations', methods=['GET'])
@appointment_bp.route('/doctors/specializations', methods=['GET'])
def get_specializations():
    specs = DoctorSpecialization.query.all()
    return jsonify({'specializations': [s.to_dict() for s in specs]}), 200


@appointment_bp.route('/doctors', methods=['GET'])
def get_doctors():
    spec_id = request.args.get('specialization_id', type=int)
    spec_name = request.args.get('specialization', '').strip()
    search = request.args.get('search', '').strip().lower()
    location = request.args.get('location', '').strip().lower()
    district = request.args.get('district', '').strip().lower()

    query = Doctor.query

    if spec_id:
        query = query.filter_by(specialization_id=spec_id)
    elif spec_name:
        spec_obj = DoctorSpecialization.query.filter(
            (DoctorSpecialization.name.ilike(f'%{spec_name}%')) |
            (DoctorSpecialization.name_hi.ilike(f'%{spec_name}%')) |
            (DoctorSpecialization.name_mr.ilike(f'%{spec_name}%'))
        ).first()
        if spec_obj:
            query = query.filter_by(specialization_id=spec_obj.id)
        else:
            query = query.filter(db.false())
    if location:
        query = query.filter(Doctor.location.ilike(f'%{location}%'))
    if district:
        query = query.filter(Doctor.district.ilike(f'%{district}%'))
    if search:
        query = query.filter(
            (Doctor.name.ilike(f'%{search}%')) |
            (Doctor.hospital_affiliation.ilike(f'%{search}%')) |
            (Doctor.languages_spoken.ilike(f'%{search}%'))
        )

    doctors = query.all()
    return jsonify({
        'count': len(doctors),
        'doctors': [d.to_dict() for d in doctors]
    }), 200


@appointment_bp.route('/doctors/<int:doctor_id>', methods=['GET'])
def get_doctor_detail(doctor_id):
    doctor = Doctor.query.get_or_404(doctor_id)
    return jsonify({'doctor': doctor.to_dict()}), 200


@appointment_bp.route('/doctors/recommend', methods=['GET'])
def recommend_doctors():
    """
    Recommends verified specialists in Sangli, Tasgaon, and Budhgaon
    dynamically based on report findings, affected organ, and severity.
    """
    spec_query = request.args.get('specialization', '').strip()
    organ_query = request.args.get('affected_organ', '').strip().lower()
    severity = request.args.get('severity', '').strip()
    location_pref = request.args.get('location', '').strip().lower()
    condition = request.args.get('condition', '').strip()

    # Organ to primary specialization mapping
    organ_spec_map = {
        'bones': ['Orthopedic Surgeon', 'General Physician'],
        'heart': ['Cardiologist', 'General Physician'],
        'lungs': ['Pulmonologist', 'General Physician'],
        'brain': ['Neurologist', 'General Physician'],
        'liver': ['Gastroenterologist', 'General Surgeon', 'General Physician'],
        'intestines': ['General Surgeon', 'Gastroenterologist', 'General Physician'],
        'kidneys': ['Nephrologist', 'General Physician'],
        'pancreas': ['Diabetologist', 'General Physician']
    }

    target_specs = []
    if spec_query:
        target_specs.append(spec_query)
    if organ_query and organ_query in organ_spec_map:
        for s in organ_spec_map[organ_query]:
            if s not in target_specs:
                target_specs.append(s)
    if not target_specs:
        target_specs = ['General Physician']

    # Fetch all doctors in Sangli district
    all_doctors = Doctor.query.all()
    recommended = []

    for doc in all_doctors:
        doc_dict = doc.to_dict()
        doc_spec = doc_dict.get('specialization', '')
        doc_loc = doc_dict.get('location', '').lower()

        # Check specialization match
        is_primary_spec = any(ts.lower() in doc_spec.lower() or doc_spec.lower() in ts.lower() for ts in target_specs[:1])
        is_secondary_spec = any(ts.lower() in doc_spec.lower() for ts in target_specs[1:])

        if not (is_primary_spec or is_secondary_spec):
            continue

        # Location scoring
        matches_loc = location_pref and (location_pref in doc_loc or doc_loc in location_pref)

        # Formulate clinical match reason
        if is_primary_spec:
            reason = f"Specialized in {doc_spec} for treating {condition or organ_query.capitalize()} conditions."
            badge = "Direct Specialist Match"
            priority = 1 if matches_loc else 2
        else:
            reason = f"Qualified {doc_spec} for clinical evaluation and initial care in the {doc_dict.get('location')} area."
            badge = "Initial Triage & Primary Care"
            priority = 3 if matches_loc else 4

        doc_dict['match_badge'] = badge
        doc_dict['match_reason'] = reason
        doc_dict['priority_score'] = priority
        recommended.append(doc_dict)

    # Sort by priority score (local primary specialist first) then by rating
    recommended.sort(key=lambda x: (x['priority_score'], -x['rating']))

    is_critical = severity.lower() == 'critical'
    emergency_notice = None
    if is_critical:
        emergency_notice = {
            'level': 'Critical Alert',
            'message': 'This finding requires immediate emergency hospital evaluation! Do not wait for a scheduled OPD appointment. Call 108 for an ambulance or reach the nearest Emergency/ICU Centre in Sangli immediately.',
            'helpline': '108 / 112',
            'emergency_hospital': 'Civil Hospital Sangli / Bharati Hospital Trauma Center'
        }

    return jsonify({
        'count': len(recommended),
        'target_specializations': target_specs,
        'affected_organ': organ_query or 'General',
        'severity': severity or 'Moderate',
        'preferred_location': location_pref or 'All Sangli District',
        'emergency_notice': emergency_notice,
        'doctors': recommended
    }), 200


@appointment_bp.route('/appointments', methods=['POST'])
@token_required
def book_appointment(current_user):
    data = request.get_json() or {}
    doctor_id = data.get('doctor_id')
    appointment_date = data.get('appointment_date')
    time_slot = data.get('time_slot')
    symptoms = data.get('symptoms_description', '')
    notes = data.get('notes', '')

    if not doctor_id or not appointment_date or not time_slot:
        return jsonify({'error': 'Doctor, appointment date, and time slot are required'}), 400

    doctor = db.session.get(Doctor, doctor_id)
    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404

    appointment = Appointment(
        patient_id=current_user.id,
        doctor_id=doctor_id,
        appointment_date=appointment_date,
        time_slot=time_slot,
        status='booked',
        symptoms_description=symptoms,
        notes=notes
    )
    db.session.add(appointment)
    db.session.flush()

    # Log action
    log = AuditLog(
        user_id=current_user.id,
        action='APPOINTMENT_BOOKED',
        target_table='appointments',
        record_id=appointment.id,
        ip_address=request.remote_addr,
        details=f"Booked appointment with Dr. {doctor.name} on {appointment_date} at {time_slot}"
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({
        'message': 'Appointment booked successfully',
        'appointment': appointment.to_dict()
    }), 201


@appointment_bp.route('/appointments', methods=['GET'])
@token_required
def get_user_appointments(current_user):
    # If doctor, list their incoming appointments; if patient, list their bookings
    if current_user.role == 'doctor':
        # Find doctor entity associated with current user or all if test
        doc = Doctor.query.filter_by(user_id=current_user.id).first()
        if doc:
            appts = Appointment.query.filter_by(doctor_id=doc.id).order_by(Appointment.appointment_date.desc()).all()
        else:
            appts = Appointment.query.order_by(Appointment.appointment_date.desc()).all()
    elif current_user.role == 'admin':
        appts = Appointment.query.order_by(Appointment.appointment_date.desc()).all()
    else:
        appts = Appointment.query.filter_by(patient_id=current_user.id).order_by(Appointment.appointment_date.desc()).all()

    return jsonify({
        'count': len(appts),
        'appointments': [a.to_dict() for a in appts]
    }), 200


@appointment_bp.route('/appointments/<int:appointment_id>/status', methods=['PUT'])
@token_required
def update_appointment_status(current_user, appointment_id):
    appt = Appointment.query.get_or_404(appointment_id)
    
    # Verify ownership or permissions
    if current_user.role != 'admin' and appt.patient_id != current_user.id and current_user.role != 'doctor':
        return jsonify({'error': 'Unauthorized to modify this appointment'}), 403

    data = request.get_json() or {}
    new_status = data.get('status')
    new_date = data.get('appointment_date')
    new_slot = data.get('time_slot')

    if new_status and new_status in ['booked', 'rescheduled', 'cancelled', 'completed']:
        appt.status = new_status
    if new_date:
        appt.appointment_date = new_date
        appt.status = 'rescheduled'
    if new_slot:
        appt.time_slot = new_slot

    log = AuditLog(
        user_id=current_user.id,
        action=f"APPOINTMENT_{appt.status.upper()}",
        target_table='appointments',
        record_id=appt.id,
        ip_address=request.remote_addr,
        details=f"Updated appointment #{appt.id} to status: {appt.status}"
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({
        'message': f"Appointment status updated to '{appt.status}'",
        'appointment': appt.to_dict()
    }), 200
