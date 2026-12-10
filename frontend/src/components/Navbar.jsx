import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Calendar, FileText, Globe, MapPin, Shield,
  Menu, X, User, LogOut, ChevronDown, HeartPulse, Sparkles, ArrowLeft, Home as HomeIcon,
  Upload, BookOpen, Layers, Droplet, Stethoscope
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout, isAdmin, isDoctor } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const getNavLinks = () => {
    if (isDoctor) {
      return [
        { to: '/doctor', label: 'Doctor Desk', icon: Stethoscope },
        { to: '/anatomy', label: t('nav_anatomy'), icon: Activity },
        { to: '/facilities', label: 'Sangli Facilities', icon: MapPin },
        { to: '/blood-finder', label: 'Blood Banks', icon: Droplet },
        { to: '/profile', label: t('nav_profile'), icon: User }
      ];
    }
    if (isAdmin) {
      return [
        { to: '/admin', label: 'Admin Command', icon: Shield },
        { to: '/doctors', label: t('nav_doctors'), icon: Calendar },
        { to: '/facilities', label: 'Facilities', icon: MapPin },
        { to: '/schemes', label: 'Schemes', icon: BookOpen },
        { to: '/blood-finder', label: 'Blood Banks', icon: Droplet }
      ];
    }
    return [
      { to: '/', label: t('nav_home'), icon: HomeIcon },
      { to: '/dashboard', label: t('nav_dashboard'), icon: HeartPulse },
      { to: '/upload', label: t('nav_upload_report'), icon: Upload },
      { to: '/my-reports', label: t('nav_my_reports'), icon: Layers },
      { to: '/doctors', label: t('nav_doctors'), icon: Calendar },
      { to: '/anatomy', label: t('nav_anatomy'), icon: Activity },
      { to: '/schemes', label: language === 'mr' ? 'योजना व कार्ड' : language === 'hi' ? 'योजनाएं व कार्ड' : 'Schemes & Card', icon: Shield },
      { to: '/blood-finder', label: language === 'mr' ? 'रक्त व दाते' : language === 'hi' ? 'रक्त बैंक व दाता' : 'Blood Finder', icon: Droplet },
      { to: '/profile', label: t('nav_profile'), icon: User }
    ];
  };

  const navLinks = getNavLinks();

  const isActive = (path) => location.pathname === path;
  const isNotHome = location.pathname !== '/';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand + Quick Back Button */}
          <div className="flex items-center gap-3">
            {isNotHome && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                title={t('btn_go_back')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all shadow-2xs"
              >
                <ArrowLeft className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">{t('btn_go_back')}</span>
              </button>
            )}

            <Link to="/" className="flex items-center gap-2.5 text-sky-700 hover:text-sky-800 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
                <Activity className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight text-slate-900 block leading-none">
                  Medi<span className="text-sky-600">kiosk</span>
                </span>
                <span className="text-[10px] uppercase font-semibold text-teal-600 tracking-wider">
                  Smart Healthcare
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-sky-50 text-sky-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-sky-600' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Section: Language Toggle & User Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Selector Pill */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded transition-colors ${
                  language === 'en' ? 'bg-white text-sky-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 rounded transition-colors ${
                  language === 'hi' ? 'bg-white text-sky-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage('mr')}
                className={`px-2 py-1 rounded transition-colors ${
                  language === 'mr' ? 'bg-white text-sky-700 font-bold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                मराठी
              </button>
            </div>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isActive('/admin') ? 'bg-purple-100 text-purple-800' : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                    }`}
                  >
                    <span>{t('nav_admin')}</span>
                  </Link>
                ) : isDoctor ? (
                  <Link
                    to="/doctor"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isActive('/doctor') ? 'bg-teal-100 text-teal-800' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                    }`}
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>Doctor Portal</span>
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isActive('/dashboard') ? 'bg-sky-100 text-sky-800' : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{t('nav_dashboard')}</span>
                  </Link>
                )}

                <div className="text-right pl-1">
                  <p className="text-xs font-bold text-slate-800 leading-none truncate max-w-[120px]">
                    {user?.full_name?.split(' ')[0]}
                  </p>
                  <span className="text-[10px] text-slate-500 capitalize">{user?.role}</span>
                </div>

                <button
                  onClick={logout}
                  title={t('nav_logout')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors border border-red-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('nav_logout')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:text-sky-700 transition-colors"
                >
                  {t('nav_login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-xs shadow-sky-600/30 transition-all"
                >
                  {t('nav_register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            {/* Quick Language Toggle on Mobile */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="text-xs bg-slate-100 border border-slate-300 rounded px-1.5 py-1 text-slate-700 font-medium"
            >
              <option value="en">EN</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-none"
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
                  <span>{isAdmin ? t('nav_admin') : isDoctor ? 'Doctor Portal' : t('nav_dashboard')} ({user?.full_name})</span>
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
