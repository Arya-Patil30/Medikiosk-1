from flask import Blueprint, jsonify, request
from services.firebase_service import (
    is_firestore_connected,
    get_credentials_path,
    sync_sqlite_to_firestore,
    init_firebase
)
from auth_helper import admin_required

firebase_bp = Blueprint('firebase_bp', __name__)

@firebase_bp.route('/status', methods=['GET'])
def firebase_status():
    """Returns the current connection and configuration status of Cloud Firestore."""
    key_path = get_credentials_path()
    connected, details = is_firestore_connected()
    
    return jsonify({
        "configured": key_path is not None,
        "credentials_file": key_path,
        "firestore_connected": connected,
        "details": details
    }), 200

@firebase_bp.route('/sync', methods=['POST'])
def firebase_sync():
    """Syncs existing database entities (Users, Facilities, Schemes, Anatomy) to Cloud Firestore."""
    key_path = get_credentials_path()
    if not key_path:
        return jsonify({
            "error": "Firebase credentials not configured",
            "message": "Place your service account JSON file at backend/firebase-key.json first."
        }), 400

    try:
        init_firebase(key_path)
        stats = sync_sqlite_to_firestore()
        return jsonify({
            "success": True,
            "message": "Successfully synchronized database to Cloud Firestore.",
            "synced_records": stats
        }), 200
    except Exception as e:
        return jsonify({
            "error": "Synchronization failed",
            "message": str(e)
        }), 500
