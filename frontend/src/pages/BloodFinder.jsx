import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Droplet, Droplets, HeartPulse, Search, Phone, MapPin, AlertTriangle,
  ShieldCheck, CheckCircle2, XCircle, ArrowRight, Activity, Calendar,
  Clock, ExternalLink, Sparkles, RefreshCw, UserPlus, Info, Users,
  Check, ChevronRight, Navigation, FileText
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { localizeName, translateTerm } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';

// ABO / Rh compatibility donor rules
const COMPATIBILITY_RULES = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-']
};

export default function BloodFinder() {
  const [searchParams] = useSearchParams();
  const { language, t, tr } = useLanguage();
  const { token } = useAuth();

  const [activeTab, setActiveTab] = useState('request'); // 'request', 'stock', 'donors', 'history'
  
  // Stock filter state
  const [stockLocation, setStockLocation] = useState('');
  const [stockBloodGroup, setStockBloodGroup] = useState('');
  const [stockComponent, setStockComponent] = useState('');
  const [stockData, setStockData] = useState([]);
  const [totalStockUnits, setTotalStockUnits] = useState(0);
  const [loadingStock, setLoadingStock] = useState(false);

  // Donors state
  const [donorLocation, setDonorLocation] = useState('');
  const [donorBloodGroup, setDonorBloodGroup] = useState('');
  const [donorsList, setDonorsList] = useState([]);
  const [loadingDonors, setLoadingDonors] = useState(false);

  // Requests history state
  const [requestsList, setRequestsList] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  // Form state for patient & parent record
  const [formData, setFormData] = useState({
    patient_name: '',
    patient_age: '',
    patient_gender: 'Male',
    required_blood_group: 'B+',
    units_needed: 1,
    component_type: 'Whole Blood',
    hospital_name: '',
    location: 'Sangli',
    urgency: 'Urgent within 24h',
    reason: '',
    contact_phone: '',
    // Parent records
    father_name: '',
    father_blood_group: 'O+',
    father_phone: '',
    father_willing_donor: true,
    mother_name: '',
    mother_blood_group: 'B+',
    mother_phone: '',
    mother_willing_donor: false
  });

  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [formError, setFormError] = useState('');

  // Auto-fill from search params if coming from Report Analysis
  useEffect(() => {
    const urlGroup = searchParams.get('blood_group');
    const urlLoc = searchParams.get('location');
    const urlReason = searchParams.get('condition');

    if (urlGroup) {
      setFormData(prev => ({ ...prev, required_blood_group: urlGroup }));
      setStockBloodGroup(urlGroup);
    }
    if (urlLoc) {
      setFormData(prev => ({ ...prev, location: urlLoc }));
      setStockLocation(urlLoc);
    }
    if (urlReason) {
      setFormData(prev => ({ ...prev, reason: `Diagnosed finding: ${urlReason}` }));
    }
  }, [searchParams]);

  // Load stock when tab is 'stock' or on mount
  const fetchStock = async () => {
    setLoadingStock(true);
    try {
      let url = `/api/blood/stock?`;
      if (stockLocation) url += `location=${encodeURIComponent(stockLocation)}&`;
      if (stockBloodGroup) url += `blood_group=${encodeURIComponent(stockBloodGroup)}&`;
      if (stockComponent) url += `component=${encodeURIComponent(stockComponent)}&`;

      const res = await fetch(apiUrl(url));
      const data = await res.json();
      if (data.success) {
        setStockData(data.banks || []);
        setTotalStockUnits(data.total_units_found || 0);
      }
    } catch (err) {
      console.error('Error fetching blood stock:', err);
    } finally {
      setLoadingStock(false);
    }
  };

  // Load donors when tab is 'donors'
  const fetchDonors = async () => {
    setLoadingDonors(true);
    try {
      let url = `/api/blood/donors?`;
      if (donorLocation) url += `location=${encodeURIComponent(donorLocation)}&`;
      if (donorBloodGroup) url += `blood_group=${encodeURIComponent(donorBloodGroup)}&`;

      const res = await fetch(apiUrl(url));
      const data = await res.json();
      if (data.success) {
        setDonorsList(data.donors || []);
      }
    } catch (err) {
      console.error('Error fetching donors:', err);
    } finally {
      setLoadingDonors(false);
    }
  };

  // Load request history
  const fetchRequests = async () => {
    setLoadingRequests(true);
    try {
      const res = await fetch(apiUrl('/api/blood/requests'));
      const data = await res.json();
      if (data.success) {
        setRequestsList(data.requests || []);
      }
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stock') fetchStock();
    else if (activeTab === 'donors') fetchDonors();
    else if (activeTab === 'history') fetchRequests();
  }, [activeTab, stockLocation, stockBloodGroup, stockComponent, donorLocation, donorBloodGroup]);

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Live parental compatibility check
  const allowedDonorGroups = COMPATIBILITY_RULES[formData.required_blood_group] || [];
  const isFatherCompatible = formData.father_blood_group && allowedDonorGroups.includes(formData.father_blood_group);
  const isMotherCompatible = formData.mother_blood_group && allowedDonorGroups.includes(formData.mother_blood_group);

  // Submit patient request
  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    setSubmissionResult(null);

    try {
      const res = await fetch(apiUrl('/api/blood/requests'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit blood request.');
      }

      setSubmissionResult(data);
    } catch (err) {
      setFormError(err.message || 'Submission error. Please verify input data.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-red-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-red-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-700/80 border border-rose-500/40 text-xs font-black uppercase tracking-wider text-rose-200">
                <Droplet className="w-3.5 h-3.5 text-rose-300" />
                <span>{tr('Regional Blood Bank & Donor Network', 'क्षेत्रीय ब्लड बैंक एवं रक्तदाता नेटवर्क', 'प्रादेशिक रक्तपेढी व रक्तदाता नेटवर्क')}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
                {tr('Sangli • Tasgaon • Budhgaon Blood Finder', 'सांगली • तासगांव • बुधगांव ब्लड फाइंडर', 'सांगली • तासगाव • बुधगाव रक्त व दाते शोध')}
              </h1>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                {tr(
                  'Add patient and parent records, analyze biological ABO/Rh compatibility, and locate immediate matching blood stock across verified regional blood banks and emergency voluntary donors.',
                  'मरीज व माता-पिता का रिकॉर्ड जोड़ें, ABO/Rh रक्त समूह मिलान जांचें और सत्यापित ब्लड बैंकों व आपातकालीन रक्तदाताओं में तुरंत उपलब्ध रक्त स्टॉक खोजें।',
                  'रुग्ण व पालकांची नोंद करा, ABO/Rh रक्तगट सुसंगतता तपासा आणि प्रमाणित रक्तपेढ्या व आपत्कालीन रक्तदात्यांकडील तात्काळ रक्तसाठा शोधा.'
                )}
              </p>
            </div>

            {/* Emergency Hotline SOS */}
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center sm:text-right shrink-0">
              <p className="text-[10px] uppercase font-bold tracking-wider text-rose-200">{tr('24x7 Emergency Blood Hotline', '24x7 आपातकालीन रक्त हेल्पलाइन', '२४x७ तातडीची रक्त मदत सेवा')}</p>
              <div className="flex items-center justify-center sm:justify-end gap-2 mt-1">
                <Phone className="w-4 h-4 text-emerald-400 animate-bounce" />
                <a href="tel:108" className="text-xl sm:text-2xl font-black text-white hover:text-emerald-300 transition-colors">
                  108 / 104
                </a>
              </div>
              <p className="text-[11px] text-rose-200 mt-1">{tr('Free Govt. Ambulance & Blood Dispatch', 'निःशुल्क सरकारी एम्बुलेंस व रक्त सेवा', 'मोफत शासकीय रुग्णवाहिका व रक्त पुरवठा')}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
          {[
            { id: 'request', label: tr('Add Patient & Parent Record', 'रोगी व माता-पिता रिकॉर्ड जोड़ें', 'रुग्ण व पालक नोंद करा'), icon: UserPlus },
            { id: 'stock', label: tr('Live Blood Stock Finder', 'लाइव ब्लड स्टॉक खोजें', 'थेट रक्तसाठा शोधा'), icon: Droplets },
            { id: 'donors', label: tr('Verified Donors Directory', 'सत्यापित रक्तदाता सूची', 'प्रमाणित रक्तदाते यादी'), icon: Users },
            { id: 'history', label: tr('Recent Blood Requests', 'हालिया रक्त अनुरोध', 'अलीकडील रक्त मागण्या'), icon: FileText }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-rose-600'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================================================================ */}
        {/* TAB 1: ADD PATIENT & PARENT RECORD FORM */}
        {/* ================================================================ */}
        {activeTab === 'request' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-rose-600" />
                  <span>{tr('Register Patient & Parental Blood Record', 'रोगी व माता-पिता का रक्त रिकॉर्ड दर्ज करें', 'रुग्ण व पालकांची रक्तगट नोंद करा')}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {tr(
                    'Enters patient data with Father and Mother blood details to calculate direct parental donation feasibility and match available stock in Tasgaon, Budhgaon, and Sangli.',
                    'माता-पिता के रक्त समूह से सीधे रक्तदान की संभावना जांचें और तासगांव, बुधगांव व सांगली में उपलब्ध रक्त स्टॉक का मिलान करें।',
                    'आई-वडिलांच्या रक्तगटावरून थेट रक्तदानाची शक्यता तपासा आणि तासगाव, बुधगाव व सांगलीमधील उपलब्ध रक्तसाठा पहा.'
                  )}
                </p>
              </div>

              {formError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitRequest} className="space-y-6">
                {/* 1. Patient Primary Information */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-600" />
                    <span>{tr('1. Patient Medical Profile', '1. रोगी का चिकित्सा विवरण', '१. रुग्णाची वैद्यकीय माहिती')}</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Patient Full Name *', 'रोगी का पूरा नाम *', 'रुग्णाचे पूर्ण नाव *')}</label>
                      <input
                        type="text"
                        name="patient_name"
                        required
                        value={formData.patient_name}
                        onChange={handleFormChange}
                        placeholder={tr('e.g. Ramesh Tukaram Patil', 'उदा. रमेश तुकाराम पाटील', 'उदा. रमेश तुकाराम पाटील')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Age (Years)', 'आयु (वर्ष)', 'वय (वर्षे)')}</label>
                      <input
                        type="number"
                        name="patient_age"
                        value={formData.patient_age}
                        onChange={handleFormChange}
                        placeholder={tr('e.g. 45', 'उदा. 45', 'उदा. ४५')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Gender', 'लिंग', 'लिंग')}</label>
                      <select
                        name="patient_gender"
                        value={formData.patient_gender}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Male">{tr('Male', 'पुरुष', 'पुरुष')}</option>
                        <option value="Female">{tr('Female', 'महिला', 'स्त्री')}</option>
                        <option value="Other">{tr('Other', 'अन्य', 'इतर')}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Required Blood Group *', 'आवश्यक रक्त समूह *', 'आवश्यक रक्तगट *')}</label>
                      <select
                        name="required_blood_group"
                        value={formData.required_blood_group}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border-2 border-rose-300 bg-rose-50/50 font-black text-rose-900 text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Component Needed', 'आवश्यक रक्त घटक', 'आवश्यक रक्त घटक')}</label>
                      <select
                        name="component_type"
                        value={formData.component_type}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Whole Blood">{tr('Whole Blood', 'संपूर्ण रक्त (Whole Blood)', 'संपूर्ण रक्त (Whole Blood)')}</option>
                        <option value="Packed Red Blood Cells">{tr('Packed Red Blood Cells (PRBC)', 'पैक्ड लाल रक्त कोशिकाएं (PRBC)', 'पॅक्ड रेड ब्लड सेल्स (PRBC)')}</option>
                        <option value="Platelets">{tr('Platelets', 'प्लेटलेट्स (Platelets)', 'प्लेटलेट्स (Platelets)')}</option>
                        <option value="Fresh Frozen Plasma">{tr('Fresh Frozen Plasma (FFP)', 'फ्रेश फ्रोजन प्लाज्मा (FFP)', 'फ्रेश फ्रोझन प्लाझ्मा (FFP)')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Units Needed (Pints)', 'आवश्यक यूनिट (Pints)', 'आवश्यक युनिट्स (पिशव्या)')}</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        name="units_needed"
                        value={formData.units_needed}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Urgency Level', 'आपातकाल स्तर', 'तातडीची पातळी')}</label>
                      <select
                        name="urgency"
                        value={formData.urgency}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Immediate Emergency">{tr('🚨 Immediate Emergency (< 2 hrs)', '🚨 तत्काल आपातकाल (< 2 घंटे)', '🚨 तात्काळ आणीबाणी (< २ तास)')}</option>
                        <option value="Urgent within 24h">{tr('⚠️ Urgent within 24h', '⚠️ 24 घंटे के भीतर जरूरी', '⚠️ २४ तासांत तातडीचे')}</option>
                        <option value="Routine Planned">{tr('ℹ️ Routine Planned Surgery', 'ℹ️ नियमित नियोजित सर्जरी', 'ℹ️ नियोजित शस्त्रक्रिया')}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Hospital / Clinic Name', 'अस्पताल / क्लिनिक का नाम', 'रुग्णालय / क्लिनिकचे नाव')}</label>
                      <input
                        type="text"
                        name="hospital_name"
                        value={formData.hospital_name}
                        onChange={handleFormChange}
                        placeholder={tr('e.g. Civil Hospital Sangli / SDH Tasgaon', 'उदा. सिविल अस्पताल सांगली / SDH तासगांव', 'उदा. सिव्हिल हॉस्पिटल सांगली / SDH तासगाव')}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Location Region *', 'स्थान क्षेत्र *', 'परिसर / शहर *')}</label>
                      <select
                        name="location"
                        value={formData.location}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Tasgaon">{tr('Tasgaon', 'तासगांव', 'तासगाव')}</option>
                        <option value="Budhgaon">{tr('Budhgaon', 'बुधगांव', 'बुधगाव')}</option>
                        <option value="Sangli">{tr('Sangli', 'सांगली', 'सांगली')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Contact Phone Number *', 'संपर्क फ़ोन नंबर *', 'संपर्क मोबाईल नंबर *')}</label>
                      <input
                        type="tel"
                        name="contact_phone"
                        required
                        value={formData.contact_phone}
                        onChange={handleFormChange}
                        placeholder="e.g. 9822012345"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Clinical Reason / Diagnosis', 'चिकित्सीय कारण / निदान', 'वैद्यकीय कारण / निदान')}</label>
                    <input
                      type="text"
                      name="reason"
                      value={formData.reason}
                      onChange={handleFormChange}
                      placeholder={tr('e.g. Severe Anemia, Trauma Accident, Dengue Platelet Drop, Surgical Requirement', 'उदा. गंभीर एनीमिया, दुर्घटना, डेंगू प्लेटलेट्स की कमी, सर्जरी', 'उदा. गंभीर रक्तक्षय, अपघात, डेंग्यू प्लेटलेट्स घट, शस्त्रक्रिया')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. Parent Records & Live Compatibility Preview */}
                <div className="bg-rose-50/60 p-5 rounded-2xl border-2 border-rose-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-200 pb-3">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-rose-950 flex items-center gap-2">
                        <Users className="w-4 h-4 text-rose-700" />
                        <span>{tr('2. Parent Records & ABO/Rh Inheritance Verification', '2. माता-पिता का रिकॉर्ड और ABO/Rh मिलान जांच', '२. पालकांची नोंद व ABO/Rh रक्तगट सुसंगतता तपासणी')}</span>
                      </h3>
                      <p className="text-[11px] text-rose-800">
                        {tr(
                          'Evaluates whether Father or Mother can act as direct compatible donor and verifies genetic ABO match.',
                          'जांचता है कि पिता या माता सीधे रक्तदान कर सकते हैं या नहीं और आनुवंशिक ABO मिलान सत्यापित करता है।',
                          'आई किंवा वडील थेट रक्तदान करू शकतात का आणि आनुवंशिक ABO जुळणी तपासते.'
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-rose-200 text-xs font-bold text-rose-900">
                      <span>{tr('Compatible Donors for', 'उपयुक्त दाता समूह', 'सुसंगत दाता रक्तगट')} {formData.required_blood_group}:</span>
                      <span className="font-mono font-black text-rose-600">{allowedDonorGroups.join(', ')}</span>
                    </div>
                  </div>

                  {/* Father Details */}
                  <div className="bg-white p-4 rounded-xl border border-rose-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">{tr("Father's Record", 'पिता का विवरण', 'वडिलांची नोंद')}</span>
                      {isFatherCompatible ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{tr('Direct Compatible Donor', 'सीधे रक्तदान के लिए उपयुक्त', 'थेट रक्तदानासाठी सुसंगत')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          <span>{tr('Not Red Cell Transfusion Match', 'लाल रक्त मिलान नहीं है', 'रक्तगट थेट जुळत नाही')}</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Father's Name", 'पिता का नाम', 'वडिलांचे नाव')}</label>
                        <input
                          type="text"
                          name="father_name"
                          value={formData.father_name}
                          onChange={handleFormChange}
                          placeholder={tr('e.g. Tukaram Patil', 'उदा. तुकाराम पाटील', 'उदा. तुकाराम पाटील')}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Father's Blood Group", 'पिता का रक्त समूह', 'वडिलांचा रक्तगट')}</label>
                        <select
                          name="father_blood_group"
                          value={formData.father_blood_group}
                          onChange={handleFormChange}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-800 focus:ring-1 focus:ring-rose-500 focus:outline-none bg-white"
                        >
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Father's Contact", 'पिता का फ़ोन नंबर', 'वडिलांचा संपर्क नंबर')}</label>
                        <input
                          type="tel"
                          name="father_phone"
                          value={formData.father_phone}
                          onChange={handleFormChange}
                          placeholder={tr('Phone number', 'फ़ोन नंबर', 'मोबाईल नंबर')}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="father_willing_donor"
                        name="father_willing_donor"
                        checked={formData.father_willing_donor}
                        onChange={handleFormChange}
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <label htmlFor="father_willing_donor" className="text-xs text-slate-700 font-medium">
                        {tr('Father is medically fit and willing to donate blood if compatible', 'यदि रक्त समूह मेल खाता है, तो पिता रक्तदान के लिए स्वस्थ और इच्छुक हैं', 'रक्तगट जुळल्यास वडील रक्तदान करण्यास निरोगी व इच्छुक आहेत')}
                      </label>
                    </div>
                  </div>

                  {/* Mother Details */}
                  <div className="bg-white p-4 rounded-xl border border-rose-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">{tr("Mother's Record", 'माता का विवरण', 'आईची नोंद')}</span>
                      {isMotherCompatible ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{tr('Direct Compatible Donor', 'सीधे रक्तदान के लिए उपयुक्त', 'थेट रक्तदानासाठी सुसंगत')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          <span>{tr('Not Red Cell Transfusion Match', 'लाल रक्त मिलान नहीं है', 'रक्तगट थेट जुळत नाही')}</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Mother's Name", 'माता का नाम', 'आईचे नाव')}</label>
                        <input
                          type="text"
                          name="mother_name"
                          value={formData.mother_name}
                          onChange={handleFormChange}
                          placeholder={tr('e.g. Parvatibai Patil', 'उदा. पार्वतीबाई पाटील', 'उदा. पार्वतीबाई पाटील')}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Mother's Blood Group", 'माता का रक्त समूह', 'आईचा रक्तगट')}</label>
                        <select
                          name="mother_blood_group"
                          value={formData.mother_blood_group}
                          onChange={handleFormChange}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-800 focus:ring-1 focus:ring-rose-500 focus:outline-none bg-white"
                        >
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">{tr("Mother's Contact", 'माता का फ़ोन नंबर', 'आईचा संपर्क नंबर')}</label>
                        <input
                          type="tel"
                          name="mother_phone"
                          value={formData.mother_phone}
                          onChange={handleFormChange}
                          placeholder={tr('Phone number', 'फ़ोन नंबर', 'मोबाईल नंबर')}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="mother_willing_donor"
                        name="mother_willing_donor"
                        checked={formData.mother_willing_donor}
                        onChange={handleFormChange}
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <label htmlFor="mother_willing_donor" className="text-xs text-slate-700 font-medium">
                        {tr('Mother is medically fit and willing to donate blood if compatible', 'यदि रक्त समूह मेल खाता है, तो माता रक्तदान के लिए स्वस्थ और इच्छुक हैं', 'रक्तगट जुळल्यास आई रक्तदान करण्यास निरोगी व इच्छुक आहे')}
                      </label>
                    </div>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-rose-600/30 flex items-center gap-2 transition-all hover:scale-102 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{tr('Searching Matching Blood Stocks...', 'उपलब्ध रक्त स्टॉक खोजा जा रहा है...', 'उपलब्ध रक्तसाठा शोधत आहोत...')}</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>{tr('Register Request & Search Available Stock', 'अनुरोध दर्ज करें और रक्त स्टॉक खोजें', 'मागणी नोंदवा व उपलब्ध रक्तसाठा शोधा')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Submission Results: Stock Matches & Compatible Donors Found */}
            {submissionResult && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-emerald-300 shadow-lg space-y-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {tr('Request Registered Successfully', 'अनुरोध सफलतापूर्वक दर्ज किया गया', 'मागणी यशस्वीरित्या नोंदवली गेली')}
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                        {tr('Stock Matches & Donor Dispatch for', 'रक्त स्टॉक मिलान एवं दाता विवरण:', 'रक्तसाठा व रक्तदाता तपशील:')} {localizeName(submissionResult.request.patient_name, language)} ({submissionResult.request.required_blood_group})
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-500">
                    {tr('Location:', 'स्थान:', 'ठिकाण:')} <strong className="text-slate-800">{translateTerm(submissionResult.request.location, language)}</strong>
                  </span>
                </div>

                {/* Parental Compatibility Diagnosis Banner */}
                {submissionResult.parent_compatibility && (
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-950 flex items-start gap-3">
                    <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-sky-900 mb-0.5">{tr('Parental Transfusion Compatibility Assessment:', 'माता-पिता रक्तदान मिलान आकलन:', 'पालक रक्तदान सुसंगतता मूल्यांकन:')}</strong>
                      <p>{submissionResult.parent_compatibility.summary}</p>
                    </div>
                  </div>
                )}

                {/* Available Blood Stock in Regional Banks */}
                <div className="space-y-3">
                  <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center justify-between">
                    <span>{tr('Available Compatible Units in Blood Banks', 'ब्लड बैंकों में उपलब्ध उपयुक्त यूनिट', 'रक्तपेढ्यांमधील उपलब्ध सुसंगत युनिट्स')} ({submissionResult.available_stock_matches?.length || 0})</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stock')}
                      className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1"
                    >
                      <span>{tr('View All Stock', 'सारा स्टॉक देखें', 'सर्व साठा पहा')}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </h4>

                  {submissionResult.available_stock_matches?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {submissionResult.available_stock_matches.map((item, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between space-y-2">
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-black px-2 py-0.5 rounded-md bg-rose-600 text-white font-mono">
                                {item.blood_group}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                {translateTerm(item.bank_location, language)}
                              </span>
                            </div>
                            <h5 className="font-extrabold text-sm text-slate-900 mt-2">{item.bank_name}</h5>
                            <p className="text-xs text-slate-500">{translateTerm(item.component, language)}</p>
                          </div>

                          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-xs font-black text-emerald-700">
                              {item.units_available} {tr('Units in Stock', 'यूनिट उपलब्ध', 'युनिट्स उपलब्ध')}
                            </span>
                            <a
                              href={`tel:${item.bank_phone}`}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{tr('Call Bank', 'कॉल करें', 'कॉल करा')}</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-100 text-center text-xs text-slate-600">
                      {tr(
                        'No immediate stock found in primary hospital. Dispatching voluntary donor alerts.',
                        'प्राथमिक अस्पताल में तत्काल स्टॉक उपलब्ध नहीं है। स्वैच्छिक रक्तदाताओं को अलर्ट भेजा जा रहा है।',
                        'प्राथमिक रुग्णालयात तात्काळ साठा उपलब्ध नाही. स्वयंसेवी रक्तदात्यांना कळवले जात आहे.'
                      )}
                    </div>
                  )}
                </div>

                {/* Nearby Emergency Voluntary Donors */}
                {submissionResult.emergency_donors?.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center justify-between">
                      <span>{tr('Nearby Verified Donors Ready to Dispatch', 'नजदीकी सत्यापित रक्तदाता उपलब्ध', 'जवळचे प्रमाणित रक्तदाते उपलब्ध')} ({submissionResult.emergency_donors.length})</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('donors')}
                        className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1"
                      >
                        <span>{tr('View Donors', 'रक्तदाता देखें', 'रक्तदाते पहा')}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {submissionResult.emergency_donors.map(donor => (
                        <div key={donor.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between space-y-2">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-mono">
                                {donor.blood_group}
                              </span>
                              <span className="text-[10px] text-slate-500 font-bold">{translateTerm(donor.location, language)}</span>
                            </div>
                            <h5 className="font-bold text-xs sm:text-sm text-slate-900 mt-1.5">{localizeName(donor.name, language)}</h5>
                            <p className="text-[11px] text-slate-400">{tr('Age:', 'आयु:', 'वय:')} {donor.age} &bull; {translateTerm(donor.gender, language)}</p>
                          </div>

                          <a
                            href={`tel:${donor.phone}`}
                            className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{tr('Call', 'कॉल', 'कॉल')} {donor.phone}</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: LIVE BLOOD STOCK INVENTORY */}
        {/* ================================================================ */}
        {activeTab === 'stock' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-rose-600" />
                    <span>{tr('Live Blood Stock Across Tasgaon, Budhgaon & Sangli', 'तासगांव, बुधगांव और सांगली में लाइव ब्लड स्टॉक', 'तासगाव, बुधगाव आणि सांगलीमधील थेट रक्तसाठा')}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {tr(
                      'Real-time units tracked across district hospitals, sub-district units, and Red Cross blood storage depots.',
                      'जिला अस्पताल, उप-जिला इकाइयों और रेड क्रॉस ब्लड बैंक में उपलब्ध वास्तविक समय की यूनिट्स।',
                      'जिल्हा रुग्णालय, उपजिल्हा केंद्र व रेड क्रॉस रक्तपेढ्यांमधील ताजा रक्तसाठा.'
                    )}
                  </p>
                </div>

                <div className="bg-rose-50 px-4 py-2 rounded-2xl border border-rose-200 text-xs font-bold text-rose-900 flex items-center gap-2">
                  <Droplet className="w-4 h-4 text-rose-600" />
                  <span>{tr('Total Available Units:', 'कुल उपलब्ध यूनिट:', 'एकूण उपलब्ध युनिट्स:')} <strong className="font-mono text-base font-black text-rose-700">{totalStockUnits}</strong></span>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{tr('Filter by Location Region', 'स्थान से फ़िल्टर करें', 'परिसरानुसार शोधा')}</label>
                  <select
                    value={stockLocation}
                    onChange={(e) => setStockLocation(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">{tr('All Regions (Tasgaon, Budhgaon, Sangli)', 'सभी क्षेत्र (तासगांव, बुधगांव, सांगली)', 'सर्व परिसर (तासगाव, बुधगाव, सांगली)')}</option>
                    <option value="Tasgaon">{tr('Tasgaon', 'तासगांव', 'तासगाव')}</option>
                    <option value="Budhgaon">{tr('Budhgaon', 'बुधगांव', 'बुधगाव')}</option>
                    <option value="Sangli">{tr('Sangli', 'सांगली', 'सांगली')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{tr('Filter by Blood Group', 'रक्त समूह से फ़िल्टर करें', 'रक्तगटानुसार शोधा')}</label>
                  <select
                    value={stockBloodGroup}
                    onChange={(e) => setStockBloodGroup(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">{tr('All Blood Groups', 'सभी रक्त समूह', 'सर्व रक्तगट')}</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{tr('Blood Component', 'रक्त घटक', 'रक्त घटक')}</label>
                  <select
                    value={stockComponent}
                    onChange={(e) => setStockComponent(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">{tr('All Components', 'सभी घटक', 'सर्व घटक')}</option>
                    <option value="Whole Blood">{tr('Whole Blood', 'संपूर्ण रक्त (Whole Blood)', 'संपूर्ण रक्त (Whole Blood)')}</option>
                    <option value="Packed Red Blood Cells">{tr('Packed Red Blood Cells (PRBC)', 'पैक्ड लाल रक्त कोशिकाएं (PRBC)', 'पॅक्ड रेड ब्लड सेल्स (PRBC)')}</option>
                    <option value="Platelets">{tr('Platelets', 'प्लेटलेट्स', 'प्लेटलेट्स')}</option>
                    <option value="Fresh Frozen Plasma">{tr('Fresh Frozen Plasma (FFP)', 'फ्रेश फ्रोजन प्लाज्मा (FFP)', 'फ्रेश फ्रोझन प्लाझ्मा (FFP)')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Blood Banks Stock Cards */}
            {loadingStock ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                {tr('Fetching real-time inventory from Tasgaon, Budhgaon, and Sangli blood banks...', 'तासगांव, बुधगांव और सांगली ब्लड बैंकों से लाइव स्टॉक लोड हो रहा है...', 'तासगाव, बुधगाव आणि सांगली रक्तपेढ्यांमधून थेट माहिती मिळवत आहोत...')}
              </div>
            ) : stockData.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 space-y-2">
                <p className="font-bold text-base text-slate-700">{tr('No matching stock found.', 'कोई उपयुक्त ब्लड स्टॉक नहीं मिला।', 'जुळणारा रक्तसाठा आढळला नाही.')}</p>
                <p className="text-xs">{tr("Try selecting 'All Blood Groups' or 'All Regions'.", "कृपया 'सभी रक्त समूह' या 'सभी क्षेत्र' चुनें।", "कृपया 'सर्व रक्तगट' किंवा 'सर्व परिसर' निवडून पहा.")}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stockData.map(({ bank, matched_stocks, total_matching_units }) => (
                  <div key={bank.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-base sm:text-lg text-slate-900">{bank.name}</h4>
                          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            {translateTerm(bank.location, language)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bank.address}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${bank.phone}`}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{bank.phone}</span>
                        </a>

                        <a
                          href={bank.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold flex items-center gap-1"
                        >
                          <Navigation className="w-3.5 h-3.5 text-sky-600" />
                          <span>{tr('GPS Route', 'रास्ता देखें', 'रस्ता पहा')}</span>
                        </a>
                      </div>
                    </div>

                    {/* Stock items grid for this bank */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                      {matched_stocks.map(stock => (
                        <div key={stock.id} className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                          <span className="text-xs font-black text-rose-700 font-mono block">{stock.blood_group}</span>
                          <span className="text-base font-black text-slate-900 block">{stock.units_available}</span>
                          <span className="text-[9px] text-slate-400 block truncate" title={translateTerm(stock.component, language)}>
                            {stock.component.replace('Packed Red Blood Cells', 'PRBC').replace('Fresh Frozen Plasma', 'FFP')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: VERIFIED VOLUNTARY DONORS */}
        {/* ================================================================ */}
        {activeTab === 'donors' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-rose-600" />
                    <span>{tr('Active Voluntary Blood Donors Network', 'सक्रिय स्वैच्छिक रक्तदाता नेटवर्क', 'सक्रिय स्वयंसेवी रक्तदाता नेटवर्क')}</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {tr(
                      'Pre-screened, verified blood donors available on-call for emergency hospital requirements in Tasgaon, Budhgaon, and Sangli.',
                      'तासगांव, बुधगांव और सांगली में आपातकालीन अस्पताल आवश्यकताओं के लिए कॉल पर उपलब्ध सत्यापित रक्तदाता।',
                      'तासगाव, बुधगाव आणि सांगलीमधील तातडीच्या रुग्णालयांसाठी फोनवर उपलब्ध प्रमाणित रक्तदाते.'
                    )}
                  </p>
                </div>

                <span className="text-xs font-bold text-slate-500">
                  {tr('Total Active Donors:', 'कुल सक्रिय दाता:', 'एकूण सक्रिय दाते:')} <strong className="text-rose-600 font-mono text-sm">{donorsList.length}</strong>
                </span>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{tr('Location Region', 'स्थान क्षेत्र', 'परिसर')}</label>
                  <select
                    value={donorLocation}
                    onChange={(e) => setDonorLocation(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">{tr('All Regions (Tasgaon, Budhgaon, Sangli)', 'सभी क्षेत्र (तासगांव, बुधगांव, सांगली)', 'सर्व परिसर (तासगाव, बुधगाव, सांगली)')}</option>
                    <option value="Tasgaon">{tr('Tasgaon', 'तासगांव', 'तासगाव')}</option>
                    <option value="Budhgaon">{tr('Budhgaon', 'बुधगांव', 'बुधगाव')}</option>
                    <option value="Sangli">{tr('Sangli', 'सांगली', 'सांगली')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{tr('Blood Group', 'रक्त समूह', 'रक्तगट')}</label>
                  <select
                    value={donorBloodGroup}
                    onChange={(e) => setDonorBloodGroup(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">{tr('All Blood Groups', 'सभी रक्त समूह', 'सर्व रक्तगट')}</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Donors Grid */}
            {loadingDonors ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                {tr('Loading emergency donors across Tasgaon, Budhgaon & Sangli...', 'तासगांव, बुधगांव और सांगली से आपातकालीन रक्तदाता लोड हो रहे हैं...', 'तासगाव, बुधगाव आणि सांगलीमधील रक्तदात्यांची यादी लोड होत आहे...')}
              </div>
            ) : donorsList.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
                {tr('No donors found matching criteria.', 'चुने गए मानदंडों से मेल खाने वाला कोई रक्तदाता नहीं मिला।', 'निवडलेल्या निकषांनुसार कोणतेही रक्तदाते आढळले नाहीत.')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {donorsList.map(donor => (
                  <div key={donor.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-md bg-rose-600 text-white font-mono">
                          {donor.blood_group}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 flex items-center gap-1 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{tr('Eligible Donor', 'पात्र रक्तदाता', 'पात्र रक्तदाता')}</span>
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900">{localizeName(donor.name, language)}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{translateTerm(donor.location, language)}, {tr('Sangli District', 'सांगली जिला', 'सांगली जिल्हा')}</span>
                      </p>
                      <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
                        <p>{tr('Age:', 'आयु:', 'वय:')} <strong className="text-slate-700">{donor.age}</strong> &bull; {tr('Gender:', 'लिंग:', 'लिंग:')} <strong className="text-slate-700">{translateTerm(donor.gender, language)}</strong></p>
                        <p>{tr('Last Donated:', 'अंतिम रक्तदान:', 'शेवटचे रक्तदान:')} <strong className="text-slate-700">{donor.last_donation_date || tr('Within safe window', 'सुरक्षित अवधि के भीतर', 'सुरक्षित कालावधीत')}</strong></p>
                      </div>
                    </div>

                    <a
                      href={`tel:${donor.phone}`}
                      className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{tr('Direct Call', 'सीधा कॉल करें', 'थेट कॉल करा')} {donor.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: RECENT BLOOD REQUESTS */}
        {/* ================================================================ */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-rose-600" />
                  <span>{tr('Recent Patient Blood Requests', 'हाल के रोगी रक्त अनुरोध', 'अलीकडील रुग्णांच्या रक्त मागण्या')}</span>
                </h3>
                <p className="text-xs text-slate-500">
                  {tr(
                    'Track hospital requirements, units needed, and parental records.',
                    'अस्पताल की आवश्यकताएं, जरूरी यूनिट और माता-पिता के रिकॉर्ड देखें।',
                    'रुग्णालयाची गरज, आवश्यक युनिट्स व पालकांच्या नोंदी पहा.'
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={fetchRequests}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{tr('Refresh', 'रिफ़्रेश करें', 'रीफ्रेश करा')}</span>
              </button>
            </div>

            {loadingRequests ? (
              <div className="p-8 text-center text-slate-500 text-sm">{tr('Loading requests...', 'अनुरोध लोड हो रहे हैं...', 'विनंत्या लोड होत आहेत...')}</div>
            ) : requestsList.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">{tr('No recent requests recorded.', 'कोई हालिया रक्त अनुरोध दर्ज नहीं है।', 'अलीकडील कोणतीही मागणी नोंदवलेली नाही.')}</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {requestsList.map(req => (
                  <div key={req.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-mono">
                          {req.required_blood_group}
                        </span>
                        <h4 className="font-extrabold text-sm text-slate-900">{localizeName(req.patient_name, language)}</h4>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          req.urgency?.includes('Emergency') ? 'bg-rose-100 text-rose-800 animate-pulse' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {translateTerm(req.urgency, language)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {tr('Hospital:', 'अस्पताल:', 'रुग्णालय:')} <strong>{req.hospital_name}</strong> &bull; {tr('Region:', 'क्षेत्र:', 'परिसर:')} <strong>{translateTerm(req.location, language)}</strong> &bull; {tr('Needed:', 'आवश्यक:', 'गरज:')} <strong>{req.units_needed} {tr('Unit(s)', 'यूनिट', 'युनिट्स')} {translateTerm(req.component_type, language)}</strong>
                      </p>
                      {req.compatibility_summary && (
                        <p className="text-[11px] text-sky-700 mt-1">
                          {tr('Parent Record:', 'माता-पिता रिकॉर्ड:', 'पालक नोंद:')} {req.compatibility_summary}
                        </p>
                      )}
                    </div>

                    <a
                      href={`tel:${req.contact_phone}`}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{tr('Contact', 'संपर्क करें', 'संपर्क साधा')} ({req.contact_phone})</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
