# Medikiosk REST API Specification & Developer Guide

This document details all REST API endpoints provided by the Medikiosk Flask Backend, including request parameters, authorization schemas, request bodies, and sample responses.

Base URL: `http://localhost:5000/api`

---

## 🔐 1. Authentication & User Profile (`/api/auth`)

### 1.1 Register New Account
- **Endpoint:** `POST /api/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "kavita.patil@example.com",
  "password": "securepassword123",
  "full_name": "Kavita Ramesh Patil",
  "phone": "+91 94223 11223",
  "role": "patient",
  "language_pref": "mr",
  "gender": "Female",
  "blood_group": "A+",
  "date_of_birth": "1994-06-12",
  "village_town": "Saswad",
  "district": "Pune",
  "pin_code": "412301",
  "emergency_contact_phone": "+91 94223 99887"
}
```
- **Response (201 Created):**
```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 5,
    "email": "kavita.patil@example.com",
    "full_name": "Kavita Ramesh Patil",
    "role": "patient",
    "language_pref": "mr",
    "is_active": true
  }
}
```

### 1.2 User Login
- **Endpoint:** `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "patient@medikiosk.com",
  "password": "patient123"
}
```
- **Response (200 OK):** Returns JWT access token and user profile object.

### 1.3 Current User Info
- **Endpoint:** `GET /api/auth/me`
- **Access:** Authenticated (Bearer Token)
- **Header:** `Authorization: Bearer <token>`
- **Response (200 OK):** User account details with attached patient health profile.

### 1.4 Update Patient Profile
- **Endpoint:** `PUT /api/auth/profile`
- **Access:** Authenticated (Bearer Token)
- **Request Body:** Allows updating `allergies`, `chronic_conditions`, `emergency_contact_name`, `address`, `height_cm`, `weight_kg`.

---

## 🩺 2. Doctors & Appointments (`/api`)

### 2.1 Doctor Specializations
- **Endpoint:** `GET /api/doctors/specializations` (or `/api/specializations`)
- **Access:** Public
- **Response (200 OK):** List of clinical specialties in English, Hindi, and Marathi with icon names.

### 2.2 Search Doctors Directory
- **Endpoint:** `GET /api/doctors`
- **Access:** Public
- **Query Parameters:**
  - `specialization`: Filter by specialty name (e.g. `Cardiologist`, `Pulmonologist`)
  - `specialization_id`: Filter by integer ID
  - `location`: Town or clinic area substring
  - `district`: District filter (default: `Pune`)
  - `search`: General search across name, hospital, and languages
- **Response (200 OK):**
```json
{
  "count": 8,
  "doctors": [
    {
      "id": 1,
      "name": "Dr. Rajesh Deshmukh",
      "specialization": "Cardiologist",
      "specialization_hi": "हृदय रोग विशेषज्ञ",
      "specialization_mr": "हृदयरोगतज्ज्ञ",
      "qualification": "MD (Cardiology), MBBS, DM",
      "experience_years": 14,
      "hospital_affiliation": "Sassoon General Hospital & Heart Clinic",
      "consultation_fee": 400,
      "available_days": "Mon, Wed, Fri",
      "available_time_slots": ["09:30 AM", "11:30 AM", "03:00 PM", "05:30 PM"],
      "rating": 4.9,
      "location": "Station Road",
      "district": "Pune",
      "pin_code": "411001",
      "languages_spoken": "English, Hindi, Marathi"
    }
  ]
}
```

### 2.3 Doctor Detail
- **Endpoint:** `GET /api/doctors/<doctor_id>`
- **Access:** Public

### 2.4 Book Appointment
- **Endpoint:** `POST /api/appointments`
- **Access:** Authenticated (Patient)
- **Request Body:**
```json
{
  "doctor_id": 1,
  "appointment_date": "2026-10-25",
  "time_slot": "11:30 AM",
  "symptoms_description": "Mild chest heaviness after exertion",
  "notes": "First consultation"
}
```
- **Response (201 Created):** Booked appointment with confirmation ID.

### 2.5 My Appointments
- **Endpoint:** `GET /api/appointments`
- **Access:** Authenticated (Patient / Doctor / Admin)
- **Response (200 OK):** Chronological list of user's appointments with doctor metadata and current status.

