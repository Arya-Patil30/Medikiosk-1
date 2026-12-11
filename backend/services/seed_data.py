import json
from models import (
    db, User, PatientProfile, DoctorSpecialization, Doctor,
    HealthcareFacility, HealthcareService, GovernmentScheme,
    InsuranceInfo, AnatomyOrgan, OrganDisease,
    BloodBank, BloodStock, BloodDonor, BloodRequest
)

def seed_database():
    # Only seed if users table is empty
    if User.query.first():
        print("Database already contains data. Ensuring doctor link and enrolled patient records...")
        ensure_doctor_and_enrolled_data()
        return

    print("Seeding database with comprehensive healthcare data...")

    # 1. Users
    admin = User(
        email='admin@medikiosk.com',
        full_name='Dr. Sneha Kulkarni (Administrator)',
        phone='+91 98220 12345',
        role='admin',
        language_pref='en'
    )
    admin.set_password('admin123')

    doctor_user = User(
        email='doctor@medikiosk.com',
        full_name='Dr. Rajesh Deshmukh, MD',
        phone='+91 98221 23456',
        role='doctor',
        language_pref='mr'
    )
    doctor_user.set_password('doctor123')

    patient_user = User(
        email='patient@medikiosk.com',
        full_name='Ramesh Tukaram Patil',
        phone='+91 94223 34567',
        role='patient',
        language_pref='mr'
    )
    patient_user.set_password('patient123')

    patient2 = User(
        email='anita.sharma@example.com',
        full_name='Anita Sharma',
        phone='+91 98901 45678',
        role='patient',
        language_pref='hi'
    )
    patient2.set_password('patient123')

    db.session.add_all([admin, doctor_user, patient_user, patient2])
    db.session.commit()

    # Patient Profile
    profile1 = PatientProfile(
        user_id=patient_user.id,
        date_of_birth='1982-08-15',
        gender='Male',
        blood_group='O+',
        emergency_contact_name='Savitri Patil (Wife)',
        emergency_contact_phone='+91 94223 34568',
        address='Plot 14, Near Ganpati Temple, Gaonbhag',
        village_town='Sangli',
        district='Sangli',
        state='Maharashtra',
        pin_code='416416',
        allergies='Penicillin, Sulfa drugs',
        chronic_conditions='Mild Hypertension',
        height_cm=172.0,
        weight_kg=71.5
    )

    profile2 = PatientProfile(
        user_id=patient2.id,
        date_of_birth='1991-03-22',
        gender='Female',
        blood_group='B+',
        emergency_contact_name='Vikas Jadhav (Brother)',
        emergency_contact_phone='+91 98901 45679',
        address='House 32, Station Road',
        village_town='Tasgaon',
        district='Sangli',
        state='Maharashtra',
        pin_code='416312',
        allergies='None known',
        chronic_conditions='None',
        height_cm=160.0,
        weight_kg=58.0
    )

    db.session.add_all([profile1, profile2])
    db.session.commit()

    # 2. Doctor Specializations
    specs = [
        DoctorSpecialization(name='General Physician', name_hi='सामान्य चिकित्सक', name_mr='सर्वसाधारण फिजिशियन', description='Primary care, fevers, infections, chronic disease triage', icon_name='Stethoscope'),
        DoctorSpecialization(name='Cardiologist', name_hi='हृदय रोग विशेषज्ञ', name_mr='हृदयरोगतज्ज्ञ', description='Heart conditions, blood pressure, ECG/ECHO, cardiac care', icon_name='HeartPulse'),
        DoctorSpecialization(name='Pulmonologist', name_hi='श्वसन एवं फेफड़ा रोग विशेषज्ञ', name_mr='श्वसन व फुफ्फुसरोगतज्ज्ञ', description='Asthma, respiratory issues, chronic cough, pneumonia, COPD', icon_name='Wind'),
        DoctorSpecialization(name='Neurologist', name_hi='न्यूरोलॉजिस्ट (मस्तिष्क रोग विशेषज्ञ)', name_mr='मेंदू व मज्जारोगतज्ज्ञ', description='Stroke rehabilitation, epilepsy, headaches, nerve disorders', icon_name='Brain'),
        DoctorSpecialization(name='Gastroenterologist', name_hi='पेट एवं यकृत रोग विशेषज्ञ', name_mr='पोट व यकृतविकारतज्ज्ञ', description='Digestive tract, liver disorders, fatty liver, acid reflux', icon_name='Utensils'),
        DoctorSpecialization(name='Nephrologist', name_hi='गुर्दा (किडनी) रोग विशेषज्ञ', name_mr='मूत्रपिंड (किडनी) विकारतज्ज्ञ', description='Kidney diseases, dialysis consultation, stone management', icon_name='Activity'),
        DoctorSpecialization(name='Orthopedic Surgeon', name_hi='अस्थि एवं जोड़ रोग विशेषज्ञ', name_mr='अस्थिरोग व सांधेतज्ज्ञ', description='Bone fractures, joint pain, osteoarthritis, spine care', icon_name='Bone'),
        DoctorSpecialization(name='General Surgeon', name_hi='शल्य चिकित्सक (सर्जन)', name_mr='शस्त्रक्रिया तज्ज्ञ (सर्जन)', description='Laparoscopic surgery, appendicitis, gallstones, hernia repair', icon_name='Scissors'),
        DoctorSpecialization(name='Pediatrician', name_hi='शिशु एवं बाल रोग विशेषज्ञ', name_mr='बालरोगतज्ज्ञ', description='Child care, vaccination, developmental assessments', icon_name='Baby'),
        DoctorSpecialization(name='Radiologist', name_hi='रेडियोलॉजिस्ट (एक्स-रे एवं इमेजिंग विशेषज्ञ)', name_mr='रेडिऑलॉजिस्ट (इमेजिंग तज्ज्ञ)', description='X-Ray, MRI, CT scan, and Ultrasound interpretation', icon_name='Eye'),
        DoctorSpecialization(name='Diabetologist', name_hi='मधुमेह रोग विशेषज्ञ', name_mr='मधुमेहतज्ज्ञ', description='Blood sugar control, HbA1c optimization, endocrine care', icon_name='Sparkles'),
        DoctorSpecialization(name='Dermatologist', name_hi='त्वचा रोग विशेषज्ञ', name_mr='त्वचारोगतज्ज्ञ', description='Skin diseases, allergies, infections, hair & nail care', icon_name='Shield')
    ]
    db.session.add_all(specs)
    db.session.commit()

    # 3. Doctors - Focused on Sangli, Tasgaon, Budhgaon, and nearby Miraj
    spec_map = {s.name: s.id for s in DoctorSpecialization.query.all()}

    doctors_data = [
        # --- SANGLI REGION ---
        Doctor(
            name='Dr. Anant S. Kulkarni',
            specialization_id=spec_map['Cardiologist'],
            qualification='MBBS, MD (Medicine), DM (Cardiology)',
            experience_years=17,
            hospital_affiliation='Bharati Hospital & Research Centre, Wanlesswadi',
            consultation_fee=500,
            available_days='Mon, Wed, Fri, Sat',
            available_time_slots=json.dumps(['09:30 AM', '11:00 AM', '02:30 PM', '05:00 PM', '06:30 PM']),
            rating=4.9,
            review_count=192,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Senior Interventional Cardiologist in Sangli region. Expert in coronary angiography, acute myocardial infarction (STEMI) triage, echocardiography, and preventive cardiology.',
            verified=True
        ),
        Doctor(
            name='Dr. Snehal P. Patil',
            specialization_id=spec_map['Orthopedic Surgeon'],
            qualification='MBBS, MS (Orthopaedics), DNB (Orthopaedics)',
            experience_years=15,
            hospital_affiliation='Apex Super Speciality Hospital & Trauma Care',
            consultation_fee=500,
            available_days='Mon, Tue, Thu, Fri, Sat',
            available_time_slots=json.dumps(['10:00 AM', '11:30 AM', '04:00 PM', '06:30 PM']),
            rating=4.9,
            review_count=215,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Leading Orthopedic Surgeon in South Shivaji Nagar, Sangli. Specializes in fracture trauma fixation, knee/hip osteoarthritis joint preservation, and spinal disc management.',
            verified=True
        ),
        Doctor(
            name='Dr. Pravin R. Deshmukh',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, MD (General Medicine)',
            experience_years=18,
            hospital_affiliation='Civil Hospital Sangli (Government District Hospital)',
            consultation_fee=200,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '10:30 AM', '12:00 PM', '03:00 PM', '05:00 PM']),
            rating=4.8,
            review_count=340,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Head Physician at Civil Hospital Sangli. Extensive experience in acute infections, dengue, chronic diabetes, hypertension triage, and multisystem disease management.',
            verified=True
        ),
        Doctor(
            name='Dr. Rajesh V. Kadam',
            specialization_id=spec_map['Pulmonologist'],
            qualification='MBBS, MD (Pulmonary Medicine), FCCP',
            experience_years=14,
            hospital_affiliation='Sangli Chest Clinic & Bharati Hospital',
            consultation_fee=450,
            available_days='Mon, Wed, Fri',
            available_time_slots=json.dumps(['10:00 AM', '12:00 PM', '04:00 PM', '06:00 PM']),
            rating=4.8,
            review_count=138,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Senior Chest Physician on Sangli-Miraj Road. Specializes in bacterial/viral pneumonia, asthma, allergic bronchitis, pleurisy, and COPD pulmonary rehabilitation.',
            verified=True
        ),
        Doctor(
            name='Dr. Mahesh A. Shinde',
            specialization_id=spec_map['General Surgeon'],
            qualification='MBBS, MS (General Surgery), FMAS (Laparoscopy)',
            experience_years=16,
            hospital_affiliation='Lotus Hospital & Trauma Center, Sangli',
            consultation_fee=500,
            available_days='Mon, Tue, Thu, Sat',
            available_time_slots=json.dumps(['10:30 AM', '01:00 PM', '05:00 PM', '07:00 PM']),
            rating=4.9,
            review_count=176,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Renowned Laparoscopic General Surgeon in Sangli. Expert in urgent appendectomy, cholecystectomy for gallstones, abdominal trauma, and hernia repair.',
            verified=True
        ),
        Doctor(
            name='Dr. Amit S. Vaze',
            specialization_id=spec_map['Gastroenterologist'],
            qualification='MBBS, MD, DM (Gastroenterology)',
            experience_years=13,
            hospital_affiliation='Vaze Digestive & Liver Hospital, Sangli',
            consultation_fee=600,
            available_days='Tue, Thu, Sat',
            available_time_slots=json.dumps(['11:00 AM', '01:00 PM', '04:30 PM', '06:30 PM']),
            rating=4.8,
            review_count=155,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, English, Hindi',
            bio='Specialist in hepatic steatosis (fatty liver), hepatitis, GERD, diagnostic endoscopy, and biliary tract disorders.',
            verified=True
        ),
        Doctor(
            name='Dr. Sachin Ghorpade',
            specialization_id=spec_map['Nephrologist'],
            qualification='MBBS, MD (Medicine), DM (Nephrology)',
            experience_years=15,
            hospital_affiliation='Wanless Specialty Hospital, Sangli East',
            consultation_fee=600,
            available_days='Mon, Wed, Fri',
            available_time_slots=json.dumps(['09:30 AM', '11:30 AM', '03:00 PM', '05:00 PM']),
            rating=4.9,
            review_count=168,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, English, Hindi',
            bio='Consultant Nephrologist in Sangli. Expert in acute kidney injury, chronic renal disease, kidney stone medical management, and hemodialysis.',
            verified=True
        ),
        Doctor(
            name='Dr. Sunita Kulkarni',
            specialization_id=spec_map['Radiologist'],
            qualification='MBBS, MD (Radiodiagnosis)',
            experience_years=14,
            hospital_affiliation='Sangli Diagnostic & Imaging Centre, Gaonbhag',
            consultation_fee=400,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '11:00 AM', '02:00 PM', '04:30 PM']),
            rating=4.8,
            review_count=145,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Consultant Radiologist specializing in Digital X-Ray, High-Resolution CT, 1.5T MRI, and Color Doppler Ultrasound imaging.',
            verified=True
        ),
        Doctor(
            name='Dr. Vidya Joshi',
            specialization_id=spec_map['Pediatrician'],
            qualification='MBBS, DCH, MD (Pediatrics)',
            experience_years=12,
            hospital_affiliation='Apple Saraswati Children Hospital, Sangli',
            consultation_fee=400,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:30 AM', '11:30 AM', '04:30 PM', '06:30 PM']),
            rating=4.9,
            review_count=210,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Pediatric specialist caring for newborn health, pediatric infections, childhood respiratory illnesses, and routine growth monitoring.',
            verified=True
        ),
        Doctor(
            name='Dr. Neha Deshpande',
            specialization_id=spec_map['Dermatologist'],
            qualification='MBBS, MD (Dermatology, Venereology & Leprosy)',
            experience_years=11,
            hospital_affiliation='Sangli Skin & Laser Care, High School Road',
            consultation_fee=400,
            available_days='Mon, Wed, Fri, Sat',
            available_time_slots=json.dumps(['10:00 AM', '12:00 PM', '05:00 PM', '07:00 PM']),
            rating=4.8,
            review_count=180,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Consultant Dermatologist treating skin allergies, dermatitis, eczema, fungal infections, and autoimmune dermatological conditions.',
            verified=True
        ),
        Doctor(
            name='Dr. Kavita S. Kulkarni',
            specialization_id=spec_map['Diabetologist'],
            qualification='MBBS, MD (Medicine), Fellowship in Diabetology',
            experience_years=14,
            hospital_affiliation='Kulkarni Diabetes & Endocrine Care Hospital, Sangli',
            consultation_fee=450,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '11:00 AM', '04:00 PM', '06:30 PM']),
            rating=4.9,
            review_count=230,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Senior Diabetologist and Metabolic Physician specializing in Type 2 Diabetes, HbA1c optimization, diabetic ketoacidosis prevention, and insulin therapy.',
            verified=True
        ),
        Doctor(
            name='Dr. Siddharth Patwardhan',
            specialization_id=spec_map['Neurologist'],
            qualification='MBBS, MD (Medicine), DM (Neurology)',
            experience_years=15,
            hospital_affiliation='Apex Super Speciality Hospital & Stroke Center, Sangli',
            consultation_fee=650,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['10:00 AM', '12:00 PM', '03:30 PM', '06:00 PM']),
            rating=4.9,
            review_count=184,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Consultant Neurologist and Acute Stroke Specialist in Sangli. Treats ischemic stroke, peripheral neuropathy, thyroid-neurological disorders, and epilepsy.',
            verified=True
        ),

        # --- TASGAON REGION ---
        Doctor(
            name='Dr. Ramesh Thorat',
            specialization_id=spec_map['Orthopedic Surgeon'],
            qualification='MBBS, MS (Orthopaedics)',
            experience_years=16,
            hospital_affiliation='Patil & Thorat Orthopedic Hospital, Station Road',
            consultation_fee=350,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:30 AM', '11:30 AM', '03:30 PM', '06:00 PM']),
            rating=4.9,
            review_count=245,
            location='Tasgaon',
            district='Sangli',
            pin_code='416312',
            languages_spoken='Marathi, Hindi, English',
            bio='Prominent Orthopedic Specialist in Tasgaon. Expert in bone fracture reduction, plaster casting, joint arthritis pain relief, and spine care.',
            verified=True
        ),
        Doctor(
            name='Dr. Suhasini Jadhav',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, MD (General Medicine)',
            experience_years=14,
            hospital_affiliation='Shree Multispeciality Hospital & ICU, Near Bus Stand',
            consultation_fee=350,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '11:00 AM', '04:00 PM', '06:30 PM']),
            rating=4.8,
            review_count=210,
            location='Tasgaon',
            district='Sangli',
            pin_code='416312',
            languages_spoken='Marathi, Hindi, English',
            bio='Senior Consultant Physician in Tasgaon taluka. Treats chronic diabetes, seasonal fevers, respiratory infections, and cardiovascular risk factors.',
            verified=True
        ),
        Doctor(
            name='Dr. Sanjay Khot',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, PGDGM',
            experience_years=20,
            hospital_affiliation='Sub-District Government Hospital, Tasgaon',
            consultation_fee=100,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '10:30 AM', '12:00 PM', '02:30 PM', '04:30 PM']),
            rating=4.7,
            review_count=380,
            location='Tasgaon',
            district='Sangli',
            pin_code='416312',
            languages_spoken='Marathi, Hindi',
            bio='Medical Superintendent and dedicated clinician at Tasgaon Sub-District Hospital, providing accessible government healthcare and emergency triage.',
            verified=True
        ),
        Doctor(
            name='Dr. Amol Shinde',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, DNB (Family Medicine)',
            experience_years=10,
            hospital_affiliation='Sanjeevani Clinic & Emergency Care, Tasgaon',
            consultation_fee=250,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['08:30 AM', '10:30 AM', '05:00 PM', '08:00 PM']),
            rating=4.8,
            review_count=165,
            location='Tasgaon',
            district='Sangli',
            pin_code='416312',
            languages_spoken='Marathi, Hindi, English',
            bio='Family physician managing adult preventive medicine, diabetes monitoring, routine ECG screening, and rural emergency first aid.',
            verified=True
        ),

        # --- BUDHGAON REGION ---
        Doctor(
            name='Dr. Deepak S. Mane',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS (Medical Officer)',
            experience_years=12,
            hospital_affiliation='Primary Health Center (PHC), Budhgaon',
            consultation_fee=50,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '10:30 AM', '12:00 PM', '03:00 PM']),
            rating=4.9,
            review_count=290,
            location='Budhgaon',
            district='Sangli',
            pin_code='416304',
            languages_spoken='Marathi, Hindi',
            bio='Government Medical Officer at Primary Health Center Budhgaon. Provides rural primary healthcare, maternal health, immunization, and emergency snakebite management.',
            verified=True
        ),
        Doctor(
            name='Dr. Rohini Kadam',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, DGO (Family Health & Antenatal Care)',
            experience_years=15,
            hospital_affiliation='Dr. Patangrao Kadam Rural Health Clinic, Budhgaon',
            consultation_fee=150,
            available_days='Mon, Tue, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:30 AM', '11:30 AM', '04:00 PM', '06:00 PM']),
            rating=4.8,
            review_count=195,
            location='Budhgaon',
            district='Sangli',
            pin_code='416304',
            languages_spoken='Marathi, Hindi',
            bio='Dedicated community doctor in Budhgaon focusing on women and family health, general medical illnesses, hypertension, and preventive nutrition.',
            verified=True
        ),
        Doctor(
            name='Dr. Vikas Nalawade',
            specialization_id=spec_map['General Physician'],
            qualification='MBBS, Consulting Family Physician',
            experience_years=14,
            hospital_affiliation='Dhanwantari Clinic & Day Care, Main Market Road, Budhgaon',
            consultation_fee=200,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['08:30 AM', '10:30 AM', '05:00 PM', '07:30 PM']),
            rating=4.8,
            review_count=178,
            location='Budhgaon',
            district='Sangli',
            pin_code='416304',
            languages_spoken='Marathi, Hindi, English',
            bio='Trusted family physician in Budhgaon treating daily infections, chronic blood sugar management, minor suturing, and referral triage to Sangli specialty hospitals.',
            verified=True
        )
    ]
    db.session.add_all(doctors_data)
    db.session.commit()

    # 4. Interactive 3D Anatomy Organs & Educational Diseases
    organs_data = [
        AnatomyOrgan(
            organ_code='brain',
            name_en='Brain',
            name_hi='मस्तिष्क (दिमाग)',
            name_mr='मेंदू',
            body_system='Nervous System',
            location_description_en='Located inside the cranial cavity of the skull, protected by the cerebrospinal fluid and blood-brain barrier.',
            location_description_hi='खोपड़ी की कपाल गुहा (क्रेनियल कैविटी) के अंदर स्थित, सेरेब्रोस्पाइनल द्रव द्वारा संरक्षित।',
            location_description_mr='कवटीच्या आत मेंदूच्या आवरणाने व सेरेब्रोस्पाइनल द्रवाने सुरक्षित ठेवलेला मुख्य नियंत्रण अवयव.',
            primary_function_en='Serves as the command centre of the nervous system, controlling thoughts, voluntary movement, sensory perception, heartbeat, speech, and emotion.',
            primary_function_hi='तंत्रिका तंत्र का केंद्रीय नियंत्रण कक्ष, जो विचार, याददाश्त, गति, वाणी और शारीरिक संतुलन को नियंत्रित करता है।',
            primary_function_mr='विचार, स्मरणशक्ती, हालचाली, भावना आणि संपूर्ण शरीराच्या संवेदनांचे नियमन करणारा मुख्य अवयव.',
            position_x=0.0,
            position_y=2.1,
            position_z=0.0
        ),
        AnatomyOrgan(
            organ_code='heart',
            name_en='Heart',
            name_hi='हृदय (दिल)',
            name_mr='हृदय',
            body_system='Circulatory System',
            location_description_en='Located in the chest (mediastinum) slightly to the left of the sternum, between both lungs.',
            location_description_hi='छाती के मध्य भाग में दोनों फेफड़ों के बीच, उरोस्थि (स्टर्नम) के थोड़ा बाईं ओर स्थित।',
            location_description_mr='छातीच्या मध्यभागी, डाव्या बाजूला किंचित झुकलेला, दोन्ही फुफ्फुसांच्या मधे स्थित स्नायूमय अवयव.',
            primary_function_en='Pumps oxygen-rich blood through arteries to nourish bodily tissues and returns deoxygenated blood to the lungs.',
            primary_function_hi='ऑक्सीजन युक्त रक्त को पूरे शरीर में धमनियों के माध्यम से पंप करना और अशुद्ध रक्त को फेफड़ों तक भेजना।',
            primary_function_mr='ऑक्सिजनयुक्त रक्त संपूर्ण शरीराला पुरवणे आणि अशुद्ध रक्त शुद्धीकरणासाठी फुफ्फुसांकडे पाठवणे.',
            position_x=-0.2,
            position_y=1.0,
            position_z=0.2
        ),
        AnatomyOrgan(
            organ_code='lungs',
            name_en='Lungs',
            name_hi='फेफड़े',
            name_mr='फुफ्फुसे',
            body_system='Respiratory System',
            location_description_en='Pair of spongy, cone-shaped organs occupying the majority of the thoracic cavity on either side of the heart.',
            location_description_hi='छाती की गुहा में हृदय के दोनों ओर स्थित स्पंज जैसे दो शंकु के आकार के अंग।',
            location_description_mr='छातीच्या पिंजऱ्यात हृदयाच्या दोन्ही बाजूंना पसरलेले दोन स्पंजासारखे श्वसन अवयव.',
            primary_function_en='Facilitates gas exchange: draws oxygen into the bloodstream upon inhalation and expels carbon dioxide upon exhalation.',
            primary_function_hi='गैसों का आदान-प्रदान: सांस लेने पर रक्त में ऑक्सीजन मिलाना और कार्बन डाइऑक्साइड को बाहर निकालना।',
            primary_function_mr='श्वासाद्वारे हवेतील ऑक्सिजन रक्तात मिसळणे आणि चयापचयातील कार्बन डायऑक्साइड शरीराबाहेर टाकणे.',
            position_x=0.0,
            position_y=1.05,
            position_z=0.0
        ),
        AnatomyOrgan(
            organ_code='liver',
            name_en='Liver',
            name_hi='यकृत (लिवर/जिगर)',
            name_mr='यकृत (लिव्हर)',
            body_system='Digestive / Metabolic System',
            location_description_en='Located in the upper right quadrant of the abdominal cavity, directly underneath the diaphragm and above the stomach.',
            location_description_hi='पेट के ऊपरी दाहिने हिस्से में, डायाफ्राम के ठीक नीचे और पेट के ऊपर स्थित।',
            location_description_mr='पोटाच्या उजव्या वरच्या भागात, बरगड्यांच्या खाली आणि जठराच्या वर असलेला सर्वात मोठा अंतर्गत अवयव.',
            primary_function_en='Filters toxins from the blood, produces bile for fat digestion, synthesizes essential blood clotting proteins, and stores glycogen.',
            primary_function_hi='रक्त से विषाक्त पदार्थों को निकालना, पित्त का उत्पादन, प्रोटीन संश्लेषण और ऊर्जा का भंडारण करना।',
            primary_function_mr='रक्तातील विषारी घटक गाळणे, पचनासाठी पित्तरस तयार करणे, रक्त गोठवणारे घटक निर्माण करणे आणि ऊर्जा साठवणे.',
            position_x=0.45,
            position_y=0.45,
            position_z=0.1
        ),
        AnatomyOrgan(
            organ_code='stomach',
            name_en='Stomach',
            name_hi='आमाशय (पेट)',
            name_mr='जठर (पोट)',
            body_system='Digestive System',
            location_description_en='J-shaped muscular sac located on the left side of the upper abdomen, below the esophagus and liver.',
            location_description_hi='ऊपरी पेट के बाईं ओर स्थित जे-आकार की मांसपेशीय थैली, अन्नप्रणाली के नीचे।',
            location_description_mr='पोटाच्या डाव्या बाजूला, अन्ननलिकेच्या टोकाशी असलेली ‘J’ आकाराची स्नायूंची पिशवी.',
            primary_function_en='Secretes gastric acid and digestive enzymes to break down food boluses into semi-liquid chyme before passing to the intestine.',
            primary_function_hi='पाचक रस और हाइड्रोक्लोरिक एसिड स्रावित करके भोजन का मंथन और पाचन शुरू करना।',
            primary_function_mr='अन्नाचे बारीक कणांमध्ये विघटन करणे, पाचक आम्ल तयार करून जंतूंचा नाश करणे आणि प्राथमिक पचन घडवणे.',
            position_x=-0.35,
            position_y=0.35,
            position_z=0.15
        ),
        AnatomyOrgan(
            organ_code='kidneys',
            name_en='Kidneys',
            name_hi='वृक्क (गुर्दे / किडनी)',
            name_mr='मूत्रपिंड (किडनी)',
            body_system='Urinary System',
            location_description_en='Pair of bean-shaped organs positioned against the back wall of the abdomen, retroperitoneally at rib level T12-L3.',
            location_description_hi='पेट के पिछले हिस्से में रीढ़ की हड्डी के दोनों तरफ स्थित दो बीन (सेम) के आकार के अंग।',
            location_description_mr='पाठीच्या कण्याच्या दोन्ही बाजूला, कमरेच्या थोडे वर वसलेले घेवड्याच्या आकाराचे दोन अवयव.',
            primary_function_en='Filters metabolic waste (urea, creatinine) and excess water from blood to produce urine, regulates blood pressure, and manages electrolyte balance.',
            primary_function_hi='रक्त से अपशिष्ट और अतिरिक्त तरल को छानकर मूत्र बनाना, रक्तचाप और इलेक्ट्रोलाइट्स को संतुलित रखना।',
            primary_function_mr='रक्तातील अशुद्ध घटक व युरिया गाळून लघवीवाटे बाहेर काढणे, शरीरातील पाणी व क्षारांचे प्रमाण नियंत्रित ठेवणे.',
            position_x=0.0,
            position_y=0.1,
            position_z=-0.2
        ),
        AnatomyOrgan(
            organ_code='bones',
            name_en='Skeletal System & Bones',
            name_hi='कंकाल तंत्र एवं हड्डियां',
            name_mr='अस्थिसंस्था व हाडे',
            body_system='Musculoskeletal System',
            location_description_en='The internal structural framework spanning the skull, vertebral spine, ribcage, pelvis, and limbs.',
            location_description_hi='पूरे शरीर में फैली 206 हड्डियों का ढांचा जो अंगों की रक्षा करता है और गति प्रदान करता है।',
            location_description_mr='कवटी, मणका, छातीचा पिंजरा, कंबर व हात-पायांची हाडे यांचा मिळून बनलेला शरीराचा मुख्य सांगाडा.',
            primary_function_en='Provides structural support, protects delicate organs (brain, heart, lungs), enables locomotion, and manufactures blood cells inside marrow.',
            primary_function_hi='शरीर को सहारा और आकार देना, महत्वपूर्ण अंगों की सुरक्षा और अस्थि मज्जा में रक्त कोशिकाओं का निर्माण।',
            primary_function_mr='शरीराला आधार व आकार देणे, महत्त्वाच्या अवयवांचे संरक्षण करणे आणि अस्थिमज्जेमध्ये रक्तपेशींची निर्मिती करणे.',
            position_x=0.0,
            position_y=-0.2,
            position_z=0.0
        ),
        AnatomyOrgan(
            organ_code='pancreas',
            name_en='Pancreas',
            name_hi='अग्न्याशय (पैंक्रियाज)',
            name_mr='स्वादुपिंड (पॅनक्रियाज)',
            body_system='Endocrine & Digestive System',
            location_description_en='Oblong organ located transversely across the back of the abdomen, behind the stomach.',
            location_description_hi='पेट के पीछे स्थित ग्रंथि जो इंसुलिन और पाचक एंजाइम बनाती है।',
            location_description_mr='जठराच्या मागे वसलेली महत्त्वाची ग्रंथी जी इन्सुलिन संप्रेरक व पाचक रस तयार करते.',
            primary_function_en='Secretes endocrine hormones (insulin, glucagon) for blood glucose regulation and exocrine digestive enzymes into the duodenum.',
            primary_function_hi='रक्त शर्करा (शुगर) नियंत्रित करने के लिए इंसुलिन बनाना और भोजन पचाने वाले एंजाइम का स्राव करना।',
            primary_function_mr='रक्तातील साखरेचे प्रमाण नियंत्रित करण्यासाठी इन्सुलिन तयार करणे आणि पचनासाठी पाचक रस पुरवणे.',
            position_x=0.1,
            position_y=0.25,
            position_z=0.05
        ),
        AnatomyOrgan(
            organ_code='intestines',
            name_en='Intestines (Small & Large Bowel)',
            name_hi='आंतें (छोटी एवं बड़ी आंत)',
            name_mr='आतडी (लहान व मोठे आतडे)',
            body_system='Digestive System',
            location_description_en='Continuous digestive tube situated within the central and lower abdominal and pelvic cavities.',
            location_description_hi='पेट के निचले हिस्से में स्थित लंबी घुमावदार नली जो भोजन से पोषक तत्व अवशोषित करती है।',
            location_description_mr='पोटाच्या मध्य व खालच्या भागात पसरलेली पचननळी जी अन्नातील पोषक घटक शोषून घेते.',
            primary_function_en='Absorbs nutrients, vitamins, and fluids from digested food and propels waste material for excretion.',
            primary_function_hi='पचे हुए भोजन से पोषक तत्व और पानी सोखना तथा मल का निष्कासन करना।',
            primary_function_mr='अन्नातील पोषक घटक, जीवनसत्त्वे व पाणी शोषून घेणे आणि उर्वरित मळ शरीराबाहेर टाकणे.',
            position_x=0.0,
            position_y=-0.1,
            position_z=0.1
        )
    ]
    db.session.add_all(organs_data)
    db.session.commit()

    # Add diseases linked to organs
    organ_map = {o.organ_code: o.id for o in AnatomyOrgan.query.all()}

    diseases_data = [
        # Heart diseases
        OrganDisease(
            organ_id=organ_map['heart'],
            disease_name_en='Coronary Artery Disease (CAD)',
            disease_name_hi='कोरोनरी धमनी रोग (हृदय रोग)',
            disease_name_mr='हृदयधमनी विकार (CAD)',
            symptoms_en='Chest tightness or pain (angina), shortness of breath during exertion, fatigue, pain radiating to left shoulder or jaw.',
            symptoms_hi='छाती में भारीपन या दर्द, सांस फूलना, बाएं हाथ या जबड़े में दर्द, अत्यधिक थकान।',
            symptoms_mr='छातीत जडपणा किंवा दुखणे, दम लागणे, डाव्या हातात किंवा जबड्यात कळा येणे, थकवा.',
            causes_en='Plaque accumulation (cholesterol deposits) narrowing coronary arteries, high LDL, hypertension, smoking, diabetes, sedentary lifestyle.',
            causes_hi='धमनियों में कोलेस्ट्रॉल का जमाव, उच्च रक्तचाप, धूम्रपान, मधुमेह और असंतुलित आहार।',
            causes_mr='रक्तवाहिन्यांमध्ये चरबी/कोलेस्ट्रॉल साठणे, उच्च रक्तदाब, धूम्रपान, मधुमेह आणि व्यायामाचा अभाव.',
            prevention_en='Daily brisk walking (30 mins), low-sodium and low-saturated-fat diet, BP and sugar monitoring, avoiding tobacco.',
            prevention_hi='नियमित 30 मिनट टहलना, नमक व चिकनाई कम खाना, बीपी और शुगर की जांच, तंबाकू से दूर रहना।',
            prevention_mr='दररोज ३० मिनिटे चालणे, मीठ व तेलकट पदार्थ कमी करणे, बीपी-शुगर तपासणे, व्यसनांपासून दूर राहणे.',
            severity_level='critical'
        ),
        OrganDisease(
            organ_id=organ_map['heart'],
            disease_name_en='Hypertension (High Blood Pressure)',
            disease_name_hi='उच्च रक्तचाप (हाई ब्लड प्रेशर)',
            disease_name_mr='उच्च रक्तदाब (हायपरटेन्शन)',
            symptoms_en='Often called "silent killer" with no obvious signs; severe spikes cause morning occipital headache, dizziness, blurry vision, nosebleeds.',
            symptoms_hi='अक्सर कोई लक्षण नहीं; तेज होने पर सिरदर्द, चक्कर आना, धुंधला दिखना या नाक से खून आना।',
            symptoms_mr='सहसा कोणतीही लक्षणे दिसत नाहीत; त्रास वाढल्यास डोकेदुखी, गरगरणे, अंधारी येणे किंवा धाप लागणे.',
            causes_en='High dietary sodium, stress, renal disease, vascular stiffness, family history, obesity.',
            causes_hi='अधिक नमक का सेवन, मानसिक तनाव, मोटापा, आनुवंशिकी और गतिहीन जीवनशैली।',
            causes_mr='आहारात जास्त मीठ, अतिविचार किंवा ताण, लठ्ठपणा, अनुवांशिकता आणि अपुरी झोप.',
            prevention_en='DASH diet rich in potassium, limit salt to <5g/day, stress management through yoga/pranayama, regular health screenings.',
            prevention_hi='नमक प्रति दिन 5 ग्राम से कम रखें, फल-सब्जियां खाएं, योग-ध्यान करें, नियमित बीपी मापें।',
            prevention_mr='दिवसाला १ चमच्यापेक्षा कमी मीठ, हिरव्या भाज्या व फळे खाणे, प्राणायाम व नियमित बीपी तपासणी.',
            severity_level='moderate'
        ),
        # Lungs diseases
        OrganDisease(
            organ_id=organ_map['lungs'],
            disease_name_en='Bronchial Asthma',
            disease_name_hi='दमा (अस्थमा)',
            disease_name_mr='दम्याचा विकार (अस्थमा)',
            symptoms_en='Recurrent episodes of wheezing (whistling sound in chest), dry cough worse at night, breathlessness, chest tightness.',
            symptoms_hi='सांस लेते समय सीटी जैसी आवाज (घरघराहट), रात में सूखी खांसी, सांस फूलना, सीने में जकड़न।',
            symptoms_mr='श्वास घेताना शिटीसारखा आवाज येणे, रात्रीच्या वेळी कोरडा खोकला, छाती आवळल्यासारखी वाटणे.',
            causes_en='Hyperreactive airway inflammation triggered by dust, pollen, cold air, smoke, viral infections, or stress.',
            causes_hi='धूल, परागकण, ठंडा मौसम, धुआं, प्रदूषण और श्वसन तंत्र का संक्रमण।',
            causes_mr='धूळ, धूर, थंडीची हवा, परागकण, प्रदूषण किंवा श्वसनमार्गाचा संसर्ग.',
            prevention_en='Avoid allergens, use doctor-prescribed controller inhalers, wear mask in dusty conditions, get annual flu vaccines.',
            prevention_hi='धूल-धुएं से बचें, डॉक्टर की सलाह से इनहेलर का सही इस्तेमाल करें, मास्क पहनें।',
            prevention_mr='धूळ-धुरापासून संरक्षण, डॉक्टरांनी दिलेला इनहेलर वेळेवर घेणे, धूळ असलेल्या भागात मास्क वापरणे.',
            severity_level='moderate'
        ),
        OrganDisease(
            organ_id=organ_map['lungs'],
            disease_name_en='Pneumonia',
            disease_name_hi='निमोनिया (फेफड़ों का संक्रमण)',
            disease_name_mr='न्यूमोनिया (फुफ्फुसाचा संसर्ग)',
            symptoms_en='High fever with chills, productive cough with yellow/green phlegm, sharp chest pain when breathing deeply, rapid breathing.',
            symptoms_hi='तेज बुखार और कंपकंपी, बलगम वाली खांसी, गहरी सांस लेने पर छाती में चुभन वाला दर्द।',
            symptoms_mr='थंडी वाजून जोराचा ताप, कफाचा खोकला, खोल श्वास घेताना छातीत टोचल्यासारखे दुखणे.',
            causes_en='Bacterial (Streptococcus pneumoniae) or viral infection causing fluid accumulation in alveoli air sacs.',
            causes_hi='जीवाणु या विषाणु संक्रमण जिससे फेफड़ों की वायु थैलियों में मवाद और तरल भर जाता है।',
            causes_mr='जिवाणू किंवा विषाणूंच्या संसर्गामुळे फुफ्फुसातील हवेच्या पिशव्यांमध्ये पाणी किंवा पू साठणे.',
            prevention_en='Pneumococcal and influenza vaccination, prompt treatment of colds, good hand hygiene, adequate nutrition.',
            prevention_hi='टीकाकरण, सर्दी-जुकाम का तुरंत इलाज, हाथ धोना, पौष्टिक आहार लेना।',
            prevention_mr='लसीकरण करून घेणे, खोकला-सर्दी अंगावर न काढणे, हात स्वच्छ ठेवणे, प्रतिकारशक्ती वाढवणे.',
            severity_level='severe'
        ),
        # Brain diseases
        OrganDisease(
            organ_id=organ_map['brain'],
            disease_name_en='Ischemic Stroke (Brain Attack)',
            disease_name_hi='ब्रेन स्ट्रोक (मस्तिष्क का दौरा)',
            disease_name_mr='पक्षाघाताचा झटका (ब्रेन स्ट्रोक)',
            symptoms_en='Sudden FAST signs: Face drooping, Arm weakness, Speech slurred, Time to call emergency (108). Sudden numbness, loss of vision or balance.',
            symptoms_hi='अचानक चेहरे का टेढ़ा होना, हाथ में कमजोरी, बोलने में लड़खड़ाहट, संतुलन खोना (तुरंत 108 पर कॉल करें)।',
            symptoms_mr='तोंड एका बाजूला वाकडे होणे, एका हाताची ताकद जाणे, बोलताना अडखळणे, तोल जाणे (त्वरित १०८ वर संपर्क करा).',
            causes_en='Thrombus or embolus blocking cerebral blood vessel, depriving brain neurons of oxygen and nutrients.',
            causes_hi='मस्तिष्क की नस में खून का थक्का जमना जिससे ऑक्सीजन बंद हो जाती है।',
            causes_mr='मेंदूच्या रक्तवाहिनीत रक्ताची गुठळी अडकून मेंदूच्या पेशींना ऑक्सिजनचा पुरवठा खंडित होणे.',
            prevention_en='Strict control of blood pressure, blood sugar and cholesterol, anti-platelet therapy if prescribed, zero tobacco usage.',
            prevention_hi='बीपी, शुगर और कोलेस्ट्रॉल नियंत्रित रखना, धूम्रपान न करना, डॉक्टर की नियमित सलाह।',
            prevention_mr='उच्च रक्तदाब आणि मधुमेहावर नियंत्रण, कोलेस्ट्रॉल नियंत्रणात ठेवणे, व्यसनमुक्ती, नियमित तपासणी.',
            severity_level='critical'
        ),
        OrganDisease(
            organ_id=organ_map['brain'],
            disease_name_en='Migraine and Tension Headaches',
            disease_name_hi='माइग्रेन (आधासीसी सिरदर्द)',
            disease_name_mr='मायग्रेन (अर्धे डोकेदुखी)',
            symptoms_en='Throbbing unilateral headache, nausea, sensitivity to bright light (photophobia) and loud sounds (phonophobia), visual aura.',
            symptoms_hi='सिर के एक हिस्से में तेज टीस मारने वाला दर्द, उल्टी का मन होना, रोशनी व तेज आवाज से परेशानी।',
            symptoms_mr='डोक्याच्या एका बाजूला ठसठसणारे तीव्र दुखणे, मळमळणे, प्रखर प्रकाश व आवाजाचा त्रास होणे.',
            causes_en='Neurovascular hyperactivity, sleep deprivation, stress, bright screens, dehydration, skipping meals.',
            causes_hi='नींद की कमी, मानसिक तनाव, भूखे रहना, ज्यादा स्क्रीन देखना और हार्मोनल बदलाव।',
            causes_mr='अपुरी झोप, सततचा मानसिक ताण, उपाशी राहणे, मोबाईल-स्क्रीनचा अतिवापर, डिहायड्रेशन.',
            prevention_en='Maintain consistent sleep schedule, stay well hydrated (2.5L water/day), reduce continuous screen exposure, identify trigger foods.',
            prevention_hi='पर्याप्त नींद लें, खूब पानी पिएं, समय पर खाना खाएं, स्क्रीन का समय सीमित करें।',
            prevention_mr='नियमित ७-८ तास झोप, भरपूर पाणी पिणे, वेळेवर जेवणे, स्क्रीनचा वापर मर्यादित ठेवणे.',
            severity_level='mild'
        ),
        # Liver diseases
        OrganDisease(
            organ_id=organ_map['liver'],
            disease_name_en='Non-Alcoholic Fatty Liver Disease (NAFLD)',
            disease_name_hi='फैटी लिवर (यकृत में वसा का जमाव)',
            disease_name_mr='फॅटी लिव्हर (यकृतावर चरबी साठणे)',
            symptoms_en='Often asymptomatic early on; upper right abdominal fullness, persistent fatigue, mild jaundice in later stages.',
            symptoms_hi='शुरुआत में कोई लक्षण नहीं; पेट के दाहिने हिस्से में भारीपन, लगातार सुस्ती और थकान।',
            symptoms_mr='सुरुवातीला लक्षणे दिसत नाहीत; पोटाच्या उजव्या बाजूला जड वाटणे, सतत थकवा जाणवणे.',
            causes_en='Insulin resistance, obesity, high dietary refined sugars (fructose/sugary drinks), high triglycerides, metabolic syndrome.',
            causes_hi='मोटापा, अत्यधिक मीठा और तला-भुना खाना, इंसुलिन रेजिस्टेंस, गतिहीन दिनचर्या।',
            causes_mr='लठ्ठपणा, आहारात साखरेचे व तेलाचे अतिप्रमाण, व्यायाम नसणे, इन्सुलिन रेझिस्टन्स.',
            prevention_en='Gradual weight loss (5-10%), eliminate sugary beverages, Mediterranean-style diet with green vegetables, regular aerobic exercise.',
            prevention_hi='वजन नियंत्रित करें, मीठे पेय बंद करें, फल-सब्जियां खाएं, प्रतिदिन 40 मिनट व्यायाम करें।',
            prevention_mr='वजन ५-१०% कमी करणे, साखर व गोड शीतपेये टाळणे, आहारात फळे-भाज्यांचा वापर, नियमित व्यायाम.',
            severity_level='moderate'
        ),
        # Kidneys diseases
        OrganDisease(
            organ_id=organ_map['kidneys'],
            disease_name_en='Chronic Kidney Disease (CKD)',
            disease_name_hi='क्रोनिक किडनी रोग (गुर्दे की खराबी)',
            disease_name_mr='जुनाट मूत्रपिंड विकार (CKD)',
            symptoms_en='Swelling in feet and ankles (edema), puffy eyelids in the morning, foamy urine, decreased urine output, anemia, metallic taste.',
            symptoms_hi='पैरों और टखनों में सूजन, सुबह चेहरे/आंखों पर सूजन, झागदार पेशाब, खून की कमी, भूख न लगना।',
            symptoms_mr='पायांवर आणि घोट्यांवर सूज, सकाळी चेहऱ्यावर व डोळ्यांखाली सूज, लघवीला फेस येणे, अशक्तपणा.',
            causes_en='Uncontrolled long-standing diabetes mellitus, chronic hypertension, overuse of NSAID painkiller medications, glomerulonephritis.',
            causes_hi='लंबे समय से अनियंत्रित डायबिटीज और हाई बीपी, बार-बार दर्द निवारक (पेनकिलर) दवाओं का सेवन।',
            causes_mr='अनियंत्रित मधुमेह आणि उच्च रक्तदाब, डॉक्टरांच्या सल्ल्याशिवाय वारंवार वेदनाशामक गोळ्या (पेनकिलर्स) खाणे.',
            prevention_en='Annual serum creatinine and urine microalbumin check, keep HbA1c <7%, avoid over-the-counter painkiller pills, drink adequate water.',
            prevention_hi='हर साल सीरम क्रिएटिनिन जांचें, शुगर व बीपी काबू में रखें, बिना डॉक्टर पेनकिलर न खाएं।',
            prevention_mr='दरवर्षी रक्त व लघवीची क्रिएटिनिन चाचणी, मधुमेह नियंत्रित ठेवणे, मनाने पेनकिलर औषधे न घेणे.',
            severity_level='severe'
        ),
        # Stomach diseases
        OrganDisease(
            organ_id=organ_map['stomach'],
            disease_name_en='Gastritis & Peptic Ulcer Disease',
            disease_name_hi='गैस्ट्राइटिस एवं पेट का अल्सर (छाला)',
            disease_name_mr='गॅस्ट्रायटिस आणि जठराचे अल्सर (पोटातील व्रण)',
            symptoms_en='Burning epigastric pain above the navel relieved or worsened by food, bloating, nausea, belching, dark stools in bleeding cases.',
            symptoms_hi='नाभि के ऊपर पेट में जलन व दर्द, खट्टी डकारें, पेट फूलना, उल्टी जैसा लगना।',
            symptoms_mr='छातीच्या खाली पोटाच्या मध्यभागी जळजळ व आग होणे, आंबट ढेकर येणे, पोट फुगणे, मळमळणे.',
            causes_en='Helicobacter pylori bacterial infection, frequent NSAID pain medications, excess spicy food, alcohol, high stress levels.',
            causes_hi='एच. पायलोरी बैक्टीरिया, ज्यादा तीखा-मसालेदार खाना, पेनकिलर दवाएं, तनाव और शराब।',
            causes_mr='एच. पायलोरी जिवाणू संसर्ग, अतिमसालेदार व तिखट जेवण, अवेळी जेवणे, पेनकिलर्सचा अतिवापर, मानसिक ताण.',
            prevention_en='Eat meals at consistent fixed times, avoid lying down immediately after dining, limit deep-fried and spicy foods, drink clean water.',
            prevention_hi='निश्चित समय पर भोजन करें, खाने के तुरंत बाद न लेटें, बहुत मिर्च-मसाले से परहेज करें।',
            prevention_mr='वेळेवर जेवण करणे, जेवल्यानंतर लगेच झोपू नये, अति तिखट-तेलकट खाणे टाळणे, स्वच्छ पाणी पिणे.',
            severity_level='mild'
        )
    ]
    db.session.add_all(diseases_data)
    db.session.commit()

    # 5. Government Schemes & 6. Insurance Information Guide
    db.session.add_all([GovernmentScheme(**s) for s in DEFAULT_SCHEMES_CATALOG])
    db.session.add_all([InsuranceInfo(**ins) for ins in DEFAULT_INSURANCES_CATALOG])
    db.session.commit()

    # 7. Healthcare Facilities (Hospitals, Diagnostic Labs, Clinics, Pharmacies)
    facilities_data = [
        HealthcareFacility(
            name='Civil Hospital Sangli (Government District Hospital)',
            facility_type='hospital',
            address='Rajwada Chowk, Gaonbhag',
            village_town='Sangli',
            district='Sangli',
            state='Maharashtra',
            pin_code='416416',
            latitude=16.8524,
            longitude=74.5815,
            phone='+91 233 232 4455',
            emergency_helpline='108',
            opening_hours='24x7 Emergency & Trauma Care',
            verified=True,
            services_summary='650+ Bedded Apex District Hospital, 24x7 Trauma ICU, Emergency Blood Bank, Digital X-Ray, CT Scan, Hemodialysis Unit, PM-JAY & Mahatma Jyotirao Phule (MJPJAY) Free Healthcare Wing.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Bharati Hospital & Medical Research Centre',
            facility_type='hospital',
            address='Sangli-Miraj Road, Wanlesswadi',
            village_town='Wanlesswadi, Sangli',
            district='Sangli',
            state='Maharashtra',
            pin_code='416416',
            latitude=16.8415,
            longitude=74.6092,
            phone='+91 233 260 1234',
            emergency_helpline='108 / 0233-2601235',
            opening_hours='24x7 Multi-Specialty & Emergency Care',
            verified=True,
            services_summary='Multi-Super Specialty Teaching Hospital, Cardiac Catheterization Lab, 1.5T MRI, Multi-slice CT, Neonatal ICU (NICU), Dialysis, Cashless TPA Health Insurance Desk.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Sub-District Government Hospital, Tasgaon',
            facility_type='hospital',
            address='Station Road, Opp. ST Stand',
            village_town='Tasgaon',
            district='Sangli',
            state='Maharashtra',
            pin_code='416312',
            latitude=17.0342,
            longitude=74.6028,
            phone='+91 2346 250 099',
            emergency_helpline='108',
            opening_hours='24x7 Emergency Care, OPD 09:00 AM - 04:00 PM',
            verified=True,
            services_summary='100-Bedded Taluka Sub-District Hospital, 24x7 Emergency Delivery Room, Antivenom Snakebite Centre, Digital X-Ray, Free Immunization, Janani Suraksha Yojana.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Primary Health Center (PHC) Budhgaon',
            facility_type='clinic',
            address='Near Gram Panchayat Office, Budhgaon Main Road',
            village_town='Budhgaon',
            district='Sangli',
            state='Maharashtra',
            pin_code='416304',
            latitude=16.8835,
            longitude=74.6291,
            phone='+91 233 258 0108',
            emergency_helpline='108',
            opening_hours='24x7 Emergency First Aid, OPD 08:30 AM - 03:30 PM',
            verified=True,
            services_summary='Government Rural Primary Health Clinic, Maternal & Child Health (PMSMA), Free Diagnostic Blood Tests, Rabies/Snakebite Antivenom, Emergency Patient Stabilization & Sangli Ambulance Referral.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Shree Multispeciality Hospital & Critical Care ICU',
            facility_type='hospital',
            address='Station Road, Near Central Bus Stand',
            village_town='Tasgaon',
            district='Sangli',
            state='Maharashtra',
            pin_code='416312',
            latitude=17.0315,
            longitude=74.6055,
            phone='+91 2346 251 456',
            emergency_helpline='+91 94220 55123',
            opening_hours='24x7 Critical Care & Emergency ICU',
            verified=True,
            services_summary='ICU with Ventilator Support, Orthopedic Trauma Surgery, General Laparoscopy, Pathology Laboratory, Digital X-Ray, Cardiac Monitoring.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Sangli Modern Diagnostic & MRI Centre',
            facility_type='diagnostic_lab',
            address='Shop 8-12, Gaonbhag Medical Enclave',
            village_town='Sangli',
            district='Sangli',
            state='Maharashtra',
            pin_code='416416',
            latitude=16.8550,
            longitude=74.5780,
            phone='+91 233 237 5511',
            emergency_helpline='+91 98221 44556',
            opening_hours='07:00 AM - 09:30 PM (Blood collection opens 7 AM)',
            verified=True,
            services_summary='NABL Accredited Diagnostics, 1.5T MRI, 32-Slice CT Scan, Color Doppler Ultrasound, Digital Mammography, Complete Blood Count, LFT, KFT, HbA1c testing with same-day digital results.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Pradhan Mantri Jan Aushadhi Kendra (Sangli Bus Stand)',
            facility_type='pharmacy',
            address='Shop No. 4, Municipal Complex, Opp. Sangli Central Bus Station',
            village_town='Sangli',
            district='Sangli',
            state='Maharashtra',
            pin_code='416416',
            latitude=16.8582,
            longitude=74.5721,
            phone='+91 233 232 8890',
            emergency_helpline='104',
            opening_hours='08:00 AM - 10:00 PM (All 7 Days)',
            verified=True,
            services_summary='Government Generic Medicines at 50% to 90% savings: Diabetes (Metformin, Glimepiride), Blood Pressure (Telmisartan, Amlodipine), Antibiotics, Pain Relief, Surgical Disposables.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Pradhan Mantri Jan Aushadhi Kendra (Tasgaon)',
            facility_type='pharmacy',
            address='Opp. Nagar Parishad, Main Market Road',
            village_town='Tasgaon',
            district='Sangli',
            state='Maharashtra',
            pin_code='416312',
            latitude=17.0328,
            longitude=74.6012,
            phone='+91 2346 250 440',
            emergency_helpline='104',
            opening_hours='08:30 AM - 09:30 PM',
            verified=True,
            services_summary='Quality certified generic medicines, surgical supplies, glucometer strips, nutritional supplements at subsidized government rates.',
            source_verified_date='2026-03-01'
        ),
        HealthcareFacility(
            name='Dhanwantari Rural Clinic & Emergency Day Care',
            facility_type='clinic',
            address='Main Bazar Peth, Budhgaon-Sangli Road',
            village_town='Budhgaon',
            district='Sangli',
            state='Maharashtra',
            pin_code='416304',
            latitude=16.8850,
            longitude=74.6275,
            phone='+91 233 258 0350',
            emergency_helpline='+91 94224 88990',
            opening_hours='08:00 AM - 08:30 PM',
            verified=True,
            services_summary='Day Care Clinic, Routine ECG, Diabetes & Blood Pressure Monitoring, Nebulization, Wound Dressing, Rapid Blood Sugar Testing.',
            source_verified_date='2026-03-01'
        )
    ]
    db.session.add_all(facilities_data)
    db.session.commit()

    print("Database seeding completed successfully!")
    seed_blood_data()
    ensure_doctor_and_enrolled_data()


