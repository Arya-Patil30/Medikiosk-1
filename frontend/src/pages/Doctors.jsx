import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, Calendar, Clock, MapPin, Award, Star, ShieldCheck,
  CheckCircle, X, ChevronRight, User, Stethoscope, Phone,
  Navigation, ExternalLink, Sparkles, Filter, Map, LayoutGrid, Compass, Info
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { translateTerm, localizeName } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' vs 'map'
  const [selectedMapHub, setSelectedMapHub] = useState('all'); // 'all', 'Tasgaon', 'Budhgaon', 'Sangli'
  const [recommendationInfo, setRecommendationInfo] = useState(null);
  const [emergencyNotice, setEmergencyNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  // Booking Modal State
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language, t, tr } = useLanguage();
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    // Check url search params on load
    const urlSpec = searchParams.get('specialization_id');
    const urlSpecName = searchParams.get('specialization');
    const urlSearch = searchParams.get('search');
    const urlLoc = searchParams.get('location');
    const urlOrgan = searchParams.get('affected_organ');
    const urlSeverity = searchParams.get('severity');

    if (urlSpec) setSelectedSpecialization(urlSpec);
    if (urlSearch) setSearchQuery(urlSearch);
    if (urlLoc) setLocationFilter(urlLoc);

    if (urlOrgan || urlSeverity || urlSpecName) {
      setRecommendationInfo({
        organ: urlOrgan,
        severity: urlSeverity,
        specialist: urlSpecName || 'Specialist'
      });
    }

    // Fetch specializations
    fetch(apiUrl('/api/specializations'))
      .then(res => res.json())
      .then(data => setSpecializations(data.specializations || []))
      .catch(err => console.error(err));
  }, [searchParams]);

  const fetchDoctors = () => {
    setLoading(true);
    const urlOrgan = searchParams.get('affected_organ');
    const urlSeverity = searchParams.get('severity');
    const urlSpecName = searchParams.get('specialization');
    const urlCondition = searchParams.get('condition');

    // If report recommendation parameters exist and no manual search overrides, use recommend endpoint
    if ((urlOrgan || urlSeverity || urlSpecName) && !selectedSpecialization && !searchQuery) {
      let recUrl = `/api/doctors/recommend?`;
      if (urlOrgan) recUrl += `affected_organ=${encodeURIComponent(urlOrgan)}&`;
      if (urlSeverity) recUrl += `severity=${encodeURIComponent(urlSeverity)}&`;
      if (urlSpecName) recUrl += `specialization=${encodeURIComponent(urlSpecName)}&`;
      if (urlCondition) recUrl += `condition=${encodeURIComponent(urlCondition)}&`;
      if (locationFilter) recUrl += `location=${encodeURIComponent(locationFilter)}&`;

      fetch(apiUrl(recUrl))
        .then(res => res.json())
        .then(data => {
          setDoctors(data.doctors || []);
          setEmergencyNotice(data.emergency_notice || null);
          if (data.severity_triage) {
            setRecommendationInfo(prev => ({
              ...(prev || {}),
              careLevel: data.severity_triage.care_level,
              window: data.severity_triage.consultation_window,
            }));
          }
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
      return;
    }

    setEmergencyNotice(null);

    let url = `/api/doctors?`;
    if (selectedSpecialization) url += `specialization_id=${selectedSpecialization}&`;
    if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
    if (locationFilter) url += `location=${encodeURIComponent(locationFilter)}&`;

    fetch(apiUrl(url))
      .then(res => res.json())
      .then(data => setDoctors(data.doctors || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDoctors();
  }, [selectedSpecialization, locationFilter, searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const handleOpenBooking = (doctor) => {
    if (!isAuthenticated) {
      alert("Please login or create an account to book an appointment.");
      navigate('/login');
      return;
    }
    setBookingDoctor(doctor);
    setSelectedSlot(doctor.available_time_slots ? doctor.available_time_slots[0] : '10:00 AM');
    setBookingSuccess(null);
    setBookingError('');
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingDoctor || !bookingDate || !selectedSlot) return;

    setIsSubmitting(true);
    setBookingError('');

    try {
      const res = await fetch(apiUrl('/api/appointments'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctor_id: bookingDoctor.id,
          appointment_date: bookingDate,
          time_slot: selectedSlot,
          symptoms_description: symptoms
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to book appointment');
      }

      setBookingSuccess(data.appointment);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-2">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>
                {language === 'mr' ? 'तपासणी केलेले तज्ज्ञ डॉक्टर्स' : language === 'hi' ? 'सत्यापित विशेषज्ञ डॉक्टर्स' : 'Verified Specialist Doctors'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('nav_doctors')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {language === 'mr'
                ? 'तज्ज्ञ डॉक्टरांची यादी, अनुभव व फी तपासा आणि सहज सल्लामसलत बुक करा.'
                : language === 'hi'
                ? 'अनुभवी चिकित्सकों की प्रोफाइल, परामर्श शुल्क देखें और सुविधाजनक स्लॉट बुक करें।'
                : 'Browse verified medical practitioners, check consulting fees, and schedule outpatient consultations.'}
            </p>
          </div>

          {isAuthenticated && (
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-colors shrink-0"
            >
              <Calendar className="w-4 h-4 text-sky-600" />
              <span>
                {language === 'mr' ? 'माझ्या अपॉइंटमेंट्स पहा' : language === 'hi' ? 'मेरी अपॉइंटमेंट्स देखें' : 'View My Appointments'}
              </span>
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-3">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr('Doctor name, hospital, or language...', 'डॉक्टर का नाम, अस्पताल या भाषा खोजें...', 'डॉक्टरांचे नाव, रुग्णालय किंवा भाषा शोधा...')}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              />
            </div>

            {/* Specialization Filter */}
            <div className="sm:col-span-4">
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              >
                <option value="">{tr('All Specializations', 'सभी विशेषज्ञ', 'सर्व तज्ज्ञ')}</option>
                {specializations.map(spec => (
                  <option key={spec.id} value={spec.id}>
                    {language === 'mr' ? spec.name_mr : language === 'hi' ? spec.name_hi : spec.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div className="sm:col-span-3">
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              >
                <option value="">{tr('All Regions (Tasgaon, Budhgaon, Sangli)', 'सभी क्षेत्र (तासगांव, बुधगांव, सांगली)', 'सर्व परिसर (तासगाव, बुधगाव, सांगली)')}</option>
                <option value="Tasgaon">{tr('Tasgaon', 'तासगांव', 'तासगाव')}</option>
                <option value="Budhgaon">{tr('Budhgaon', 'बुधगांव', 'बुधगाव')}</option>
                <option value="Sangli">{tr('Sangli', 'सांगली', 'सांगली')}</option>
              </select>
            </div>
          </form>

          {/* Quick Regional Filter Tabs & View Mode Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-sky-600" /> {tr('Focus Region:', 'क्षेत्र चुनें:', 'परिसर निवडा:')}
              </span>
              {[
                { id: '', label: tr('All (Tasgaon, Budhgaon, Sangli)', 'सभी (तासगांव, बुधगांव, सांगली)', 'सर्व (तासगाव, बुधगाव, सांगली)') },
                { id: 'Tasgaon', label: tr('Tasgaon', 'तासगांव', 'तासगाव') },
                { id: 'Budhgaon', label: tr('Budhgaon', 'बुधगांव', 'बुधगाव') },
                { id: 'Sangli', label: tr('Sangli', 'सांगली', 'सांगली') }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLocationFilter(tab.id);
                    setSelectedMapHub(tab.id || 'all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    locationFilter === tab.id
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* View Mode Toggle: Card Directory vs Interactive Map Location */}
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'list'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{tr('Card List', 'कार्ड सूची', 'कार्ड यादी')}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'map'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>{tr('Map Location View', 'मानचित्र दृश्य', 'नकाशा दृश्य')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Medical Report Recommendation Context Banner */}
        {recommendationInfo && (
          <div className="bg-gradient-to-r from-teal-50 to-sky-50 border border-teal-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-200 text-teal-900">
                  {tr('Targeted Clinical Match', 'सटीक विशेषज्ञ सुझाव', 'योग्य तज्ज्ञ डॉक्टर शिफारस')}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                  {tr(`Showing top specialists for ${translateTerm(recommendationInfo.specialist, language)}`, `${translateTerm(recommendationInfo.specialist, language)} के लिए शीर्ष विशेषज्ञ`, `${translateTerm(recommendationInfo.specialist, language)} साठी सर्वोत्तम तज्ज्ञ`)}
                  {recommendationInfo.organ && ` (${recommendationInfo.organ.toUpperCase()})`}
                </h3>
                <p className="text-xs text-slate-600">
                  {recommendationInfo.careLevel
                    ? `${recommendationInfo.careLevel} — ${recommendationInfo.window}`
                    : tr(`Ranked by Sangli regional proximity, hospital affiliation, and severity (${translateTerm(recommendationInfo.severity || 'Moderate', language)}).`, `सांगली क्षेत्रीय दूरी, अस्पताल व गंभीरता (${translateTerm(recommendationInfo.severity || 'Moderate', language)}) के आधार पर।`, `सांगली परिसर, रुग्णालय व तीव्रता (${translateTerm(recommendationInfo.severity || 'Moderate', language)}) नुसार.`)}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setRecommendationInfo(null);
                setEmergencyNotice(null);
                navigate('/doctors');
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline shrink-0"
            >
              {tr('Show all doctors', 'सभी डॉक्टर दिखाएं', 'सर्व डॉक्टर दाखवा')}
            </button>
          </div>
        )}

        {/* Emergency Notice if Severity is Critical */}
        {emergencyNotice && (
          <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                {emergencyNotice.level}
              </span>
              <p className="text-xs sm:text-sm font-bold text-rose-950 mt-1">{emergencyNotice.message}</p>
              <p className="text-xs text-rose-800 font-semibold mt-0.5">
                Nearest Emergency Center: {emergencyNotice.emergency_hospital}
              </p>
            </div>
            <a
              href="tel:108"
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-2 shrink-0 shadow-md"
            >
              <Phone className="w-4 h-4" />
              <span>Call {emergencyNotice.helpline}</span>
            </a>
          </div>
        )}

        {/* Doctors Directory: Card Grid vs Interactive Map Location View */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            {tr('Searching available doctors in Sangli, Tasgaon & Budhgaon...', 'सांगली, तासगांव और बुधगांव में उपलब्ध डॉक्टर खोजे जा रहे हैं...', 'सांगली, तासगाव आणि बुधगावमधील उपलब्ध डॉक्टर शोधत आहोत...')}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 space-y-2">
            <p className="font-bold text-base text-slate-700">{tr('No doctors found matching criteria.', 'चुने गए फ़िल्टर के अनुसार कोई डॉक्टर नहीं मिला।', 'निवडलेल्या निकषांनुसार कोणतेही डॉक्टर आढळले नाहीत.')}</p>
            <p className="text-xs">{tr('Try clearing the filters or searching for general medicine.', 'कृपया फ़िल्टर हटाकर या सामान्य चिकित्सा चुनकर खोजें।', 'कृपया फिल्टर काढून किंवा सर्वसाधारण तपासणी शोधून पहा.')}</p>
            <button
              onClick={() => {
                setSelectedSpecialization('');
                setSearchQuery('');
                setLocationFilter('');
              }}
              className="mt-3 px-4 py-2 bg-sky-50 text-sky-700 rounded-xl text-xs font-bold"
            >
              {tr('Reset Filters', 'फ़िल्टर रीसेट करें', 'फिल्टर रीसेट करा')}
            </button>
          </div>
        ) : viewMode === 'map' ? (
          /* ================================================================ */
          /* INTERACTIVE MAP LOCATION VIEW (TASGAON - BUDHGAON - SANGLI) */
          /* ================================================================ */
          <div className="space-y-6">
            {/* Interactive Map Canvas Container */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-sky-600" />
                    <span>{tr('Regional Triage Map: Tasgaon • Budhgaon • Sangli', 'क्षेत्रीय स्वास्थ्य मानचित्र: तासगांव • बुधगांव • सांगली', 'प्रादेशिक आरोग्य नकाशा: तासगाव • बुधगाव • सांगली')}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tr(
                      'Geographic distribution of specialist clinics, primary health centers, and emergency trauma facilities.',
                      'विशेषज्ञ क्लिनिक, प्राथमिक स्वास्थ्य केंद्र और आपातकालीन ट्रॉमा अस्पतालों का क्षेत्रीय मानचित्र।',
                      'तज्ज्ञ क्लिनिक, प्राथमिक आरोग्य केंद्रे आणि आपत्कालीन रुग्णालयांचे भौगोलिक वितरण.'
                    )}
                  </p>
                </div>

                {/* Hub Selection Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: tr('All Triangle', 'सभी क्षेत्र', 'सर्व केंद्र') },
                    { id: 'Tasgaon', label: tr('Tasgaon Hub', 'तासगांव केंद्र', 'तासगाव केंद्र') },
                    { id: 'Budhgaon', label: tr('Budhgaon Hub', 'बुधगांव केंद्र', 'बुधगाव केंद्र') },
                    { id: 'Sangli', label: tr('Sangli Hub', 'सांगली केंद्र', 'सांगली केंद्र') }
                  ].map(hub => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedMapHub(hub.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedMapHub === hub.id
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {hub.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transit Distance Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-100 text-xs text-sky-900 flex items-center justify-between">
                  <span className="font-bold">{tr('Sangli ↔ Budhgaon', 'सांगली ↔ बुधगांव', 'सांगली ↔ बुधगाव')}</span>
                  <span className="font-black px-2 py-0.5 bg-sky-200/80 rounded-lg">{tr('~8.5 km (12 min)', '~8.5 किमी (12 मिनट)', '~८.५ किमी (१२ मिनिटे)')}</span>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-xs text-amber-900 flex items-center justify-between">
                  <span className="font-bold">{tr('Sangli ↔ Tasgaon', 'सांगली ↔ तासगांव', 'सांगली ↔ तासगाव')}</span>
                  <span className="font-black px-2 py-0.5 bg-amber-200/80 rounded-lg">{tr('~23.5 km (28 min)', '~23.5 किमी (28 मिनट)', '~२३.५ किमी (२८ मिनिटे)')}</span>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900 flex items-center justify-between">
                  <span className="font-bold">{tr('Budhgaon ↔ Tasgaon', 'बुधगांव ↔ तासगांव', 'बुधगाव ↔ तासगाव')}</span>
                  <span className="font-black px-2 py-0.5 bg-emerald-200/80 rounded-lg">{tr('~17.2 km (20 min)', '~17.2 किमी (20 मिनट)', '~१७.२ किमी (२० मिनिटे)')}</span>
                </div>
              </div>

              {/* Interactive OpenStreetMap Viewport */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-84 sm:h-96 w-full shadow-inner bg-slate-100">
                <iframe
                  title={tr('Tasgaon-Budhgaon-Sangli Healthcare Map', 'तासगांव-बुधगांव-सांगली स्वास्थ्य मानचित्र', 'तासगाव-बुधगाव-सांगली आरोग्य नकाशा')}
                  className="w-full h-full border-0"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=74.50%2C16.80%2C74.68%2C17.08&layer=mapnik&marker=${
                    selectedMapHub === 'Tasgaon' ? '17.0342%2C74.6028' :
                    selectedMapHub === 'Budhgaon' ? '16.8835%2C74.6291' :
                    selectedMapHub === 'Sangli' ? '16.8524%2C74.5815' :
                    '16.9200%2C74.6000'
                  }`}
                />
                
                {/* Floating Map Legend Overlay */}
                <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md text-white p-3 rounded-2xl border border-slate-700/80 shadow-lg text-xs space-y-1.5 max-w-xs pointer-events-auto">
                  <p className="font-black text-sky-400 uppercase text-[10px] tracking-wider">{tr('Sangli District Triage Triangle', 'सांगली जिला स्वास्थ्य त्रिकोण', 'सांगली जिल्हा आरोग्य केंद्रे')}</p>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                    <span className="text-slate-200 font-semibold">{tr('Tasgaon: Sub-District Hospitals & Clinics', 'तासगांव: उप-जिला अस्पताल व क्लिनिक', 'तासगाव: उपजिल्हा रुग्णालये व क्लिनिक')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                    <span className="text-slate-200 font-semibold">{tr('Budhgaon: PHC & Rural Family Health', 'बुधगांव: प्राथमिक स्वास्थ्य केंद्र', 'बुधगाव: प्राथमिक आरोग्य केंद्र व दवाखाने')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
                    <span className="text-slate-200 font-semibold">{tr('Sangli: Civil Hospital & Apex Super-Specialists', 'सांगली: सिविल अस्पताल व सुपर-स्पेशलिस्ट', 'सांगली: सिव्हिल हॉस्पिटल व सुपर-स्पेशालिस्ट')}</span>
                  </div>
                </div>

                <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-300 text-[11px] font-bold text-slate-700 shadow-md">
                  {tr('Active Doctors in View:', 'दिखाए गए सक्रिय डॉक्टर:', 'नकाशातील सक्रिय डॉक्टर:')} {doctors.filter(d => selectedMapHub === 'all' || d.location?.toLowerCase().includes(selectedMapHub.toLowerCase())).length}
                </div>
              </div>
            </div>

            {/* Pinned Doctor Cards for Selected Hub */}
            <div className="space-y-3">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-600" />
                <span>
                  {selectedMapHub === 'all'
                    ? tr('All Verified Doctors in Tasgaon, Budhgaon & Sangli', 'तासगांव, बुधगांव और सांगली के सभी सत्यापित डॉक्टर', 'तासगाव, बुधगाव आणि सांगलीमधील सर्व प्रमाणित डॉक्टर')
                    : `${tr('Doctors Located in', 'इस क्षेत्र के डॉक्टर:', 'येथील डॉक्टर:')} ${translateTerm(selectedMapHub, language)}`}
                </span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {doctors
                  .filter(d => selectedMapHub === 'all' || d.location?.toLowerCase().includes(selectedMapHub.toLowerCase()))
                  .map(doc => {
                    const mapsUrl = doc.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((doc.name || '') + ' ' + (doc.hospital_affiliation || '') + ' ' + (doc.location || 'Sangli'))}`;
                    return (
                      <div
                        key={doc.id}
                        className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">
                              {language === 'mr' && doc.specialization_mr ? doc.specialization_mr : language === 'hi' && doc.specialization_hi ? doc.specialization_hi : translateTerm(doc.specialization, language)}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-sky-600" />
                              {translateTerm(doc.location, language)}
                            </span>
                          </div>

                          <h4 className="font-extrabold text-base text-slate-900">{localizeName(doc.name, language)}</h4>
                          <p className="text-xs text-slate-500 font-medium">{doc.qualification}</p>
                          <p className="text-xs text-slate-700 font-bold mt-2">{doc.hospital_affiliation}</p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 mt-3 flex items-center justify-between gap-2">
                          <a
                            href={doc.phone ? `tel:${doc.phone}` : '#'}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{tr('Call', 'कॉल', 'कॉल')}</span>
                          </a>

                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold flex items-center gap-1"
                          >
                            <Navigation className="w-3.5 h-3.5 text-sky-600" />
                            <span>{tr('GPS Route', 'रास्ता देखें', 'रस्ता पहा')}</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleOpenBooking(doc)}
                            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{tr('Book', 'बुक करें', 'बुक करा')}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* DEFAULT CARD LIST VIEW */
          /* ================================================================ */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map(doc => {
              const specDisplay = language === 'mr' && doc.specialization_mr 
                ? doc.specialization_mr 
                : language === 'hi' && doc.specialization_hi 
                ? doc.specialization_hi 
                : translateTerm(doc.specialization, language);

              const mapsUrl = doc.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((doc.name || '') + ' ' + (doc.hospital_affiliation || '') + ' ' + (doc.location || 'Sangli'))}`;

              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top row with specialization & verified badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-sky-50 text-sky-700">
                        {specDisplay}
                      </span>
                      {doc.verified && (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/60">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                          <span>
                            {language === 'mr' ? 'प्रमाणित डॉक्टर' : language === 'hi' ? 'सत्यापित डॉक्टर' : 'Verified'}
                          </span>
                        </span>
                      )}
                    </div>

                    {/* Recommendation Badge if matched */}
                    {doc.priority_badge && (
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          <span>{translateTerm(doc.priority_badge, language)}</span>
                        </span>
                      </div>
                    )}

                    {/* Doctor Header with Avatar & Name */}
                    <div className="flex items-start gap-3.5 mb-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-teal-600 text-white flex items-center justify-center font-black text-base shrink-0 shadow-xs">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-black text-lg text-slate-900 leading-snug">
                          {localizeName(doc.name, language)}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {doc.qualification}
                        </p>
                      </div>
                    </div>

                    {/* Affiliation & Location Box */}
                    <div className="bg-slate-50 rounded-2xl p-3 space-y-1.5 text-xs text-slate-600 mb-3 border border-slate-100">
                      <p className="font-bold text-slate-800">
                        {doc.hospital_affiliation}
                      </p>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{translateTerm(doc.location, language)}</span>
                      </div>
                    </div>

                    {/* Experience & Rating */}
                    <div className="py-2 border-y border-slate-100 flex items-center justify-between text-xs mb-3">
                      <div className="flex items-center gap-1.5 text-amber-500 font-bold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span>{doc.rating}</span>
                        <span className="text-slate-400 font-normal">({doc.review_count} {language === 'mr' ? 'रुग्ण' : language === 'hi' ? 'मरीज' : 'reviews'})</span>
                      </div>
                      <div className="text-slate-700 font-semibold bg-slate-100 px-2.5 py-0.5 rounded-lg">
                        <span>{doc.experience_years}+ {language === 'mr' ? 'वर्षे अनुभव' : language === 'hi' ? 'वर्ष अनुभव' : 'Years Exp'}</span>
                      </div>
                    </div>

                    {/* Available Days & Languages */}
                    <div className="text-xs text-slate-500 space-y-1 mb-4">
                      <p>
                        <strong className="text-slate-700">{language === 'mr' ? 'उपलब्ध दिवस:' : language === 'hi' ? 'उपलब्ध दिन:' : 'Days:'} </strong>
                        {translateTerm(doc.available_days, language)}
                      </p>
                      <p>
                        <strong className="text-slate-700">{language === 'mr' ? 'भाषा:' : language === 'hi' ? 'भाषाएं:' : 'Languages:'} </strong>
                        {doc.languages_spoken}
                      </p>
                    </div>

                    {/* Direct Contact & Directions Row */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <a
                        href={doc.phone ? `tel:${doc.phone}` : '#'}
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all border border-slate-200"
                        title={doc.phone || 'Call Clinic'}
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate">{doc.phone || 'Call Clinic'}</span>
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-all border border-sky-200"
                      >
                        <Navigation className="w-3.5 h-3.5 text-sky-600" />
                        <span>{tr('Directions', 'रास्ता देखें', 'दिशा पहा')}</span>
                        <ExternalLink className="w-3 h-3 text-sky-400" />
                      </a>
                    </div>
                  </div>

                  {/* Fee & Booking CTA */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="bg-sky-50/60 rounded-xl px-3 py-1.5 border border-sky-100">
                      <span className="text-[10px] uppercase font-bold text-sky-800 block">
                        {language === 'mr' ? 'सल्ला फी' : language === 'hi' ? 'परामर्श शुल्क' : 'Consultation Fee'}
                      </span>
                      <span className="text-base font-black text-slate-900">₹{doc.consultation_fee}</span>
                    </div>

                    <button
                      onClick={() => handleOpenBooking(doc)}
                      className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{t('btn_book_now')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Appointment Booking Modal */}
        {bookingDoctor && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-slate-900">
                      {language === 'mr' ? 'डॉक्टर भेट बुक करा' : language === 'hi' ? 'डॉक्टर अपॉइंटमेंट बुक करें' : 'Book Doctor Consultation'}
                    </h3>
                    <p className="text-xs font-bold text-sky-700">{localizeName(bookingDoctor.name, language)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setBookingDoctor(null)}
                  className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {bookingSuccess ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle className="w-9 h-9" />
                  </div>
                  <h4 className="font-black text-xl text-slate-900">
                    {language === 'mr' ? 'अपॉइंटमेंट निश्चित झाली!' : language === 'hi' ? 'अपॉइंटमेंट तय हो गई!' : 'Appointment Confirmed!'}
                  </h4>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-700 max-w-sm mx-auto space-y-1">
                    <p>
                      <strong>{localizeName(bookingSuccess.doctor_name, language)}</strong>
                    </p>
                    <p>
                      {language === 'mr' ? 'दिनांक:' : language === 'hi' ? 'तारीख:' : 'Date:'} <strong>{bookingSuccess.appointment_date}</strong> &bull; {language === 'mr' ? 'वेळ:' : language === 'hi' ? 'समय:' : 'Time:'} <strong>{bookingSuccess.time_slot}</strong>
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setBookingDoctor(null);
                        navigate('/dashboard');
                      }}
                      className="px-6 py-2.5 bg-sky-600 text-white rounded-xl text-xs font-black shadow-md hover:bg-sky-700"
                    >
                      {language === 'mr' ? 'माझे रेकॉर्ड्स पहा' : language === 'hi' ? 'मेरी अपॉइंटमेंट्स देखें' : 'Go to Patient Dashboard'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmBooking} className="space-y-4">
                  {bookingError && (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                      {bookingError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {language === 'mr' ? '१. भेटीची तारीख निवडा' : language === 'hi' ? '१. मुलाकात की तारीख चुनें' : '1. Consultation Date'}
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      {language === 'mr' ? '२. उपलब्ध वेळ (Slot) निवडा' : language === 'hi' ? '२. उपलब्ध समय (Slot) चुनें' : '2. Select Available Time Slot'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {bookingDoctor.available_time_slots && bookingDoctor.available_time_slots.map((slot, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 px-2 text-center rounded-xl text-xs font-bold transition-all border ${
                            selectedSlot === slot
                              ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      {language === 'mr' ? '३. आजार किंवा त्रासाचे सोपे वर्णन' : language === 'hi' ? '३. बीमारी या लक्षण का सरल विवरण' : '3. Reason for Visit / Symptoms Description'}
                    </label>
                    <textarea
                      rows={2}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder={
                        language === 'mr'
                          ? 'उदा. छातीत दुखणे, ३ दिवसांपासून ताप किंवा खोकला...'
                          : language === 'hi'
                          ? 'उदा. सीने में दर्द, ३ दिन से बुखार या खांसी...'
                          : 'e.g. Mild chest pain, fever, or cough for 3 days...'
                      }
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                    <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 uppercase font-bold block">
                        {language === 'mr' ? 'क्लिनिकमध्ये द्यायची फी' : language === 'hi' ? 'क्लिनिक में देय शुल्क' : 'Fee at Clinic'}
                      </span>
                      <strong className="text-sm font-black text-slate-900">₹{bookingDoctor.consultation_fee}</strong>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-black shadow-md transition-colors"
                    >
                      {isSubmitting
                        ? (language === 'mr' ? 'नोंदणी करत आहे...' : language === 'hi' ? 'पुष्टि हो रही है...' : 'Confirming...')
                        : (language === 'mr' ? 'अपॉइंटमेंट निश्चित करा' : language === 'hi' ? 'अपॉइंटमेंट तय करें' : 'Confirm Appointment')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
