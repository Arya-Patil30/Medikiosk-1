import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Calendar, FileText, Globe, MapPin, Shield,
  Menu, X, User, LogOut, ChevronDown, HeartPulse, Sparkles, ArrowLeft, Home as HomeIcon,
  Upload, BookOpen, Layers, Droplet, Stethoscope
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeName } from '../utils/localizeContent';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout, isAdmin, isDoctor } = useAuth();
  const { language, setLanguage, t, tr } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const getNavLinks = () => {
    if (isDoctor) {
      return [
        { to: '/doctor', label: tr('Doctor Desk', 'डॉक्टर डेस्क', 'डॉक्टर डेस्क'), icon: Stethoscope },
        { to: '/anatomy', label: t('nav_anatomy'), icon: Activity },
        { to: '/facilities', label: tr('Sangli Facilities', 'सांगली सुविधाएं', 'सांगली सुविधा'), icon: MapPin },
        { to: '/blood-finder', label: tr('Blood Banks', 'ब्लड बैंक', 'रक्तपेढी'), icon: Droplet },
        { to: '/profile', label: t('nav_profile'), icon: User }
      ];
    }
    if (isAdmin) {
      return [
        { to: '/admin', label: tr('Admin Command', 'एडमिन पैनल', 'अॅडमिन पॅनेल'), icon: Shield },
        { to: '/doctors', label: t('nav_doctors'), icon: Calendar },
        { to: '/facilities', label: tr('Facilities', 'सुविधाएं', 'सुविधा'), icon: MapPin },
        { to: '/schemes', label: tr('Schemes', 'योजनाएं', 'योजना'), icon: BookOpen },
        { to: '/blood-finder', label: tr('Blood Banks', 'ब्लड बैंक', 'रक्तपेढी'), icon: Droplet }
      ];
    }
    return [
      { to: '/', label: t('nav_home'), icon: HomeIcon },
      { to: '/dashboard', label: t('nav_dashboard'), icon: HeartPulse },
      { to: '/upload', label: t('nav_upload_report'), icon: Upload },
      { to: '/my-reports', label: t('nav_my_reports'), icon: Layers },
      { to: '/doctors', label: t('nav_doctors'), icon: Calendar },
      { to: '/anatomy', label: t('nav_anatomy'), icon: Activity },
      { to: '/schemes', label: tr('Schemes & Card', 'योजनाएं व कार्ड', 'योजना व कार्ड'), icon: Shield },
      { to: '/blood-finder', label: tr('Blood Finder', 'रक्त बैंक व दाता', 'रक्त व दाते'), icon: Droplet },
      { to: '/profile', label: t('nav_profile'), icon: User }
    ];
  };

  const navLinks = getNavLinks();

  const isActive = (path) => location.pathname === path;
  const isNotHome = location.pathname !== '/';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16">
          {/* Logo & Brand + Quick Back Button */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isNotHome && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                title={t('btn_go_back')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all shadow-2xs"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600" />
                <span className="hidden xl:inline">{t('btn_go_back')}</span>
              </button>
            )}

            <Link to="/" className="flex items-center gap-2 text-sky-700 hover:text-sky-800 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
                <Activity className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-slate-900 block leading-none">
                  {language === 'mr' ? (
                    <>मेडी<span className="text-sky-600">किओस्क</span></>
                  ) : language === 'hi' ? (
                    <>मेडी<span className="text-sky-600">कियोस्क</span></>
                  ) : (
                    <>Medi<span className="text-sky-600">kiosk</span></>
                  )}
                </span>
                <span className="text-[10px] uppercase font-semibold text-teal-600 tracking-wider whitespace-nowrap">
                  {tr('Smart Healthcare', 'स्मार्ट स्वास्थ्य सेवा', 'स्मार्ट आरोग्य सेवा')}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links (scrollable within remaining space so right Language Pill is NEVER clipped) */}
          <nav className="hidden lg:flex flex-1 min-w-0 items-center space-x-0.5 overflow-x-auto no-scrollbar px-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? 'bg-sky-50 text-sky-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-sky-600' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Section: Always-Visible Language Toggle & User Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Selector Pill (visible on all screen sizes) */}
            <div
              className="flex items-center bg-sky-50/90 p-1 rounded-xl border border-sky-200 text-xs font-bold shadow-2xs"
              role="group"
              aria-label="Choose Language"
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 mx-1 hidden sm:block shrink-0" />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  language === 'en' ? 'bg-sky-600 text-white font-black shadow-xs' : 'text-slate-700 hover:text-sky-700'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  language === 'hi' ? 'bg-sky-600 text-white font-black shadow-xs' : 'text-slate-700 hover:text-sky-700'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-2 py-1 rounded-lg transition-colors whitespace-nowrap ${
                  language === 'mr' ? 'bg-sky-600 text-white font-black shadow-xs' : 'text-slate-700 hover:text-sky-700'
                }`}
              >
                मराठी
              </button>
            </div>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      isActive('/admin') ? 'bg-purple-100 text-purple-800' : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    <span>{t('nav_admin')}</span>
                  </Link>
                ) : isDoctor ? (
                  <Link
                    to="/doctor"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      isActive('/doctor') ? 'bg-teal-100 text-teal-800' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                    }`}
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>{tr('Doctor Portal', 'डॉक्टर पोर्टल', 'डॉक्टर पोर्टल')}</span>
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                      isActive('/dashboard') ? 'bg-sky-100 text-sky-800' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{t('nav_dashboard')}</span>
                  </Link>
                )}

                <div className="text-right pl-1 hidden xl:block">
                  <p className="text-xs font-bold text-slate-800 leading-none truncate max-w-[120px]">
                    {localizeName(user?.full_name, language)?.split(' ')[0] === 'डॉ.'
                      ? localizeName(user?.full_name, language)?.split(' ').slice(0, 2).join(' ')
                      : localizeName(user?.full_name, language)?.split(' ')[0]}
                  </p>
                  <span className="text-[10px] text-slate-500 capitalize">{tr(user?.role, user?.role === 'admin' ? 'प्रशासक' : user?.role === 'doctor' ? 'डॉक्टर' : 'मरीज़', user?.role === 'admin' ? 'प्रशासक' : user?.role === 'doctor' ? 'डॉक्टर' : 'रुग्ण')}</span>
                </div>

                <button
                  onClick={logout}
                  title={t('nav_logout')}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors border border-red-200 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{t('nav_logout')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-sky-700 transition-colors whitespace-nowrap"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-xs shadow-sky-600/30 transition-all whitespace-nowrap"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
            </div>

            {/* Mobile/Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-1 shadow-xl">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active ? 'bg-sky-50 text-sky-700 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-sky-600' : 'text-slate-400'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-100">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={isAdmin ? '/admin' : isDoctor ? '/doctor' : '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-sky-50 text-sky-800"
                >
                  <User className="w-4 h-4" />
                  <span>{isAdmin ? t('nav_admin') : isDoctor ? tr('Doctor Portal', 'डॉक्टर पोर्टल', 'डॉक्टर पोर्टल') : t('nav_dashboard')} ({localizeName(user?.full_name, language)})</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t('nav_logout')}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 px-3 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 px-3 text-sm font-semibold text-white bg-sky-600 rounded-lg shadow-xs"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