def seed_blood_data():
    """Seeds blood banks, stock inventory, and voluntary donors across Tasgaon, Budhgaon, and Sangli."""
    if BloodBank.query.first():
        print("Blood banks already seeded.")
        return

    print("Seeding blood banks, stock levels, and donors for Tasgaon, Budhgaon, and Sangli...")

    banks = [
        BloodBank(
            name='Civil Hospital Sangli District Blood Bank',
            location='Sangli',
            district='Sangli',
            address='Civil Hospital Campus, Rajwada Chowk, Gaonbhag, Sangli',
            phone='+91 233 232 4455',
            emergency_helpline='108 / +91 233 237 3311',
            latitude=16.8524,
            longitude=74.5815,
            operating_hours='24x7 Emergency Apex Blood Bank & Component Lab',
            verified=True
        ),
        BloodBank(
            name='Tasgaon Sub-District Hospital Blood Storage Center',
            location='Tasgaon',
            district='Sangli',
            address='Sub-District Government Hospital, Station Road, Tasgaon',
            phone='+91 2346 250 099',
            emergency_helpline='108 / +91 2346 250 102',
            latitude=17.0342,
            longitude=74.6028,
            operating_hours='24x7 Emergency Blood Storage & Cross-Match Unit',
            verified=True
        ),
        BloodBank(
            name='Budhgaon Red Cross Rural Blood Storage Depot',
            location='Budhgaon',
            district='Sangli',
            address='Near Primary Health Center, Budhgaon Main Road, Budhgaon',
            phone='+91 233 258 0108',
            emergency_helpline='108 / +91 94223 99881',
            latitude=16.8835,
            longitude=74.6291,
            operating_hours='24x7 Emergency Rural Blood Storage Depot',
            verified=True
        ),
        BloodBank(
            name='Apex Rotary Blood Centre & Component Bank',
            location='Sangli',
            district='Sangli',
            address='South Shivaji Nagar, Near Apex Trauma Hospital, Sangli',
            phone='+91 233 230 4050',
            emergency_helpline='+91 98220 44112',
            latitude=16.8580,
            longitude=74.5750,
            operating_hours='24x7 Rotary Blood Centre & Apheresis Unit',
            verified=True
        ),
        BloodBank(
            name='Patil Multispeciality Blood Storage Center',
            location='Tasgaon',
            district='Sangli',
            address='College Road, Near Bus Stand, Tasgaon',
            phone='+91 2346 252 110',
            emergency_helpline='+91 94220 66778',
            latitude=17.0360,
            longitude=74.6080,
            operating_hours='24x7 Blood Storage & Emergency Trauma Unit',
            verified=True
        )
    ]
    db.session.add_all(banks)
    db.session.commit()

    # Seed stock inventory for each bank
    stock_quantities = {
        'O+': {'Whole Blood': 18, 'Packed Red Blood Cells': 24, 'Platelets': 12, 'Fresh Frozen Plasma': 15},
        'O-': {'Whole Blood': 6, 'Packed Red Blood Cells': 8, 'Platelets': 4, 'Fresh Frozen Plasma': 5},
        'A+': {'Whole Blood': 14, 'Packed Red Blood Cells': 19, 'Platelets': 9, 'Fresh Frozen Plasma': 10},
        'A-': {'Whole Blood': 4, 'Packed Red Blood Cells': 6, 'Platelets': 3, 'Fresh Frozen Plasma': 4},
        'B+': {'Whole Blood': 22, 'Packed Red Blood Cells': 28, 'Platelets': 15, 'Fresh Frozen Plasma': 16},
        'B-': {'Whole Blood': 5, 'Packed Red Blood Cells': 7, 'Platelets': 3, 'Fresh Frozen Plasma': 4},
        'AB+': {'Whole Blood': 10, 'Packed Red Blood Cells': 12, 'Platelets': 8, 'Fresh Frozen Plasma': 9},
        'AB-': {'Whole Blood': 3, 'Packed Red Blood Cells': 4, 'Platelets': 2, 'Fresh Frozen Plasma': 3}
    }

    stocks = []
    for bank in banks:
        multiplier = 1.0 if bank.location == 'Sangli' else 0.55 if bank.location == 'Tasgaon' else 0.35
        for grp, comps in stock_quantities.items():
            for comp_name, base_qty in comps.items():
                units = max(1, int(base_qty * multiplier))
                stocks.append(BloodStock(
                    blood_bank_id=bank.id,
                    blood_group=grp,
                    component=comp_name,
                    units_available=units
                ))

    db.session.add_all(stocks)
    db.session.commit()

    # Seed Voluntary Emergency Donors in Tasgaon, Budhgaon, Sangli
    donors = [
        BloodDonor(name='Amit R. Patil', blood_group='B+', phone='+91 98221 11223', location='Sangli', age=29, gender='Male', last_donation_date='2026-01-15', is_available=True, verified=True),
        BloodDonor(name='Pooja V. Kadam', blood_group='O-', phone='+91 98224 55667', location='Sangli', age=26, gender='Female', last_donation_date='2025-11-20', is_available=True, verified=True),
        BloodDonor(name='Vikram M. Thorat', blood_group='A-', phone='+91 98226 33445', location='Sangli', age=34, gender='Male', last_donation_date='2026-02-10', is_available=True, verified=True),
        BloodDonor(name='Rajesh S. Pawar', blood_group='AB-', phone='+91 98229 00112', location='Sangli', age=31, gender='Male', last_donation_date='2025-12-05', is_available=True, verified=True),
        BloodDonor(name='Sachin B. Jadhav', blood_group='O+', phone='+91 94223 44556', location='Tasgaon', age=32, gender='Male', last_donation_date='2026-01-28', is_available=True, verified=True),
        BloodDonor(name='Nitin T. Mane', blood_group='AB+', phone='+91 94228 77889', location='Tasgaon', age=28, gender='Male', last_donation_date='2026-02-02', is_available=True, verified=True),
        BloodDonor(name='Ganesh D. Salunkhe', blood_group='O+', phone='+91 94220 88990', location='Tasgaon', age=35, gender='Male', last_donation_date='2025-10-18', is_available=True, verified=True),
        BloodDonor(name='Sujata A. More', blood_group='A+', phone='+91 94221 22334', location='Tasgaon', age=27, gender='Female', last_donation_date='2026-01-10', is_available=True, verified=True),
        BloodDonor(name='Rahul S. Shinde', blood_group='A+', phone='+91 98901 22334', location='Budhgaon', age=27, gender='Male', last_donation_date='2026-02-01', is_available=True, verified=True),
        BloodDonor(name='Sneha P. Deshmukh', blood_group='B-', phone='+91 98904 11223', location='Budhgaon', age=25, gender='Female', last_donation_date='2025-12-14', is_available=True, verified=True),
        BloodDonor(name='Mahesh K. Kulkarni', blood_group='B+', phone='+91 98907 66554', location='Budhgaon', age=33, gender='Male', last_donation_date='2026-01-20', is_available=True, verified=True),
        BloodDonor(name='Deepak Y. Chavan', blood_group='O+', phone='+91 98902 33445', location='Budhgaon', age=30, gender='Male', last_donation_date='2026-02-08', is_available=True, verified=True)
    ]
    db.session.add_all(donors)
    db.session.commit()
    print("Blood data seeding completed successfully!")


