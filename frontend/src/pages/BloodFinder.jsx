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
                  <span>Register Patient & Parental Blood Record</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enters patient data with Father and Mother blood details to calculate direct parental donation feasibility and match available stock in Tasgaon, Budhgaon, and Sangli.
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
                    <span>1. Patient Medical Profile</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Patient Full Name *</label>
                      <input
                        type="text"
                        name="patient_name"
                        required
                        value={formData.patient_name}
                        onChange={handleFormChange}
                        placeholder="e.g. Ramesh Tukaram Patil"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Age (Years)</label>
                      <input
                        type="number"
                        name="patient_age"
                        value={formData.patient_age}
                        onChange={handleFormChange}
                        placeholder="e.g. 45"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                      <select
                        name="patient_gender"
                        value={formData.patient_gender}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Male">Male (पुरुष)</option>
                        <option value="Female">Female (स्त्री)</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Required Blood Group *</label>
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">Component Needed</label>
                      <select
                        name="component_type"
                        value={formData.component_type}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Whole Blood">Whole Blood (संपूर्ण रक्त)</option>
                        <option value="Packed Red Blood Cells">Packed Red Blood Cells (PRBC)</option>
                        <option value="Platelets">Platelets (प्लेटलेट्स)</option>
                        <option value="Fresh Frozen Plasma">Fresh Frozen Plasma (FFP)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Units Needed (Pints)</label>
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Level</label>
                      <select
                        name="urgency"
                        value={formData.urgency}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Immediate Emergency">🚨 Immediate Emergency (&lt; 2 hrs)</option>
                        <option value="Urgent within 24h">⚠️ Urgent within 24h</option>
                        <option value="Routine Planned">ℹ️ Routine Planned Surgery</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Hospital / Clinic Name</label>
                      <input
                        type="text"
                        name="hospital_name"
                        value={formData.hospital_name}
                        onChange={handleFormChange}
                        placeholder="e.g. Civil Hospital Sangli / SDH Tasgaon"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Location Region (तासगाव / बुधगाव / सांगली) *</label>
                      <select
                        name="location"
                        value={formData.location}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                      >
                        <option value="Tasgaon">Tasgaon (तासगाव)</option>
                        <option value="Budhgaon">Budhgaon (बुधगाव)</option>
                        <option value="Sangli">Sangli (सांगली)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone Number *</label>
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
                    <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Reason / Diagnosis</label>
                    <input
                      type="text"
                      name="reason"
                      value={formData.reason}
                      onChange={handleFormChange}
                      placeholder="e.g. Severe Anemia, Trauma Accident, Dengue Platelet Drop, Surgical Requirement"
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
                        <span>2. Parent Records & ABO/Rh Inheritance Verification</span>
                      </h3>
                      <p className="text-[11px] text-rose-800">
                        Evaluates whether Father or Mother can act as direct compatible donor and verifies genetic ABO match.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-rose-200 text-xs font-bold text-rose-900">
                      <span>Compatible Donors for {formData.required_blood_group}:</span>
                      <span className="font-mono font-black text-rose-600">{allowedDonorGroups.join(', ')}</span>
                    </div>
                  </div>

                  {/* Father Details */}
                  <div className="bg-white p-4 rounded-xl border border-rose-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Father's Record (वडिलांची नोंद)</span>
                      {isFatherCompatible ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Direct Compatible Donor</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          <span>Not Red Cell Transfusion Match</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Father's Name</label>
                        <input
                          type="text"
                          name="father_name"
                          value={formData.father_name}
                          onChange={handleFormChange}
                          placeholder="e.g. Tukaram Patil"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Father's Blood Group</label>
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
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Father's Contact</label>
                        <input
                          type="tel"
                          name="father_phone"
                          value={formData.father_phone}
                          onChange={handleFormChange}
                          placeholder="Phone number"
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
                        Father is medically fit and willing to donate blood if compatible
                      </label>
                    </div>
                  </div>

                  {/* Mother Details */}
                  <div className="bg-white p-4 rounded-xl border border-rose-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">Mother's Record (आईची नोंद)</span>
                      {isMotherCompatible ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Direct Compatible Donor</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          <span>Not Red Cell Transfusion Match</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Mother's Name</label>
                        <input
                          type="text"
                          name="mother_name"
                          value={formData.mother_name}
                          onChange={handleFormChange}
                          placeholder="e.g. Parvatibai Patil"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-rose-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Mother's Blood Group</label>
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
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Mother's Contact</label>
                        <input
                          type="tel"
                          name="mother_phone"
                          value={formData.mother_phone}
                          onChange={handleFormChange}
                          placeholder="Phone number"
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
                        Mother is medically fit and willing to donate blood if compatible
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
                        <span>Searching Matching Blood Stocks...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Register Request & Search Available Stock</span>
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
                        Request Registered Successfully
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                        {tr('Stock Matches & Donor Dispatch for', 'रक्त स्टॉक मिलान एवं दाता विवरण:', 'रक्तसाठा व रक्तदाता तपशील:')} {localizeName(submissionResult.request.patient_name, language)} ({submissionResult.request.required_blood_group})
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-500">
                    Location: <strong className="text-slate-800">{submissionResult.request.location}</strong>
                  </span>
                </div>

                {/* Parental Compatibility Diagnosis Banner */}
                {submissionResult.parent_compatibility && (
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-950 flex items-start gap-3">
                    <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-sky-900 mb-0.5">Parental Transfusion Compatibility Assessment:</strong>
                      <p>{submissionResult.parent_compatibility.summary}</p>
                    </div>
                  </div>
                )}

                {/* Available Blood Stock in Regional Banks */}
                <div className="space-y-3">
                  <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center justify-between">
                    <span>Available Compatible Units in Blood Banks ({submissionResult.available_stock_matches?.length || 0} Batches)</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stock')}
                      className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1"
                    >
                      <span>View All Stock</span>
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
                                {item.bank_location}
                              </span>
                            </div>
                            <h5 className="font-extrabold text-sm text-slate-900 mt-2">{item.bank_name}</h5>
                            <p className="text-xs text-slate-500">{item.component}</p>
                          </div>

                          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-xs font-black text-emerald-700">
                              {item.units_available} Units in Stock
                            </span>
                            <a
                              href={`tel:${item.bank_phone}`}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Call Bank</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-100 text-center text-xs text-slate-600">
                      No immediate stock found in primary hospital. Dispatching voluntary donor alerts.
                    </div>
                  )}
                </div>

                {/* Nearby Emergency Voluntary Donors */}
                {submissionResult.emergency_donors?.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 flex items-center justify-between">
                      <span>Nearby Verified Donors Ready to Dispatch ({submissionResult.emergency_donors.length})</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('donors')}
                        className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1"
                      >
                        <span>View Donors</span>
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
                              <span className="text-[10px] text-slate-500 font-bold">{donor.location}</span>
                            </div>
                            <h5 className="font-bold text-xs sm:text-sm text-slate-900 mt-1.5">{donor.name}</h5>
                            <p className="text-[11px] text-slate-400">Age: {donor.age} &bull; {donor.gender}</p>
                          </div>

                          <a
                            href={`tel:${donor.phone}`}
                            className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Call {donor.phone}</span>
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
                    <span>Live Blood Stock Across Tasgaon, Budhgaon & Sangli</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time units tracked across district hospitals, sub-district units, and Red Cross blood storage depots.
                  </p>
                </div>

                <div className="bg-rose-50 px-4 py-2 rounded-2xl border border-rose-200 text-xs font-bold text-rose-900 flex items-center gap-2">
                  <Droplet className="w-4 h-4 text-rose-600" />
                  <span>Total Available Units: <strong className="font-mono text-base font-black text-rose-700">{totalStockUnits}</strong></span>
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Filter by Location Region</label>
                  <select
                    value={stockLocation}
                    onChange={(e) => setStockLocation(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">All Regions (तासगाव, बुधगाव, सांगली)</option>
                    <option value="Tasgaon">Tasgaon (तासगाव)</option>
                    <option value="Budhgaon">Budhgaon (बुधगाव)</option>
                    <option value="Sangli">Sangli (सांगली)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Filter by Blood Group</label>
                  <select
                    value={stockBloodGroup}
                    onChange={(e) => setStockBloodGroup(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">All Blood Groups (सर्व रक्तगट)</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Blood Component</label>
                  <select
                    value={stockComponent}
                    onChange={(e) => setStockComponent(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">All Components (सर्व घटक)</option>
                    <option value="Whole Blood">Whole Blood</option>
                    <option value="Packed Red Blood Cells">Packed Red Blood Cells (PRBC)</option>
                    <option value="Platelets">Platelets</option>
                    <option value="Fresh Frozen Plasma">Fresh Frozen Plasma (FFP)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Blood Banks Stock Cards */}
            {loadingStock ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                Fetching real-time inventory from Tasgaon, Budhgaon, and Sangli blood banks...
              </div>
            ) : stockData.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500 space-y-2">
                <p className="font-bold text-base text-slate-700">No matching stock found.</p>
                <p className="text-xs">Try selecting 'All Blood Groups' or 'All Regions'.</p>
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
                            {bank.location}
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
                          <span>GPS Route</span>
                        </a>
                      </div>
                    </div>

                    {/* Stock items grid for this bank */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                      {matched_stocks.map(stock => (
                        <div key={stock.id} className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                          <span className="text-xs font-black text-rose-700 font-mono block">{stock.blood_group}</span>
                          <span className="text-base font-black text-slate-900 block">{stock.units_available}</span>
                          <span className="text-[9px] text-slate-400 block truncate" title={stock.component}>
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
                    <span>Active Voluntary Blood Donors Network</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pre-screened, verified blood donors available on-call for emergency hospital requirements in Tasgaon, Budhgaon, and Sangli.
                  </p>
                </div>

                <span className="text-xs font-bold text-slate-500">
                  Total Active Donors: <strong className="text-rose-600 font-mono text-sm">{donorsList.length}</strong>
                </span>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Location Region</label>
                  <select
                    value={donorLocation}
                    onChange={(e) => setDonorLocation(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">All Regions (तासगाव, बुधगाव, सांगली)</option>
                    <option value="Tasgaon">Tasgaon (तासगाव)</option>
                    <option value="Budhgaon">Budhgaon (बुधगाव)</option>
                    <option value="Sangli">Sangli (सांगली)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Blood Group</label>
                  <select
                    value={donorBloodGroup}
                    onChange={(e) => setDonorBloodGroup(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="">All Blood Groups (सर्व रक्तगट)</option>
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
                Loading emergency donors across Tasgaon, Budhgaon & Sangli...
              </div>
            ) : donorsList.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-500">
                No donors found matching criteria.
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
                          <span>Eligible Donor</span>
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900">{localizeName(donor.name, language)}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{donor.location}, Sangli District</span>
                      </p>
                      <div className="text-[11px] text-slate-500 mt-2 space-y-0.5">
                        <p>Age: <strong className="text-slate-700">{donor.age}</strong> &bull; Gender: <strong className="text-slate-700">{donor.gender}</strong></p>
                        <p>Last Donated: <strong className="text-slate-700">{donor.last_donation_date || 'Within safe window'}</strong></p>
                      </div>
                    </div>

                    <a
                      href={`tel:${donor.phone}`}
                      className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Direct Call {donor.phone}</span>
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
                  <span>Recent Patient Blood Requests</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Track hospital requirements, units needed, and parental records.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchRequests}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {loadingRequests ? (
              <div className="p-8 text-center text-slate-500 text-sm">Loading requests...</div>
            ) : requestsList.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No recent requests recorded.</div>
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
                        Hospital: <strong>{req.hospital_name}</strong> &bull; Region: <strong>{req.location}</strong> &bull; Needed: <strong>{req.units_needed} Unit(s) {req.component_type}</strong>
                      </p>
                      {req.compatibility_summary && (
                        <p className="text-[11px] text-sky-700 mt-1">
                          Parent Record: {req.compatibility_summary}
                        </p>
                      )}
                    </div>

                    <a
                      href={`tel:${req.contact_phone}`}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Contact ({req.contact_phone})</span>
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