### 2.6 Reschedule or Cancel Appointment
- **Endpoint:** `PUT /api/appointments/<appointment_id>/status`
- **Access:** Authenticated (Appointment Owner or Admin)
- **Request Body:**
```json
{
  "status": "rescheduled",
  "appointment_date": "2026-10-28",
  "time_slot": "03:00 PM"
}
```

---

## 🔬 3. Medical Report Analyzer (`/api/reports`)

### 3.1 Upload & OCR Analyze Report
- **Endpoint:** `POST /api/reports/upload`
- **Access:** Dual Mode (Authenticated saves to DB; Unauthenticated runs in-memory guest mode)
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `file`: PDF or image file (PNG, JPG, JPEG, WEBP; max 16MB)
  - `title`: Report title (e.g. `Complete Blood Count`)
  - `report_type`: Category
- **Extracted Biomarkers Checked:**
  - Hemoglobin (`Hb`, `Hgb`)
  - White Blood Cells (`WBC`, `TLC`)
  - Platelet Count (`PLT`)
  - Fasting Blood Sugar (`FBS`, Glucose)
  - Serum Creatinine
  - Total Cholesterol
  - SGPT / ALT (Liver Enzyme)
  - TSH (Thyroid Stimulating Hormone)
- **Response (200 OK / 201 Created):**
```json
{
  "message": "Report processed and analyzed successfully",
  "report": {
    "title": "Complete Blood Count",
    "parameters": [
      {
        "key": "hemoglobin",
        "name": "Hemoglobin (Hb)",
        "value": 11.2,
        "unit": "g/dL",
        "reference_range": "12.0 - 16.5",
        "status": "Low",
        "flag": "low",
        "meaning": { "en": "...", "hi": "...", "mr": "..." },
        "guidance": { "en": "...", "hi": "...", "mr": "..." }
      }
    ],
    "multilingual_summary": {
      "en": "Evaluated 8 key blood biomarkers. 6 within normal range; 2 show variance...",
      "hi": "8 रक्त जांच घटकों का मूल्यांकन। 6 सामान्य हैं...",
      "mr": "८ रक्ताच्या घटकांचे मूल्यांकन..."
    },
    "disclaimer": "Educational analysis only..."
  }
}
```

### 3.2 Public Sample Lab Panel
- **Endpoint:** `GET /api/reports/demo-sample`
- **Access:** Public (Instant demo with zero login required)

### 3.3 List User Uploaded Reports
- **Endpoint:** `GET /api/reports`
- **Access:** Authenticated

---

## 🫀 4. Interactive 3D Anatomy (`/api/anatomy`)

### 4.1 List All Selectable Organs
- **Endpoint:** `GET /api/anatomy/organs`
- **Access:** Public
- **Organs Covered:**
  - `brain` (Nervous system)
  - `heart` (Cardiovascular system with pulse animation)
  - `lungs` (Respiratory system)
  - `liver` (Metabolic & digestive system)
  - `kidneys` (Renal & excretory system)
  - `stomach` (Digestive system)
- **Response (200 OK):**
```json
{
  "count": 6,
  "organs": [
    {
      "organ_code": "heart",
      "name_en": "Heart",
      "name_hi": "हृदय (दिल)",
      "name_mr": "हृदय",
      "body_system": "Cardiovascular",
      "location": { "en": "...", "hi": "...", "mr": "..." },
      "function": { "en": "...", "hi": "...", "mr": "..." },
      "coordinates": { "x": -0.15, "y": 0.9, "z": 0.18 },
      "diseases": [
        {
          "name": { "en": "Coronary Artery Disease", "hi": "...", "mr": "..." },
          "symptoms": { "en": "...", "hi": "...", "mr": "..." },
          "causes": { "en": "...", "hi": "...", "mr": "..." },
          "prevention": { "en": "...", "hi": "...", "mr": "..." },
          "severity_level": "severe"
        }
      ]
    }
  ]
}
```

### 4.2 Single Organ Detail
- **Endpoint:** `GET /api/anatomy/organs/<organ_code>`
- **Access:** Public (e.g. `/api/anatomy/organs/brain`)

---

## 🗺 5. Healthcare Facilities & Maps (`/api/facilities`)

### 5.1 Search Nearby Facilities
- **Endpoint:** `GET /api/facilities`
- **Access:** Public
- **Query Parameters:**
  - `type`: `hospital`, `clinic`, `diagnostic_lab`, `pharmacy`
  - `pin`: PIN code prefix or match (e.g. `411001`, `412205`)
  - `search`: Keyword search on facility name or address
