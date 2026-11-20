import os
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from models import db
from services.seed_data import seed_database

# Import Blueprints
from routes.auth_routes import auth_bp
from routes.appointment_routes import appointment_bp
from routes.report_routes import report_bp
from routes.anatomy_routes import anatomy_bp
from routes.facility_routes import facility_bp
from routes.scheme_routes import scheme_bp
from routes.assistant_routes import assistant_bp
from routes.admin_routes import admin_bp
from routes.doctor_routes import doctor_bp
from routes.firebase_routes import firebase_bp
from routes.blood_routes import blood_bp
from services.firebase_service import init_firebase

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for frontend Vite dev and production
    CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

    # Initialize extensions
    db.init_app(app)

    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(appointment_bp, url_prefix='/api')
    app.register_blueprint(report_bp, url_prefix='/api/reports')
    app.register_blueprint(doctor_bp, url_prefix='/api/doctor')
    app.register_blueprint(anatomy_bp, url_prefix='/api/anatomy')
    app.register_blueprint(facility_bp, url_prefix='/api/facilities')
    app.register_blueprint(scheme_bp, url_prefix='/api')
    app.register_blueprint(assistant_bp, url_prefix='/api/assistant')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(firebase_bp, url_prefix='/api/firebase')
    app.register_blueprint(blood_bp)

    # Centralized Error Handlers
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'error': 'Bad Request', 'message': str(error)}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({'error': 'Unauthorized', 'message': str(error)}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({'error': 'Forbidden', 'message': str(error)}), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Resource Not Found', 'message': str(error)}), 404

    @app.errorhandler(500)
    def internal_server_error(error):
        return jsonify({'error': 'Internal Server Error', 'message': 'An unexpected error occurred. Please try again.'}), 500

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'platform': 'Medikiosk Smart Healthcare Access & 3D Anatomy Platform',
            'version': '1.0.0'
        }), 200

    # Ensure tables and seed data are created
    with app.app_context():
        db.create_all()
        seed_database()
        init_firebase()

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5000))
    print(f"Starting Medikiosk Backend on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)