DEFAULT_SCHEMES_CATALOG = [
    {
        'scheme_name': 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY Golden Card)',
        'scheme_name_hi': 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना (गोल्डन कार्ड)',
        'scheme_name_mr': 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना (गोल्डन कार्ड)',
        'scheme_code': 'PMJAY',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Flagship national health assurance providing an Ayushman Golden Card (PM-JAY e-Card) with ₹5,00,000 cashless secondary and tertiary hospitalization cover across 29,000+ empaneled hospitals.',
        'description_hi': 'देश भर के 29,000+ सूचीबद्ध सरकारी व निजी अस्पतालों में आयुष्मान गोल्डन कार्ड के माध्यम से प्रति परिवार ₹5 लाख प्रति वर्ष कैशलेस उपचार व सर्जरी।',
        'description_mr': 'देशातील २९,०००+ नोंदणीकृत शासकीय व खाजगी रुग्णालयांत आयुष्मान गोल्डन कार्डद्वारे प्रति कुटुंब दरवर्षी ₹५ लाखांपर्यंत कॅशलेस उपचार व शस्त्रक्रिया.',
        'eligibility_criteria': 'SECC 2011 families, Ration Card (Antyodaya/PHH) beneficiaries, verified via Aadhaar e-KYC on NHA Beneficiary Portal or CSC / Ayushman Mitra hospital desk.',
        'key_benefits': '₹5,00,000 cashless Golden Card coverage per family/year across 1,949+ procedures (cardiac stent/bypass, hip/knee replacement, dialysis, oncology, neurosurgery), 3-day pre & 15-day post hospitalization.',
        'required_documents': 'Aadhaar Card (with OTP/biometric e-KYC), Ration Card / Family ID, PM-JAY Letter or ABHA ID.',
        'official_portal_url': 'https://beneficiary.nha.gov.in',
        'helpline_number': '14555 / 1800-111-565',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Ayushman Vaya Vandana Yojana (70+ Senior Citizen Golden Card)',
        'scheme_name_hi': 'आयुष्मान वय वंदना योजना (70+ वरिष्ठ नागरिक गोल्डन कार्ड)',
        'scheme_name_mr': 'आयुष्मान वय वंदना योजना (७०+ ज्येष्ठ नागरिक गोल्डन कार्ड)',
        'scheme_code': 'PMJAY-VY',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Universal free health insurance providing a dedicated ₹5,00,000 Vaya Vandana Golden Card for EVERY Indian citizen aged 70 years and above, irrespective of family income.',
        'description_hi': '70 वर्ष और उससे अधिक आयु के प्रत्येक भारतीय वरिष्ठ नागरिक के लिए बिना किसी आय सीमा के ₹5 लाख का अलग मुफ्त वय वंदना गोल्डन कार्ड।',
        'description_mr': '७० वर्षे व त्यावरील प्रत्येक भारतीय ज्येष्ठ नागरिकासाठी उत्पन्न मर्यादेशिवाय स्वतंत्र ₹५ लाखांचे मोफत वय वंदना गोल्डन कार्ड.',
        'eligibility_criteria': 'All senior citizens aged 70 years or above as recorded on their Aadhaar Card (no BPL/ration card income restriction).',
        'key_benefits': 'Dedicated ₹5,00,000 annual cashless cover from Day 1 covering pre-existing cardiac, orthopedic, renal, cataract, and geriatric conditions (in addition to existing family PM-JAY limit).',
        'required_documents': 'Aadhaar Card showing age >= 70 years and Aadhaar-linked mobile number for instant e-KYC.',
        'official_portal_url': 'https://beneficiary.nha.gov.in',
        'helpline_number': '14555',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY Integrated Golden Card)',
        'scheme_name_hi': 'महात्मा ज्योतिराव फुले जन आरोग्य योजना (महाराष्ट्र)',
        'scheme_name_mr': 'महात्मा ज्योतिराव फुले जन आरोग्य योजना (MJPJAY सुवर्ण कार्ड)',
        'scheme_code': 'MJPJAY',
        'authority_level': 'State',
        'state_name': 'Maharashtra',
        'description': 'Maharashtra\'s integrated universal health assurance co-branded with PM-JAY Golden Card providing ₹5,00,000 cashless hospitalization across 1,356+ surgical & medical packages.',
        'description_hi': 'महाराष्ट्र सरकार और पीएम-जय का संयुक्त सुवर्ण कार्ड, जिसके तहत पात्र परिवारों को 1356 बीमारियों व शल्यक्रियाओं के लिए ₹5 लाख तक कैशलेस इलाज मिलता है।',
        'description_mr': 'महाराष्ट्र शासन व आयुष्मान भारत संयुक्त सुवर्ण कार्ड. सर्व पिवळे, केशरी व पांढरे शिधापत्रिकाधारक महाराष्ट्रातील रहिवाशांना ₹५ लाखांपर्यंत १३५६ आजारांवर कॅशलेस उपचार.',
        'eligibility_criteria': 'All Maharashtra residents holding Yellow, Orange, White, Antyodaya, or Annapurna ration cards, farmers from distressed districts, and registered construction workers.',
        'key_benefits': '₹5,00,000 annual cashless cover covering inpatient ICU, cardiac stents, orthopedic trauma/joint surgery, MRI/CT diagnostics, medicines, and 10-day post-discharge follow-up.',
        'required_documents': 'Maharashtra Ration Card (Yellow/Orange/White/AAY), Aadhaar Card / Domicile proof, Physician referral note.',
        'official_portal_url': 'https://www.myscheme.gov.in/schemes/mjpjay',
        'helpline_number': '1800-233-2200 / 155388',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Ayushman Bharat Digital Mission (ABHA Digital Health ID Card)',
        'scheme_name_hi': 'आयुष्मान भारत डिजिटल मिशन (आभा हेल्थ कार्ड)',
        'scheme_name_mr': 'आयुष्मान भारत डिजिटल मिशन (ABHA हेल्थ कार्ड)',
        'scheme_code': 'ABHA',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': '14-digit unique Ayushman Bharat Health Account (ABHA) linking lab reports, prescriptions, and discharge summaries digitally with consent across hospitals nationwide.',
        'description_hi': '14 अंकों की डिजिटल आभा स्वास्थ्य आईडी जो आपकी सभी जांच रिपोर्ट्स, एक्स-रे, और डॉक्टर के पर्चे को सुरक्षित रूप से जोड़ती है।',
        'description_mr': '१४ अंकी डिजिटल ABHA आरोग्य ओळखपत्र ज्याद्वारे रुग्णाचे सर्व लॅब अहवाल, एक्स-रे व उपचारांची नोंद देशभरातील रुग्णालयांशी सुरक्षितपणे जोडता येते.',
        'eligibility_criteria': 'Available universally to every resident of India with an Aadhaar Card or Driving License.',
        'key_benefits': 'Paperless OPD express registration QR scan (Scan & Share), lifetime digital medical record vault, consent-based sharing with specialists and PM-JAY hospitals.',
        'required_documents': 'Aadhaar Card with active mobile number or Driving License.',
        'official_portal_url': 'https://abha.abdm.gov.in',
        'helpline_number': '1800-11-4477 / 14477',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)',
        'scheme_name_hi': 'प्रधानमंत्री सुरक्षित मातृत्व अभियान',
        'scheme_name_mr': 'प्रधानमंत्री सुरक्षित मातृत्व अभियान (PMSMA)',
        'scheme_code': 'PMSMA',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Guarantees free, comprehensive antenatal checkups (ANC), diagnostics, and obstetric ultrasound to pregnant women in 2nd and 3rd trimesters on the 9th of every month.',
        'description_hi': 'प्रत्येक महीने की 9 तारीख को गर्भवती महिलाओं को दूसरी और तीसरी तिमाही में मुफ्त प्रसव पूर्व जांच और अल्ट्रासाउंड सुनिश्चित करता है।',
        'description_mr': 'प्रत्येक महिन्याच्या ९ तारखेला सर्व गरोदर महिलांना शासकीय आरोग्य केंद्रात मोफत प्रसूतीपूर्व तपासणी, रक्त-लघवी चाचण्या व सोनोग्राफीची हमी.',
        'eligibility_criteria': 'All pregnant women in 2nd and 3rd trimesters visiting PHC, CHC, Sub-District, or Civil Hospitals.',
        'key_benefits': 'Free specialist OB-GYN exam, BP & hemoglobin check, blood sugar screening, ultrasound scan, IFA/calcium supplements, and high-risk pregnancy tracking.',
        'required_documents': 'Mother & Child Protection (MCP) card, Aadhaar Card.',
        'official_portal_url': 'https://pmsma.mohfw.gov.in',
        'helpline_number': '104 / 1800-180-1104',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Pradhan Mantri Matru Vandana Yojana (PMMVY Maternity Grant)',
        'scheme_name_hi': 'प्रधानमंत्री मातृ वंदना योजना (मातृत्व सहायता)',
        'scheme_name_mr': 'प्रधानमंत्री मातृ वंदना योजना (गर्भवती अर्थसहाय्य)',
        'scheme_code': 'PMMVY',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Direct Benefit Transfer (DBT) cash incentive of ₹5,000 for first childbirth (and ₹6,000 for second girl child) supporting maternal nutrition and institutional delivery.',
        'description_hi': 'प्रथम संतान पर ₹5,000 और द्वितीय बालिका संतान पर ₹6,000 की सीधी आर्थिक सहायता ताकि गर्भवती माता को पोषण और सुरक्षित प्रसव मिल सके।',
        'description_mr': 'पहिल्या अपत्यासाठी ₹५,००० व दुसऱ्या मुलीच्या जन्मासाठी ₹६,००० थेट बँक खात्यात पोषण व प्रसूती अर्थसहाय्य.',
        'eligibility_criteria': 'Pregnant and lactating women from economically vulnerable groups (MGNREGA, e-Shram, BPL, PM-JAY Golden Card holders, Divyangjan).',
        'key_benefits': 'Direct DBT bank transfer in installments synced with early ANC registration, institutional delivery, and child BCG/OPV/Pentavalent vaccination.',
        'required_documents': 'Aadhaar-seeded Bank Passbook, MCP Card, Eligibility Certificate / PM-JAY e-Card.',
        'official_portal_url': 'https://pmmvy.wcd.gov.in',
        'helpline_number': '14408 / 104',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)',
        'scheme_name_hi': 'प्रधानमंत्री भारतीय जनऔषधि परियोजना',
        'scheme_name_mr': 'प्रधानमंत्री भारतीय जनऔषधी योजना (PMBJP)',
        'scheme_code': 'PMBJP',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Provides quality generic medicines, surgical items, and nutraceuticals at 50% to 90% cheaper prices compared to branded pharmaceuticals.',
        'description_hi': 'ब्रांडेड दवाओं की तुलना में 50% से 90% कम कीमत पर उच्च गुणवत्ता वाली जेनेरिक दवाएं और सर्जिकल उपकरण जनऔषधि केंद्रों पर उपलब्ध कराना।',
        'description_mr': 'सर्वसामान्यांना परवडणाऱ्या दरात उच्च दर्जाची जेनेरिक औषधे उपलब्ध करून देणे. ब्रँडेड औषधांच्या तुलनेत ५०% ते ९०% पर्यंत बचत.',
        'eligibility_criteria': 'Open universally to every citizen of India with a valid prescription from any registered doctor.',
        'key_benefits': 'Over 2,040 essential medicines and 300+ surgical consumables covering cardiac, diabetic, renal, oncology, antibiotic, and orthopedic care at massive discounts.',
        'required_documents': 'Valid registered doctor prescription (no ration card or income limit needed).',
        'official_portal_url': 'https://janaushadhi.gov.in',
        'helpline_number': '1800-180-8080',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Rashtriya Bal Swasthya Karyakram (RBSK Child Health)',
        'scheme_name_hi': 'राष्ट्रीय बाल स्वास्थ्य कार्यक्रम',
        'scheme_name_mr': 'राष्ट्रीय बाल स्वास्थ्य कार्यक्रम (RBSK)',
        'scheme_code': 'RBSK',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Early identification and free tertiary surgery for children (0–18 years) covering 4Ds: Defects at birth, Diseases, Deficiencies, and Developmental delays.',
        'description_hi': 'जन्म से 18 वर्ष तक के बच्चों में जन्मजात विकृतियों, हृदय रोग, और विकासात्मक देरी की मुफ्त जांच और पूर्ण मुफ्त शल्यक्रिया।',
        'description_mr': 'जन्मापासून १८ वर्षांपर्यंतच्या बालकांमधील जन्मतः असणारे दोष, हृदयविकार, कमतरता आणि वाढीमधील अडथळे यांची मोफत तपासणी व मोफत शस्त्रक्रिया.',
        'eligibility_criteria': 'All newborns, Anganwadi children (0–6 yrs), and students (6–18 yrs) in government and aided schools.',
        'key_benefits': '100% free surgical correction for congenital heart disease (CHD), cleft lip/palate, club foot, pediatric cataract, and early intervention therapy.',
        'required_documents': 'School / Anganwadi ID or Birth Certificate, Aadhaar Card of parent.',
        'official_portal_url': 'https://rbsk.mohfw.gov.in',
        'helpline_number': '104',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Pradhan Mantri National Dialysis Programme (PMNDP Free Dialysis)',
        'scheme_name_hi': 'प्रधानमंत्री राष्ट्रीय डायलिसिस कार्यक्रम (निःशुल्क डायलिसिस)',
        'scheme_name_mr': 'प्रधानमंत्री राष्ट्रीय डायलिसिस कार्यक्रम (मोफत डायलिसिस)',
        'scheme_code': 'PMNDP',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Provides free hemodialysis and peritoneal dialysis sessions at District & Sub-District Government Hospitals (such as Civil Hospital Sangli) for chronic kidney disease patients.',
        'description_hi': 'जिला सरकारी अस्पतालों में किडनी रोगियों को बीपीएल और पात्र वर्गों के लिए पूरी तरह मुफ्त हीमोडायलिसिस और पेरिटोनियल डायलिसिस सुविधा।',
        'description_mr': 'जिल्हा व उपजिल्हा शासकीय रुग्णालयांमध्ये मूत्रपिंड (किडनी) विकाराच्या रुग्णांसाठी मोफत हिमोडायलिसिस व पेरिटोनियल डायलिसिस सेवा.',
        'eligibility_criteria': 'BPL, PM-JAY / MJPJAY Golden Card holders, and chronic renal failure patients registered at District Hospital nephrology units.',
        'key_benefits': 'Zero-cost dialysis sessions, dialyzer kits, erythropoietin support, and nephrologist clinical monitoring at Civil Hospitals.',
        'required_documents': 'Nephrologist Renal Failure Note, Aadhaar Card, BPL / PM-JAY / MJPJAY Ration Card.',
        'official_portal_url': 'https://pmndp.mohfw.gov.in',
        'helpline_number': '104 / 14555',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Nikshay Poshan Yojana (Free TB Treatment & Nutrition Grant)',
        'scheme_name_hi': 'निक्षय पोषण योजना (टीबी पोषण व मुफ्त इलाज)',
        'scheme_name_mr': 'निक्षय पोषण योजना (क्षयरोग मोफत उपचार व पोषण अनुदान)',
        'scheme_code': 'NIKSHAY',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Provides ₹1,000/month Direct Benefit Transfer (DBT) nutritional support plus free CBNAAT diagnostics and complete anti-TB medication course.',
        'description_hi': 'टीबी रोगियों को संपूर्ण इलाज के दौरान प्रतिमाह ₹1,000 पोषण सहायता राशि और मुफ्त दवाएं एवं जांच।',
        'description_mr': 'क्षयरोग (TB) रुग्णांना संपूर्ण उपचार कालावधीत दरमहा ₹१,००० पोषण आहार अनुदान थेट बँक खात्यात व सर्व तपासण्या/औषधे मोफत.',
        'eligibility_criteria': 'All notified Tuberculosis patients registered under National Tuberculosis Elimination Programme (NTEP) on Nikshay portal.',
        'key_benefits': 'Monthly ₹1,000 bank transfer for protein nutrition, free Sputum/CBNAAT/Chest X-Ray screening, and MDR-TB regimen support.',
        'required_documents': 'Nikshay Patient ID, Aadhaar Card, Bank Account details for DBT.',
        'official_portal_url': 'https://www.nikshay.in',
        'helpline_number': '1800-11-6666',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'eSanjeevani National Telemedicine OPD Service',
        'scheme_name_hi': 'ई-संजीवनी राष्ट्रीय टेलीमेडिसिन ओपीडी सेवा',
        'scheme_name_mr': 'ई-संजीवनी राष्ट्रीय टेलीमेडिसिन ओपीडी सेवा',
        'scheme_code': 'ESANJEEVANI',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'Free Ministry of Health doctor-to-patient video consultation platform enabling rural citizens and PHC kiosks to consult MBBS & specialist physicians online.',
        'description_hi': 'स्वास्थ्य मंत्रालय की मुफ्त ऑनलाइन वीडियो डॉक्टर परामर्श सेवा जिससे घर या गांव के केंद्र से विशेषज्ञ डॉक्टर व ई-पर्चा प्राप्त किया जा सकता है।',
        'description_mr': 'केंद्रीय आरोग्य मंत्रालयाची मोफत व्हिडिओ डॉक्टर सल्ला सेवा. ग्रामीण रुग्ण व आरोग्य केंद्रांद्वारे तज्ज्ञ डॉक्टरांचा सल्ला व ई-प्रिस्क्रिप्शन उपलब्ध.',
        'eligibility_criteria': 'Universal access for all Indian citizens via web browser, smartphone app, or Ayushman Arogya Mandir (HWC) teleconsultation desk.',
        'key_benefits': 'Zero consultation fee, instant queue token, downloadable government e-prescription redeemable at PHCs and Jan Aushadhi Kendras.',
        'required_documents': 'Mobile number OTP & optional ABHA Health ID.',
        'official_portal_url': 'https://esanjeevani.mohfw.gov.in',
        'helpline_number': '104 / 1075',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
    {
        'scheme_name': 'Rashtriya Arogya Nidhi (RAN) & Critical Illness Financial Grant',
        'scheme_name_hi': 'राष्ट्रीय आरोग्य निधि (गंभीर रोग वित्तीय सहायता)',
        'scheme_name_mr': 'राष्ट्रीय आरोग्य निधी (गंभीर आजार आर्थिक सहाय्य)',
        'scheme_code': 'RAN',
        'authority_level': 'Central',
        'state_name': 'All India',
        'description': 'One-time tertiary financial grant up to ₹15,00,000 for BPL patients suffering from life-threatening cancer, cardiac, liver, or organ-transplant conditions treated at Super-Specialty Government Hospitals.',
        'description_hi': 'गरीबी रेखा से नीचे के गंभीर कैंसर, हृदय, किडनी व अंग प्रत्यारोपण रोगियों को सुपर-स्पेशलिटी सरकारी अस्पतालों में ₹15 लाख तक की एकमुश्त वित्तीय सहायता।',
        'description_mr': 'दारिद्र्यरेषेखालील रुग्णांना कर्करोग, हृदय शस्त्रक्रिया, यकृत व अवयव प्रत्यारोपणासारख्या गंभीर आजारांसाठी शासकीय सुपर-स्पेशालिटी रुग्णालयांत ₹१५ लाखांपर्यंत आर्थिक सहाय्य.',
        'eligibility_criteria': 'Patients below State Poverty Line treated at Government Medical Colleges / Super-Specialty Hospitals where treatment exceeds ₹5L PM-JAY cap.',
        'key_benefits': 'Direct revolving fund release to hospital Medical Superintendent covering high-cost transplants, valve surgeries, and targeted oncology therapy.',
        'required_documents': 'BPL Ration Card / Income Certificate, Medical Superintendent Cost Estimate, Aadhaar Card.',
        'official_portal_url': 'https://mohfw.gov.in',
        'helpline_number': '1800-180-1104',
        'last_verified_date': '2026-04-01',
        'is_active': True,
    },
]

