import React, { useState, useEffect } from 'react';
import {
  User, Shield, Phone, Mail, MapPin, Globe, Heart,
  AlertCircle, CheckCircle2, Save, FileText, ArrowLeft
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function ProfileSettings() {
  const { user, token } = useAuth();
  const { language, setLanguage, t, tr } = useLanguage();

  const [formData, setFormData] = useState({
    fullName: user?.full_name || 'Shri Ramesh Patil',
    phone: user?.phone || '9822012345',
    email: user?.email || 'patient@medikiosk.in',
    age: '48',
    gender: 'Male',
    bloodGroup: 'B+',
    preferredRegion: 'Sangli',
    emergencyContactName: 'Sunita Patil (Spouse)',
    emergencyContactPhone: '9822099999',
    knownAllergies: 'Penicillin, Sulfa drugs',
    chronicConditions: 'Hypertension, Mild Diabetes',
    abhaId: '91-4523-8891-2301'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const savedProfile = localStorage.getItem('medikiosk_patient_profile');
    if (savedProfile) {
      try {
        setFormData(JSON.parse(savedProfile));
      } catch (e) {
        console.warn(e);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('medikiosk_patient_profile', JSON.stringify(formData));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-2">
              <User className="w-3.5 h-3.5" />
              <span>{tr('Personal Health Profile & Preferences', 'व्यक्तिगत स्वास्थ्य प्रोफ़ाइल व प्राथमिकताएं', 'वैयक्तिक आरोग्य प्रोफाइल व पसंती')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('nav_profile')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {tr('Manage your personal medical information, language preferences, and Sangli district region.', 'अपनी चिकित्सा जानकारी, भाषा प्राथमिकता और क्षेत्र चुनें।', 'तुमची वैद्यकीय माहिती, भाषा आणि जिल्हा विभाग व्यवस्थापित करा.')}
            </p>
          </div>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr('Back to Health Passport', 'स्वास्थ्य डैशबोर्ड पर वापस जाएं', 'आरोग्य डॅशबोर्डवर परत जा')}</span>
          </Link>
        </div>

        {savedSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{tr('Profile and regional settings saved successfully!', 'प्रोफ़ाइल और भाषा सेटिंग्स सफलतापूर्वक सहेजी गईं!', 'प्रोफाइल व भाषा सेटिंग्ज यशस्वीरित्या जतन केल्या!')}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Basic Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <User className="w-5 h-5 text-sky-600" />
              <span>{tr('1. Basic Personal Information', '1. व्यक्तिगत जानकारी', '१. वैयक्तिक माहिती')}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Full Name', 'पूरा नाम', 'पूर्ण नाव')}
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Mobile Number', 'मोबाइल नंबर', 'मोबाईल क्रमांक')}
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Email Address', 'ईमेल पता', 'ईमेल पत्ता')}
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {tr('Age', 'उम्र', 'वय')}
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    {tr('Blood Group', 'रक्त समूह', 'रक्तगट')}
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm bg-white"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Regional & Language Preferences */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-teal-600" />
              <span>{tr('2. Regional Proximity & Language', '2. क्षेत्र एवं भाषा सेटिंग्स', '२. विभाग व भाषा निवड')}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Preferred Healthcare District / Taluka', 'पसंदीदा स्वास्थ्य क्षेत्र / तालुका', 'आवडता आरोग्य विभाग / तालुका')}
                </label>
                <select
                  name="preferredRegion"
                  value={formData.preferredRegion}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm font-bold bg-white text-slate-800"
                >
                  <option value="Sangli">Sangli (सांगली)</option>
                  <option value="Tasgaon">Tasgaon (तासगाव)</option>
                  <option value="Budhgaon">Budhgaon (बुधगाव)</option>
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  {tr('Doctors and emergency centers near this area will be prioritized.', 'इस क्षेत्र के नजदीकी डॉक्टर व केंद्र प्राथमिकता से दिखाए जाएंगे।', 'या भागातील जवळचे डॉक्टर व केंद्रे प्राधान्याने दाखवली जातील.')}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('App Language', 'ऐप की भाषा', 'अ‍ॅपची भाषा')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'en', label: 'English' },
                    { id: 'hi', label: 'हिन्दी' },
                    { id: 'mr', label: 'मराठी' }
                  ].map(lang => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setLanguage(lang.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                        language === lang.id
                          ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Clinical Health & Emergency */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-600" />
              <span>{tr('3. Emergency Contacts & Medical Safety', '3. आपातकालीन संपर्क व चिकित्सा सुरक्षा', '३. आपत्कालीन संपर्क व वैद्यकीय सुरक्षा')}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Emergency Contact Person', 'आपातकालीन संपर्क व्यक्ति', 'आपत्कालीन संपर्क व्यक्ती')}
                </label>
                <input
                  type="text"
                  name="emergencyContactName"
                  value={formData.emergencyContactName}
                  onChange={handleChange}
                  placeholder="e.g. Spouse / Brother / Father"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Emergency Contact Number (Dialed on SOS)', 'आपातकालीन संपर्क नंबर', 'आपत्कालीन संपर्क क्रमांक')}
                </label>
                <input
                  type="tel"
                  name="emergencyContactPhone"
                  value={formData.emergencyContactPhone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Known Drug / Food Allergies', 'ज्ञात दवा / भोजन एलर्जी', 'औषधे / अन्न अ‍ॅलर्जी')}
                </label>
                <input
                  type="text"
                  name="knownAllergies"
                  value={formData.knownAllergies}
                  onChange={handleChange}
                  placeholder="e.g. Penicillin, Peanuts, None"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {tr('Government ABHA Health Card ID', 'सरकारी आभा (ABHA) हेल्थ कार्ड आईडी', 'शासकीय आभा (ABHA) हेल्थ कार्ड आयडी')}
                </label>
                <input
                  type="text"
                  name="abhaId"
                  value={formData.abhaId}
                  onChange={handleChange}
                  placeholder="14-digit Ayushman Bharat ABHA number"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              className="px-8 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm flex items-center gap-2 shadow-md shadow-sky-600/30 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{tr('Save Health Profile', 'स्वास्थ्य प्रोफ़ाइल सहेजें', 'आरोग्य माहिती जतन करा')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
