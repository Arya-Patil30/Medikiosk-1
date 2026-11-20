# Medikiosk — Smart Healthcare Access & Medical Visualization Platform

## 🚀 Quick Start

### Requirements
- Node.js 18+, npm 9+
- Python 3.11+

### Start the Backend (Flask API)
```bash
cd backend
python -m pip install -r requirements.txt
python app.py
# → Runs on http://127.0.0.1:5000
```

### Start the Frontend (Vite + React)
```bash
cd frontend
npm install
npm run dev
# → Opens at http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## 🔑 Demo Login Credentials (1-Click on Login page)

| Role    | Email                         | Password     |
|---------|-------------------------------|--------------|
| Patient | patient@medikiosk.com         | patient123   |
| Doctor  | doctor@medikiosk.com          | doctor123    |
| Admin   | admin@medikiosk.com           | admin123     |

---

## 📂 Project Structure

```
medikiosk/
├── backend/
│   ├── app.py                  # Flask app factory
│   ├── config.py               # DB, JWT, upload config
│   ├── models.py               # SQLAlchemy models (14 tables)
│   ├── auth_helper.py          # JWT + role decorators
│   ├── requirements.txt
│   ├── medikiosk.db            # SQLite (auto-created + seeded)
│   ├── uploads/                # User uploaded lab reports
│   ├── routes/
│   │   ├── auth_routes.py      # Register, Login, Profile
│   │   ├── appointment_routes.py
│   │   ├── report_routes.py    # OCR + multilingual analysis
│   │   ├── anatomy_routes.py   # 3D organ data
│   │   ├── facility_routes.py  # Hospital/Lab/Pharmacy search
│   │   ├── scheme_routes.py    # Govt schemes + insurance
│   │   ├── assistant_routes.py # Multilingual AI chat
│   │   └── admin_routes.py     # Stats, audit logs, user mgmt
│   └── services/
│       ├── ocr_service.py      # PDF/image extraction + medical parsing
│       ├── assistant_service.py # EN/HI/MR chatbot + emergency guard
│       └── seed_data.py        # Comprehensive demo data seeder
│
└── frontend/
    ├── src/
    │   ├── App.jsx             # Router + layout + providers
    │   ├── main.jsx            # React entry point
    │   ├── index.css           # Tailwind CSS v4 + Leaflet
    │   ├── context/
    │   │   ├── AuthContext.jsx  # JWT auth state
    │   │   └── LanguageContext.jsx # EN/HI/MR translations
    │   ├── components/
    │   │   ├── Navbar.jsx      # Responsive nav + language switcher
    │   │   ├── Footer.jsx      # Emergency helplines + disclaimer
    │   │   ├── EmergencyBanner.jsx # 108/112 sticky red bar
    │   │   ├── Anatomy3DCanvas.jsx # Three.js / R3F 3D model
    │   │   ├── MapView.jsx     # OpenStreetMap / Leaflet
    │   │   └── AssistantWidget.jsx # Floating multilingual chatbot
    │   └── pages/
    │       ├── Home.jsx
    │       ├── Login.jsx
    │       ├── Register.jsx
    │       ├── PatientDashboard.jsx
    │       ├── AdminDashboard.jsx
    │       ├── Doctors.jsx
    │       ├── AnatomyExplorer.jsx
    │       ├── ReportAnalyzer.jsx
    │       ├── Facilities.jsx
    │       └── Schemes.jsx
    └── vite.config.js          # Tailwind plugin + /api proxy
