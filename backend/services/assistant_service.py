import re

# Emergency keywords across languages
EMERGENCY_TRIGGERS = [
    # English
    'chest pain', 'heart attack', 'cannot breathe', 'difficulty breathing', 'shortness of breath',
    'severe bleeding', 'unconscious', 'passed out', 'stroke', 'face drooping', 'arm weakness',
    'slurred speech', 'snake bite', 'poison', 'convulsion', 'seizure', 'severe trauma',
    # Hindi
    'सीने में दर्द', 'दिल का दौरा', 'सांस नहीं आ रही', 'बेहोश', 'खून बह रहा', 'सांस लेने में दिक्कत',
    'लकवा', 'स्ट्रोक', 'सांप ने काट लिया', 'जहर', 'दौरा पड़ना',
    # Marathi
    'छातीत दुखणे', 'हृदयाचा झटका', 'श्वास घेता येत नाही', 'दम लागणे', 'बेशुद्ध', 'रक्तस्त्राव',
    'पक्षाघात', 'तोंडाचा पक्षाघात', 'सर्पदंश', 'साप चावला', 'विषबाधा', 'फिट येणे', 'गरगरणे'
]

def check_emergency(user_text):
    text_lower = user_text.lower()
    for trigger in EMERGENCY_TRIGGERS:
        if trigger in text_lower:
            return True, trigger
    return False, None


def get_emergency_response(lang='en'):
    if lang == 'mr':
        return {
            'is_emergency': True,
            'response': (
                "🚨 **तातडीची वैद्यकीय आणीबाणी सूचना!** 🚨\n\n"
                "आपण नमूद केलेली लक्षणे गंभीर असू शकतात. कृपया वेळ न दवडता त्वरित वैद्यकीय मदत मिळवा:\n\n"
                "• **तातडीची रुग्णवाहिका: 108 वर त्वरित कॉल करा**\n"
                "• **राष्ट्रीय आपत्कालीन सेवा: 112**\n"
                "• **महाराष्ट्र आरोग्य सल्ला हेल्पलाइन: 104**\n\n"
                "रुग्णाला तातडीने जवळच्या शासकीय किंवा मोठ्या रुग्णालयाच्या अतिदक्षता विभागात (ICU/Emergency) दाखल करा. रुग्णाला एकटे सोडू नका."
            ),
            'action_link': '/facilities',
            'action_text': 'जवळचे २४x७ आपत्कालीन रुग्णालय शोधा'
        }
    elif lang == 'hi':
        return {
            'is_emergency': True,
            'response': (
                "🚨 **आपातकालीन चिकित्सा चेतावनी!** 🚨\n\n"
                "आपके द्वारा बताए गए लक्षण अत्यंत गंभीर हो सकते हैं। कृपया बिना किसी देरी के तुरंत आपातकालीन सहायता लें:\n\n"
                "• **एम्बुलेंस हेल्पलाइन: 108 पर तुरंत कॉल करें**\n"
                "• **राष्ट्रीय आपातकालीन नंबर: 112**\n"
                "• **स्वास्थ्य हेल्पलाइन: 104**\n\n"
                "मरीज को तुरंत निकटतम आपातकालीन अस्पताल ले जाएं। मरीज को अकेला न छोड़ें।"
            ),
            'action_link': '/facilities',
            'action_text': 'निकटतम 24x7 आपातकालीन अस्पताल देखें'
        }
    else:
        return {
            'is_emergency': True,
            'response': (
                "🚨 **MEDICAL EMERGENCY ALERT!** 🚨\n\n"
                "The symptoms described may indicate an urgent, life-threatening condition. Please take immediate action:\n\n"
                "• **Call 108 for Emergency Ambulance Services immediately**\n"
                "• **National Emergency Helpline: 112**\n"
                "• **Health Information Helpline: 104**\n\n"
                "Proceed without delay to the nearest hospital Emergency Room or Trauma Centre. Do not drive yourself; seek immediate assistance."
            ),
            'action_link': '/facilities',
            'action_text': 'Locate Nearest 24x7 Emergency Hospital'
        }


