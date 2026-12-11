import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Shield, CheckCircle2, ExternalLink, Phone, FileText,
  HelpCircle, AlertTriangle, Search, Filter, Sparkles, Building, ChevronRight,
  CreditCard, BookOpen, Copy, Check, X, MapPin
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { localizeScheme, localizeInsurance, localizeGoldenCard } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [insurances, setInsurances] = useState([]);
  const [goldenCardInfo, setGoldenCardInfo] = useState(null);
  const [activeTab, setActiveTab] = useState('schemes'); // 'schemes' | 'insurance' | 'golden_card'
  const [selectedAuthority, setSelectedAuthority] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDossier, setSelectedDossier] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState('');

  // Eligibility Wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [rationCardType, setRationCardType] = useState('orange');
  const [stateResident, setStateResident] = useState('yes');
  const [seniorCitizen70, setSeniorCitizen70] = useState('no');
  const [wizardResult, setWizardResult] = useState(null);

  const [searchParams] = useSearchParams();
  const { language, t, tr } = useLanguage();

  const normalizePortalUrl = (raw) => {
    if (!raw || typeof raw !== 'string') return 'https://beneficiary.nha.gov.in';
    const trimmed = raw.trim();
    if (!trimmed) return 'https://beneficiary.nha.gov.in';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const handleCopyUrl = (url) => {
    const clean = normalizePortalUrl(url);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(clean).catch(() => {});
    }
    setCopiedUrl(clean);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearchQuery(q);
    const tabParam = searchParams.get('tab');
    if (tabParam === 'insurance' || tabParam === 'golden_card' || tabParam === 'schemes') {
      setActiveTab(tabParam);
    }

    Promise.all([
      fetch(apiUrl('/api/schemes')).then(res => res.json()).catch(() => ({ schemes: [] })),
      fetch(apiUrl('/api/insurance')).then(res => res.json()).catch(() => ({ insurance_policies: [] })),
      fetch(apiUrl('/api/golden-card')).then(res => res.json()).catch(() => null),
    ]).then(([schData, insData, gcData]) => {
      setSchemes(schData.schemes || []);
      setInsurances(insData.insurance_policies || []);
      if (gcData) setGoldenCardInfo(gcData);
    }).finally(() => setLoading(false));
  }, [searchParams]);

  const handleCheckEligibility = (e) => {
    e.preventDefault();
    const eligible = [];
    if (seniorCitizen70 === 'yes') {
      eligible.push({
        name: tr(
          'Ayushman Vaya Vandana Golden Card (70+ Universal Cover)',
          'आयुष्मान वय वंदना गोल्डन कार्ड (70+ सार्वभौमिक कवर)',
          'आयुष्मान वय वंदना गोल्डन कार्ड (७०+ सर्वसमावेशक विमा)'
        ),
        desc: tr(
          '100% eligible regardless of income or ration card color! Get a separate ₹5,00,000 cashless Golden Card with just your Aadhaar Card.',
          'बिना किसी आय सीमा या राशन कार्ड रंग के 100% पात्र! केवल आधार कार्ड से ₹5,00,000 का अलग कैशलेस गोल्डन कार्ड प्राप्त करें।',
          'कोणत्याही उत्पन्न अटीशिवाय किंवा रेशन कार्डाच्या रंगाशिवाय १००% पात्र! फक्त आधार कार्डवर ₹५,००,००० चे स्वतंत्र गोल्डन कार्ड मिळवा.'
        )
      });
    }
    if (stateResident === 'yes' && ['yellow', 'orange', 'antyodaya', 'white'].includes(rationCardType)) {
      eligible.push({
        name: tr(
          'Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY Integrated Golden Card)',
          'महात्मा ज्योतिराव फुले जन आरोग्य योजना (MJPJAY गोल्डन कार्ड)',
          'महात्मा जोतीराव फुले जन आरोग्य योजना (MJPJAY सुवर्ण कार्ड)'
        ),
        desc: tr(
          'Eligible for up to ₹5,00,000 cashless treatment across 1,356+ procedures in Maharashtra empaneled hospitals.',
          'महाराष्ट्र के सूचीबद्ध अस्पतालों में 1,356+ उपचारों के लिए ₹5,00,000 तक कैशलेस इलाज के पात्र।',
          'महाराष्ट्रातील नोंदणीकृत रुग्णालयांमध्ये १,३५६+ आजारांसाठी ₹५,००,००० पर्यंत कॅशलेस उपचारास पात्र.'
        )
      });
    }
    if (['yellow', 'orange', 'antyodaya'].includes(rationCardType)) {
      eligible.push({
        name: tr(
          'Ayushman Bharat PM-JAY Golden Card',
          'आयुष्मान भारत PM-JAY गोल्डन कार्ड',
          'आयुष्मान भारत PM-JAY गोल्डन कार्ड'
        ),
        desc: tr(
          'High probability of coverage under SECC / Ration Card categories. Verify e-KYC status at beneficiary.nha.gov.in or Civil Hospital Sangli Ayushman Desk.',
          'SECC / राशन कार्ड श्रेणी के तहत उच्च पात्रता। beneficiary.nha.gov.in या सिविल अस्पताल सांगली आयुष्मान डेस्क पर e-KYC जांचें।',
          'SECC / शिधापत्रिका प्रवर्गाखाली उच्च पात्रता. beneficiary.nha.gov.in किंवा सिव्हिल हॉस्पिटल सांगली येथे e-KYC तपासा.'
        )
      });
    }
    eligible.push({
      name: tr(
        'PM Bhartiya Janaushadhi (PMBJP) & eSanjeevani OPD',
        'पीएम जनऔषधि परियोजना व ई-संजीवनी ओपीडी',
        'पीएम जनऔषधी योजना व ई-संजीवनी OPD'
      ),
      desc: tr(
        '100% universal eligibility for all Indian citizens for 50–90% generic medicine discounts and free online telemedicine consultations.',
        'सभी भारतीय नागरिकों के लिए 50–90% सस्ती जेनेरिक दवाएं और मुफ्त ऑनलाइन डॉक्टर परामर्श उपलब्ध।',
        'सर्व भारतीय नागरिकांसाठी ५०–९०% स्वस्त जेनेरिक औषधे व मोफत ऑनलाइन डॉक्टर सल्ला उपलब्ध.'
      )
    });

    setWizardResult(eligible);
  };

  const localizedGoldenCard = localizeGoldenCard(goldenCardInfo, language);

  const filteredSchemes = schemes.filter(s => {
    const matchesAuth = selectedAuthority === 'All' || s.authority_level === selectedAuthority;
    const matchesQuery = !searchQuery ||
      (s.scheme_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.scheme_code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.key_benefits || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAuth && matchesQuery;
  });

  const filteredInsurances = insurances.filter(ins =>
    !searchQuery ||
    (ins.policy_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ins.provider_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ins.key_benefits || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-2">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {language === 'mr' ? 'शासकीय योजना व मोफत आरोग्य विमा' : language === 'hi' ? 'सरकारी योजनाएं एवं निःशुल्क स्वास्थ्य बीमा' : 'Government Welfare & Cashless Assurance'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('nav_schemes')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              {language === 'mr'
                ? 'आयुष्मान भारत, महात्मा फुले योजना, जेनेरिक औषधे व आरोग्य विमा मार्गदर्शिका.'
                : language === 'hi'
                ? 'आयुष्मान भारत (PM-JAY), राज्य स्वास्थ्य योजनाएं, पात्रता एवं बीमा क्लेम की आधिकारिक जानकारी।'
                : 'Search verified Indian central and state healthcare welfare schemes, document checklists, and insurance claim guidelines.'}
            </p>
          </div>

          <button
            onClick={() => setWizardOpen(!wizardOpen)}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-black shadow-md transition-all shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {language === 'mr' ? 'माझी पात्रता तपासा' : language === 'hi' ? 'मेरी पात्रता जांचें' : 'Check My Scheme Eligibility'}
            </span>
          </button>
        </div>

        {/* Interactive Eligibility Wizard Modal / Dropdown */}
        {wizardOpen && (
          <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 border border-emerald-200 rounded-3xl p-6 sm:p-8 shadow-md animate-in fade-in duration-200">
            <h3 className="font-black text-base text-slate-900 mb-1">
              {tr('Quick Healthcare Scheme Eligibility Checker', 'त्वरित स्वास्थ्य योजना पात्रता जांच', 'त्वरित आरोग्य योजना पात्रता तपासणी')}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {tr('Answer a few basic questions to identify government schemes you may qualify for.', 'कुछ बुनियादी प्रश्नों के उत्तर दें और अपनी पात्र योजनाएं जानें।', 'काही प्राथमिक प्रश्नांची उत्तरे द्या आणि आपल्यासाठी पात्र योजना जाणून घ्या.')}
            </p>

            <form onSubmit={handleCheckEligibility} className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Ration Card Type', 'राशन कार्ड का प्रकार', 'रेशन कार्डचा प्रकार')}
                </label>
                <select
                  value={rationCardType}
                  onChange={(e) => setRationCardType(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="yellow">{tr('Yellow Ration Card (BPL)', 'पीला राशन कार्ड (BPL)', 'पिवळे रेशन कार्ड (BPL)')}</option>
                  <option value="orange">{tr('Orange Ration Card (APL)', 'केसरिया राशन कार्ड (APL)', 'केशरी रेशन कार्ड (APL)')}</option>
                  <option value="antyodaya">{tr('Antyodaya Anna Yojana (AAY)', 'अंत्योदय अन्न योजना (AAY)', 'अंत्योदय अन्न योजना (AAY)')}</option>
                  <option value="white">{tr('White Ration Card', 'सफेद राशन कार्ड', 'पांढरे रेशन कार्ड')}</option>
                  <option value="none">{tr('No Ration Card', 'राशन कार्ड नहीं', 'रेशन कार्ड नाही')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Maharashtra Resident', 'महाराष्ट्र निवासी', 'महाराष्ट्राचे रहिवासी')}
                </label>
                <select
                  value={stateResident}
                  onChange={(e) => setStateResident(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="yes">{tr('Yes, Resident of Maharashtra', 'हाँ, महाराष्ट्र निवासी', 'होय, महाराष्ट्राचा रहिवासी')}</option>
                  <option value="no">{tr('Other Indian State', 'अन्य भारतीय राज्य', 'इतर भारतीय राज्य')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {tr('Age 70+ Senior Citizen?', 'क्या आयु 70+ वर्ष है?', 'वय ७०+ ज्येष्ठ नागरिक?')}
                </label>
                <select
                  value={seniorCitizen70}
                  onChange={(e) => setSeniorCitizen70(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="no">{tr('Under 70 Years', '70 वर्ष से कम', '७० वर्षांखालील')}</option>
                  <option value="yes">{tr('Yes, 70+ Years (Vaya Vandana)', 'हाँ, 70+ वर्ष (वय वंदना)', 'होय, ७०+ वर्षे (वय वंदना)')}</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  {tr('Evaluate Eligibility', 'पात्रता जांचें', 'पात्रता तपासा')}
                </button>
              </div>
            </form>

            {wizardResult && (
              <div className="mt-4 pt-4 border-t border-emerald-200/80 space-y-2">
                <h4 className="font-bold text-xs uppercase text-emerald-900 tracking-wider">
                  {tr('Potentially Eligible Schemes:', 'आपके लिए संभावित पात्र योजनाएं:', 'तुमच्यासाठी संभाव्य पात्र योजना:')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wizardResult.map((res, i) => (
                    <div key={i} className="bg-white p-3 rounded-xl border border-emerald-200 text-xs">
                      <p className="font-bold text-slate-900 text-xs mb-0.5">{res.name}</p>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{res.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Golden Card Spotlight Banner */}
        <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-3xl p-5 sm:p-6 border border-amber-300 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 text-slate-950">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/15 text-[10px] font-black uppercase tracking-wider">
              <CreditCard className="w-3.5 h-3.5" />
              <span>Ayushman Golden Card &bull; MJPJAY &bull; 70+ Vaya Vandana</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black">
              {language === 'mr' ? 'आयुष्मान भारत गोल्डन कार्ड (₹५ लाख कॅशलेस उपचार)' : language === 'hi' ? 'आयुष्मान भारत गोल्डन कार्ड (₹5 लाख कैशलेस इलाज)' : 'Ayushman Golden Card — ₹5,00,000 Cashless Hospitalization'}
            </h2>
            <p className="text-xs font-semibold text-slate-900/90">
              {tr(
                'Complete 4-step e-KYC guide, Sangli Civil / Tasgaon / CSC application desks, and offline verification instructions — even if government portals are busy.',
                'आयुष्मान गोल्डन कार्ड के 4-चरणीय ई-केवाईसी निर्देश, सांगली सिविल / तासगांव / CSC आवेदन केंद्र और ऑफलाइन सत्यापन मार्गदर्शन।',
                'आयुष्मान गोल्डन कार्डचे ४-टप्पे e-KYC मार्गदर्शन, सांगली सिव्हिल / तासगाव / CSC केंद्रे व ऑफलाइन पडताळणी माहिती.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('golden_card')}
            className="px-5 py-2.5 bg-slate-950 hover:bg-slate-900 text-amber-300 rounded-2xl text-xs font-black flex items-center gap-2 shrink-0 shadow-sm cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>{tr('Open Golden Card Guide', 'गोल्डन कार्ड गाइड खोलें', 'गोल्डन कार्ड माहिती उघडा')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab('schemes')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'schemes' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tr(`Government Schemes (${schemes.length})`, `सरकारी योजनाएं (${schemes.length})`, `शासकीय योजना (${schemes.length})`)}
              </button>
              <button
                onClick={() => setActiveTab('insurance')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'insurance' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tr(`Health Insurance & Claims (${insurances.length})`, `स्वास्थ्य बीमा व क्लेम (${insurances.length})`, `आरोग्य विमा व क्लेम (${insurances.length})`)}
              </button>
              <button
                onClick={() => setActiveTab('golden_card')}
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'golden_card' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-amber-800 hover:bg-amber-50'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{tr('Golden Card Guide', 'गोल्डन कार्ड गाइड', 'गोल्डन कार्ड मार्गदर्शक')}</span>
              </button>
            </div>

            {/* Scheme Authority Filters */}
            {activeTab === 'schemes' && (
              <div className="flex items-center gap-2">
                {['All', 'Central', 'State'].map(auth => (
                  <button
                    key={auth}
                    onClick={() => setSelectedAuthority(auth)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      selectedAuthority === auth
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {auth === 'All'
                      ? tr('All Schemes', 'सभी योजनाएं', 'सर्व योजना')
                      : auth === 'Central'
                      ? tr('Central Schemes', 'केंद्र सरकार', 'केंद्र शासन')
                      : tr('State Schemes', 'राज्य सरकार', 'राज्य शासन')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('Search scheme name, eligibility criteria, benefits, or documents...', 'योजना का नाम, पात्रता, लाभ या दस्तावेज खोजें...', 'योजनेचे नाव, पात्रता, लाभ किंवा कागदपत्रे शोधा...')}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
            />
          </div>
        </div>

        {/* Content: Schemes List */}
        {activeTab === 'schemes' && (
          <div className="space-y-6">
            {filteredSchemes.map(rawScheme => {
              const scheme = localizeScheme(rawScheme, language);

              return (
                <div
                  key={scheme.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${
                        scheme.authority_level === 'Central' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {scheme.authority_level_display || scheme.authority_level} ({scheme.state_name_display || scheme.state_name})
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {language === 'mr' ? 'योजना कोड:' : language === 'hi' ? 'योजना कोड:' : 'Code:'} {scheme.scheme_code}
                      </span>
                    </div>

                    <a
                      href={`tel:${scheme.helpline_number}`}
                      className="inline-flex items-center gap-2 text-xs bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 px-3 py-1.5 rounded-xl font-bold transition-colors w-fit"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{language === 'mr' ? 'हेल्पलाइन:' : language === 'hi' ? 'हेल्पलाइन:' : 'Helpline:'}</span>
                      <strong className="text-emerald-700">{scheme.helpline_number}</strong>
                    </a>
                  </div>

                  <h3 className="font-black text-xl text-slate-900">
                    {scheme.scheme_name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {scheme.description}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {/* Key Benefits */}
                    <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/60 text-xs">
                      <h4 className="font-black text-emerald-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'mr' ? 'कवरेज व मुख्य लाभ' : language === 'hi' ? 'कवरेज एवं मुख्य लाभ' : 'Coverage & Key Benefits'}</span>
                      </h4>
                      <p className="text-slate-700 leading-relaxed">{scheme.key_benefits}</p>
                    </div>

                    {/* Eligibility Criteria */}
                    <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200/60 text-xs">
                      <h4 className="font-black text-sky-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-sky-600" />
                        <span>{language === 'mr' ? 'पात्रता निकष' : language === 'hi' ? 'पात्रता नियम' : 'Eligibility Rules'}</span>
                      </h4>
                      <p className="text-slate-700 leading-relaxed">{scheme.eligibility_criteria}</p>
                    </div>

                    {/* Required Documents */}
                    <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/60 text-xs">
                      <h4 className="font-black text-amber-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-amber-600" />
                        <span>{language === 'mr' ? 'लागणारी कागदपत्रे' : language === 'hi' ? 'आवश्यक दस्तावेज' : 'Required Documents'}</span>
                      </h4>
                      <p className="text-slate-700 leading-relaxed">{scheme.required_documents}</p>
                    </div>
                  </div>

                  {/* Actions & Official Source Info */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <span className="text-slate-400">
                      {tr('Audit:', 'सत्यापन:', 'पडताळणी:')} {scheme.last_verified_date}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDossier({ type: 'scheme', data: scheme, safeUrl: normalizePortalUrl(scheme.official_portal_url) })}
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-4 rounded-2xl transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{tr('In-App Apply Steps & Fallback', 'आवेदन चरण व ऑफलाइन गाइड', 'अर्ज प्रक्रिया व ऑफलाइन माहिती')}</span>
                      </button>

                      <a
                        href={normalizePortalUrl(scheme.official_portal_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-2xl shadow-sm transition-colors"
                      >
                        <span>{language === 'mr' ? 'अधिकृत सरकारी पोर्टल पहा' : language === 'hi' ? 'आधिकारिक सरकारी पोर्टल खोलें' : 'Visit Official Government Portal'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Content: Insurance Guide */}
        {activeTab === 'insurance' && (
          <div className="space-y-6">
            {filteredInsurances.map(rawIns => {
              const ins = localizeInsurance(rawIns, language);
              const safeUrl = normalizePortalUrl(ins.official_link);
              return (
                <div
                  key={ins.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">
                        {ins.policy_type}
                      </span>
                      <h3 className="font-black text-xl text-slate-900 mt-1">
                        {ins.policy_name}
                      </h3>
                      <p className="text-xs text-slate-500">{ins.provider_name}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] uppercase font-bold text-slate-400 block">{tr('Sum Insured', 'बीमा राशि (कवर)', 'विमा संरक्षण रक्कम')}</span>
                      <span className="text-base font-black text-slate-900">{ins.coverage_amount}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                      <h4 className="font-bold text-slate-900 mb-1.5">{tr('Key Inclusions', 'मुख्य लाभ (कवर)', 'मुख्य लाभ व संरक्षण')}</h4>
                      <p className="text-slate-600 leading-relaxed">{ins.key_benefits}</p>
                    </div>
                    <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-100 text-xs">
                      <h4 className="font-bold text-rose-900 mb-1.5">{tr('Common Exclusions', 'सामान्य अपवाद (अस्वीकृत)', 'अपवाद (कव्हर नसलेले घटक)')}</h4>
                      <p className="text-rose-950/80 leading-relaxed">{ins.common_exclusions}</p>
                    </div>
                    <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100 text-xs">
                      <h4 className="font-bold text-teal-900 mb-1.5">{tr('Claim Process Step-by-Step', 'क्लेम की चरणबद्ध प्रक्रिया', 'क्लेम (दावा) प्रक्रिया टप्पे')}</h4>
                      <p className="text-teal-950/80 leading-relaxed">{ins.claim_process_steps}</p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDossier({ type: 'insurance', data: ins, safeUrl })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                      <span>{tr('In-App Claims Checklist', 'इन-ऐप क्लेम चेकलिस्ट', 'इन-अ‍ॅप क्लेम यादी')}</span>
                    </button>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold text-white"
                    >
                      <span>{tr('View Official Regulatory Link', 'आधिकारिक पोर्टल लिंक खोलें', 'अधिकृत पोर्टल लिंक पहा')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Content: Dedicated Golden Card Hub */}
        {activeTab === 'golden_card' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-black uppercase text-amber-700 tracking-wider">
                    {tr('Official Golden Card Enrollment & Hospital Cashless Desk', 'आधिकारिक गोल्डन कार्ड पंजीकरण व कैशलेस अस्पताल डेस्क', 'अधिकृत गोल्डन कार्ड नोंदणी व रुग्णालय कॅशलेस कक्ष')}
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 mt-1">
                    {localizedGoldenCard?.title || tr('Ayushman Bharat Golden Card (PM-JAY / MJPJAY e-Card)', 'आयुष्मान भारत गोल्डन कार्ड', 'आयुष्मान भारत गोल्डन कार्ड')}
                  </h2>
                  <p className="text-sm font-bold text-emerald-700 mt-1">
                    {localizedGoldenCard?.coverage_limit || '₹5,00,000'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(localizedGoldenCard?.official_portals || [
                    { label: 'NHA Beneficiary Portal', url: 'https://beneficiary.nha.gov.in' },
                    { label: 'MJPJAY Maharashtra Guide', url: 'https://www.myscheme.gov.in/schemes/mjpjay' }
                  ]).map((p, idx) => (
                    <a
                      key={idx}
                      href={normalizePortalUrl(p.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <span>{p.label}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">
                    {tr('How to Generate Your Golden Card (4 Steps)', 'अपना गोल्डन कार्ड कैसे बनाएं (4 सरल चरण)', 'तुमचे गोल्डन कार्ड कसे काढावे (४ सोपे टप्पे)')}
                  </h3>
                  {(localizedGoldenCard?.steps_to_apply || []).map((st) => (
                    <div key={st.step} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                      <p className="font-black text-amber-950">{tr(`Step ${st.step}:`, `चरण ${st.step}:`, `टप्पा ${st.step}:`)} {st.title}</p>
                      <p className="text-slate-700 leading-relaxed">{st.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-2">
                    <h3 className="font-black text-emerald-950 uppercase tracking-wider">{tr('Who Is Eligible?', 'पात्र लाभार्थी कौन हैं?', 'कोण पात्र आहे?')}</h3>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {(localizedGoldenCard?.eligibility_groups || []).map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 text-xs space-y-2">
                    <h3 className="font-black text-sky-950 uppercase tracking-wider">{tr('Major Covered Surgeries & Treatments', 'प्रमुख शामिल सर्जरी व उपचार', 'प्रमुख समाविष्ट शस्त्रक्रिया व उपचार')}</h3>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {(localizedGoldenCard?.covered_treatments || []).map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <h3 className="font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-600" />
                      <span>{tr('Sangli District Ayushman & MJPJAY Helpdesks', 'सांगली जिले के आयुष्मान व MJPJAY सहायता केंद्र', 'सांगली जिल्ह्यातील आयुष्मान व MJPJAY मदत केंद्रे')}</span>
                    </h3>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {(localizedGoldenCard?.local_kiosk_desks || []).map((desk, idx) => <li key={idx}>{desk}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* In-App Official Dossier & Link Fallback Modal */}
        {selectedDossier && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wider">
                    {selectedDossier.type === 'scheme'
                      ? tr('Offline Official Scheme Guide', 'ऑफलाइन आधिकारिक योजना गाइड', 'ऑफलाइन अधिकृत योजना माहिती')
                      : tr('Offline Insurance Claims Guide', 'ऑफलाइन बीमा क्लेम गाइड', 'ऑफलाइन विमा क्लेम माहिती')}
                  </span>
                  <h3 className="font-black text-base text-slate-900">
                    {selectedDossier.type === 'scheme' ? selectedDossier.data.scheme_name : selectedDossier.data.policy_name}
                  </h3>
                </div>
                <button type="button" onClick={() => setSelectedDossier(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                {selectedDossier.type === 'scheme' ? (
                  <>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.description}</p>
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <h4 className="font-black text-emerald-900 mb-1">{tr('Coverage & Key Benefits', 'कवरेज एवं मुख्य लाभ', 'कवरेज व मुख्य लाभ')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.key_benefits}</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                      <h4 className="font-black text-sky-900 mb-1">{tr('Eligibility Criteria', 'पात्रता नियम', 'पात्रता निकष')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.eligibility_criteria}</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                      <h4 className="font-black text-amber-900 mb-1">{tr('Documents & Where to Apply Locally', 'दस्तावेज व स्थानीय आवेदन केंद्र', 'कागदपत्रे व स्थानिक अर्ज केंद्र')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.required_documents}</p>
                      <p className="text-amber-950 font-semibold mt-2">
                        {tr(
                          'Local Option: Present these documents at Civil Hospital Sangli Ayushman Mitra / MJPJAY Desk or any Aaple Sarkar CSC Kendra if online portal is down.',
                          'स्थानीय विकल्प: यदि वेबसाइट व्यस्त हो तो सिविल अस्पताल सांगली आयुष्मान मित्र / MJPJAY डेस्क या किसी भी CSC केंद्र पर ये दस्तावेज जमा करें।',
                          'स्थानिक पर्याय: वेबसाइट बंद असल्यास सिव्हिल हॉस्पिटल सांगली येथील आयुष्मान मित्र / MJPJAY कक्ष किंवा आपले सरकार सेवा केंद्रावर कागदपत्रे दाखवा.'
                        )}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-slate-700">{selectedDossier.data.provider_name} &bull; {selectedDossier.data.coverage_amount}</p>
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                      <h4 className="font-black text-emerald-900 mb-1">{tr('Inclusions', 'मुख्य लाभ', 'मुख्य संरक्षण')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.key_benefits}</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
                      <h4 className="font-black text-rose-900 mb-1">{tr('Exclusions', 'अपवाद', 'वगळलेले घटक')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.common_exclusions}</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                      <h4 className="font-black text-sky-900 mb-1">{tr('Step-by-Step Claim Filing', 'क्लेम प्रक्रिया', 'दावा प्रक्रिया')}</h4>
                      <p className="text-slate-700 leading-relaxed">{selectedDossier.data.claim_process_steps}</p>
                    </div>
                  </>
                )}

                <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 flex flex-wrap items-center gap-2">
                  <a
                    href={selectedDossier.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl inline-flex items-center gap-1.5"
                  >
                    <span>{tr('Try External Official Link', 'आधिकारिक पोर्टल खोलें', 'अधिकृत पोर्टल पहा')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(selectedDossier.safeUrl)}
                    className="px-3.5 py-2 bg-white border border-slate-300 text-slate-800 font-bold rounded-xl inline-flex items-center gap-1.5"
                  >
                    {copiedUrl === selectedDossier.safeUrl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl === selectedDossier.safeUrl ? tr('Copied!', 'कॉपी हुआ!', 'कॉपी झाले!') : tr('Copy URL', 'लिंक कॉपी करें', 'लिंक कॉपी करा')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