DEFAULT_INSURANCES_CATALOG = [
    {
        'provider_name': 'General Insurance Council / Public Sector Insurers',
        'policy_name': 'Arogya Sanjeevani Standard Health Policy',
        'policy_type': 'Standard Individual & Family Floater',
        'coverage_amount': '₹1,00,000 to ₹5,00,000',
        'key_benefits': 'Standardized IRDAI product covering basic hospitalization, day care treatments, pre-hospitalization (30 days), post-hospitalization (60 days), cataract surgery, and AYUSH treatments.',
        'common_exclusions': 'Cosmetic surgeries, self-inflicted injuries, experimental therapies, routine OPD consultations outside hospitalization.',
        'claim_process_steps': '1. Cashless: Intimate hospital TPA desk 48 hrs before planned admission or within 24 hrs of emergency admission with e-card & photo ID. 2. Reimbursement: Submit discharge summary, final bill, receipts & prescription within 30 days.',
        'official_link': 'https://irdai.gov.in',
        'last_verified_date': '2026-04-01',
    },
    {
        'provider_name': 'Public Sector & Star / PSU Health Insurers',
        'policy_name': 'Senior Citizen Specialized Care & Red Carpet Shield',
        'policy_type': 'Geriatric Health Insurance (Age 60–80+)',
        'coverage_amount': '₹3,00,000 to ₹10,00,000',
        'key_benefits': 'Covers cardiac emergencies, joint replacements, dialysis sessions, stroke rehabilitation, home healthcare nursing support, and annual geriatric health checkups.',
        'common_exclusions': 'Pre-existing disease waiting period of 12–24 months depending on plan; routine dental work; spectacles.',
        'claim_process_steps': '1. Present Senior Health Card at network hospital TPA counter. 2. Hospital submits cashless pre-authorization. 3. Insurer approves within 2 hours; pay only non-medical consumables at discharge.',
        'official_link': 'https://irdai.gov.in',
        'last_verified_date': '2026-04-01',
    },
    {
        'provider_name': 'Department of Financial Services (Govt. of India Banks)',
        'policy_name': 'PMSBY & PMJJBY Micro Accident & Life Assurance',
        'policy_type': 'Micro Social Insurance (₹20/yr & ₹436/yr)',
        'coverage_amount': '₹2,00,000 Accident + ₹2,00,000 Life',
        'key_benefits': 'PMSBY (₹20/year, Age 18–70) covers ₹2 Lakh accidental death or permanent total disability. PMJJBY (₹436/year, Age 18–50) covers ₹2 Lakh natural/accidental life assurance auto-debited via bank account.',
        'common_exclusions': 'Self-inflicted injury, suicide exclusion in Year 1 under PMJJBY, lapsed bank auto-debit mandate.',
        'claim_process_steps': '1. Activate directly via Jan Dhan / Savings Bank branch or net-banking. 2. In event of claim, nominee submits Death/Disability Certificate, FIR (for PMSBY), and Bank Claim Form within 30–60 days.',
        'official_link': 'https://jansuraksha.gov.in',
        'last_verified_date': '2026-04-01',
    },
    {
        'provider_name': 'Employees\' State Insurance Corporation (ESIC)',
        'policy_name': 'ESIC Complete Cashless Medical & Maternity Security',
        'policy_type': 'Employer-Employee Statutory Health Security',
        'coverage_amount': 'Unlimited Cashless Medical Care',
        'key_benefits': 'Zero upper financial cap! Covers full outpatient, inpatient, super-specialty surgery, sickness cash wage benefit (70–90%), maternity leave benefit, and family coverage via ESIC e-Pehchan Card.',
        'common_exclusions': 'Applies to factory/establishment employees earning up to ₹21,000/month (₹25,000 for PwD).',
        'claim_process_steps': '1. Collect e-Pehchan Card from employer ESIC portal. 2. Visit nearest ESIC Dispensary or tie-up hospital. 3. Referral letter enables zero-cash super-specialty treatment.',
        'official_link': 'https://www.esic.gov.in',
        'last_verified_date': '2026-04-01',
    },
    {
        'provider_name': 'NHA / State Health Agency Co-Branded Assurance',
        'policy_name': 'Ayushman Golden Card + Top-Up Coordination Guide',
        'policy_type': 'Public Golden Card + Private Top-Up Claims',
        'coverage_amount': '₹5,00,000 Base + Unlimited Super Top-Up',
        'key_benefits': 'Explains how families combine PM-JAY/MJPJAY Golden Card (₹5L cashless base) with private Super Top-Up health policies or employer Mediclaim during high-cost cardiac/cancer/orthopedic surgeries.',
        'common_exclusions': 'Duplicate reimbursement cannot exceed 100% of total actual hospital bill across policies.',
        'claim_process_steps': '1. Register PM-JAY / MJPJAY Golden Card at Hospital Ayushman Mitra Desk first. 2. Obtain itemized final bill & settlement certificate. 3. Claim remaining balance over ₹5L via private insurer reimbursement.',
        'official_link': 'https://beneficiary.nha.gov.in',
        'last_verified_date': '2026-04-01',
    },
    {
        'provider_name': 'IRDAI Cashless Everywhere Framework (2024–2026)',
        'policy_name': 'IRDAI Cashless Everywhere & Emergency TPA Desk Protocol',
        'policy_type': 'Regulatory Patient Protection Framework',
        'coverage_amount': 'All Registered Private & Network Hospitals',
        'key_benefits': 'Allows policyholders to avail Cashless Admission even in non-network registered hospitals (15+ beds) if intimated 48 hrs prior for planned surgery or within 48 hrs for emergencies, with 1-to-3 hour discharge approval mandate.',
        'common_exclusions': 'Hospital must not be on insurer\'s blacklisted / excluded providers list.',
        'claim_process_steps': '1. Inform insurer toll-free desk 48 hrs prior (planned) or immediately on emergency admission. 2. Submit policy copy + KYC to hospital billing desk. 3. Escalate any delay over 3 hrs at discharge to IRDAI Bima Bharosa portal.',
        'official_link': 'https://bimabharosa.irdai.gov.in',
        'last_verified_date': '2026-04-01',
    },
]


