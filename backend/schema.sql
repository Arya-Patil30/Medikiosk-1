-- ==============================================================================
-- Medikiosk: Smart Healthcare Access & Medical Visualization Platform
-- Database Schema Definition (Compatible with MySQL 8.0+ and SQLite)
-- ==============================================================================

-- 1. Users Table (Core authentication & role-based access control)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NULL,
    role VARCHAR(20) DEFAULT 'patient', -- 'patient', 'doctor', 'admin'
    language_pref VARCHAR(10) DEFAULT 'en', -- 'en', 'hi', 'mr'
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Patient Profiles (Sensitive medical demographic & emergency contact data)
CREATE TABLE IF NOT EXISTS patient_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    date_of_birth VARCHAR(20) NULL,
    gender VARCHAR(20) NULL,
    blood_group VARCHAR(10) NULL,
    emergency_contact_name VARCHAR(120) NULL,
    emergency_contact_phone VARCHAR(20) NULL,
    address VARCHAR(255) NULL,
    village_town VARCHAR(100) NULL,
    district VARCHAR(100) NULL,
    state VARCHAR(100) DEFAULT 'Maharashtra',
    pin_code VARCHAR(10) NULL,
    allergies TEXT NULL,
    chronic_conditions TEXT NULL,
    height_cm FLOAT NULL,
    weight_kg FLOAT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_patient_pin (pin_code),
    INDEX idx_patient_district (district)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Doctor Specializations (Clinical taxonomy & multilingual categories)
