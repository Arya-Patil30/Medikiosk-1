import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Activity, AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    gender: '',
    date_of_birth: '',
    blood_group: '',
    village_town: '',
    district: '',
    pin_code: '',
    language_pref: 'en',
    role: 'patient'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const { language, setLanguage, t, tr } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      setErrorMsg(
        language === 'mr'
          ? 'दोन्ही पासवर्ड जुळत नाहीत. कृपया पुन्हा तपासा.'
          : language === 'hi'
          ? 'दोनों पासवर्ड मेल नहीं खाते। कृपया पुनः जांचें।'
          : 'Passwords do not match. Please re-enter.'
      );
      return;
    }
    if (formData.password.length < 6) {
      setErrorMsg(
        language === 'mr'
          ? 'पासवर्ड किमान ६ अक्षरांचा असावा.'
          : language === 'hi'
          ? 'पासवर्ड कम से कम ६ अक्षरों का होना चाहिए।'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }

    setIsLoading(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/60 via-white to-slate-50 flex flex-col justify-center items-center py-10 px-4 sm:px-6">
      {/* Top Header & Language Bar */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-4">
        <Link to="/login" className="flex items-center gap-2 text-slate-700 hover:text-sky-600 font-bold text-xs transition-colors">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-600 to-teal-600 flex items-center justify-center text-white shadow-xs">
            <Activity className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-base text-slate-900 tracking-tight">
            Medi<span className="text-sky-600">kiosk</span>
          </span>
        </Link>

        {/* Language Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
          {[
            { code: 'en', label: 'English' },
            { code: 'hi', label: 'हिन्दी' },
            { code: 'mr', label: 'मराठी' },
          ].map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                setLanguage(lang.code);
                setFormData(prev => ({ ...prev, language_pref: lang.code }));
              }}
              className={`px-3 py-1 text-xs font-black rounded-xl transition-all ${
                language === lang.code
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-2xl w-full space-y-6">
        {/* Brand Box */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-2">
            <UserPlus className="w-3.5 h-3.5" />
            <span>
              {language === 'mr' ? 'नवीन रुग्ण नोंदणी' : language === 'hi' ? 'नया मरीज पंजीकरण' : 'New Patient Registration'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'mr'
              ? 'आपले मोफत आरोग्य खाते तयार करा'
              : language === 'hi'
              ? 'अपना निःशुल्क स्वास्थ्य खाता बनाएं'
              : 'Create Your Health Account'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-lg mx-auto">
            {language === 'mr'
              ? 'डॉक्टर सल्ला, तपासणी अहवाल, ३D मानवी शरीरशास्त्र आणि शासकीय योजनांचा लाभ घ्या.'
              : language === 'hi'
              ? 'डॉक्टर परामर्श, लैब रिपोर्ट, 3D मानव शरीर रचना और सरकारी योजनाओं का लाभ उठाएं।'
              : 'Free to register. Access doctors, lab reports, 3D anatomy, and government health schemes.'}
          </p>
        </div>

        {/* Registration Form Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Section: Personal Details */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-100 pb-1">
                {tr('Personal Details', 'व्यक्तिगत विवरण', 'वैयक्तिक तपशील')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Full Name *', 'पूरा नाम *', 'पूर्ण नाव *')}</label>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="e.g. Ramesh Tukaram Patil"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Email Address *', 'ईमेल पता *', 'ईमेल पत्ता *')}</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Mobile Number', 'मोबाइल नंबर', 'मोबाईल क्रमांक')}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 94220 00000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Gender', 'लिंग', 'लिंग')}</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">{tr('Select Gender', 'लिंग चुनें', 'लिंग निवडा')}</option>
                    <option value="Male">{tr('Male', 'पुरुष', 'पुरुष')}</option>
                    <option value="Female">{tr('Female', 'महिला', 'महिला')}</option>
                    <option value="Other">{tr('Other', 'अन्य', 'इतर')}</option>
                    <option value="Prefer not to say">{tr('Prefer not to say', 'नहीं बताना चाहते', 'सांगू इच्छित नाही')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Date of Birth', 'जन्म तिथि', 'जन्मतारीख')}</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            {/* Section: Medical Identity */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-100 pb-1">
                {tr('Basic Health Information', 'बुनियादी स्वास्थ्य जानकारी', 'मूलभूत आरोग्य माहिती')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Blood Group', 'रक्त समूह', 'रक्तगट')}</label>
                  <select
                    name="blood_group"
                    value={formData.blood_group}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">{tr('Select Blood Group', 'रक्त समूह चुनें', 'रक्तगट निवडा')}</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Village / Town', 'गांव / शहर', 'गाव / शहर')}</label>
                  <input
                    type="text"
                    name="village_town"
                    value={formData.village_town}
                    onChange={handleChange}
                    placeholder="e.g. Khed Shivapur"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('PIN Code', 'पिन कोड', 'पिन कोड')}</label>
                  <input
                    type="text"
                    name="pin_code"
                    value={formData.pin_code}
                    onChange={handleChange}
                    placeholder="e.g. 412205"
                    maxLength={6}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            {/* Section: Preferences */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-100 pb-1">
                {tr('Language Preference', 'भाषा प्राथमिकता', 'भाषा पसंती')}
              </h3>
              <div className="flex gap-2 flex-wrap">
                {[
                  { val: 'en', label: 'English' },
                  { val: 'hi', label: 'हिन्दी (Hindi)' },
                  { val: 'mr', label: 'मराठी (Marathi)' }
                ].map(lang => (
                  <button
                    key={lang.val}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, language_pref: lang.val });
                      setLanguage(lang.val);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      formData.language_pref === lang.val
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Section: Account Security */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-100 pb-1">
                {tr('Account Security', 'खाता सुरक्षा', 'खाते सुरक्षा')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Password *', 'पासवर्ड *', 'पासवर्ड *')}</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder={tr('Minimum 6 characters', 'कम से कम 6 अक्षर', 'किमान ६ अक्षरे')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">{tr('Confirm Password *', 'पासवर्ड की पुष्टि करें *', 'पासवर्ड पुन्हा टाका *')}</label>
                  <input
                    type="password"
                    name="confirm_password"
                    required
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder={tr('Re-enter password', 'पासवर्ड पुनः दर्ज करें', 'पासवर्ड पुन्हा टाका')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            {/* Privacy Notice */}
            <div className="bg-teal-50/70 border border-teal-200/80 p-3 rounded-xl flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <p className="text-[11px] text-teal-900 leading-relaxed">
                {tr(
                  "Your personal and medical data is encrypted and stored securely. We will never share your health records with third parties without your explicit consent, in compliance with India's Digital Personal Data Protection Act (DPDPA 2023).",
                  'आपका व्यक्तिगत और चिकित्सा डेटा सुरक्षित रूप से एन्क्रिप्टेड है। आपकी सहमति के बिना इसे किसी के साथ साझा नहीं किया जाएगा (DPDPA 2023)।',
                  'तुमची वैयक्तिक व वैद्यकीय माहिती सुरक्षितपणे एन्क्रिप्टेड आहे. तुमच्या संमतीशिवाय ती कोणासोबतही शेअर केली जाणार नाही (DPDPA 2023).'
                )}
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isLoading ? tr('Creating Account...', 'खाता बन रहा है...', 'खाते तयार होत आहे...') : tr('Create Free Health Account', 'निःशुल्क स्वास्थ्य खाता बनाएं', 'मोफत आरोग्य खाते तयार करा')}</span>
            </button>

            <p className="text-center text-xs text-slate-500">
              {tr('Already registered?', 'पहले से खाता है?', 'आधीच नोंदणी केली आहे?')}{' '}
              <Link to="/login" className="text-sky-600 font-bold hover:underline">
                {tr('Sign in here', 'यहां साइन इन करें', 'येथे लॉगिन करा')}
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
