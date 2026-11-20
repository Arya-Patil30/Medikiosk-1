from flask import Blueprint, request, jsonify
from models import db, BloodBank, BloodStock, BloodDonor, BloodRequest
from datetime import datetime

blood_bp = Blueprint('blood', __name__)

# Standard ABO / Rh Compatibility Matrix for Red Blood Cells
COMPATIBLE_DONORS_MAP = {
    'O-': ['O-'],
    'O+': ['O+', 'O-'],
    'A-': ['A-', 'O-'],
    'A+': ['A+', 'A-', 'O+', 'O-'],
    'B-': ['B-', 'O-'],
    'B+': ['B+', 'B-', 'O+', 'O-'],
    'AB-': ['AB-', 'A-', 'B-', 'O-'],
    'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-']
}

def normalize_blood_group(val):
    """Normalizes blood group strings, handling URL space-decoding of '+'."""
    if not val:
        return ''
    return str(val).replace(' ', '+').strip().upper()

def evaluate_compatibility(patient_group, donor_group):
    """Returns True if donor_group can donate red blood cells to patient_group."""
    if not patient_group or not donor_group:
        return False
    patient_clean = normalize_blood_group(patient_group)
    donor_clean = normalize_blood_group(donor_group)
    allowed = COMPATIBLE_DONORS_MAP.get(patient_clean, [])
    return donor_clean in allowed

def analyze_parent_records(patient_group, father_group, mother_group):
    """
    Analyzes parent records for biological compatibility and donation eligibility.
    """
    p_grp = normalize_blood_group(patient_group)
    f_grp = normalize_blood_group(father_group)
    m_grp = normalize_blood_group(mother_group)

    father_compatible = evaluate_compatibility(p_grp, f_grp) if f_grp else False
    mother_compatible = evaluate_compatibility(p_grp, m_grp) if m_grp else False

    compatible_parents = []
    if father_compatible:
        compatible_parents.append(f"Father ({f_grp})")
    if mother_compatible:
        compatible_parents.append(f"Mother ({m_grp})")

    if compatible_parents:
        summary = f"Direct Parental Donor Match: {', '.join(compatible_parents)} is clinically compatible with patient ({p_grp}) for red cell transfusion."
    elif f_grp or m_grp:
        summary = f"Neither parent is an exact ABO/Rh match for direct red cell transfusion to patient ({p_grp}). Banked stock from compatible groups ({', '.join(COMPATIBLE_DONORS_MAP.get(p_grp, []))}) is required."
    else:
        summary = "No parental blood groups recorded. Standard compatible inventory lookup initiated."

    return {
        'patient_group': p_grp,
        'father_group': f_grp,
        'mother_group': m_grp,
        'father_compatible': father_compatible,
        'mother_compatible': mother_compatible,
        'compatible_parents': compatible_parents,
        'allowed_donor_groups': COMPATIBLE_DONORS_MAP.get(p_grp, []),
        'summary': summary
    }


@blood_bp.route('/api/blood/stock', methods=['GET'])
def get_blood_stock():
    """
    Get live blood stock inventory.
    Filters: location ('Tasgaon', 'Budhgaon', 'Sangli'), blood_group, component, compatible_with.
    """
    location = request.args.get('location', '').strip()
    blood_group = normalize_blood_group(request.args.get('blood_group', ''))
    compatible_with = normalize_blood_group(request.args.get('compatible_with', ''))
    component = request.args.get('component', '').strip()

    query = BloodBank.query

    # Enforce strictly Tasgaon, Budhgaon, Sangli
    if location and location.lower() != 'all':
        query = query.filter(BloodBank.location.ilike(f"%{location}%"))

    banks = query.all()
    results = []

    target_groups = None
    if compatible_with:
        target_groups = COMPATIBLE_DONORS_MAP.get(compatible_with, [compatible_with])
    elif blood_group:
        target_groups = [blood_group]

    total_units_found = 0

    for bank in banks:
        stock_query = BloodStock.query.filter_by(blood_bank_id=bank.id)
        if target_groups:
            stock_query = stock_query.filter(BloodStock.blood_group.in_(target_groups))
        if component and component.lower() != 'all':
            stock_query = stock_query.filter(BloodStock.component.ilike(f"%{component}%"))

        stocks = stock_query.all()
        stock_items = [s.to_dict() for s in stocks]
        bank_units = sum(s.units_available for s in stocks)
        total_units_found += bank_units

        results.append({
            'bank': bank.to_dict(),
            'matched_stocks': stock_items,
            'total_matching_units': bank_units
        })

    return jsonify({
        'success': True,
        'total_units_found': total_units_found,
        'location_filter': location or 'All (Tasgaon, Budhgaon, Sangli)',
        'compatible_groups': target_groups,
        'banks': results
    })


@blood_bp.route('/api/blood/donors', methods=['GET'])
def get_blood_donors():
    """
    Get registered voluntary blood donors.
    Filters: location ('Tasgaon', 'Budhgaon', 'Sangli'), blood_group, compatible_with, available_only.
    """
    location = request.args.get('location', '').strip()
    blood_group = normalize_blood_group(request.args.get('blood_group', ''))
    compatible_with = normalize_blood_group(request.args.get('compatible_with', ''))
    available_only = request.args.get('available_only', 'true').lower() == 'true'

    query = BloodDonor.query

    if available_only:
        query = query.filter_by(is_available=True)

    if location and location.lower() != 'all':
        query = query.filter(BloodDonor.location.ilike(f"%{location}%"))

    if compatible_with:
        allowed = COMPATIBLE_DONORS_MAP.get(compatible_with, [compatible_with])
        query = query.filter(BloodDonor.blood_group.in_(allowed))
    elif blood_group:
        query = query.filter_by(blood_group=blood_group)

    donors = query.order_by(BloodDonor.verified.desc(), BloodDonor.name.asc()).all()

    return jsonify({
        'success': True,
        'count': len(donors),
        'donors': [d.to_dict() for d in donors]
    })