def ensure_schemes_and_insurance_data():
    """Upserts expanded schemes (including Golden Card / Vaya Vandana / ABHA) & insurance guides."""
    existing_schemes = {s.scheme_code: s for s in GovernmentScheme.query.all()}
    for item in DEFAULT_SCHEMES_CATALOG:
        code = item['scheme_code']
        if code not in existing_schemes:
            db.session.add(GovernmentScheme(**item))
        else:
            existing = existing_schemes[code]
            # Upgrade legacy portal URLs & Golden Card details while preserving custom admin URLs
            if code in ('PMJAY', 'MJPJAY', 'PMSMA', 'PMBJP', 'RBSK'):
                if not existing.official_portal_url or 'jeevandayee.gov.in' in existing.official_portal_url or 'pmjay.gov.in' in existing.official_portal_url or 'rbsk.gov.in' in existing.official_portal_url or 'nhp.gov.in' in existing.official_portal_url or existing.official_portal_url == item['official_portal_url']:
                    existing.official_portal_url = item['official_portal_url']
                existing.last_verified_date = item['last_verified_date']
                if code == 'PMJAY' and 'Golden Card' not in (existing.scheme_name or ''):
                    existing.scheme_name = item['scheme_name']
                    existing.scheme_name_hi = item['scheme_name_hi']
                    existing.scheme_name_mr = item['scheme_name_mr']
                    existing.description = item['description']
                    existing.key_benefits = item['key_benefits']
                elif code == 'MJPJAY' and 'Golden Card' not in (existing.scheme_name or ''):
                    existing.scheme_name = item['scheme_name']
                    existing.scheme_name_mr = item['scheme_name_mr']

    existing_ins_names = {i.policy_name for i in InsuranceInfo.query.all()}
    for ins_item in DEFAULT_INSURANCES_CATALOG:
        if ins_item['policy_name'] not in existing_ins_names:
            db.session.add(InsuranceInfo(**ins_item))

    db.session.commit()


