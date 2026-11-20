import os
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import pytest
from app import create_app
from models import db, BloodBank, BloodDonor, Doctor
from config import Config

class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    JWT_SECRET_KEY = 'test-secret-key-medikiosk-2026-very-secure-sha256'
    SECRET_KEY = 'test-flask-secret-2026'
    WTF_CSRF_ENABLED = False

@pytest.fixture(scope='module')
def client():
    app = create_app(TestConfig)
    with app.app_context():
        from services.seed_data import seed_database
        seed_database()
        with app.test_client() as test_client:
            yield test_client

# 1. Blood Stock retrieval across Tasgaon, Budhgaon, Sangli
def test_get_blood_stock_all(client):
    res = client.get('/api/blood/stock')
    assert res.status_code == 200
    data = res.get_json()
    assert data['total_units_found'] > 0
    assert len(data['banks']) >= 5

    locations = {b['bank']['location'] for b in data['banks']}
    assert 'Tasgaon' in locations
    assert 'Budhgaon' in locations
    assert 'Sangli' in locations
    assert 'Miraj' not in locations

def test_filter_blood_stock_by_location_tasgaon(client):
    res = client.get('/api/blood/stock?location=Tasgaon')
    assert res.status_code == 200
    data = res.get_json()
    assert len(data['banks']) >= 2
    for item in data['banks']:
        assert item['bank']['location'] == 'Tasgaon'

def test_filter_blood_stock_compatible_with(client):
    # Patient with B+ should get stock of B+, B-, O+, O-
    res = client.get('/api/blood/stock?compatible_with=B+')
    assert res.status_code == 200
    data = res.get_json()
    assert data['total_units_found'] > 0
    allowed_groups = {'B+', 'B-', 'O+', 'O-'}
    for item in data['banks']:
        for stock in item['matched_stocks']:
            assert stock['blood_group'] in allowed_groups

# 2. Blood Donors retrieval & filtering
def test_get_blood_donors_all(client):
    res = client.get('/api/blood/donors')
    assert res.status_code == 200
    data = res.get_json()
    assert data['count'] >= 12
    for donor in data['donors']:
        assert donor['location'] in ['Tasgaon', 'Budhgaon', 'Sangli']
        assert donor['location'] != 'Miraj'

def test_filter_blood_donors_by_location_budhgaon(client):
    res = client.get('/api/blood/donors?location=Budhgaon')
    assert res.status_code == 200
    data = res.get_json()
    assert data['count'] >= 2
    for donor in data['donors']:
        assert donor['location'] == 'Budhgaon'

def test_filter_blood_donors_compatible_with(client):
    # Patient with O- can only receive from O- donors
    res = client.get('/api/blood/donors?compatible_with=O-')
    assert res.status_code == 200
    data = res.get_json()
    for donor in data['donors']:
        assert donor['blood_group'] == 'O-'

# 3. ABO & Rh Biological Compatibility Calculator
def test_blood_compatibility_endpoint(client):
    # Test valid combination
    res = client.get('/api/blood/compatibility?patient=B+&father=O+&mother=B+')
    assert res.status_code == 200
    data = res.get_json()
    compat = data['compatibility']
    assert compat['patient_group'] == 'B+'
    assert 'B+' in compat['allowed_donor_groups']
    assert 'O+' in compat['allowed_donor_groups']
    assert compat['father_compatible'] is True
    assert compat['mother_compatible'] is True

    # Test incompatible father: Patient is O-, Father is A+
    res_incompat = client.get('/api/blood/compatibility?patient=O-&father=A+&mother=O-')
    assert res_incompat.status_code == 200
    compat_incompat = res_incompat.get_json()['compatibility']
    assert compat_incompat['father_compatible'] is False
    assert compat_incompat['mother_compatible'] is True

# 4. Patient & Parent Record Registration + Live Matching
def test_post_blood_request_with_parents(client):
    payload = {
        'patient_name': 'Rohan Patil',
        'patient_age': 28,
        'patient_gender': 'Male',
        'required_blood_group': 'B+',
        'component_type': 'Whole Blood',
        'units_needed': 2,
        'hospital_name': 'Sub-District Hospital, Tasgaon',
        'location': 'Tasgaon',
        'urgency': 'Emergency',
        'reason': 'Post-op trauma and acute anemia',
        'father_name': 'Sanjay Patil',
        'father_blood_group': 'O+',
        'father_phone': '+91 98220 11223',
        'father_willing_donor': True,
        'mother_name': 'Sunita Patil',
        'mother_blood_group': 'B+',
        'mother_phone': '+91 98220 44556',
        'mother_willing_donor': True,
        'contact_phone': '+91 98220 11223'
    }

    res = client.post('/api/blood/requests', json=payload)
    assert res.status_code == 201
    data = res.get_json()
    assert data['success'] is True
    assert 'request' in data
    assert data['request']['patient_name'] == 'Rohan Patil'
    assert data['request']['required_blood_group'] == 'B+'

    # Check parental compatibility assessment
    eval_parents = data['parent_compatibility']
    assert eval_parents['father_compatible'] is True
    assert eval_parents['mother_compatible'] is True

    # Check matched banks and donors in Tasgaon / regional area
    assert len(data['available_stock_matches']) > 0
    assert len(data['emergency_donors']) > 0

def test_get_blood_requests_list(client):
    res = client.get('/api/blood/requests')
    assert res.status_code == 200
    data = res.get_json()
    assert data['count'] >= 1
    req = data['requests'][0]
    assert 'patient_name' in req
    assert 'father' in req
    assert 'name' in req['father']
    assert 'mother' in req
    assert 'name' in req['mother']

# 5. Strict Regional Boundary Enforcement (Zero Miraj References)
def test_strict_regional_boundaries_no_miraj(client):
    # Blood banks
    banks = BloodBank.query.all()
    for bank in banks:
        assert 'Miraj' not in bank.location
        assert 'Miraj' not in bank.name

    # Blood donors
    donors = BloodDonor.query.all()
    for donor in donors:
        assert donor.location in ['Tasgaon', 'Budhgaon', 'Sangli']
        assert 'Miraj' not in donor.location

    # Doctors
    docs = Doctor.query.all()
    for doc in docs:
        assert doc.location in ['Tasgaon', 'Budhgaon', 'Sangli']
        assert 'Miraj' not in doc.location
