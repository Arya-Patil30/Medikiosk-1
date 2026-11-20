from flask import Blueprint, request, jsonify
from models import GovernmentScheme, InsuranceInfo

scheme_bp = Blueprint('scheme_bp', __name__)

@scheme_bp.route('/schemes', methods=['GET'])
def get_schemes():
    authority = request.args.get('authority', '').strip()
    search = request.args.get('search', '').strip().lower()

    query = GovernmentScheme.query.filter_by(is_active=True)

    if authority and authority != 'All':
        query = query.filter_by(authority_level=authority)
    if search:
        query = query.filter(
            (GovernmentScheme.scheme_name.ilike(f'%{search}%')) |
            (GovernmentScheme.description.ilike(f'%{search}%')) |
            (GovernmentScheme.eligibility_criteria.ilike(f'%{search}%')) |
            (GovernmentScheme.key_benefits.ilike(f'%{search}%'))
        )

    schemes = query.all()
    return jsonify({
        'count': len(schemes),
        'schemes': [s.to_dict() for s in schemes]
    }), 200


@scheme_bp.route('/schemes/<int:scheme_id>', methods=['GET'])
def get_scheme_detail(scheme_id):
    scheme = GovernmentScheme.query.get_or_404(scheme_id)
    return jsonify({'scheme': scheme.to_dict()}), 200


@scheme_bp.route('/insurance', methods=['GET'])
def get_insurance_info():
    insurances = InsuranceInfo.query.all()
    policies_list = [i.to_dict() for i in insurances]
    return jsonify({
        'count': len(insurances),
        'insurance_policies': policies_list,
        'policies': policies_list
    }), 200
