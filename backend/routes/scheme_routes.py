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


@scheme_bp.route('/golden-card', methods=['GET'])
def get_golden_card_info():
    """Structured Ayushman Bharat Golden Card (PM-JAY e-Card + MJPJAY + Vaya Vandana 70+) reference."""
    return jsonify({
        'title': 'Ayushman Bharat Golden Card (PM-JAY / MJPJAY e-Card)',
        'title_hi': 'आयुष्मान भारत गोल्डन कार्ड (पीएम-जय / एमजेपीजेएवाई ई-कार्ड)',
        'title_mr': 'आयुष्मान भारत गोल्डन कार्ड (सुवर्ण आरोग्य कार्ड)',
        'coverage_limit': '₹5,00,000 Cashless / Family / Year (+₹5,00,000 Top-up for 70+ Seniors)',
        'helplines': ['14555', '1800-111-565', '155388 (MJPJAY Maharashtra)'],
        'official_portals': [
            {'label': 'NHA Beneficiary Portal (e-KYC & Download)', 'url': 'https://beneficiary.nha.gov.in'},
            {'label': 'National Health Authority (PM-JAY)', 'url': 'https://nha.gov.in'},
            {'label': 'MJPJAY Maharashtra Official Guide', 'url': 'https://www.myscheme.gov.in/schemes/mjpjay'},
            {'label': 'Maharashtra Public Health Dept', 'url': 'https://phd.maharashtra.gov.in'},
            {'label': 'ABHA 14-Digit Health ID Portal', 'url': 'https://abha.abdm.gov.in'}
        ],
        'eligibility_groups': [
            'SECC-2011 Rural & Urban listed families (no family size or age limit)',
            'Maharashtra Yellow, Orange, White, Antyodaya (AAY), and Annapurna Ration Card holders under integrated MJPJAY-PMJAY',
            'ALL Senior Citizens aged 70+ years nationwide under Ayushman Vaya Vandana (irrespective of income)',
            'ASHA, Anganwadi workers, helpers, and registered BOCW construction workers'
        ],
        'steps_to_apply': [
            {
                'step': 1,
                'title': 'Check Beneficiary Name & Eligibility',
                'desc': 'Visit beneficiary.nha.gov.in (or nearest CSC / Aaple Sarkar Seva Kendra / Hospital Ayushman Mitra Desk) and search using Aadhaar Number, Ration Card ID, or Mobile OTP.'
            },
            {
                'step': 2,
                'title': 'Complete Aadhaar e-KYC Authentication',
                'desc': 'Verify identity via Aadhaar OTP, Iris scan, or Fingerprint biometric at the kiosk or CSC operator.'
            },
            {
                'step': 3,
                'title': 'Capture Live Photo & Link Family Members',
                'desc': 'Take live webcam/mobile photo to bind family Ration Card members to the ABHA & PM-JAY Household ID.'
            },
            {
                'step': 4,
                'title': 'Download & Print Golden Card (PVC/PDF)',
                'desc': 'Once NHA/SHA verifies KYC (often instant or within 24 hrs), download the Golden Card PDF showing your ABHA Number & PM-JAY ID for cashless admission.'
            }
        ],
        'required_documents': [
            'Aadhaar Card (linked mobile number recommended for OTP)',
            'Ration Card (Yellow / Orange / Antyodaya / PHH Family ID)',
            'Registered Mobile Number for SMS verification',
            'Passport photo (if biometric station unavailable)'
        ],
        'covered_treatments': [
            'Cardiac Surgery: Coronary Angioplasty (Stent), CABG Bypass, Valve Replacement',
            'Orthopedic Trauma: Hip/Knee Replacement, Fracture Fixation Plates & Rods',
            'Renal Care: Chronic Hemodialysis, Kidney Stone Lithotripsy, Renal Transplant',
            'Neuro & Oncology: Brain Tumor Surgery, Stroke Thrombolysis, Chemotherapy & Radiation',
            'Maternity & Neonatal: Cesarean Delivery, High-Risk NICU & Congenital Heart Defects (RBSK)'
        ],
        'local_kiosk_desks': [
            'Civil Hospital Sangli — Ground Floor Ayushman Mitra & MJPJAY Wing (24x7 Helpdesk)',
            'Wanless Hospital Miraj / Sangli — Dedicated TPA & MJPJAY Cashless Desk',
            'Sub-District Hospital Tasgaon & Primary Health Centre Budhgaon — Golden Card e-KYC Referral',
            'Aaple Sarkar Seva Kendra / CSC Digital Seva Centers across Sangli & Miraj Talukas'
        ]
    }), 200