@blood_bp.route('/api/blood/requests', methods=['GET'])
def list_blood_requests():
    """Returns recent blood requests in Tasgaon, Budhgaon, and Sangli."""
    location = request.args.get('location', '').strip()
    status = request.args.get('status', 'active').strip()

    query = BloodRequest.query
    if status and status.lower() != 'all':
        query = query.filter_by(status=status)
    if location and location.lower() != 'all':
        query = query.filter(BloodRequest.location.ilike(f"%{location}%"))

    requests = query.order_by(BloodRequest.created_at.desc()).limit(30).all()
    return jsonify({
        'success': True,
        'count': len(requests),
        'requests': [r.to_dict() for r in requests]
    })


@blood_bp.route('/api/blood/requests', methods=['POST'])
def create_blood_request():
    """
    Add a patient record with parent details and search for immediate matching blood stock.
    """
    data = request.get_json() or {}

    patient_name = data.get('patient_name', '').strip()
    patient_age = data.get('patient_age')
    patient_gender = data.get('patient_gender', 'Not Specified')
    required_blood_group = normalize_blood_group(data.get('required_blood_group', ''))
    units_needed = int(data.get('units_needed', 1))
    component_type = data.get('component_type', 'Whole Blood')
    hospital_name = data.get('hospital_name', 'Local Hospital').strip()
    location = data.get('location', 'Sangli').strip()
    urgency = data.get('urgency', 'Urgent within 24h').strip()
    reason = data.get('reason', '').strip()
    contact_phone = data.get('contact_phone', '').strip()

    # Parent Records
    father_name = data.get('father_name', '').strip()
    father_blood_group = normalize_blood_group(data.get('father_blood_group', ''))
    father_phone = data.get('father_phone', '').strip()
    father_willing_donor = bool(data.get('father_willing_donor', False))

    mother_name = data.get('mother_name', '').strip()
    mother_blood_group = normalize_blood_group(data.get('mother_blood_group', ''))
    mother_phone = data.get('mother_phone', '').strip()
    mother_willing_donor = bool(data.get('mother_willing_donor', False))

    if not patient_name or not required_blood_group or not contact_phone:
        return jsonify({'error': 'Patient name, blood group, and contact phone are required.'}), 400

    # Ensure location is strictly one of the 3 supported regions
    valid_locations = ['Tasgaon', 'Budhgaon', 'Sangli']
    matched_loc = next((loc for loc in valid_locations if loc.lower() in location.lower()), 'Sangli')

    # Analyze compatibility with parent records
    compat_info = analyze_parent_records(required_blood_group, father_blood_group, mother_blood_group)

    blood_req = BloodRequest(
        patient_name=patient_name,
        patient_age=int(patient_age) if patient_age else 30,
        patient_gender=patient_gender,
        required_blood_group=required_blood_group,
        units_needed=units_needed,
        component_type=component_type,
        hospital_name=hospital_name,
        location=matched_loc,
        urgency=urgency,
        reason=reason,
        contact_phone=contact_phone,
        father_name=father_name,
        father_blood_group=father_blood_group,
        father_phone=father_phone,
        father_willing_donor=father_willing_donor,
        mother_name=mother_name,
        mother_blood_group=mother_blood_group,
        mother_phone=mother_phone,
        mother_willing_donor=mother_willing_donor,
        compatibility_summary=compat_info['summary']
    )

    db.session.add(blood_req)
    db.session.commit()

    # Search for available matching stock immediately across Tasgaon, Budhgaon, and Sangli
    allowed_groups = compat_info['allowed_donor_groups']
    matching_stock_records = BloodStock.query.filter(
        BloodStock.blood_group.in_(allowed_groups),
        BloodStock.units_available > 0
    ).all()

    stock_matches = []
    for s in matching_stock_records:
        stock_matches.append({
            'bank_name': s.blood_bank.name,
            'bank_location': s.blood_bank.location,
            'bank_phone': s.blood_bank.phone,
            'blood_group': s.blood_group,
            'component': s.component,
            'units_available': s.units_available,
            'is_exact_match': s.blood_group == required_blood_group
        })

    # Search for nearby verified voluntary donors
    matching_donors = BloodDonor.query.filter(
        BloodDonor.blood_group.in_(allowed_groups),
        BloodDonor.is_available == True
    ).limit(8).all()

    return jsonify({
        'success': True,
        'message': f'Blood request registered successfully for {patient_name}. Compatibility and stock matching complete.',
        'request': blood_req.to_dict(),
        'parent_compatibility': compat_info,
        'available_stock_matches': stock_matches,
        'emergency_donors_count': len(matching_donors),
        'emergency_donors': [d.to_dict() for d in matching_donors]
    }), 201


@blood_bp.route('/api/blood/compatibility', methods=['GET'])
def check_compatibility():
    """
    Calculates ABO / Rh compatibility between a patient and parents/donors.
    Query params: patient, father, mother.
    """
    patient = normalize_blood_group(request.args.get('patient', ''))
    father = normalize_blood_group(request.args.get('father', ''))
    mother = normalize_blood_group(request.args.get('mother', ''))

    if not patient:
        return jsonify({'error': 'patient blood group is required (e.g., B+, O-, AB+)'}), 400

    result = analyze_parent_records(patient, father, mother)
    return jsonify({'success': True, 'compatibility': result})