- **Features Included:**
  - OpenStreetMap & Leaflet interactive coordinates (`latitude`, `longitude`)
  - 24x7 emergency helpline numbers
  - Jan Aushadhi generic low-cost pharmacies
  - Verified badges and last-verified audit dates

---

## 🏛 6. Government Schemes & Insurance (`/api`)

### 6.1 Search Government Healthcare Schemes
- **Endpoint:** `GET /api/schemes`
- **Access:** Public
- **Schemes Preloaded:**
  - **PM-JAY (Ayushman Bharat)** — ₹5,00,000 cashless family floater
  - **MJPJAY (Mahatma Jyotirao Phule Jan Arogya Yojana)** — Maharashtra state surgical cover
  - **PMSMA (Pradhan Mantri Surakshit Matritva Abhiyan)** — Free antenatal care
  - **PMBJP (Jan Aushadhi Scheme)** — 50–90% discounted generic medicines
  - **RBSK (Rashtriya Bal Swasthya Karyakram)** — Child screening and surgical intervention
- **Query Parameters:**
  - `authority`: `Central`, `State`, `All`
  - `search`: Keyword filter

### 6.2 Insurance Policies & Cashless Claim Process
- **Endpoint:** `GET /api/insurance`
- **Access:** Public
- **Response (200 OK):** Policy coverage benefits, exclusions, and step-by-step claim settlement instructions.

---

## 🤖 7. Multilingual Health Assistant (`/api/assistant`)

### 7.1 Interactive Chatbot Query
- **Endpoint:** `POST /api/assistant/chat`
- **Access:** Public
- **Request Body:**
```json
{
  "message": "सीने में बहुत तेज दर्द हो रहा है",
  "language": "hi",
  "user_name": "Ramesh"
}
```
- **Guardrails Implemented:**
  1. **Emergency Trigger Detection:** Detects chest pain, difficulty breathing, stroke, snakebite, unconsciousness. Instantly returns emergency alert with 108/112 ambulance numbers and `/facilities` action link.
  2. **Medication Prescription Refusal:** Refuses to suggest drug brands or dosages; safely redirects to licensed doctors.
  3. **Platform Navigation:** Guides users to 3D anatomy, lab reports, appointments, and government schemes in English, Hindi, and Marathi.
  4. **Voice & Speech:** Fully compatible with browser Web Speech API (speech recognition and SpeechSynthesis).

---

## 🔒 8. Administration Portal (`/api/admin`)

*All `/api/admin/*` endpoints strictly require JWT token with `role: "admin"`.*

### 8.1 System Statistics
- **Endpoint:** `GET /api/admin/stats`
- **Response (200 OK):** Aggregated metrics on users, doctors, appointments, facilities, reports, and schemes, plus 15 most recent audit logs.

### 8.2 User Directory
- **Endpoint:** `GET /api/admin/users`
- **Response (200 OK):** Directory of registered users with role and status. Note: Patient private diagnosis records remain protected.

### 8.3 Toggle User Status
- **Endpoint:** `PUT /api/admin/users/<user_id>/toggle-status`
- **Response (200 OK):** Activates or suspends user login.

### 8.4 Audit Log Stream
- **Endpoint:** `GET /api/admin/audit-logs?page=1&limit=50`
- **Response (200 OK):** Paginated chronological audit logs for HIPAA/DISHA compliance.

### 8.5 Facility Management
- **Endpoints:**
  - `POST /api/admin/facilities` — Add new hospital/clinic/lab/pharmacy
  - `PUT /api/admin/facilities/<id>` — Update facility record
  - `DELETE /api/admin/facilities/<id>` — Delete facility

### 8.6 Government Scheme Management
- **Endpoints:**
  - `POST /api/admin/schemes` — Add new health scheme
  - `PUT /api/admin/schemes/<id>` — Update benefits/criteria
  - `DELETE /api/admin/schemes/<id>` — Deactivate scheme

### 8.7 Doctor Directory Management
- **Endpoint:** `POST /api/admin/doctors` — Register specialist doctor

---

## 🏥 9. Health Check (`/api/health`)
- **Endpoint:** `GET /api/health`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "platform": "Medikiosk Smart Healthcare Access & 3D Anatomy Platform",
  "status": "healthy",
  "version": "1.0.0"
}
```
