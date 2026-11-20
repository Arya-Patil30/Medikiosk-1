import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogIn, Activity, Sparkles, User, ShieldCheck, Stethoscope,
  AlertCircle, Eye, EyeOff, Phone, Lock, HelpCircle, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!identifier.trim() || !password) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया आपला मोबाईल नंबर किंवा ईमेल आणि पासवर्ड टाका.'
          : language === 'hi'
          ? 'कृपया अपना मोबाइल नंबर या ईमेल और पासवर्ड दर्ज करें।'
          : 'Please enter your mobile number or email, and password.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const user = await login(identifier, password);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(
        err.message ||
        (language === 'mr'
          ? 'मोबाईल नंबर किंवा पासवर्ड चुकीचा आहे. कृपया पुन्हा तपासा.'
          : language === 'hi'
          ? 'मोबाइल नंबर या पासवर्ड गलत है। कृपया पुनः जांचें।'
          : 'Invalid mobile number/email or password. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async (demoId, demoPass) => {
    setIdentifier(demoId);
    setPassword(demoPass);
    setErrorMsg('');
    setIsLoading(true);
    try {
      const user = await login(demoId, demoPass);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/60 via-white to-slate-50 flex flex-col justify-center items-center py-10 px-4 sm:px-6">
      {/* Top Language Bar for Kiosk */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-600 to-teal-600 flex items-center justify-center text-white shadow-xs">
            <Activity className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-base text-slate-900 tracking-tight">
            Medi<span className="text-sky-600">kiosk</span>
          </span>
        </div>

        {/* High-visibility Language Switcher */}
        <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'en'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'hi'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            हिन्दी
          </button>
          <button
            type="button"
            onClick={() => setLanguage('mr')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'mr'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            मराठी
          </button>
        </div>
      </div>

      <div className="w-full max-w-md space-y-5">
        {/* Main Box-Format Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl shadow-sky-500/5 space-y-6">
          {/* Header */}
          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('login_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t('login_subtitle')}
            </p>
          </div>

          {/* Error Message Box */}
          {errorMsg && (
            <div className="p-3.5 bg-red-50 text-red-700 text-xs sm:text-sm rounded-2xl border border-red-200 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
              <div className="font-semibold leading-tight">{errorMsg}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Field 1: Mobile Number or Email */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t('login_identifier_label')}
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t('login_identifier_placeholder')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Field 2: Password with Show/Hide */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {t('login_password_label')}
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-xs text-sky-600 font-bold hover:underline"
                >
                  {t('login_forgot_password')}
                </button>
              </div>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('login_password_placeholder')}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-12 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Large Prominent Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 disabled:opacity-60 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-sky-600/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{language === 'mr' ? 'लॉगिन होत आहे...' : language === 'hi' ? 'लॉगिन हो रहा है...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>{t('login_btn')}</span>
                </>
              )}
            </button>
          </form>

          {/* New Patient Register Option */}
          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              to="/register"
              className="text-xs sm:text-sm text-sky-700 font-bold hover:underline"
            >
              {t('login_dont_have_account')}
            </Link>
          </div>
        </div>

        {/* 1-Click Quick Demo Evaluation Box */}
        <div className="bg-sky-50/80 border border-sky-200/90 rounded-2xl p-4 space-y-2.5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
            <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
            <span>{t('login_demo_title')}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('patient@medikiosk.com', 'patient123')}
              className="py-2 px-2 bg-white hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl text-xs font-bold shadow-xs transition-colors flex flex-col items-center gap-1 text-center"
            >
              <User className="w-4 h-4 text-sky-600" />
              <span>{language === 'mr' ? 'रुग्ण' : language === 'hi' ? 'मरीज' : 'Patient'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('doctor@medikiosk.com', 'doctor123')}
              className="py-2 px-2 bg-white hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-bold shadow-xs transition-colors flex flex-col items-center gap-1 text-center"
            >
              <Stethoscope className="w-4 h-4 text-teal-600" />
              <span>{language === 'mr' ? 'डॉक्टर' : language === 'hi' ? 'डॉक्टर' : 'Doctor'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin@medikiosk.com', 'admin123')}
              className="py-2 px-2 bg-white hover:bg-purple-100 text-purple-900 border border-purple-200 rounded-xl text-xs font-bold shadow-xs transition-colors flex flex-col items-center gap-1 text-center"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>{language === 'mr' ? 'प्रशासक' : language === 'hi' ? 'व्यवस्थापक' : 'Admin'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Helper Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-800 font-black text-lg">
                <HelpCircle className="w-5 h-5 text-sky-600" />
                <span>{t('login_forgot_password')}</span>
              </div>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('login_forgot_desc')}
            </p>

            <div className="space-y-2 pt-2">
              <a
                href="tel:108"
                className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{language === 'mr' ? '१०८ रुग्णवाहिका हेल्पलाइन' : language === 'hi' ? '१०८ एम्बुलेंस हेल्पलाइन' : 'Call Free Helpline: 108'}</span>
              </a>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                {t('btn_go_back')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
