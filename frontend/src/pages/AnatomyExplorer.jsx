import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Anatomy3DCanvas from '../components/Anatomy3DCanvas';
import MedicalRecord3DVisualizer from '../components/MedicalRecord3DVisualizer';
import {
  Activity, ShieldAlert, HeartPulse, Sparkles, BookOpen,
  AlertCircle, ChevronRight, CheckCircle, Info, Search,
  Award, HelpCircle, CheckCircle2, XCircle, RotateCcw, ArrowRight,
  Stethoscope
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateTerm } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';

export default function AnatomyExplorer() {
  const [searchParams] = useSearchParams();
  const [organs, setOrgans] = useState([]);
  const [selectedOrganCode, setSelectedOrganCode] = useState('heart');
  const [pathology, setPathology] = useState(null);
  const [anatomyMode, setAnatomyMode] = useState('organs'); // 'organs' vs 'clinical'
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const { language, t, tr } = useLanguage();

  useEffect(() => {
    // Check url search params on load
    const urlOrgan = searchParams.get('organ');
    const urlCondition = searchParams.get('condition');
    const urlSeverity = searchParams.get('severity');

    if (urlOrgan) {
      setSelectedOrganCode(urlOrgan.toLowerCase());
    }
    if (urlCondition) {
      setPathology({
        organ: urlOrgan || 'lungs',
        condition: urlCondition,
        severity: urlSeverity || 'Moderate',
        guidance: 'Highlighted pathological area identified from diagnostic report analysis.'
      });
    }

    fetch(apiUrl('/api/anatomy/organs'))
      .then(res => res.json())
      .then(data => {
        setOrgans(data.organs || []);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const currentOrgan = organs.find(o => o.organ_code === selectedOrganCode) || organs[0];

  const getLocalizedName = (organ) => {
    if (!organ) return '';
    if (language === 'mr') return organ.name_mr || organ.name_en;
    if (language === 'hi') return organ.name_hi || organ.name_en;
    return organ.name_en;
  };

  const getLocalizedLocation = (organ) => {
    if (!organ || !organ.location) return '';
    return organ.location[language] || organ.location.en;
  };

  const getLocalizedFunction = (organ) => {
    if (!organ || !organ.function) return '';
    return organ.function[language] || organ.function.en;
  };

  const organVisuals = {
    heart: { icon: '❤️', color: 'from-red-500 to-rose-600', simpleTitle: language === 'mr' ? 'हृदय (रक्त पुरवठा)' : language === 'hi' ? 'हृदय (रक्त संचार)' : 'Heart (Pumps Oxygenated Blood)' },
    brain: { icon: '🧠', color: 'from-pink-500 to-rose-500', simpleTitle: language === 'mr' ? 'मेंदू (शरीराचे नियंत्रण)' : language === 'hi' ? 'मस्तिष्क (शरीर नियंत्रण)' : 'Brain (Master Control & Thoughts)' },
    lungs: { icon: '🫁', color: 'from-sky-500 to-blue-600', simpleTitle: language === 'mr' ? 'फुफ्फुसे (श्वासोच्छ्वास)' : language === 'hi' ? 'फेफड़े (श्वास प्रणाली)' : 'Lungs (Breathing & Gas Exchange)' },
    liver: { icon: '🟤', color: 'from-amber-600 to-orange-600', simpleTitle: language === 'mr' ? 'यकृत (रक्त शुद्धीकरण)' : language === 'hi' ? 'यकृत (विषहरण व पाचन)' : 'Liver (Detox & Metabolic Factory)' },
    stomach: { icon: '🟢', color: 'from-emerald-500 to-teal-600', simpleTitle: language === 'mr' ? 'जठर (अन्न पचन)' : language === 'hi' ? 'आमाशय (भोजन पाचन)' : 'Stomach (Acid & Food Digestion)' },
    kidneys: { icon: '🟣', color: 'from-purple-500 to-indigo-600', simpleTitle: language === 'mr' ? 'मूत्रपिंड (पाणी गाळणे)' : language === 'hi' ? 'गुर्दे (द्रव निस्पंदन)' : 'Kidneys (Fluid & Toxin Filtration)' },
    bones: { icon: '🦴', color: 'from-slate-600 to-zinc-700', simpleTitle: language === 'mr' ? 'हाडे व सांगाडा (शरीराचा आधार)' : language === 'hi' ? 'कंकाल व अस्थियां (शरीर ढांचा)' : 'Skeletal System & Bones (Structural Framework)' },
    pancreas: { icon: '🩸', color: 'from-amber-500 to-yellow-600', simpleTitle: language === 'mr' ? 'स्वादुपिंड (इन्सुलिन निर्मिती)' : language === 'hi' ? 'अग्न्याशय (इंसुलिन व पाचक रस)' : 'Pancreas (Insulin & Glucose Homeostasis)' },
    intestines: { icon: '🪱', color: 'from-teal-600 to-emerald-700', simpleTitle: language === 'mr' ? 'आतडे (पोषकद्रव्य शोषण)' : language === 'hi' ? 'आंतें (पोषक तत्व अवशोषण)' : 'Intestines & Colon (Nutrient Absorption)' }
  };

  // Anatomy Quiz Questions (Multilingual)
  const quizQuestions = [
    {
      q: {
        en: 'Which organ filters metabolic wastes like urea and creatinine from blood into urine?',
        hi: 'रक्त से यूरिया और अपशिष्ट को छानकर मूत्र में बदलने वाला अंग कौन सा है?',
        mr: 'रक्तातील युरिया व विषारी घटक गाळून लघवीवाटे बाहेर काढणारा अवयव कोणता?'
      },
      options: [
        { id: 'heart', label: { en: 'Heart', hi: 'हृदय', mr: 'हृदय' } },
        { id: 'kidneys', label: { en: 'Kidneys', hi: 'गुर्दे (किडनी)', mr: 'मूत्रपिंड (किडनी)' } },
        { id: 'lungs', label: { en: 'Lungs', hi: 'फेफड़े', mr: 'फुफ्फुसे' } },
        { id: 'stomach', label: { en: 'Stomach', hi: 'आमाशय', mr: 'जठर' } }
      ],
      correctId: 'kidneys',
      explanation: {
        en: 'Correct! The kidneys contain about 1 million nephrons each that filter blood continuously.',
        hi: 'सही उत्तर! दोनों गुर्दे रक्त से विषाक्त पदार्थों को छानकर बाहर निकालते हैं।',
        mr: 'अगदी बरोबर! दोन्ही मूत्रपिंडे दररोज शेकडो लिटर रक्त गाळून शरीर स्वच्छ ठेवतात.'
      }
    },
    {
      q: {
        en: 'Which vital organ receives freshly inhaled oxygen from the trachea and bronchi?',
        hi: 'श्वासनली से शुद्ध ऑक्सीजन ग्रहण करने वाला अंग कौन सा है?',
        mr: 'श्वासनलिकेतून शरीराला ऑक्सिजन पुरवणारा महत्त्वाचा अवयव कोणता?'
      },
      options: [
        { id: 'lungs', label: { en: 'Lungs', hi: 'फेफड़े', mr: 'फुफ्फुसे' } },
        { id: 'liver', label: { en: 'Liver', hi: 'लिवर', mr: 'यकृत' } },
        { id: 'brain', label: { en: 'Brain', hi: 'मस्तिष्क', mr: 'मेंदू' } },
        { id: 'heart', label: { en: 'Heart', hi: 'हृदय', mr: 'हृदय' } }
      ],
      correctId: 'lungs',
      explanation: {
        en: 'Correct! The lungs absorb oxygen into capillaries and expel carbon dioxide.',
        hi: 'सही उत्तर! फेफड़े रक्त में ऑक्सीजन घोलते हैं और कार्बन डाइऑक्साइड बाहर करते हैं।',
        mr: 'अगदी बरोबर! फुफ्फुसे प्राणवायू शोषून घेतात आणि कार्बन डायऑक्साईड बाहेर टाकतात.'
      }
    },
    {
      q: {
        en: 'The Aortic Arch and Coronary Arteries (like the LAD) are major anatomical components of which organ?',
        hi: 'महाधमनी (Aorta) और कोरोनरी धमनियां किस अंग के मुख्य हिस्से हैं?',
        mr: 'महाधमनी (Aorta) आणि कोरोनरी रक्तवाहिन्या कोणत्या अवयवाचा भाग आहेत?'
      },
      options: [
        { id: 'brain', label: { en: 'Brain', hi: 'मस्तिष्क', mr: 'मेंदू' } },
        { id: 'heart', label: { en: 'Heart', hi: 'हृदय', mr: 'हृदय' } },
        { id: 'stomach', label: { en: 'Stomach', hi: 'आमाशय', mr: 'जठर' } },
        { id: 'liver', label: { en: 'Liver', hi: 'लिवर', mr: 'यकृत' } }
      ],
      correctId: 'heart',
      explanation: {
        en: 'Correct! The heart pumps blood through the aorta, and coronary arteries supply the heart muscle itself.',
        hi: 'सही उत्तर! महाधमनी दिल से पूरे शरीर में शुद्ध रक्त भेजती है।',
        mr: 'अगदी बरोबर! महाधमनी संपूर्ण शरीराला रक्त पुरवते व कोरोनरी वाहिन्या हृदयाला कार्यक्षम ठेवतात.'
      }
    },
    {
      q: {
        en: 'Which organ produces digestive bile and breaks down medications and toxins in the bloodstream?',
        hi: 'पित्त का निर्माण करने और दवाओं व विषाक्त पदार्थों को नष्ट करने वाला अंग कौन सा है?',
        mr: 'पित्ताची निर्मिती करून शरीरातील विषारी घटक नष्ट करणारा सर्वांत मोठा अवयव कोणता?'
      },
      options: [
        { id: 'liver', label: { en: 'Liver', hi: 'लिवर (यकृत)', mr: 'यकृत (Liver)' } },
        { id: 'kidneys', label: { en: 'Kidneys', hi: 'गुर्दे', mr: 'मूत्रपिंड' } },
        { id: 'lungs', label: { en: 'Lungs', hi: 'फेफड़े', mr: 'फुफ्फुसे' } },
        { id: 'heart', label: { en: 'Heart', hi: 'हृदय', mr: 'हृदय' } }
      ],
      correctId: 'liver',
      explanation: {
        en: 'Correct! The liver carries out over 500 vital metabolic functions including bile production.',
        hi: 'सही उत्तर! लिवर शरीर की रासायनिक फैक्ट्री है जो पित्त बनाता है और विषैले तत्वों को साफ करता है।',
        mr: 'अगदी बरोबर! यकृत हे शरीरातील रासायनिक केंद्र असून ५०० हून अधिक कार्ये पार पाडते.'
      }
    }
  ];

  // Search filter
  const filteredOrgans = organs.filter(org => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = (org.name_en?.toLowerCase().includes(q) ||
                       org.name_hi?.toLowerCase().includes(q) ||
                       org.name_mr?.toLowerCase().includes(q));
    const codeMatch = org.organ_code?.toLowerCase().includes(q);
    const systemMatch = org.body_system?.toLowerCase().includes(q);
    const disMatch = org.diseases && org.diseases.some(d =>
      d.name?.en?.toLowerCase().includes(q) ||
      d.name?.hi?.toLowerCase().includes(q) ||
      d.name?.mr?.toLowerCase().includes(q)
    );
    return nameMatch || codeMatch || systemMatch || disMatch;
  });

  const handleQuizAnswer = (optionId) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswer(optionId);
    setIsAnswerSubmitted(true);
    if (optionId === quizQuestions[currentQuizIndex].correctId) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswerSubmitted(false);
    } else {
      // Quiz complete
    }
  };

  const resetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedAnswer(null);
    setIsAnswerSubmitted(false);
    setQuizScore(0);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title & Educational Controls Box */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-2">
              <Activity className="w-3.5 h-3.5 text-sky-600" />
              <span>{tr('3D Anatomy & Clinical Twin', '3D शरीर रचना व क्लिनिकल मॉडल', '3D शरीर रचना व वैद्यकीय मॉडेल')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('anatomy_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              {t('anatomy_subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => { setShowQuiz(true); resetQuiz(); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-black shadow-md transition-all"
            >
              <Award className="w-4 h-4 text-white" />
              <span>{language === 'mr' ? '३D शरीरशास्त्र क्विझ' : language === 'hi' ? '३D एनाटॉमी क्विज़' : 'Anatomy 3D Quiz'}</span>
            </button>

            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-xs text-sky-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="hidden sm:inline">
                {language === 'mr'
                  ? 'अवयवावर फिरवा व झूम करा. (+) चिन्हांवर क्लिक करा.'
                  : language === 'hi'
                  ? '3D मॉडल को घुमाएं, ज़ूम करें और (+) पिन्स पर क्लिक करें।'
                  : 'Interactive 3D model: rotate, zoom, and click (+) hotspot pins.'}
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Switcher & Real-time Search Box */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAnatomyMode('organs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                anatomyMode === 'organs'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>🫀 {language === 'mr' ? '३D मानवी अवयव व प्रणाली' : language === 'hi' ? '३D मुख्य अंग व प्रणालियां' : 'Core Organ Systems 3D'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAnatomyMode('clinical')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                anatomyMode === 'clinical'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'शस्त्रक्रिया व प्रक्रिया ३D' : language === 'hi' ? 'सर्जिकल प्रक्रिया ३D' : 'Surgical & Procedure 3D'}</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'mr' ? 'अवयव किंवा लक्षण शोधा...' : language === 'hi' ? 'अंग या लक्षण खोजें...' : 'Search organ or disease...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {/* Mode 1: Clinical Procedure 3D */}
        {anatomyMode === 'clinical' && (
          <div className="space-y-4">
            <MedicalRecord3DVisualizer
              activeProcedure={
                selectedOrganCode === 'brain' ? 'brain_neuro' :
                selectedOrganCode === 'heart' ? 'cardiac_stent' :
                selectedOrganCode === 'lungs' ? 'pulmonary_lungs' :
                selectedOrganCode === 'liver' ? 'hepatic_liver' :
                selectedOrganCode === 'kidneys' ? 'renal_kidney' :
                selectedOrganCode === 'stomach' ? 'gastric_stomach' :
                'cardiac_stent'
              }
            />
          </div>
        )}

        {/* Active Report Pathology Notice if loaded from report analysis */}
        {pathology && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 uppercase">
                    {tr('Active Pathology Mapping', 'सक्रिय रोग मानचित्रण', 'सक्रिय आजार मापन')}
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    {tr('Severity:', 'गंभीरता:', 'तीव्रता:')} {translateTerm(pathology.severity, language)}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {pathology.condition} &bull; {selectedOrganCode.toUpperCase()}
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/doctors?affected_organ=${encodeURIComponent(selectedOrganCode)}&severity=${encodeURIComponent(pathology.severity)}`}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>{tr('Find Doctor in Sangli', 'सांगली में डॉक्टर खोजें', 'सांगलीत डॉक्टर शोधा')}</span>
              </Link>
              <Link
                to={`/disease-info?condition=${encodeURIComponent(pathology.condition)}&organ=${encodeURIComponent(selectedOrganCode)}`}
                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shadow-2xs"
              >
                <span>{tr('Disease Info', 'रोग की जानकारी', 'आजाराची माहिती')}</span>
              </Link>
            </div>
          </div>
        )}

        {/* Mode 2: Core Organ Anatomy (Box Layout) */}
        {anatomyMode === 'organs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: 3D Viewer */}
            <div className="lg:col-span-7 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <Anatomy3DCanvas
                selectedOrgan={selectedOrganCode}
                onSelectOrgan={setSelectedOrganCode}
                pathologyData={pathology}
              />

              {/* Quick Organ Navigation Buttons */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
                {filteredOrgans.map(org => {
                  const isSelected = org.organ_code === selectedOrganCode;
                  return (
                    <button
                      key={org.id}
                      onClick={() => setSelectedOrganCode(org.organ_code)}
                      className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all border ${
                        isSelected
                          ? 'bg-sky-600 text-white border-sky-600 shadow-md scale-102'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="block truncate">{getLocalizedName(org)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Detailed Organ Information & Educational Guidance */}
            <div className="lg:col-span-5 space-y-4">
              {currentOrgan ? (
                <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-5">
                  {/* Visual Organ Header Box */}
                  {organVisuals[currentOrgan.organ_code] && (
                    <div className={`p-4 rounded-2xl bg-gradient-to-r ${organVisuals[currentOrgan.organ_code].color} text-white flex items-center justify-between shadow-xs`}>
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{organVisuals[currentOrgan.organ_code].icon}</span>
                        <div>
                          <h3 className="font-black text-lg leading-tight">{getLocalizedName(currentOrgan)}</h3>
                          <p className="text-xs text-white/90 font-medium">{organVisuals[currentOrgan.organ_code].simpleTitle}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs">
                        {currentOrgan.body_system}
                      </span>
                    </div>
                  )}

                  {/* Box 1: Location */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <span>📍 {language === 'mr' ? 'शरीरातील स्थान' : language === 'hi' ? 'शरीर में स्थान' : 'Where is it in your body?'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {getLocalizedLocation(currentOrgan)}
                    </p>
                  </div>

                  {/* Box 2: Primary Function in Simple Words */}
                  <div className="bg-teal-50/70 p-4 rounded-2xl border border-teal-100 space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                      <span>⚙️ {language === 'mr' ? 'मुख्य कार्य (सोप्या भाषेत)' : language === 'hi' ? 'मुख्य कार्य (सरल शब्दों में)' : 'What does this organ do?'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-teal-950 font-medium leading-relaxed">
                      {getLocalizedFunction(currentOrgan)}
                    </p>
                  </div>

                  {/* Box 3: Common Conditions & Warning Symptoms */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-rose-500" />
                      <span>{language === 'mr' ? 'संबंधित आजार व लक्षणे' : language === 'hi' ? 'सामान्य रोग व लक्षण' : 'Common Health Conditions'}</span>
                    </h4>

                    <div className="space-y-3">
                      {currentOrgan.diseases && currentOrgan.diseases.map((dis, idx) => {
                        const disName = dis.name[language] || dis.name.en;
                        const symptoms = dis.symptoms[language] || dis.symptoms.en;
                        const causes = dis.causes[language] || dis.causes.en;
                        const prevention = dis.prevention[language] || dis.prevention.en;

                        return (
                          <div
                            key={idx}
                            className="bg-slate-50 rounded-2xl p-4 border border-slate-200/90 space-y-2 hover:border-slate-300 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="font-extrabold text-sm text-slate-900">
                                {disName}
                              </h5>
                              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                dis.severity_level === 'critical'
                                  ? 'bg-red-100 text-red-700'
                                  : dis.severity_level === 'severe'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}>
                                {dis.severity_level}
                              </span>
                            </div>

                            <div className="text-xs space-y-1 text-slate-600">
                              <p>
                                <strong className="text-slate-800">
                                  {language === 'mr' ? 'लक्षणे: ' : language === 'hi' ? 'लक्षण: ' : 'Symptoms: '}
                                </strong>
                                {symptoms}
                              </p>
                              <p className="text-emerald-700">
                                <strong className="text-emerald-900">
                                  {language === 'mr' ? 'काळजी: ' : language === 'hi' ? 'उपाय: ' : 'Care & Prevention: '}
                                </strong>
                                {prevention}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400 bg-white rounded-3xl border border-slate-200">
                  Loading organ details...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Interactive 3D Anatomy Quiz Modal */}
        {showQuiz && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-base">
                      {language === 'mr' ? '३D शरीरशास्त्र क्विझ' : language === 'hi' ? '३D एनाटॉमी क्विज़' : '3D Anatomy Health Quiz'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {tr(`Question ${currentQuizIndex + 1} of ${quizQuestions.length}`, `प्रश्न ${currentQuizIndex + 1} / ${quizQuestions.length}`, `प्रश्न ${currentQuizIndex + 1} / ${quizQuestions.length}`)} &bull; {tr('Score:', 'स्कोर:', 'गुण:')} {quizScore}/{quizQuestions.length}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuiz(false)}
                  className="text-slate-400 hover:text-slate-700 text-xs font-bold px-2 py-1 rounded-lg hover:bg-slate-100"
                >
                  ✕ {tr('Close', 'बंद करें', 'बंद करा')}
                </button>
              </div>

              {/* Question */}
              <div className="space-y-3">
                <p className="text-sm font-extrabold text-slate-900 leading-snug">
                  {quizQuestions[currentQuizIndex].q[language] || quizQuestions[currentQuizIndex].q.en}
                </p>

                {/* Options */}
                <div className="grid grid-cols-1 gap-2">
                  {quizQuestions[currentQuizIndex].options.map(opt => {
                    const isSelected = selectedAnswer === opt.id;
                    const isCorrect = opt.id === quizQuestions[currentQuizIndex].correctId;
                    let btnStyle = 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200';

                    if (isAnswerSubmitted) {
                      if (isCorrect) {
                        btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-950 font-bold';
                      } else if (isSelected && !isCorrect) {
                        btnStyle = 'bg-rose-100 border-rose-400 text-rose-950 font-bold';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-sky-100 border-sky-400 text-sky-950 font-bold';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleQuizAnswer(opt.id)}
                        disabled={isAnswerSubmitted}
                        className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${btnStyle}`}
                      >
                        <span>{opt.label[language] || opt.label.en}</span>
                        {isAnswerSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        {isAnswerSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {isAnswerSubmitted && (
                  <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-xs text-sky-950 space-y-1 animate-in fade-in">
                    <p className="font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                      <span>{language === 'mr' ? 'स्पष्टीकरण:' : language === 'hi' ? 'व्याख्या:' : 'Clinical Explanation:'}</span>
                    </p>
                    <p className="leading-relaxed">
                      {quizQuestions[currentQuizIndex].explanation[language] || quizQuestions[currentQuizIndex].explanation.en}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('view_reset')}</span>
                </button>

                {isAnswerSubmitted && (
                  <button
                    type="button"
                    onClick={currentQuizIndex < quizQuestions.length - 1 ? handleNextQuestion : () => setShowQuiz(false)}
                    className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
                  >
                    <span>
                      {currentQuizIndex < quizQuestions.length - 1
                        ? tr('Next Question', 'अगला प्रश्न', 'पुढील प्रश्न')
                        : tr('Finish Quiz', 'क्विज़ समाप्त करें', 'क्विझ पूर्ण करा')}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
