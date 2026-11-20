import os
import json
import logging
from typing import Optional, Dict, Any, Tuple
import firebase_admin
from firebase_admin import credentials, firestore

logger = logging.getLogger(__name__)

_firebase_initialized = False
_firestore_db = None

def get_credentials_path() -> Optional[str]:
    """Resolve the path to the Firebase service account JSON key."""
    env_path = os.getenv('FIREBASE_CREDENTIALS')
    current_dir = os.path.abspath(os.path.dirname(os.path.dirname(__file__))) # backend dir
    
    candidates = []
    if env_path:
        if os.path.isabs(env_path):
            candidates.append(env_path)
        else:
            candidates.append(os.path.join(current_dir, env_path))
    
    candidates.extend([
        os.path.join(current_dir, 'firebase-key.json'),
        os.path.join(current_dir, 'serviceAccountKey.json'),
        os.path.join(current_dir, 'firebase-service-account.json')
    ])
    
    for path in candidates:
        if os.path.exists(path) and os.path.isfile(path):
            return path
    return None

def init_firebase(credentials_path: Optional[str] = None) -> Tuple[bool, str]:
    """
    Initializes Firebase Admin SDK using the provided or auto-detected service account credentials.
    Returns (success: bool, message: str).
    """
    global _firebase_initialized, _firestore_db
    
    if _firebase_initialized and _firestore_db is not None:
        return True, "Firebase already initialized."

    key_path = credentials_path or get_credentials_path()
    
    if not key_path:
        msg = (
            "Firebase service account key not found. Please place your service account JSON file "
            "at backend/firebase-key.json or set FIREBASE_CREDENTIALS in your .env."
        )
        logger.info(msg)
        return False, msg

    try:
        if not firebase_admin._apps:
            cred = credentials.Certificate(key_path)
            bucket_name = os.getenv('FIREBASE_STORAGE_BUCKET')
            options = {}
            if bucket_name:
                options['storageBucket'] = bucket_name
            firebase_admin.initialize_app(cred, options)
        
        _firestore_db = firestore.client()
        _firebase_initialized = True
        logger.info(f"Firebase Admin & Cloud Firestore initialized successfully using {key_path}")
        return True, f"Firebase initialized successfully with credentials from {os.path.basename(key_path)}."
    except Exception as e:
        logger.error(f"Failed to initialize Firebase: {str(e)}", exc_info=True)
        return False, f"Failed to initialize Firebase: {str(e)}"

def get_firestore_db():
    """Returns the Firestore client instance, or None if not initialized."""
    global _firestore_db
    if _firestore_db is None:
        init_firebase()
    return _firestore_db

def is_firestore_connected() -> Tuple[bool, Dict[str, Any]]:
    """Checks whether Firestore connection is active and operational."""
    db = get_firestore_db()
    if not db:
        return False, {
            "status": "disconnected",
            "message": "Firebase service account credentials not found. Place firebase-key.json in backend/."
        }
    
    try:
        # Check by reading collections or metadata
        collections = [col.id for col in db.collections()]
        project_id = db.project
        return True, {
            "status": "connected",
            "project_id": project_id,
            "collections": collections,
            "message": "Cloud Firestore is actively connected and operational."
        }
    except Exception as e:
        return False, {
            "status": "error",
            "message": str(e)
        }

def sync_sqlite_to_firestore(app_context=None) -> Dict[str, Any]:
    """
    Migrates all current SQLite data records into Cloud Firestore collections.
    Collections created:
    - users
    - patient_profiles
    - doctors
    - facilities
    - schemes
    - anatomy_organs
    - appointments
    - medical_reports
    """
    db = get_firestore_db()
    if not db:
        raise RuntimeError("Cloud Firestore is not connected. Configure firebase-key.json first.")

    from models import (
        User, PatientProfile, Doctor, HealthcareFacility,
        GovernmentScheme, AnatomyOrgan, Appointment, MedicalReport
    )

    results = {}
    batch = db.batch()
    batch_count = 0
    MAX_BATCH_SIZE = 450

    def commit_if_needed():
        nonlocal batch, batch_count
        if batch_count >= MAX_BATCH_SIZE:
            batch.commit()
            batch = db.batch()
            batch_count = 0

    # 1. Users
    users = User.query.all()
    user_count = 0
    for u in users:
        doc_ref = db.collection('users').document(str(u.id))
        batch.set(doc_ref, u.to_dict())
        batch_count += 1
        user_count += 1
        commit_if_needed()
    results['users'] = user_count

    # 2. Patient Profiles
    profiles = PatientProfile.query.all()
    prof_count = 0
    for p in profiles:
        doc_ref = db.collection('patient_profiles').document(str(p.id))
        batch.set(doc_ref, p.to_dict())
        batch_count += 1
        prof_count += 1
        commit_if_needed()
    results['patient_profiles'] = prof_count

    # 3. Doctors
    doctors = Doctor.query.all()
    doc_count = 0
    for d in doctors:
        doc_ref = db.collection('doctors').document(str(d.id))
        batch.set(doc_ref, d.to_dict())
        batch_count += 1
        doc_count += 1
        commit_if_needed()
    results['doctors'] = doc_count

    # 4. Facilities
    facilities = HealthcareFacility.query.all()
    fac_count = 0
    for f in facilities:
        doc_ref = db.collection('facilities').document(str(f.id))
        batch.set(doc_ref, f.to_dict())
        batch_count += 1
        fac_count += 1
        commit_if_needed()
    results['facilities'] = fac_count

    # 5. Schemes
    schemes = GovernmentScheme.query.all()
    sch_count = 0
    for s in schemes:
        doc_ref = db.collection('schemes').document(str(s.id))
        batch.set(doc_ref, s.to_dict())
        batch_count += 1
        sch_count += 1
        commit_if_needed()
    results['schemes'] = sch_count

    # 6. Anatomy Organs
    organs = AnatomyOrgan.query.all()
    org_count = 0
    for o in organs:
        doc_ref = db.collection('anatomy_organs').document(str(o.id))
        batch.set(doc_ref, o.to_dict())
        batch_count += 1
        org_count += 1
        commit_if_needed()
    results['anatomy_organs'] = org_count

    # 7. Appointments
    appointments = Appointment.query.all()
    apt_count = 0
    for a in appointments:
        doc_ref = db.collection('appointments').document(str(a.id))
        batch.set(doc_ref, a.to_dict())
        batch_count += 1
        apt_count += 1
        commit_if_needed()
    results['appointments'] = apt_count

    # 8. Medical Reports
    reports = MedicalReport.query.all()
    rep_count = 0
    for r in reports:
        doc_ref = db.collection('medical_reports').document(str(r.id))
        batch.set(doc_ref, r.to_dict())
        batch_count += 1
        rep_count += 1
        commit_if_needed()
    results['medical_reports'] = rep_count

    # Commit any remaining batched writes
    if batch_count > 0:
        batch.commit()

    return results

def save_doc_to_firestore(collection_name: str, doc_id: Any, data: Dict[str, Any]) -> bool:
    """Saves or updates a document in Cloud Firestore."""
    try:
        db = get_firestore_db()
        if not db:
            return False
        doc_ref = db.collection(collection_name).document(str(doc_id))
        doc_ref.set(data)
        logger.info(f"Mirrored document to Firestore: {collection_name}/{doc_id}")
        return True
    except Exception as e:
        logger.warning(f"Could not mirror document to Firestore ({collection_name}/{doc_id}): {e}")
        return False

