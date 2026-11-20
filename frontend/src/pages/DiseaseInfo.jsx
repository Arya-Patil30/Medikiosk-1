import React, { useState, useEffect } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import {
  BookOpen, Search, Activity, Stethoscope, AlertTriangle,
  CheckCircle2, ArrowRight, ShieldAlert, HeartPulse, ChevronRight,
  Filter, Info, HelpCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const diseaseLibrary = [
  {
    id: 'pneumonia',
    title: 'Pneumonia (Lung Infection)',
    title_hi: 'निमोनिया (फेफड़ों का संक्रमण)',
    title_mr: 'न्यूमोनिया (फुफ्फुसांचा संसर्ग)',
    organ: 'lungs',
    category: 'Respiratory',
    severityDefault: 'Moderate',
    specialist: 'Pulmonologist / Chest Physician',
    overview: 'Pneumonia is an infection that inflames the air sacs (alveoli) in one or both lungs. The air sacs may fill with fluid or pus, causing cough with phlegm, fever, chills, and difficulty breathing.',
    overview_hi: 'निमोनिया फेफड़ों का एक गंभीर संक्रमण है जिसमें फेफड़ों की वायु थैली में द्रव या मवाद भर जाता है, जिससे तेज खांसी, बुखार और सांस लेने में कठिनाई होती है।',
    overview_mr: 'न्यूमोनिया हा फुफ्फुसांचा संसर्ग असून यात फुफ्फुसांच्या कप्प्यांमध्ये कफ किंवा पू साठतो, ज्यामुळे खोकला, ताप आणि धाप लागते.',
    symptoms: [
      'Chest pain when you breathe or cough',
      'Shortness of breath during normal daily tasks',
      'Cough producing greenish, yellow, or bloody mucus',
      'High fever, sweating, and shaking chills',
      'Fatigue and loss of appetite'
    ],
    causes: [
      'Bacterial pathogens (Streptococcus pneumoniae)',
      'Viral infections (Influenza, RSV, COVID-19)',
      'Aspiration of foreign fluids into the airways',
      'Weakened immunity or chronic smoking'
    ],
    diagnosticTests: 'Chest X-Ray (shows dense consolidation or patchy infiltrates), Sputum Culture, CBC Blood Test (elevated WBCs).',
    urgencyWarning: 'Seek immediate emergency attention if breathing becomes rapid/shallow, lips turn bluish (cyanosis), or oxygen saturation drops below 92%.'
  },
  {
    id: 'fracture',
    title: 'Bone Fracture (Distal Radius / Wrist)',
    title_hi: 'अस्थिभंग (हड्डी टूटना)',
    title_mr: 'हाड मोडणे (अस्थिभंग)',
    organ: 'bones',
    category: 'Orthopedic',
    severityDefault: 'Moderate',
    specialist: 'Orthopedic Surgeon',
    overview: 'A fracture is a break or crack in the continuity of bone cortex, commonly caused by high-impact trauma, vehicular falls, or sports injuries, frequently exacerbated by underlying osteoporosis.',
    overview_hi: 'हड्डी का टूटना या दरार आना जो किसी चोट या गिरने के कारण होता है। इसमें असहनीय दर्द, सूजन और अंग हिलाने में असमर्थता होती है।',
    overview_mr: 'अपघात, पडणे किंवा हाडांच्या अशक्तपणामुळे हाड मोडणे किंवा तडा जाणे. यामुळे तीव्र वेदना, सूज व अवयव हलवता न येणे अशी लक्षणे दिसतात.',
    symptoms: [
      'Immediate, sharp throbbing pain at injury site',
      'Rapid swelling, bruising, and visible deformity',
      'Inability to bear weight or rotate the limb',
      'Numbness or tingling sensation in fingers/toes'
    ],
    causes: [
      'Direct physical trauma or road traffic accident',
      'Slip and fall on an outstretched hand',
      'Osteopenia or low bone mineral density',
      'Repeated stress in athletes'
    ],
    diagnosticTests: 'Multi-view X-Ray (AP and Lateral projections), CT scan for complex intra-articular fractures.',
    urgencyWarning: 'Emergency if bone penetrates skin (open/compound fracture), or if fingers become cold and pale indicating vascular compromise.'
  },
  {
    id: 'disc_herniation',
    title: 'Lumbar Disc Herniation & Sciatica',
    title_hi: 'स्लिप डिस्क व साइटिका',
    title_mr: 'स्लिप डिस्क व मणक्याची झीज (सायटिका)',
    organ: 'bones',
    category: 'Spine & Neuro',
    severityDefault: 'Moderate',
    specialist: 'Spine Specialist / Neurosurgeon',
    overview: 'Occurs when the soft inner gel of an intervertebral disc pushes through a tear in the tougher exterior, irritating nearby lumbar spinal nerve roots (such as L4, L5, or S1).',
    overview_hi: 'रीढ़ की हड्डी के बीच की डिस्क का अपनी जगह से खिसक जाना, जिससे नसों पर दबाव पड़ता है और कमर व पैरों में तेज दर्द होता है।',
    overview_mr: 'मणक्यातील गादी सरकून नसांवर दाब पडणे. यामुळे कंबर, कंबरदुखी आणि पायात मुंग्या येऊन तीव्र वेदना होतात.',
    symptoms: [
      'Sharp radiating pain shooting down the buttock and leg',
      'Pins and needles tingling or numbness in the foot',
      'Weakness in leg muscles or difficulty lifting the toes',
      'Pain worsening after prolonged sitting or coughing'
    ],
    causes: [
      'Age-related wear and tear (disc degeneration)',
      'Improper heavy lifting with a bent spine',
      'Prolonged sedentary posture and lack of core strength',
      'Excess body weight placing lumbar strain'
    ],
    diagnosticTests: 'High-resolution Lumbar Spine MRI (demonstrates disc protrusion, thecal sac compression, and nerve impingement).',
    urgencyWarning: 'Immediate emergency if you develop sudden loss of bowel or bladder control, or numbness in the groin/saddle region (Cauda Equina Syndrome).'
  },
  {
    id: 'stroke',
    title: 'Acute Ischemic Stroke (Brain)',
    title_hi: 'ब्रेन स्ट्रोक (मस्तिष्क आघात)',
    title_mr: 'ब्रेन स्ट्रोक (मेंदूचा झटका)',
    organ: 'brain',
    category: 'Neurology',
    severityDefault: 'Critical',
    specialist: 'Neurologist / Interventional Neurosurgeon',
    overview: 'A medical emergency where blood supply to part of the brain is suddenly interrupted or reduced, preventing brain tissue from getting oxygen and nutrients, leading to rapid neuronal death.',
    overview_hi: 'मस्तिष्क में रक्त के थक्के के कारण रक्त संचार रुक जाना। यह जानलेवा स्थिति है जिसमें तत्काल अस्पताल पहुंचना जरूरी है।',
    overview_mr: 'मेंदूच्या रक्तवाहिनीत रक्ताची गाठ अडकून मेंदूला प्राणवायू न मिळणे. ही अत्यंत तातडीची व गंभीर वैद्यकीय स्थिती आहे.',
    symptoms: [
      'Facial drooping or uneven smile on one side',
      'Arm weakness: inability to raise one arm',
      'Slurred speech or difficulty understanding words',
      'Sudden loss of balance or severe dizziness',
      'Sudden blinding headache with no known cause'
    ],
    causes: [
      'Thrombus formation in cerebral artery or carotid stenosis',
      'Cardiac embolism secondary to atrial fibrillation',
      'Chronic uncontrolled hypertension and diabetes',
      'Hyperlipidemia and atherosclerosis'
    ],
    diagnosticTests: 'Emergency Brain MRI (Diffusion-Weighted Imaging - DWI) or non-contrast Head CT to rule out hemorrhage before thrombolytic therapy.',
    urgencyWarning: 'TIME IS BRAIN! Every minute counts. Dial 108 immediately. The golden window for intravenous thrombolysis is within 4.5 hours of symptom onset.'
  },
  {
    id: 'appendicitis',
    title: 'Acute Appendicitis',
    title_hi: 'एपेंडिसाइटिस (आंत का संक्रमण)',
    title_mr: 'अपेंडिसायटिस (आतड्याची सूज)',
    organ: 'intestines',
    category: 'Gastroenterology',
    severityDefault: 'Severe',
    specialist: 'General / Laparoscopic Surgeon',
    overview: 'Acute inflammation of the vermiform appendix, a finger-shaped pouch projecting from the cecum of the large intestine on the lower right side of the abdomen.',
    overview_hi: 'अपेंडिक्स में अचानक संक्रमण और सूजन आना। इसका समय पर इलाज न होने पर अपेंडिक्स फट सकता है जो अत्यंत खतरनाक है।',
    overview_mr: 'मोठ्या आतड्याला जोडलेल्या अपेंडिक्स अवयवाला सूज येणे व संसर्ग होणे. योग्य वेळेत शस्त्रक्रिया न केल्यास तो फुटू शकतो.',
    symptoms: [
      'Sudden pain starting around navel and shifting to right lower abdomen',
      'Pain worsening on coughing, walking, or pressing McBurney point',
      'Nausea, low-grade fever, and vomiting',
      'Abdominal bloating and loss of appetite'
    ],
    causes: [
      'Obstruction of the appendiceal lumen by a fecalith (hardened stool)',
      'Lymphoid hyperplasia following viral infection',
      'Bacterial proliferation inside the blocked appendix'
    ],
    diagnosticTests: 'Contrast-enhanced Abdominal CT (appendix diameter >6mm with periappendiceal fat stranding) or Abdominal Ultrasound.',
    urgencyWarning: 'If pain suddenly spreads across the whole abdomen with rigid belly, the appendix may have ruptured, leading to life-threatening peritonitis. Call 108.'
  },
  {
    id: 'fatty_liver',
    title: 'Non-Alcoholic Fatty Liver Disease (NAFLD)',
    title_hi: 'फैटी लिवर (यकृत में चर्बी)',
    title_mr: 'फॅटी लिव्हर (यकृतावर चरबी जमा होणे)',
    organ: 'liver',
    category: 'Hepatology',
    severityDefault: 'Mild',
    specialist: 'Gastroenterologist / Hepatologist',
    overview: 'A metabolic condition where excess fat droplets accumulate within hepatocytes (liver cells) in individuals who drink little or no alcohol, linked with insulin resistance and obesity.',
    overview_hi: 'लिवर की कोशिकाओं में अतिरिक्त वसा (फैट) का जमा होना। प्रारंभिक अवस्था में जीवनशैली और खानपान सुधार से यह ठीक हो सकता है।',
    overview_mr: 'यकृताच्या पेशींमध्ये अतिरिक्त चरबी साचणे. सुरुवातीला योग्य आहार, व्यायाम व वजन नियंत्रणाने हा आजार पूर्ण बरा होऊ शकतो.',
    symptoms: [
      'Often completely silent (asymptomatic) in early stages',
      'Mild dull ache in the upper right side of the abdomen',
      'Persistent tiredness and low energy',
      'Elevated SGPT / ALT levels on routine blood checkups'
    ],
    causes: [
      'High-sugar diet, refined carbs, and processed fats',
      'Obesity and sedentary lifestyle',
      'Insulin resistance and metabolic syndrome',
      'High triglycerides and cholesterol'
    ],
    diagnosticTests: 'Abdominal Ultrasound (diffuse increased hepatic echogenicity), Fibroscan (transient elastography), Liver Function Test (SGOT/SGPT).',
    urgencyWarning: 'Untreated NAFLD can progress to NASH, fibrosis, and irreversible cirrhosis over years. Consult a physician for dietary protocol.'
  },
  {
    id: 'diabetes',
    title: 'Type 2 Diabetes Mellitus',
    title_hi: 'टाइप २ मधुमेह (शुगर)',
    title_mr: 'प्रकार २ मधुमेह (डायबेटीस)',
    organ: 'pancreas',
    category: 'Endocrinology',
    severityDefault: 'Moderate',
    specialist: 'Diabetologist / Endocrinologist',
    overview: 'A chronic metabolic disorder where the pancreas produces insufficient insulin or peripheral tissues become resistant to insulin action, causing chronic hyperglycemia in the blood stream.',
    overview_hi: 'एक दीर्घकालिक चयापचय रोग जिसमें शरीर में इंसुलिन का प्रभाव कम हो जाता है और रक्त में शुगर की मात्रा बढ़ जाती है।',
    overview_mr: 'स्वादुपिंडातील इन्सुलिनचे प्रमाण किंवा कार्यक्षमता कमी झाल्यामुळे रक्तातील साखरेचे प्रमाण अनियंत्रित वाढणारा आजार.',
    symptoms: [
      'Frequent urination, especially at night (polyuria)',
      'Excessive unquenchable thirst (polydipsia)',
      'Unexplained weight loss despite eating normally',
      'Slow healing of skin cuts, sores, and frequent infections',
      'Blurry vision and tingling in feet'
    ],
    causes: [
      'Genetic predisposition and family history',
      'Excess body visceral adiposity (belly fat)',
      'Lack of physical movement and high refined glycemic diet',
      'Pancreatic beta-cell progressive exhaustion'
    ],
    diagnosticTests: 'Fasting Plasma Glucose (>=126 mg/dL), HbA1c Glycated Hemoglobin (>=6.5%), Oral Glucose Tolerance Test (OGTT).',
    urgencyWarning: 'Seek emergency medical help if blood glucose spikes above 300 mg/dL accompanied by nausea, fruity breath odor, or extreme confusion (DKA/HHS).'
  },
  {
    id: 'heart_attack',
    title: 'Acute Coronary Syndrome & STEMI (Heart Attack)',
    title_hi: 'हार्ट अटैक (तीव्र हृदय आघात)',
    title_mr: 'हार्ट अटॅक (हृदयविकाराचा झटका)',
    organ: 'heart',
    category: 'Cardiology',
    severityDefault: 'Critical',
    specialist: 'Interventional Cardiologist',
    overview: 'Occurs when a ruptured atherosclerotic plaque leads to acute total thrombotic occlusion of a coronary artery, cutting off blood and oxygen supply to myocardium (heart muscle).',
    overview_hi: 'हृदय की धमनी में थक्का जमने से रक्त संचार पूरी तरह रुक जाना। यह जानलेवा स्थिति है और तुरंत अस्पताल पहुंचना अनिवार्य है।',
    overview_mr: 'हृदयाच्या रक्तवाहिनीत अडथळा निर्माण होऊन हृदयाच्या स्नायूंना रक्तपुरवठा खंडित होणे. हा तातडीचा वैद्यकीय आणीबाणीचा प्रसंग आहे.',
    symptoms: [
      'Crushing, squeezing chest pressure or heaviness behind breastbone',
      'Pain radiating to left arm, neck, jaw, back, or upper stomach',
      'Cold profuse sweating, shortness of breath, and lightheadedness',
      'Sudden overwhelming nausea or feeling of impending doom'
    ],
    causes: [
      'Atherosclerotic coronary artery disease (plaque rupture)',
      'Chronic smoking and tobacco consumption',
      'Severe uncontrolled hypertension and hypercholesterolemia',
      'Chronic unmanaged emotional or physical stress'
    ],
    diagnosticTests: '12-Lead ECG (shows acute ST segment elevation), Cardiac Biomarkers (High-Sensitivity Troponin I / T, CK-MB), Coronary Angiography.',
    urgencyWarning: 'DIAL 108 IMMEDIATELY! Do not drive yourself. Chew one dispersible Aspirin (300mg) if advised by emergency dispatcher while awaiting the ambulance.'
  }
];

export default function DiseaseInfo() {
  const [searchParams] = useSearchParams();
  const { conditionId } = useParams();
  const { language, t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrganFilter, setSelectedOrganFilter] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState(diseaseLibrary[0]);

  useEffect(() => {
    // Check url search params or path params
    const conditionParam = searchParams.get('condition') || conditionId;
    const organParam = searchParams.get('organ');

    if (conditionParam) {
      const match = diseaseLibrary.find(d =>
        d.id.toLowerCase() === conditionParam.toLowerCase() ||
        d.title.toLowerCase().includes(conditionParam.toLowerCase())
      );
      if (match) setSelectedCondition(match);
    } else if (organParam) {
      setSelectedOrganFilter(organParam.toLowerCase());
      const matchOrgan = diseaseLibrary.find(d => d.organ.toLowerCase() === organParam.toLowerCase());
      if (matchOrgan) setSelectedCondition(matchOrgan);
    }
  }, [searchParams, conditionId]);

  const filteredDiseases = diseaseLibrary.filter(item => {
    const matchesOrgan = selectedOrganFilter === 'all' || item.organ.toLowerCase() === selectedOrganFilter.toLowerCase();
    const matchesQuery =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.title_hi && item.title_hi.includes(searchQuery)) ||
      (item.title_mr && item.title_mr.includes(searchQuery)) ||
      item.overview.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.symptoms.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesOrgan && matchesQuery;
  });

  const getLocalizedTitle = (item) => {
    if (!item) return '';
    if (language === 'hi' && item.title_hi) return item.title_hi;
    if (language === 'mr' && item.title_mr) return item.title_mr;
    return item.title;
  };

  const getLocalizedOverview = (item) => {
    if (!item) return '';
    if (language === 'hi' && item.overview_hi) return item.overview_hi;
    if (language === 'mr' && item.overview_mr) return item.overview_mr;
    return item.overview;
  };

  const organPills = [
    { id: 'all', label: 'All Organs' },
    { id: 'lungs', label: '🫁 Lungs' },
    { id: 'bones', label: '🦴 Bones & Spine' },
    { id: 'brain', label: '🧠 Brain' },
    { id: 'heart', label: '❤️ Heart' },
    { id: 'liver', label: '🟤 Liver' },
    { id: 'pancreas', label: '🩸 Pancreas' },
    { id: 'intestines', label: '🪱 Intestines' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold mb-3 border border-purple-100">
                <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                <span>Verified Clinical Medical Encyclopedia</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Disease & Health Conditions Guide
              </h1>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                Understand common medical diagnoses, recognizable symptoms, root causes, diagnostic tests,
                and recommended medical specialists in simple multilingual language.
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <Link
                to="/upload"
                className="px-4 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 transition-all shadow-xs"
              >
                Upload Report for Analysis
              </Link>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search diseases, symptoms, diagnostic tests, or organs..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-medium"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-bold text-slate-500 mr-2 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter by:
            </span>
            {organPills.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedOrganFilter(p.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  selectedOrganFilter === p.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Master / Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Disease List Cards (5 cols) */}
          <div className="lg:col-span-5 space-y-2.5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Found {filteredDiseases.length} Conditions:
            </p>

            <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
              {filteredDiseases.map((item) => {
                const isSelected = selectedCondition?.id === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedCondition(item)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-purple-50 border-purple-400 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                        {item.organ}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {item.category}
                      </span>
                    </div>

                    <h3 className={`text-sm font-bold ${isSelected ? 'text-purple-900' : 'text-slate-900'}`}>
                      {getLocalizedTitle(item)}
                    </h3>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {getLocalizedOverview(item)}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold text-purple-600">
                      <span>View Complete Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Disease Deep Dive (7 cols) */}
          <div className="lg:col-span-7">
            {selectedCondition ? (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
                {/* Header */}
                <div className="border-b border-slate-100 pb-5">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      {selectedCondition.category}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
                      Organ: {selectedCondition.organ}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Default Severity: {selectedCondition.severityDefault}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    {getLocalizedTitle(selectedCondition)}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Scientific ID: {selectedCondition.id} &bull; Verified Medical Guidelines
                  </p>
                </div>

                {/* Plain-Language Overview */}
                <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 text-sm text-slate-800 leading-relaxed">
                  <span className="font-bold text-purple-900 block mb-1">Clinical Overview:</span>
                  {getLocalizedOverview(selectedCondition)}
                </div>

                {/* Symptoms Checklist */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-600" />
                    <span>Common Symptoms & Presentation</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedCondition.symptoms.map((sym, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700">{sym}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Causes & Risk Factors */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Primary Causes & Underlying Risk Factors</span>
                  </h4>
                  <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-600 pl-1">
                    {selectedCondition.causes.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {/* Diagnostic Tests */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Recommended Diagnostic Scans & Biomarkers:
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {selectedCondition.diagnosticTests}
                  </p>
                </div>

                {/* Emergency Warning */}
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm">
                    <span className="font-bold">Urgent Warning: </span>
                    {selectedCondition.urgencyWarning}
                  </div>
                </div>

                {/* 2-Way Quick Action Shortcuts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Link
                    to={`/anatomy?organ=${encodeURIComponent(selectedCondition.organ)}&condition=${encodeURIComponent(selectedCondition.title)}`}
                    className="p-4 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 font-bold text-xs flex items-center justify-between transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-sky-600" />
                      <span>Inspect {selectedCondition.organ.toUpperCase()} in 3D Anatomy</span>
                    </div>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    to={`/doctors?specialization=${encodeURIComponent(selectedCondition.specialist)}&affected_organ=${encodeURIComponent(selectedCondition.organ)}`}
                    className="p-4 rounded-2xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 font-bold text-xs flex items-center justify-between transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-teal-600" />
                      <span>Find {selectedCondition.specialist}</span>
                    </div>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center text-slate-500">
                Select a condition from the list on the left to read its guide.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
