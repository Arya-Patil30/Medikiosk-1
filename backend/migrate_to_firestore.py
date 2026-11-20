"""
Script to synchronize SQLite database records to Cloud Firestore.
Run this script after placing your firebase-key.json in backend/.
"""
import sys
import os

# Set current dir to backend
current_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(current_dir)
sys.path.insert(0, current_dir)

from app import create_app
from services.firebase_service import is_firestore_connected, sync_sqlite_to_firestore, get_credentials_path

def main():
    print("=" * 60)
    print("  Medikiosk -> Cloud Firestore Database Migration Tool")
    print("=" * 60)
    
    key_path = get_credentials_path()
    if not key_path:
        print("[!] ERROR: Firebase service account key not found.")
        print("    Please download your private key from Firebase Console:")
        print("    Project Settings > Service accounts > Generate new private key")
        print("    and save it as: backend/firebase-key.json")
        sys.exit(1)

    print(f"[*] Found credentials: {key_path}")
    
    app = create_app()
    with app.app_context():
        connected, details = is_firestore_connected()
        if not connected:
            print(f"[!] Connection failed: {details.get('message')}")
            sys.exit(1)

        print(f"[+] Connected to Project: {details.get('project_id')}")
        print("[*] Migrating records to Cloud Firestore...")
        
        try:
            results = sync_sqlite_to_firestore()
            print("\n[+] Migration Complete! Synchronized collections:")
            for collection, count in results.items():
                print(f"    - {collection}: {count} documents")
            print("\n[OK] Cloud Firestore is ready and populated.")
        except Exception as e:
            print(f"[!] Migration encountered an error: {e}")
            sys.exit(1)

if __name__ == '__main__':
    main()
