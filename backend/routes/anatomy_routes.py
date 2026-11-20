from flask import Blueprint, request, jsonify
from models import AnatomyOrgan, OrganDisease

anatomy_bp = Blueprint('anatomy_bp', __name__)

@anatomy_bp.route('/organs', methods=['GET'])
def get_all_organs():
    organs = AnatomyOrgan.query.all()
    return jsonify({
        'count': len(organs),
        'organs': [o.to_dict() for o in organs]
    }), 200


@anatomy_bp.route('/organs/<string:organ_code>', methods=['GET'])
def get_organ_by_code(organ_code):
    organ = AnatomyOrgan.query.filter_by(organ_code=organ_code.lower()).first()
    if not organ:
        return jsonify({'error': f"Organ '{organ_code}' not found"}), 404
    return jsonify({'organ': organ.to_dict()}), 200
