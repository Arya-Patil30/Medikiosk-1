from flask import Blueprint, request, jsonify
from services.assistant_service import process_assistant_query

assistant_bp = Blueprint('assistant_bp', __name__)

@assistant_bp.route('/chat', methods=['POST'])
def chat():
    data = request.get_json() or {}
    message = (data.get('message') or data.get('query') or '').strip()
    language = (data.get('language') or data.get('lang') or 'en').lower()
    user_name = data.get('user_name', 'Patient')

    if not message:
        return jsonify({'error': 'Message cannot be empty'}), 400

    result = process_assistant_query(message, lang=language, user_name=user_name)
    return jsonify(result), 200