def ensure_doctor_and_enrolled_data():
    """
    Guarantees that doctor@medikiosk.com is linked to an active Doctor record
    and enrolled patients have authentic appointments, clinical history, and
    lab reports with realistic clinical urgency indicators.
    """
    from models import Appointment, MedicalReport
    from datetime import datetime, timedelta

    ensure_schemes_and_insurance_data()

    doctor_user = User.query.filter_by(email='doctor@medikiosk.com').first()
    if not doctor_user:
        return

    # 1. Ensure Doctor entity linked to doctor_user
    doc = Doctor.query.filter_by(user_id=doctor_user.id).first()
    if not doc:
        doc = Doctor.query.filter(Doctor.name.ilike('%Rajesh Deshmukh%')).first()
        if doc:
            doc.user_id = doctor_user.id
        else:
            spec = DoctorSpecialization.query.filter_by(name='Cardiologist').first() or DoctorSpecialization.query.first()
            doc = Doctor(
                user_id=doctor_user.id,
                name='Dr. Rajesh Deshmukh, MD',
                specialization_id=spec.id if spec else 1,
                qualification='MBBS, MD (Medicine), DM (Cardiology)',
                experience_years=18,
                hospital_affiliation='Sangli Civil & Apex Heart Care Centre, Wanlesswadi',
                consultation_fee=450,
                available_days='Mon, Tue, Wed, Thu, Fri, Sat',
                available_time_slots=json.dumps(['09:00 AM', '11:00 AM', '02:30 PM', '05:00 PM', '06:30 PM']),
                rating=4.9,
                review_count=215,
                location='Sangli',
                district='Sangli',
                pin_code='416416',
                languages_spoken='Marathi, Hindi, English',
                bio='Lead Cardiologist and Internal Medicine Consultant in Sangli. Expert in clinical triage, ECG interpretation, hypertension, and rural healthcare access.',
                verified=True
            )
            db.session.add(doc)
        db.session.commit()

    # Ensure specialized doctors (Diabetologist & Neurologist) exist for organ-severity matching
    diab_spec = DoctorSpecialization.query.filter_by(name='Diabetologist').first()
    if diab_spec and not Doctor.query.filter_by(specialization_id=diab_spec.id).first():
        db.session.add(Doctor(
            name='Dr. Kavita S. Kulkarni',
            specialization_id=diab_spec.id,
            qualification='MBBS, MD (Medicine), Fellowship in Diabetology',
            experience_years=14,
            hospital_affiliation='Kulkarni Diabetes & Endocrine Care Hospital, Sangli',
            consultation_fee=450,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['09:00 AM', '11:00 AM', '04:00 PM', '06:30 PM']),
            rating=4.9,
            review_count=230,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Senior Diabetologist and Metabolic Physician specializing in Type 2 Diabetes, HbA1c optimization, diabetic ketoacidosis prevention, and insulin therapy.',
            verified=True
        ))
    neuro_spec = DoctorSpecialization.query.filter_by(name='Neurologist').first()
    if neuro_spec and not Doctor.query.filter_by(specialization_id=neuro_spec.id).first():
        db.session.add(Doctor(
            name='Dr. Siddharth Patwardhan',
            specialization_id=neuro_spec.id,
            qualification='MBBS, MD (Medicine), DM (Neurology)',
            experience_years=15,
            hospital_affiliation='Apex Super Speciality Hospital & Stroke Center, Sangli',
            consultation_fee=650,
            available_days='Mon, Tue, Wed, Thu, Fri, Sat',
            available_time_slots=json.dumps(['10:00 AM', '12:00 PM', '03:30 PM', '06:00 PM']),
            rating=4.9,
            review_count=184,
            location='Sangli',
            district='Sangli',
            pin_code='416416',
            languages_spoken='Marathi, Hindi, English',
            bio='Consultant Neurologist and Acute Stroke Specialist in Sangli. Treats ischemic stroke, peripheral neuropathy, thyroid-neurological disorders, and epilepsy.',
            verified=True
        ))
    db.session.commit()

    # 2. Ensure Appointments for Enrolled Patients
    patient1 = User.query.filter_by(email='patient@medikiosk.com').first()
    patient2 = User.query.filter_by(email='anita.sharma@example.com').first()
    patient3 = User.query.filter_by(email='aryapatil300@gmail.com').first()

    today_str = datetime.utcnow().strftime('%Y-%m-%d')
    tomorrow_str = (datetime.utcnow() + timedelta(days=1)).strftime('%Y-%m-%d')
    yesterday_str = (datetime.utcnow() - timedelta(days=1)).strftime('%Y-%m-%d')

    if patient1 and not Appointment.query.filter_by(patient_id=patient1.id, doctor_id=doc.id).first():
        appt1 = Appointment(
            patient_id=patient1.id,
            doctor_id=doc.id,
            appointment_date=tomorrow_str,
            time_slot='11:00 AM',
            status='booked',
            symptoms_description='Mild chest tightness, occasional dizziness, and home BP recorded at 155/95 mmHg.',
            notes='Initial clinical consultation for hypertension management and lipid risk stratification.'
        )
        db.session.add(appt1)

    if patient2 and not Appointment.query.filter_by(patient_id=patient2.id, doctor_id=doc.id).first():
        appt2 = Appointment(
            patient_id=patient2.id,
            doctor_id=doc.id,
            appointment_date=today_str,
            time_slot='02:30 PM',
            status='booked',
            symptoms_description='Acute shortness of breath upon exertion and irregular palpitations during daily tasks.',
            notes='Advised urgent ECG and cardiac enzyme evaluation. Priority clinical review.'
        )
        db.session.add(appt2)

    if patient3 and not Appointment.query.filter_by(patient_id=patient3.id, doctor_id=doc.id).first():
        appt3 = Appointment(
            patient_id=patient3.id,
            doctor_id=doc.id,
            appointment_date=yesterday_str,
            time_slot='09:30 AM',
            status='completed',
            symptoms_description='Chronic fatigue, polydipsia, fasting blood glucose 248 mg/dL.',
            notes='Diagnosed with uncontrolled Type 2 Diabetes. Prescribed Metformin 500mg BD. Re-check fasting sugar in 2 weeks.'
        )
        db.session.add(appt3)

    db.session.commit()

    # 3. Ensure Enrolled Patient Lab Reports Exist
    if patient1 and not MedicalReport.query.filter_by(patient_id=patient1.id).first():
        params1 = [
            {'name': 'Total Cholesterol', 'value': 245, 'unit': 'mg/dL', 'normal_range': '< 200 mg/dL', 'status': 'High'},
            {'name': 'Triglycerides', 'value': 210, 'unit': 'mg/dL', 'normal_range': '< 150 mg/dL', 'status': 'High'},
            {'name': 'HDL Cholesterol', 'value': 38, 'unit': 'mg/dL', 'normal_range': '> 40 mg/dL', 'status': 'Low'},
            {'name': 'LDL Cholesterol', 'value': 165, 'unit': 'mg/dL', 'normal_range': '< 100 mg/dL', 'status': 'High'},
            {'name': 'Fasting Blood Sugar', 'value': 118, 'unit': 'mg/dL', 'normal_range': '70 - 99 mg/dL', 'status': 'Borderline'}
        ]
        summary1 = {
            'en': 'Elevated total cholesterol (245 mg/dL) and borderline fasting sugar. Moderate cardiovascular risk.',
            'hi': 'कुल कोलेस्ट्रॉल (245 mg/dL) बढ़ा हुआ है। हृदय रोग का मध्यम जोखिम।',
            'mr': 'एकूण कोलेस्टेरॉल (२४५ mg/dL) वाढले आहे. आहारावर नियंत्रण व तपासणी आवश्यक.'
        }
        rep1 = MedicalReport(
            patient_id=patient1.id,
            title='Comprehensive Lipid & Metabolic Profile',
            report_type='Blood Test',
            modality='blood_test',
            severity='Moderate',
            affected_organ='heart',
            condition_name='Dyslipidemia & Borderline Hyperglycemia',
            specialist_recommended='Cardiologist / General Physician',
            structured_data=json.dumps(params1),
            multilingual_summary=json.dumps(summary1),
            analysis_json=json.dumps({
                'modality': 'blood_test',
                'severity': 'Moderate',
                'affected_organ': 'heart',
                'condition_name': 'Dyslipidemia & Borderline Hyperglycemia',
                'urgency': 'Routine / Follow-up within 1 week',
                'primary_finding': 'Elevated serum LDL and total cholesterol indicate early atherosclerotic risk.',
                'simple_explanation': summary1,
                'parameters': params1
            })
        )
        db.session.add(rep1)

    if patient2 and not MedicalReport.query.filter_by(patient_id=patient2.id).first():
        params2 = [
            {'name': 'Heart Rate', 'value': 112, 'unit': 'bpm', 'normal_range': '60 - 100 bpm', 'status': 'High (Tachycardia)'},
            {'name': 'ST Segment V2-V4', 'value': 3.5, 'unit': 'mm', 'normal_range': '< 1.0 mm', 'status': 'Critical Elevation'},
            {'name': 'Troponin I', 'value': 2.8, 'unit': 'ng/mL', 'normal_range': '< 0.04 ng/mL', 'status': 'Critically Elevated'},
            {'name': 'Q-Wave Presence', 'value': 'Pathologic', 'unit': 'leads III, aVF', 'normal_range': 'Absent', 'status': 'Abnormal'}
        ]
        summary2 = {
            'en': 'Acute anterior ST-elevation myocardial infarction (STEMI) patterns detected. Requires emergency hospital care.',
            'hi': 'तीव्र मायोकार्डियल इन्फ्रक्शन (हार्ट अटैक) के संकेत। तत्काल आपातकालीन चिकित्सा आवश्यक।',
            'mr': 'तातडीचा हृदयविकाराचा झटका (STEMI). ताबडतोब अतिदक्षता विभागात (ICU) भरती व्हा.'
        }
        rep2 = MedicalReport(
            patient_id=patient2.id,
            title='12-Lead Emergency Electrocardiogram (ECG)',
            report_type='ECG',
            modality='ecg',
            severity='Critical',
            affected_organ='heart',
            condition_name='Acute Anterior Wall STEMI',
            specialist_recommended='Interventional Cardiologist',
            structured_data=json.dumps(params2),
            multilingual_summary=json.dumps(summary2),
            analysis_json=json.dumps({
                'modality': 'ecg',
                'severity': 'Critical',
                'affected_organ': 'heart',
                'condition_name': 'Acute Anterior Wall STEMI',
                'urgency': 'Emergency - Immediate ICU evaluation',
                'primary_finding': 'ST elevation > 3mm in anterior chest leads indicates acute coronary occlusion.',
                'simple_explanation': summary2,
                'parameters': params2
            })
        )
        db.session.add(rep2)

    db.session.commit()
    print("Doctor link, enrolled appointments, and patient reports verified successfully.")