```

---

## 🧪 API Endpoints Reference

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | New patient registration |
| POST | `/api/auth/login` | JWT login |
| GET | `/api/auth/me` | Current user profile |
| PUT | `/api/auth/profile` | Update patient health profile |
| GET | `/api/doctors` | Search doctors (filter by spec, location) |
| POST | `/api/appointments` | Book appointment (auth required) |
| GET | `/api/appointments` | My appointments |
| PUT | `/api/appointments/<id>/status` | Cancel / reschedule |
| POST | `/api/reports/upload` | Upload PDF/image for OCR analysis |
| GET | `/api/reports/demo-sample` | Public sample lab panel |
| GET | `/api/anatomy/organs` | All 6 organs with diseases |
| GET | `/api/anatomy/organs/<code>` | Single organ data |
| GET | `/api/facilities` | Hospitals, labs, pharmacies |
| GET | `/api/schemes` | Government health schemes |
| GET | `/api/insurance` | Insurance guide |
| POST | `/api/assistant/chat` | Multilingual chatbot |
| GET | `/api/admin/stats` | Admin: usage statistics |
| GET | `/api/admin/users` | Admin: user directory |
| PUT | `/api/admin/users/<id>/toggle-status` | Admin: activate/deactivate |
| GET | `/api/admin/audit-logs` | Admin: audit trail |
| POST | `/api/admin/facilities` | Admin: add new facility |

---

## 🌐 Feature Highlights

### 🩺 Doctor Discovery & Booking
- 8 verified specialist doctors (Cardiologist, Pulmonologist, Neurologist, etc.)
- Filter by specialization, location, district
- Real-time appointment booking with time-slot selector
- Cancel and reschedule via Patient Dashboard

### 🔬 Medical Report Analyzer
- Upload PDF or image lab reports
- Smart regex parser detects Hb, WBC, Platelets, Blood Sugar, Creatinine, Cholesterol, SGPT, TSH
- Reference ranges highlighted with colour coding (Normal / High ↑ / Low ↓)
- Multilingual plain-language summaries (EN, हिन्दी, मराठी)
- Free demo sample panel — no login required

### 🫀 Interactive 3D Human Anatomy
- Six selectable organs: Brain, Heart, Lungs, Liver, Stomach, Kidneys
- Built with React Three Fiber + Three.js
- Heartbeat pulse animation on the Heart mesh
- Front / Back view toggle, zoom, rotate, reset controls
- Educational disease info per organ in all 3 languages

### 🗺 Nearby Healthcare Facilities
- OpenStreetMap + Leaflet interactive map
- 6 verified Pune-area facilities pre-loaded
- Filter by type: hospital / clinic / diagnostic_lab / pharmacy
- PIN-code search, verified badge, Google Maps directions link

### 🏛 Government Schemes & Eligibility Wizard
- **PM-JAY (Ayushman Bharat)** — ₹5 lakh central cover
- **MJPJAY** — Maharashtra state cashless surgery cover
- **PMSMA** — Free antenatal care (9th of every month)
- **PMBJP** — 50–90% discount generic medicines
- **RBSK** — Children's corrective surgery (birth to 18)
- Interactive Eligibility Checker wizard based on ration card type
- Insurance Claim step-by-step guide (Arogya Sanjeevani, Senior Citizen)

### 🤖 Multilingual Healthcare Assistant
- English, Hindi (हिन्दी), Marathi (मराठी) chat in real-time
- Emergency keyword detection → routes to 108/112 immediately
- Medication guardrail — refuses to prescribe
- Voice input (Web Speech API — Chrome/Edge)
- Text-to-speech reply button (SpeechSynthesis API)
- Platform navigation guide (appointments, reports, anatomy, schemes)

### 🔒 Admin Dashboard
- Platform analytics with Recharts bar chart
- User directory with activate/deactivate toggle
- Chronological audit log stream
- Add new healthcare facility to directory
- Privacy guardrail — no direct patient record access

---

## 🔧 Environment Variables (Optional)

Create `backend/.env` to override defaults:

```env
SECRET_KEY=your-flask-secret-key
JWT_SECRET_KEY=your-jwt-signing-secret
DATABASE_URL=mysql+pymysql://user:password@localhost/medikiosk_db
```

Without `.env`, the app uses **SQLite** automatically (zero config).

---

## 📋 Database Tables Implemented

| Table | Purpose |
|-------|---------|
| `users` | All accounts (patient / doctor / admin) |
| `patient_profiles` | Medical history, emergency contact, address |
| `doctors` | Specialist listings with time slots |
| `doctor_specializations` | Translated specialization categories |
| `appointments` | Booked / rescheduled / cancelled visits |
| `medical_reports` | OCR output + structured parameter data |
| `healthcare_facilities` | Hospitals, clinics, labs, pharmacies |
| `healthcare_services` | Services linked to facilities |
| `government_schemes` | PM-JAY, MJPJAY, PMSMA, RBSK, PMBJP |
| `insurance_information` | Policy guide, exclusions, claim process |
| `anatomy_organs` | 6 organs with trilingual descriptions |
| `organ_diseases` | 9 disease entries across organs |
| `translations` | Extensible i18n key-value store |
| `audit_logs` | Every user action recorded |

---

## 🛡️ Safety & Compliance

- All AI responses include a mandatory medical disclaimer
- Emergency keywords trigger immediate 108/112 guidance
- Medication prescriptions are strictly blocked by the assistant
- Anatomy pages labelled as educational, not diagnostic
- Report analyzer shows "AI analysis ≠ medical consultation" banner
- Government scheme info carries official audit dates and source URLs
- Admin cannot view private patient medical records without justification
- Audit log records every significant action with IP address