def process_assistant_query(query, lang='en', user_name='Patient'):
    query_clean = query.strip()
    query_lower = query_clean.lower()

    # Step 1: Emergency Check
    is_emerg, trigger = check_emergency(query_clean)
    if is_emerg:
        return get_emergency_response(lang)

    # Step 2: Medication prescription guardrail
    prescribe_keywords = ['medicine for', 'tablet for', 'syrup for', 'dose of', 'which antibiotic',
                          'दवा बताओ', 'गोली कौन सी लूं', 'कोणती गोळी घेऊ', 'औषध सांगा', 'औषध लिहून द्या']
    if any(k in query_lower for k in prescribe_keywords):
        if lang == 'mr':
            return {
                'is_emergency': False,
                'response': (
                    "⚠️ **औषध सुरक्षेचा नियम:**\n"
                    "मी एक शैक्षणिक डिजिटल सहाय्यक आहे आणि वैद्यकीय नियमांनुसार थेट औषधे सुचवू किंवा बदलू शकत नाही. चुकीचे औषध आरोग्यास धोकादायक ठरू शकते.\n\n"
                    "कृपया अचूक तपासणी आणि प्रिस्क्रिप्शनसाठी आमच्या **'डॉक्टर शोधा व अपॉइंटमेंट'** सुविधेचा वापर करून तज्ज्ञ डॉक्टरांशी संपर्क साधा."
                ),
                'action_link': '/doctors',
                'action_text': 'तज्ज्ञ डॉक्टर शोधा'
            }
        elif lang == 'hi':
            return {
                'is_emergency': False,
                'response': (
                    "⚠️ **दवा सुरक्षा नियम:**\n"
                    "मैं एक शैक्षणिक एआई सहायक हूँ और चिकित्सा सुरक्षा नियमों के तहत किसी भी दवा या खुराक (Dose) का सुझाव नहीं दे सकता।\n\n"
                    "सुरक्षित व सही उपचार के लिए कृपया हमारे **'डॉक्टर खोजें एवं अपॉइंटमेंट'** सेक्शन में जाकर पंजीकृत चिकित्सक से परामर्श लें।"
                ),
                'action_link': '/doctors',
                'action_text': 'डॉक्टर अपॉइंटमेंट बुक करें'
            }
        else:
            return {
                'is_emergency': False,
                'response': (
                    "⚠️ **Medication Safety Protocol:**\n"
                    "As an educational healthcare assistant, I am not permitted to prescribe medications, suggest dosages, or modify existing treatments.\n\n"
                    "Safe treatment requires clinical diagnosis by a certified doctor. You can find verified specialists and book an appointment right on our platform."
                ),
                'action_link': '/doctors',
                'action_text': 'Book Doctor Consultation'
            }

    # Step 3: Platform Navigation & Feature Queries
    if any(k in query_lower for k in ['appointment', 'book doctor', 'doctor', 'अपॉइंटमेंट', 'डॉक्टर', 'वैद्य']):
        if lang == 'mr':
            return {
                'is_emergency': False,
                'response': (
                    "🩺 **डॉक्टर अपॉइंटमेंट कशी बुक करावी?**\n\n"
                    "1. वर दिलेल्या मेनूमधून **'डॉक्टर्स'** पर्यायावर क्लिक करा.\n"
                    "2. आपल्या गरजेनुसार तज्ज्ञ (उदा. हृदयरोगतज्ज्ञ, बालरोगतज्ज्ञ) किंवा शहर निवडा.\n"
                    "3. डॉक्टरांचे प्रोफाइल, अनुभव आणि फी पाहून सोयीची वेळ (Time Slot) निवडा.\n"
                    "4. 'Book Appointment' वर क्लिक करून त्वरित पुष्टी मिळवा."
                ),
                'action_link': '/doctors',
                'action_text': 'डॉक्टर यादी पहा'
            }
        elif lang == 'hi':
            return {
                'is_emergency': False,
                'response': (
                    "🩺 **डॉक्टर अपॉइंटमेंट कैसे बुक करें?**\n\n"
                    "1. नेविगेशन बार में **'डॉक्टर्स'** पेज पर जाएं।\n"
                    "2. अपनी बीमारी या विशेषज्ञता (कार्डियोलॉजिस्ट, फिजिशियन आदि) अनुसार फ़िल्टर करें।\n"
                    "3. डॉक्टर की योग्यता, शुल्क और समय स्लॉट चुनकर 'Book Appointment' पर क्लिक करें।"
                ),
                'action_link': '/doctors',
                'action_text': 'डॉक्टर खोजें'
            }
        else:
            return {
                'is_emergency': False,
                'response': (
                    "🩺 **How to Book a Doctor Consultation:**\n\n"
                    "1. Navigate to the **'Doctors'** page in the top menu.\n"
                    "2. Filter by specialization (Cardiologist, Pulmonologist, etc.) or location.\n"
                    "3. Select your preferred date and time slot.\n"
                    "4. Confirm booking to instantly track your appointment on your Patient Dashboard."
                ),
                'action_link': '/doctors',
                'action_text': 'Explore Doctors'
            }

    if any(k in query_lower for k in ['report', 'blood test', 'cbc', 'ocr', 'अहवाल', 'रिपोर्ट', 'रक्त चाचणी']):
        if lang == 'mr':
            return {
                'is_emergency': False,
                'response': (
                    "📋 **वैद्यकीय अहवाल (Medical Report) कसा समजून घ्यावा?**\n\n"
                    "आमच्या **'अहवाल विश्लेषण' (Report Analyzer)** टूलमध्ये:\n"
                    "• आपल्या रक्त तपासणीचा PDF किंवा फोटो अपलोड करा.\n"
                    "• आमचे स्मार्ट OCR तंत्रज्ञान हिमोग्लोबिन, साखर, कोलेस्ट्रॉल, क्रिएटिनिन यांसारखे महत्त्वाचे घटक वेगळे करते.\n"
                    "• सामान्य मर्यादेपेक्षा (Reference Range) कमी किंवा जास्त असलेले आकडे सोप्या मराठी भाषेत समजावून सांगते."
                ),
                'action_link': '/reports',
                'action_text': 'अहवाल अपलोड करा'
            }
        elif lang == 'hi':
            return {
                'is_emergency': False,
                'response': (
                    "📋 **मेडिकल रिपोर्ट कैसे समझें?**\n\n"
                    "हमारे **'रिपोर्ट विश्लेषक' (Report Analyzer)** में:\n"
                    "• अपनी ब्लड टेस्ट रिपोर्ट की फोटो या PDF अपलोड करें।\n"
                    "• सिस्टम स्वचालित रूप से हीमोग्लोबिन, शुगर, किडनी व लिवर टेस्ट के मान निकालता है।\n"
                    "• कौन से मान सामान्य हैं और कौन से अधिक/कम, यह सरल हिंदी भाषा में समझाया जाता है।"
                ),
                'action_link': '/reports',
                'action_text': 'रिपोर्ट अपलोड करें'
            }
        else:
            return {
                'is_emergency': False,
                'response': (
                    "📋 **How to Understand Your Medical Reports:**\n\n"
                    "Using our **Report Analyzer**:\n"
                    "• Upload a PDF or clear photo of your lab test.\n"
                    "• Our OCR system detects clinical parameters (Hb, Sugar, Creatinine, Cholesterol, etc.).\n"
                    "• Values outside standard biological reference ranges are highlighted with plain-language explanations in English, Hindi, and Marathi."
                ),
                'action_link': '/reports',
                'action_text': 'Analyze Lab Report'
            }

    if any(k in query_lower for k in ['3d', 'anatomy', 'organ', 'heart', 'lungs', 'शरीर', 'अवयव', 'हार्ट', 'फेफड़ा', 'मेंदू']):
        if lang == 'mr':
            return {
                'is_emergency': False,
                'response': (
                    "🫀 **इंटरॲक्टिव्ह 3D मानवी शरीर (3D Anatomy):**\n\n"
                    "आमच्या 3D मानवी शरीर मॉडेलद्वारे आपण मेंदू, हृदय, फुफ्फुसे, यकृत, जठर आणि मूत्रपिंड या अवयवांची रचना पाहू शकता.\n"
                    "कोणत्याही अवयवावर क्लिक करून त्याचे कार्य आणि संबंधित आजारांची शैक्षणिक माहिती मिळवा."
                ),
                'action_link': '/anatomy',
                'action_text': '3D ॲनाटॉमी पाहा'
            }
        elif lang == 'hi':
            return {
                'is_emergency': False,
                'response': (
                    "🫀 **इंटरएक्टिव 3D मानव शरीर (3D Anatomy):**\n\n"
                    "हमारे 3D विज़ुअलाइज़र में आप मस्तिष्क, हृदय, फेफड़े, लिवर, आमाशय और किडनी को 360 डिग्री घुमाकर देख सकते हैं।\n"
                    "किसी भी अंग पर क्लिक करके उसके कार्य और उससे जुड़ी बीमारियों की जानकारी प्राप्त करें।"
                ),
                'action_link': '/anatomy',
                'action_text': '3D शरीर एक्सप्लोर करें'
            }
        else:
            return {
                'is_emergency': False,
                'response': (
                    "🫀 **Interactive 3D Anatomy Visualizer:**\n\n"
                    "Explore key human organs in full 3D: Brain, Heart, Lungs, Liver, Kidneys, and Stomach.\n"
                    "Rotate, zoom, and select any organ to inspect its anatomical role and associated common diseases with multilingual educational guides."
                ),
                'action_link': '/anatomy',
                'action_text': 'Explore 3D Anatomy'
            }

    if any(k in query_lower for k in ['scheme', 'ayushman', 'pmjay', 'mjpjay', 'insurance', 'योजना', 'विमा', 'आयुष्मान']):
        if lang == 'mr':
            return {
                'is_emergency': False,
                'response': (
                    "🏛️ **शासकीय आरोग्य योजना व विमा सहाय्य:**\n\n"
                    "• **आयुष्मान भारत (PM-JAY):** देशभरात ₹५ लाख प्रति कुटुंब मोफत कॅशलेस उपचार.\n"
                    "• **महात्मा ज्योतिराव फुले योजना (MJPJAY):** महाराष्ट्रातील पिवळे/केशरी शिधापत्रिकाधारकांना ₹५ लाखांपर्यंत मोफत शस्त्रक्रिया.\n"
                    "• **जन औषधी केंद्र:** ५०% ते ९०% स्वस्त जेनेरिक औषधे.\n"
                    "आमच्या 'आरोग्य योजना' पेजवर पात्रता तपासा आणि थेट अधिकृत पोर्टलची लिंक मिळवा."
                ),
                'action_link': '/schemes',
                'action_text': 'योजनांची माहिती पहा'
            }
        elif lang == 'hi':
            return {
                'is_emergency': False,
                'response': (
                    "🏛️ **सरकारी स्वास्थ्य योजनाएं एवं बीमा:**\n\n"
                    "• **आयुष्मान भारत (PM-JAY):** प्रति परिवार प्रति वर्ष ₹5 लाख का मुफ्त कैशलेस इलाज।\n"
                    "• **प्रधानमंत्री सुरक्षित मातृत्व अभियान:** हर माह 9 तारीख को गर्भवती महिलाओं की मुफ्त जांच।\n"
                    "• **जन औषधि केंद्र:** 50% से 90% सस्ती दवाइयां।\n"
                    "विस्तृत पात्रता, दस्तावेज और आधिकारिक लिंक के लिए हमारे 'योजनाएं' पेज पर जाएं।"
                ),
                'action_link': '/schemes',
                'action_text': 'योजनाएं देखें'
            }
        else:
            return {
                'is_emergency': False,
                'response': (
                    "🏛️ **Government Healthcare Schemes & Insurance:**\n\n"
                    "• **Ayushman Bharat (PM-JAY):** ₹5 Lakhs annual cashless cover per family across empaneled hospitals.\n"
                    "• **State Schemes (MJPJAY):** Comprehensive cashless surgical cover in Maharashtra.\n"
                    "• **PM Jan Aushadhi:** Quality generic medications at 50-90% savings.\n"
                    "Check eligibility, required documents, and verified application portals in our Schemes directory."
                ),
                'action_link': '/schemes',
                'action_text': 'View Government Schemes'
            }

    # Default friendly multi-lingual healthcare guidance
    if lang == 'mr':
        return {
            'is_emergency': False,
            'response': (
                f"नमस्कार {user_name}! मी आपला स्मार्ट आरोग्य सहाय्यक आहे.\n\n"
                "मी खालील गोष्टींमध्ये मदत करू शकतो:\n"
                "• डॉक्टरांची माहिती व अपॉइंटमेंट बुकिंग\n"
                "• रक्त तपासणी अहवाल (Report) समजून घेणे\n"
                "• 3D मानवी शरीर रचना व आजारांचे शिक्षण\n"
                "• जवळचे रुग्णालय, लॅब व औषध दुकाने शोधणे\n"
                "• आयुष्मान भारत व शासकीय आरोग्य योजना\n\n"
                "आपल्याला काय जाणून घ्यायचे आहे?"
            ),
            'action_link': '/doctors',
            'action_text': 'वैद्यकीय सेवा सुरू करा'
        }
    elif lang == 'hi':
        return {
            'is_emergency': False,
            'response': (
                f"नमस्ते {user_name}! मैं आपका डिजिटल स्वास्थ्य मित्र हूँ।\n\n"
                "मैं आपकी इन विषयों में सहायता कर सकता हूँ:\n"
                "• विशेषज्ञ डॉक्टर खोजें और अपॉइंटमेंट लें\n"
                "• ब्लड टेस्ट रिपोर्ट को सरल भाषा में समझें\n"
                "• 3D मानव शरीर में अंगों व रोगों की जानकारी\n"
                "• नजदीकी अस्पताल और पैथोलॉजी लैब खोजना\n"
                "• आयुष्मान भारत और अन्य सरकारी स्वास्थ्य योजनाएं\n\n"
                "आप किस विषय में जानकारी चाहते हैं?"
            ),
            'action_link': '/doctors',
            'action_text': 'स्वास्थ्य सेवाएं देखें'
        }
    else:
        return {
            'is_emergency': False,
            'response': (
                f"Hello {user_name}! I am your Smart Healthcare Navigator.\n\n"
                "I can assist you with:\n"
                "• Finding verified doctors & booking consultations\n"
                "• Interpreting your blood test & medical reports\n"
                "• Exploring 3D Human Anatomy & disease education\n"
                "• Locating nearby hospitals, clinics, and labs\n"
                "• Checking eligibility for Ayushman Bharat & government schemes\n\n"
                "What would you like assistance with today?"
            ),
            'action_link': '/doctors',
            'action_text': 'Explore Services'
        }
