import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MapView from '../components/MapView';
import {
  MapPin, Search, Phone, Clock, ShieldCheck, Navigation,
  Building2, Crosshair, Filter, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateTerm } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';

export default function Facilities() {
  const [facilities, setFacilities] = useState([]);
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pinCodeFilter, setPinCodeFilter] = useState('');
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();
  const { language, t } = useLanguage();

  useEffect(() => {
    const urlType = searchParams.get('type');
    const urlSearch = searchParams.get('search');
    if (urlType) setSelectedType(urlType);
    if (urlSearch) setSearchQuery(urlSearch);
  }, []);

  const fetchFacilities = () => {
    setLoading(true);
    let url = `/api/facilities?`;
    if (selectedType && selectedType !== 'all') url += `type=${selectedType}&`;
    if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
    if (pinCodeFilter) url += `pin_code=${encodeURIComponent(pinCodeFilter)}&`;

    fetch(apiUrl(url))
      .then(res => res.json())
      .then(data => {
        setFacilities(data.facilities || []);
        if (data.facilities && data.facilities.length > 0) {
          setSelectedFacility(data.facilities[0]);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFacilities();
  }, [selectedType, pinCodeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFacilities();
  };

  const facilityTypes = [
    { id: 'all', label: language === 'mr' ? 'सर्व सुविधा' : language === 'hi' ? 'सभी सुविधाएं' : 'All Facilities' },
    { id: 'hospital', label: language === 'mr' ? 'रुग्णालये (Hospitals)' : language === 'hi' ? 'अस्पताल' : 'Hospitals' },
    { id: 'clinic', label: language === 'mr' ? 'क्लिनिक (Clinics)' : language === 'hi' ? 'क्लिनिक' : 'Clinics' },
    { id: 'diagnostic_lab', label: language === 'mr' ? 'पॅथॉलॉजी लॅब्स' : language === 'hi' ? 'जांच केंद्र (Labs)' : 'Diagnostic Labs' },
    { id: 'pharmacy', label: language === 'mr' ? 'जन औषधी केंद्रे' : language === 'hi' ? 'जन औषधि केंद्र' : 'Pharmacies' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-2">
              <MapPin className="w-3.5 h-3.5" />
              <span>
                {language === 'mr' ? 'आरोग्य सुविधा व नकाशा' : language === 'hi' ? 'स्वास्थ्य सुविधाएं एवं मानचित्र' : 'Verified Health Directory & Map'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('nav_facilities')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {language === 'mr'
                ? 'आपल्या भागातील शासकीय व खाजगी रुग्णालये, 24x7 अतिदक्षता केंद्रे आणि जन औषधी दुकाने शोधा.'
                : language === 'hi'
                ? 'नजदीकी अस्पताल, 24x7 आपातकालीन केंद्र, पैथोलॉजी लैब और जन औषधि केंद्र खोजें।'
                : 'Search verified hospitals, community health centers, diagnostic labs, and generic pharmacies.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="tel:108"
              className="flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200 px-3.5 py-2 rounded-2xl text-xs font-bold hover:bg-rose-100 transition-colors shrink-0"
            >
              <Phone className="w-4 h-4 text-rose-600 animate-pulse" />
              <span>{language === 'mr' ? 'रुग्णवाहिका १०८' : language === 'hi' ? 'एम्बुलेंस १०८' : 'Ambulance 108'}</span>
            </a>
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-2 rounded-2xl text-xs font-bold shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{language === 'mr' ? 'प्रमाणित' : language === 'hi' ? 'सत्यापित' : 'Govt Verified'}</span>
            </div>
          </div>
        </div>

        {/* Filter & PIN Code Search Bar */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {facilityTypes.map(ft => (
              <button
                key={ft.id}
                onClick={() => setSelectedType(ft.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedType === ft.id
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {ft.label}
              </button>
            ))}
          </div>

          {/* Search Inputs */}
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'mr'
                    ? 'रुग्णालय, रक्तपेढी, लॅबचे नाव किंवा शहर शोधा...'
                    : language === 'hi'
                    ? 'अस्पताल, ब्लड बैंक, लैब का नाम या शहर खोजें...'
                    : 'Search facility name, services (e.g. ICU, Dialysis), or town...'
                }
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              />
            </div>

            <div className="sm:col-span-4 flex gap-2">
              <input
                type="text"
                value={pinCodeFilter}
                onChange={(e) => setPinCodeFilter(e.target.value)}
                placeholder={language === 'mr' ? 'पिन कोड (उदा. ४११००१)' : language === 'hi' ? 'पिन कोड (उदा. ४११००१)' : 'PIN Code (e.g. 411001)'}
                maxLength={6}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-black rounded-2xl shadow-sm transition-colors shrink-0"
              >
                {language === 'mr' ? 'शोधा' : language === 'hi' ? 'खोजें' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        {/* Live Map Section */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-1 px-1">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-600" />
              <span>{language === 'mr' ? 'नकाशा व दिशा' : language === 'hi' ? 'मानचित्र एवं दिशा' : 'Map & Directions'}</span>
            </span>
            <span>{language === 'mr' ? 'रुग्णालयावर क्लिक करून रस्ता पहा' : language === 'hi' ? 'अस्पताल पर क्लिक करके रास्ता देखें' : 'Click any pin to inspect location and get driving route'}</span>
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-200">
            <MapView
              facilities={facilities}
              selectedFacility={selectedFacility}
            />
          </div>
        </div>

        {/* Facilities List Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900">
              {language === 'mr'
                ? `${facilities.length} प्रमाणित रुग्णालये व केंद्रे उपलब्ध`
                : language === 'hi'
                ? `${facilities.length} सत्यापित अस्पताल व केंद्र उपलब्ध`
                : `Found ${facilities.length} Verified Facilities`}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map(fac => {
              const isSelected = selectedFacility?.id === fac.id;
              return (
                <div
                  key={fac.id}
                  onClick={() => setSelectedFacility(fac)}
                  className={`bg-white rounded-3xl p-6 border shadow-sm transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected ? 'border-sky-500 ring-4 ring-sky-500/10 shadow-lg' : 'border-slate-200/90 hover:border-sky-300 hover:shadow-lg'
                  }`}
                >
                  <div>
                    {/* Facility Type & Verified */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-sky-50 text-sky-700">
                        {translateTerm(fac.facility_type, language).replace('_', ' ')}
                      </span>
                      {fac.verified && (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200/60">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                          <span>{language === 'mr' ? 'प्रमाणित' : language === 'hi' ? 'सत्यापित' : 'Verified'}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-black text-lg text-slate-900 leading-snug mb-1">
                      {fac.name}
                    </h3>
                    <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                      {fac.address}, {fac.village_town} ({fac.pin_code})
                    </p>

                    {/* Operating hours & phone box */}
                    <div className="bg-slate-50 rounded-2xl p-3 space-y-2 text-xs text-slate-700 border border-slate-100 mb-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-800">{fac.opening_hours}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <a
                          href={`tel:${fac.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-bold text-emerald-700 hover:underline"
                        >
                          {fac.phone}
                        </a>
                      </div>
                    </div>

                    {/* Services summary */}
                    {fac.services_summary && (
                      <p className="text-xs text-slate-500 bg-sky-50/40 p-2.5 rounded-2xl border border-sky-100/60 mb-4 leading-relaxed">
                        <strong className="text-sky-900 font-bold">{language === 'mr' ? 'उपलब्ध सेवा: ' : language === 'hi' ? 'उपलब्ध सेवाएं: ' : 'Available Services: '}</strong>
                        {fac.services_summary}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      PIN: {fac.pin_code}
                    </span>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${fac.latitude},${fac.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 text-xs font-black text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 px-3.5 py-2 rounded-xl transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{language === 'mr' ? 'मार्गदर्शन / नकाशे' : language === 'hi' ? 'दिशा देखें' : 'Directions'}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
