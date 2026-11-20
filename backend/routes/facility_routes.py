from flask import Blueprint, request, jsonify
from models import HealthcareFacility, HealthcareService

facility_bp = Blueprint('facility_bp', __name__)

@facility_bp.route('', methods=['GET'])
def get_facilities():
    facility_type = request.args.get('type', '').strip().lower()
    pin_code = request.args.get('pin_code', '').strip()
    district = request.args.get('district', '').strip().lower()
    query_str = request.args.get('search', '').strip().lower()

    query = HealthcareFacility.query

    if facility_type and facility_type != 'all':
        query = query.filter_by(facility_type=facility_type)
    if pin_code:
        query = query.filter_by(pin_code=pin_code)
    if district:
        query = query.filter(HealthcareFacility.district.ilike(f'%{district}%'))
    if query_str:
        query = query.filter(
            (HealthcareFacility.name.ilike(f'%{query_str}%')) |
            (HealthcareFacility.village_town.ilike(f'%{query_str}%')) |
            (HealthcareFacility.address.ilike(f'%{query_str}%')) |
            (HealthcareFacility.services_summary.ilike(f'%{query_str}%'))
        )

    facilities = query.all()
    return jsonify({
        'count': len(facilities),
        'facilities': [f.to_dict() for f in facilities]
    }), 200


@facility_bp.route('/<int:facility_id>', methods=['GET'])
def get_facility_detail(facility_id):
    facility = HealthcareFacility.query.get_or_404(facility_id)
    return jsonify({'facility': facility.to_dict()}), 200
