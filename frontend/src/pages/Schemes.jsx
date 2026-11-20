import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Shield, CheckCircle2, ExternalLink, Phone, FileText,
  HelpCircle, AlertTriangle, Search, Filter, Sparkles, Building, ChevronRight
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Schemes() {
  const [schemes, setSchemes] = useState([]);
  const [insurances, setInsurances] = useState([]);
  const [activeTab, setActiveTab] = useState('schemes'); // 'schemes' or 'insurance'
  const [selectedAuthority, setSelectedAuthority] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Eligibility Wizard
  const [wizardOpen, setWizardOpen] = useState(false);
  const [rationCardType, setRationCardType] = useState('orange');
  const [stateResident, setStateResident] = useState('yes');
  const [annualIncome, setAnnualIncome] = useState('below_1_lakh');
  const [wizardResult, setWizardResult] = useState(null);

  const [searchParams] = useSearchParams();
  const { language, t } = useLanguage();

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearchQuery(q);

    // Fetch schemes
    fetch('/api/schemes')
      .then(res => res.json())
      .then(data => setSchemes(data.schemes || []))
      .catch(err => console.error(err));

    // Fetch insurance info
    fetch('/api/insurance')
      .then(res => res.json())
      .then(data => setInsurances(data.insurance_policies || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleCheckEligibility = (e) => {
    e.preventDefault();
    let eligible = [];
    if (rationCardType === 'yellow' || rationCardType === 'orange' || rationCardType === 'antyodaya') {
      eligible.push({
        name: 'Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY)',
        desc: 'Eligible for up to ₹5,00,000 cashless cover across empaneled hospitals in Maharashtra with Yellow/Orange/Antyodaya ration cards.'
      });
      eligible.push({
        name: 'Ayushman Bharat PM-JAY',
        desc: 'High probability of coverage under SECC deprivation categories. Verify e-card status at any CSC center or portal.'
      });
    }
    eligible.push({
      name: 'Pradhan Mantri Bhartiya Janaushadhi (PMBJP)',
      desc: '100% universal eligibility for all citizens to purchase medicines at 50-90% discount with any valid prescription.'
    });

    setWizardResult(eligible);
  };

  const filteredSchemes = schemes.filter(s => {
    const matchesAuth = selectedAuthority === 'All' || s.authority_level === selectedAuthority;
    const matchesQuery = !searchQuery || 
      s.scheme_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.key_benefits.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesAuth && matchesQuery;
  });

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
              Quick Healthcare Scheme Eligibility Checker
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              Answer a few basic questions to identify government schemes you may qualify for.
            </p>

            <form onSubmit={handleCheckEligibility} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ration Card Type in Maharashtra
                </label>
                <select
                  value={rationCardType}
                  onChange={(e) => setRationCardType(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="yellow">Yellow Ration Card (BPL)</option>
                  <option value="orange">Orange Ration Card (APL)</option>
                  <option value="antyodaya">Antyodaya Anna Yojana (AAY)</option>
                  <option value="white">White Ration Card</option>
                  <option value="none">No Ration Card</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Maharashtra Resident
                </label>
                <select
                  value={stateResident}
                  onChange={(e) => setStateResident(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="yes">Yes, Resident of Maharashtra</option>
                  <option value="no">Other Indian State</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  Evaluate Eligibility
                </button>
              </div>
            </form>

            {wizardResult && (
              <div className="mt-4 pt-4 border-t border-emerald-200/80 space-y-2">
                <h4 className="font-bold text-xs uppercase text-emerald-900 tracking-wider">
                  Potentially Eligible Schemes:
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

        {/* Tab Selector & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab('schemes')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'schemes' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Government Schemes ({schemes.length})
              </button>
              <button
                onClick={() => setActiveTab('insurance')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'insurance' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Health Insurance & Claims Guide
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
                    {auth} Schemes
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
              placeholder="Search scheme name, eligibility criteria, benefits, or documents..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
            />
          </div>
        </div>

        {/* Content: Schemes List */}
        {activeTab === 'schemes' && (
          <div className="space-y-6">
            {filteredSchemes.map(scheme => {
              const schemeName = language === 'mr' ? scheme.scheme_name_mr : language === 'hi' ? scheme.scheme_name_hi : scheme.scheme_name;
              const desc = language === 'mr' ? scheme.description_mr : language === 'hi' ? scheme.description_hi : scheme.description;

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
                        {scheme.authority_level} ({scheme.state_name})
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
                    {schemeName}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {desc}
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
                      Audit: {scheme.last_verified_date}
                    </span>

                    <a
                      href={scheme.official_portal_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-5 rounded-2xl shadow-sm transition-colors"
                    >
                      <span>{language === 'mr' ? 'अधिकृत सरकारी पोर्टल पहा' : language === 'hi' ? 'आधिकारिक सरकारी पोर्टल खोलें' : 'Visit Official Government Portal'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Content: Insurance Guide */}
        {activeTab === 'insurance' && (
          <div className="space-y-6">
            {insurances.map(ins => (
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
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] uppercase font-bold text-slate-400 block">Sum Insured</span>
                    <span className="text-base font-black text-slate-900">{ins.coverage_amount}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                    <h4 className="font-bold text-slate-900 mb-1.5">Key Inclusions</h4>
                    <p className="text-slate-600 leading-relaxed">{ins.key_benefits}</p>
                  </div>
                  <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-100 text-xs">
                    <h4 className="font-bold text-rose-900 mb-1.5">Common Exclusions</h4>
                    <p className="text-rose-950/80 leading-relaxed">{ins.common_exclusions}</p>
                  </div>
                  <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100 text-xs">
                    <h4 className="font-bold text-teal-900 mb-1.5">Claim Process Step-by-Step</h4>
                    <p className="text-teal-950/80 leading-relaxed">{ins.claim_process_steps}</p>
                  </div>
                </div>

                <div className="pt-2 text-right">
                  <a
                    href={ins.official_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700"
                  >
                    <span>View IRDAI Standard Regulatory Framework</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
