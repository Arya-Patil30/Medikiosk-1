from flask import Blueprint, request, jsonify
from models import db, User, PatientProfile, AuditLog
from auth_helper import generate_token, token_required
from services.firebase_service import save_doc_to_firestore

auth_bp = Blueprint('auth_bp', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    full_name = data.get('full_name', '').strip()
    phone = data.get('phone', '').strip()
    role = data.get('role', 'patient')
    language_pref = data.get('language_pref', 'en')

    if not email or not password or not full_name:
        return jsonify({'error': 'Email, password, and full name are required'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with this email already exists'}), 400

    user = User(
        email=email,
        full_name=full_name,
        phone=phone,
        role=role,
        language_pref=language_pref
    )
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    # Create associated PatientProfile if role is patient
    if role == 'patient':
        profile = PatientProfile(
            user_id=user.id,
            gender=data.get('gender', ''),
            blood_group=data.get('blood_group', ''),
            date_of_birth=data.get('date_of_birth', ''),
            village_town=data.get('village_town', ''),
            district=data.get('district', ''),
            pin_code=data.get('pin_code', ''),
            emergency_contact_phone=data.get('emergency_contact_phone', '')
        )
        db.session.add(profile)

    # Log action
    log = AuditLog(
        user_id=user.id,
        action='USER_REGISTRATION',
        target_table='users',
        record_id=user.id,
        ip_address=request.remote_addr,
        details=f"Registered new user account: {email} ({role})"
    )
    db.session.add(log)
    db.session.commit()

    # Mirror to Cloud Firestore
    save_doc_to_firestore('users', user.id, user.to_dict())
    if role == 'patient' and profile:
        save_doc_to_firestore('patient_profiles', profile.id, profile.to_dict())

    token = generate_token(user.id, user.role)
    return jsonify({
        'message': 'Registration successful',
        'token': token,
        'user': user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    identifier = (data.get('email') or data.get('username') or data.get('phone') or '').strip()
    password = data.get('password', '')

    if not identifier or not password:
        return jsonify({'error': 'Mobile number or email, and password are required'}), 400

    clean_digits = ''.join(c for c in identifier if c.isdigit())
    user = User.query.filter(
        (User.email == identifier.lower()) | 
        (User.phone == identifier)
    ).first()

    # Fallback match by last 10 digits of phone number
    if not user and len(clean_digits) >= 10:
        for u in User.query.all():
            if u.phone:
                u_digits = ''.join(c for c in u.phone if c.isdigit())
                if u_digits.endswith(clean_digits[-10:]):
                    user = u
                    break

    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid mobile number/email or password'}), 401

    if not user.is_active:
        return jsonify({'error': 'This account has been deactivated. Please contact support.'}), 403

    # Audit log
    log = AuditLog(
        user_id=user.id,
        action='USER_LOGIN',
        target_table='users',
        record_id=user.id,
        ip_address=request.remote_addr,
        details=f"User logged in: {user.email} ({user.phone})"
    )
    db.session.add(log)
    db.session.commit()

    token = generate_token(user.id, user.role)
    user_dict = user.to_dict()
    if user.patient_profile:
        user_dict['profile'] = user.patient_profile.to_dict()

    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': user_dict
    }), 200


@auth_bp.route('/me', methods=['GET'])
@token_required
def get_current_user(current_user):
    user_dict = current_user.to_dict()
    if current_user.patient_profile:
        user_dict['profile'] = current_user.patient_profile.to_dict()
    return jsonify({'user': user_dict}), 200


@auth_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}

    # Update basic user fields
    if 'full_name' in data:
        current_user.full_name = data['full_name']
    if 'phone' in data:
        current_user.phone = data['phone']
    if 'language_pref' in data:
        current_user.language_pref = data['language_pref']

    # Update patient profile
    profile = current_user.patient_profile
    if not profile and current_user.role == 'patient':
        profile = PatientProfile(user_id=current_user.id)
        db.session.add(profile)

    if profile:
        for field in ['date_of_birth', 'gender', 'blood_group', 'emergency_contact_name',
                      'emergency_contact_phone', 'address', 'village_town', 'district',
                      'state', 'pin_code', 'allergies', 'chronic_conditions']:
            if field in data:
                setattr(profile, field, data[field])
        if 'height_cm' in data and data['height_cm']:
            try:
                profile.height_cm = float(data['height_cm'])
            except ValueError:
                pass
        if 'weight_kg' in data and data['weight_kg']:
            try:
                profile.weight_kg = float(data['weight_kg'])
            except ValueError:
                pass

    db.session.commit()
    user_dict = current_user.to_dict()
    if profile:
        user_dict['profile'] = profile.to_dict()

    return jsonify({
        'message': 'Profile updated successfully',
        'user': user_dict
    }), 200


@auth_bp.route('/demo-accounts', methods=['GET'])
def get_demo_accounts():
    """Returns test demo credentials for easy 1-click evaluation"""
    return jsonify({
        'accounts': [
            {'role': 'Patient', 'email': 'patient@medikiosk.com', 'password': 'patient123', 'name': 'Ramesh Patil'},
            {'role': 'Doctor', 'email': 'doctor@medikiosk.com', 'password': 'doctor123', 'name': 'Dr. Rajesh Deshmukh'},
            {'role': 'Admin', 'email': 'admin@medikiosk.com', 'password': 'admin123', 'name': 'Dr. Sneha Kulkarni'}
        ]
    }), 200