CREATE TABLE IF NOT EXISTS doctor_specializations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    name_hi VARCHAR(100) NULL,
    name_mr VARCHAR(100) NULL,
    description TEXT NULL,
    icon_name VARCHAR(50) DEFAULT 'Stethoscope'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Doctors (Registered medical specialists directory)
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    name VARCHAR(120) NOT NULL,
    specialization_id INT NOT NULL,
    qualification VARCHAR(120) NOT NULL,
    experience_years INT DEFAULT 1,
    hospital_affiliation VARCHAR(200) NOT NULL,
    consultation_fee INT DEFAULT 300,
    available_days VARCHAR(100) DEFAULT 'Mon, Tue, Wed, Thu, Fri, Sat',
    available_time_slots TEXT NULL, -- JSON array of slots
    rating FLOAT DEFAULT 4.8,
    review_count INT DEFAULT 24,
    location VARCHAR(120) NOT NULL,
    district VARCHAR(100) DEFAULT 'Pune',
    pin_code VARCHAR(10) NULL,
    languages_spoken VARCHAR(150) DEFAULT 'English, Hindi, Marathi',
    bio TEXT NULL,
    profile_image VARCHAR(255) NULL,
    verified BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (specialization_id) REFERENCES doctor_specializations(id),
    INDEX idx_doctors_spec (specialization_id),
    INDEX idx_doctors_location (location),
    INDEX idx_doctors_pin (pin_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Appointments (Consultation scheduling and status workflow)
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date VARCHAR(30) NOT NULL, -- YYYY-MM-DD
    time_slot VARCHAR(30) NOT NULL,
    status VARCHAR(20) DEFAULT 'booked', -- 'booked', 'rescheduled', 'cancelled', 'completed'
    symptoms_description TEXT NULL,
    notes TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_appts_patient (patient_id),
    INDEX idx_appts_doctor (doctor_id),
    INDEX idx_appts_date (appointment_date),
    INDEX idx_appts_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Medical Reports (OCR extracted parameters & plain language multilingual interpretation)
CREATE TABLE IF NOT EXISTS medical_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    report_type VARCHAR(80) DEFAULT 'General Blood Test',
    file_path VARCHAR(255) NULL,
    extracted_text MEDIUMTEXT NULL,
    structured_data JSON NULL, -- Parsed values, reference intervals, flags
    multilingual_summary JSON NULL, -- EN, HI, MR explanations
    disclaimer TEXT DEFAULT 'Educational analysis only. Automated interpretation does not replace certified physician evaluation.',
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_reports_patient (patient_id),
    INDEX idx_reports_date (uploaded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Healthcare Facilities (Hospitals, clinics, labs, pharmacies with geocoding)
CREATE TABLE IF NOT EXISTS healthcare_facilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    facility_type VARCHAR(50) NOT NULL, -- 'hospital', 'clinic', 'pharmacy', 'diagnostic_lab'
    address VARCHAR(255) NOT NULL,
    village_town VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) DEFAULT 'Maharashtra',
    pin_code VARCHAR(10) NOT NULL,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    phone VARCHAR(30) NOT NULL,
    emergency_helpline VARCHAR(30) DEFAULT '108',
    opening_hours VARCHAR(100) DEFAULT '24x7',
    verified BOOLEAN DEFAULT TRUE,
    services_summary TEXT NULL,
    source_verified_date VARCHAR(30) DEFAULT '2026-03-01',
    INDEX idx_fac_type (facility_type),
    INDEX idx_fac_pin (pin_code),
    INDEX idx_fac_district (district)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Healthcare Services (Offered by healthcare facilities)
CREATE TABLE IF NOT EXISTS healthcare_services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    facility_id INT NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NULL, -- 'Emergency', 'Radiology', 'Pathology', 'OPD', 'Surgery'
    description TEXT NULL,
    available_24x7 BOOLEAN DEFAULT FALSE,
    cost_estimate VARCHAR(50) NULL,
    FOREIGN KEY (facility_id) REFERENCES healthcare_facilities(id) ON DELETE CASCADE,
    INDEX idx_services_facility (facility_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Government Schemes (Central and State public healthcare entitlements)
CREATE TABLE IF NOT EXISTS government_schemes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_name VARCHAR(150) NOT NULL,
    scheme_name_hi VARCHAR(150) NULL,
    scheme_name_mr VARCHAR(150) NULL,
    scheme_code VARCHAR(50) NOT NULL UNIQUE,
    authority_level VARCHAR(50) DEFAULT 'Central', -- 'Central', 'State'
    state_name VARCHAR(100) DEFAULT 'All India',
    description TEXT NOT NULL,
    description_hi TEXT NULL,
    description_mr TEXT NULL,
    eligibility_criteria TEXT NOT NULL,
    key_benefits TEXT NOT NULL,
    required_documents TEXT NOT NULL,
    official_portal_url VARCHAR(255) NOT NULL,
    helpline_number VARCHAR(50) DEFAULT '14555',
    last_verified_date VARCHAR(30) DEFAULT '2026-03-01',
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_schemes_code (scheme_code),
    INDEX idx_schemes_authority (authority_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Insurance Information (Policy coverage, exclusions, cashless claims guide)
CREATE TABLE IF NOT EXISTS insurance_information (
    id INT AUTO_INCREMENT PRIMARY KEY,
    provider_name VARCHAR(120) NOT NULL,
    policy_name VARCHAR(150) NOT NULL,
    policy_type VARCHAR(80) DEFAULT 'Health Insurance',
    coverage_amount VARCHAR(50) DEFAULT 'Up to ₹5,00,000',
    key_benefits TEXT NOT NULL,
    common_exclusions TEXT NOT NULL,
    claim_process_steps TEXT NOT NULL,
    official_link VARCHAR(255) NULL,
    last_verified_date VARCHAR(30) DEFAULT '2026-03-01'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Anatomy Organs (3D anatomical coordinates & biological roles)
CREATE TABLE IF NOT EXISTS anatomy_organs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    organ_code VARCHAR(50) NOT NULL UNIQUE, -- 'brain', 'heart', 'lungs', 'liver', 'kidneys', 'stomach'
    name_en VARCHAR(80) NOT NULL,
    name_hi VARCHAR(80) NOT NULL,
    name_mr VARCHAR(80) NOT NULL,
    body_system VARCHAR(80) NOT NULL,
    location_description_en TEXT NOT NULL,
    location_description_hi TEXT NOT NULL,
    location_description_mr TEXT NOT NULL,
    primary_function_en TEXT NOT NULL,
    primary_function_hi TEXT NOT NULL,
    primary_function_mr TEXT NOT NULL,
    position_x FLOAT DEFAULT 0.0,
    position_y FLOAT DEFAULT 0.0,
    position_z FLOAT DEFAULT 0.0,
    model_type VARCHAR(50) DEFAULT 'procedural',
    INDEX idx_organs_code (organ_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Organ Diseases (Educational pathology, symptoms, causes & prevention)
CREATE TABLE IF NOT EXISTS organ_diseases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    organ_id INT NOT NULL,
    disease_name_en VARCHAR(120) NOT NULL,
    disease_name_hi VARCHAR(120) NOT NULL,
    disease_name_mr VARCHAR(120) NOT NULL,
    symptoms_en TEXT NOT NULL,
    symptoms_hi TEXT NOT NULL,
    symptoms_mr TEXT NOT NULL,
    causes_en TEXT NOT NULL,
    causes_hi TEXT NOT NULL,
    causes_mr TEXT NOT NULL,
    prevention_en TEXT NOT NULL,
    prevention_hi TEXT NOT NULL,
    prevention_mr TEXT NOT NULL,
    severity_level VARCHAR(30) DEFAULT 'moderate', -- 'mild', 'moderate', 'severe', 'critical'
    educational_disclaimer TEXT DEFAULT 'Informational guidance only. Not an official medical diagnosis. Seek in-person evaluation from a doctor.',
    FOREIGN KEY (organ_id) REFERENCES anatomy_organs(id) ON DELETE CASCADE,
    INDEX idx_diseases_organ (organ_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Translations (Dynamic UI localized strings)
CREATE TABLE IF NOT EXISTS translations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lang_code VARCHAR(10) NOT NULL, -- 'en', 'hi', 'mr'
    namespace VARCHAR(50) DEFAULT 'common',
    translation_key VARCHAR(100) NOT NULL,
    translated_text TEXT NOT NULL,
    INDEX idx_trans_lang (lang_code),
    INDEX idx_trans_key (translation_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Audit Logs (HIPAA / DISHA compliant governance and activity tracking)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    target_table VARCHAR(50) NULL,
    record_id INT NULL,
    ip_address VARCHAR(45) NULL,
    details TEXT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_time (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
