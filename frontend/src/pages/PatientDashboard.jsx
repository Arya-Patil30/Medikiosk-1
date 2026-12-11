import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Calendar, FileText, User, HeartPulse, Clock, AlertTriangle,
  MapPin, CheckCircle, XCircle, Edit3, Shield, Phone, Sparkles, Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import MedicalRecord3DVisualizer, { getRecommendedProcedure } from '../components/MedicalRecord3DVisualizer';
import { PatientPortalLogo } from '../components/RoleBadges';
import { apiUrl } from '../utils/api';

export default function PatientDashboard() {
  const { user, token, isAuthenticated, updateProfile } = useAuth();
  const { language, t, tr } = useLanguage();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments', 'reports', 'twin3d', 'profile'
  const [loading, setLoading] = useState(true);

  // 3D Medical Record Visualizer Modal
  const [selectedRecord3D, setSelectedRecord3D] = useState(null);
  const [visualizerModalOpen, setVisualizerModalOpen] = useState(false);

  // Profile Edit Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    blood_group: '',
    allergies: '',
    chronic_conditions: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    village_town: '',
    district: '',
    pin_code: '',
    height_cm: '',
    weight_kg: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.profile) {
      setEditFormData({
        blood_group: user.profile.blood_group || '',
        allergies: user.profile.allergies || '',
        chronic_conditions: user.profile.chronic_conditions || '',
        emergency_contact_name: user.profile.emergency_contact_name || '',
        emergency_contact_phone: user.profile.emergency_contact_phone || '',
        village_town: user.profile.village_town || '',
        district: user.profile.district || '',
        pin_code: user.profile.pin_code || '',
        height_cm: user.profile.height_cm || '',
        weight_kg: user.profile.weight_kg || ''
      });
    }

    // Fetch user appointments
    fetch(apiUrl('/api/appointments'), {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setAppointments(data.appointments || []))
      .catch(err => console.error(err));

    // Fetch user medical reports
    fetch(apiUrl('/api/reports'), {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setReports(data.reports || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [isAuthenticated, token, user]);

  const handleUpdateStatus = async (apptId, newStatus) => {
    try {
      const res = await fetch(apiUrl(`/api/appointments/${apptId}/status`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setAppointments(prev => prev.map(a => a.id === apptId ? { ...a, status: newStatus } : a));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(editFormData);
      setEditModalOpen(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Brand Phase Logo */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <PatientPortalLogo size="lg" />
          <Link
            to="/upload"
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('Upload New Lab Report', 'नई रिपोर्ट अपलोड करें', 'नवीन अहवाल अपलोड करा')}</span>
          </Link>
        </div>

        {/* User Welcome Banner */}
        <div className="bg-gradient-to-r from-sky-700 via-sky-600 to-teal-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-2xl font-black shrink-0 shadow-md">
              {user?.full_name?.charAt(0) || 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                  {tr('Patient Health Dashboard', 'रोगी स्वास्थ्य डैशबोर्ड', 'रुग्ण आरोग्य डॅशबोर्ड')}
                </span>
                {user?.profile?.blood_group && (
                  <span className="text-xs font-black bg-rose-500/90 text-white px-2 py-0.5 rounded-full">
                    {tr('Blood:', 'रक्त समूह:', 'रक्तगट:')} {user.profile.blood_group}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                {user?.full_name}
              </h1>
              <p className="text-xs sm:text-sm text-sky-100 flex items-center gap-2 mt-1">
                <span>{user?.email}</span>
                <span>•</span>
                <span>{user?.phone || tr('Mobile not registered', 'मोबाइल पंजीकृत नहीं', 'मोबाईल नोंदवलेला नाही')}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setEditModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{tr('Edit Medical Profile', 'प्रोफ़ाइल संपादित करें', 'माहिती बदला')}</span>
            </button>
            <Link
              to="/doctors"
              className="flex items-center gap-1.5 px-4 py-2 bg-white text-sky-800 hover:bg-sky-50 rounded-xl text-xs font-bold shadow-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{tr('New Appointment', 'नई अपॉइंटमेंट', 'नवीन अपॉइंटमेंट')}</span>
            </Link>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-bold block">
              {language === 'mr' ? 'एकूण भेटी (Appointments)' : language === 'hi' ? 'कुल नियुक्तियां' : 'Total Appointments'}
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{appointments.length}</span>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-bold block">
              {language === 'mr' ? 'सक्रिय भेटी' : language === 'hi' ? 'सक्रिय परामर्श' : 'Active Consultations'}
            </span>
            <span className="text-2xl font-black text-sky-600 mt-1 block">
              {appointments.filter(a => a.status === 'booked' || a.status === 'rescheduled').length}
            </span>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-xs text-slate-500 font-bold block">
              {language === 'mr' ? 'तपासणी अहवाल (Reports)' : language === 'hi' ? 'जांच रिपोर्ट्स' : 'Medical Reports'}
            </span>
            <span className="text-2xl font-black text-teal-600 mt-1 block">{reports.length}</span>
          </div>
          <div className="bg-rose-50/60 p-5 rounded-3xl border border-rose-200 shadow-sm">
            <span className="text-xs text-rose-700 font-bold block">
              {language === 'mr' ? 'रुग्णवाहिका आपत्कालीन' : language === 'hi' ? 'एम्बुलेंस आपातकालीन' : 'Ambulance Emergency'}
            </span>
            <a href="tel:108" className="text-2xl font-black text-rose-700 mt-1 block hover:underline">108</a>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 bg-slate-200/70 p-1.5 rounded-2xl w-fit flex-wrap">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'appointments' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {language === 'mr' ? `माझ्या भेटी (${appointments.length})` : language === 'hi' ? `मेरी नियुक्तियां (${appointments.length})` : `My Consultations (${appointments.length})`}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'reports' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>
              {language === 'mr' ? `माझे अहवाल (${reports.length})` : language === 'hi' ? `मेरी रिपोर्ट्स (${reports.length})` : `My Lab Reports (${reports.length})`}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('twin3d')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'twin3d' ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {language === 'mr' ? '३D वैद्यकीय मॉडेल' : language === 'hi' ? '3D मेडिकल मॉडल' : '3D Medical Record'}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeTab === 'profile' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>
              {language === 'mr' ? 'आरोग्य माहिती व इतिहास' : language === 'hi' ? 'स्वास्थ्य इतिहास' : 'Health History & Vitals'}
            </span>
          </button>
        </div>

        {/* Tab 1: Appointments List */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            {appointments.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-bold text-base text-slate-800">{tr('No appointments scheduled yet.', 'अभी कोई अपॉइंटमेंट बुक नहीं है।', 'अद्याप कोणतीही भेट निश्चित केलेली नाही.')}</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {tr('Find certified cardiologists, physicians, and pediatricians in your town and schedule a consultation.', 'अपने शहर के प्रमाणित विशेषज्ञ डॉक्टर खोजें और अपॉइंटमेंट बुक करें।', 'तुमच्या शहरातील प्रमाणित तज्ज्ञ डॉक्टर शोधा आणि भेट निश्चित करा.')}
                </p>
                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('nav_doctors')}</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {appointments.map(appt => {
                  const isCancelled = appt.status === 'cancelled';
                  const isCompleted = appt.status === 'completed';

                  return (
                    <div
                      key={appt.id}
                      className={`bg-white rounded-2xl p-6 border shadow-sm space-y-3 transition-all ${
                        isCancelled ? 'opacity-60 border-slate-200' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-[11px] font-bold text-slate-400">
                          Appt #{appt.id}
                        </span>
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          appt.status === 'booked'
                            ? 'bg-sky-100 text-sky-800'
                            : appt.status === 'rescheduled'
                            ? 'bg-amber-100 text-amber-800'
                            : isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {appt.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">
                          {appt.doctor_name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500">
                          {appt.doctor_specialization} • {appt.doctor_location}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-sky-600" />
                          <span className="font-bold text-slate-800">{appt.appointment_date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span className="font-semibold text-slate-700">{appt.time_slot}</span>
                        </div>
                      </div>

                      {appt.symptoms_description && (
                        <p className="text-xs text-slate-600">
                          <strong className="text-slate-700 font-semibold">{tr('Symptoms:', 'लक्षण:', 'लक्षणे:')} </strong>
                          {appt.symptoms_description}
                        </p>
                      )}

                      {!isCancelled && !isCompleted && (
                        <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                          <button
                            onClick={() => handleUpdateStatus(appt.id, 'cancelled')}
                            className="px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            {tr('Cancel Visit', 'अपॉइंटमेंट रद्द करें', 'भेट रद्द करा')}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Reports List */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
                <FileText className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-bold text-base text-slate-800">{tr('No medical reports uploaded yet.', 'अभी कोई मेडिकल रिपोर्ट अपलोड नहीं हुई है।', 'अद्याप कोणताही वैद्यकीय अहवाल अपलोड केलेला नाही.')}</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {tr('Upload your blood tests or lab documents to extract parameters and view simple language summaries.', 'सरल भाषा में रिपोर्ट समझने के लिए अपनी लैब रिपोर्ट या एक्स-रे अपलोड करें।', 'सोप्या भाषेत अहवाल समजून घेण्यासाठी लॅब अहवाल किंवा एक्स-रे अपलोड करा.')}
                </p>
                <Link
                  to="/reports"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{tr('Upload Lab Report', 'रिपोर्ट अपलोड करें', 'अहवाल अपलोड करा')}</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reports.map(rep => (
                  <div key={rep.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                        {rep.report_type}
                      </span>
                      <span className="text-xs text-slate-400">
                        {rep.uploaded_at ? new Date(rep.uploaded_at).toLocaleDateString() : ''}
                      </span>
                    </div>

                    <h3 className="font-black text-base text-slate-900">{rep.title}</h3>

                    {rep.multilingual_summary && (
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        {rep.multilingual_summary[language] || rep.multilingual_summary.en}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setSelectedRecord3D(rep);
                          setVisualizerModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-sky-50 to-indigo-50 hover:from-sky-100 hover:to-indigo-100 text-sky-800 text-xs font-black rounded-xl transition-all border border-sky-200 shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                        <span>{tr('View 3D Anatomical Record', '3D शरीर रिकॉर्ड देखें', '3D शरीर नोंदी पहा')}</span>
                      </button>

                      <Link
                        to="/reports"
                        className="text-teal-700 hover:text-teal-800 font-bold"
                      >
                        {tr('Open Full Analysis →', 'पूरा विश्लेषण खोलें →', 'संपूर्ण विश्लेषण पहा →')}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: 3D Medical Twin / Anatomical Record Visualizer */}
        {activeTab === 'twin3d' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-800 text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>BioDigital / Anatomage Interactive Patient 3D Twin</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  {user?.full_name}'s 3D Anatomical Health Record
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  Interactive procedural 3D anatomy for all major organs (Brain, Heart, Lungs, Liver, Kidneys, Stomach, and Joints) with surgical structures and interactive (+) callout pins.
                </p>
              </div>

              {reports.length > 0 && (
                <div className="text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200 shrink-0">
                  <span className="font-bold text-slate-500 block text-[11px] uppercase">Mapped Medical Record:</span>
                  <span className="text-sky-900 font-black text-sm">{reports[0].title}</span>
                </div>
              )}
            </div>

            <MedicalRecord3DVisualizer
              patientRecord={reports[0] || null}
              activeProcedure={getRecommendedProcedure(reports[0])}
            />
          </div>
        )}

        {/* Tab 3: Medical History & Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900">
                  Medical Profile & Emergency Contacts
                </h3>
                <p className="text-xs text-slate-500">
                  Essential health information accessible during medical consultations.
                </p>
              </div>
              <button
                onClick={() => setEditModalOpen(true)}
                className="px-4 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-xl text-xs font-bold transition-colors"
              >
                Update Information
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase">Blood Group</span>
                <p className="text-base font-black text-slate-900">{user?.profile?.blood_group || 'Not recorded'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase">Village / Town & District</span>
                <p className="text-sm font-bold text-slate-800">
                  {user?.profile?.village_town || 'Village'}, {user?.profile?.district || 'District'} ({user?.profile?.pin_code || 'PIN'})
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase">Emergency Contact</span>
                <p className="text-sm font-bold text-slate-800">
                  {user?.profile?.emergency_contact_name || 'Relative'} • {user?.profile?.emergency_contact_phone || 'None'}
                </p>
              </div>
              <div className="space-y-1 md:col-span-2">
                <span className="text-slate-400 font-semibold uppercase">Drug / Environmental Allergies</span>
                <p className="text-xs text-slate-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200/80 font-medium">
                  {user?.profile?.allergies || 'No allergies recorded'}
                </p>
              </div>
              <div className="space-y-1 md:col-span-1">
                <span className="text-slate-400 font-semibold uppercase">Chronic Conditions</span>
                <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 font-medium">
                  {user?.profile?.chronic_conditions || 'None reported'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Edit Modal */}
        {editModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="font-black text-base text-slate-900">
                  Edit Personal & Medical Profile
                </h3>
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Blood Group</label>
                    <input
                      type="text"
                      value={editFormData.blood_group}
                      onChange={(e) => setEditFormData({ ...editFormData, blood_group: e.target.value })}
                      placeholder="e.g. O+, B+, A-"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code</label>
                    <input
                      type="text"
                      value={editFormData.pin_code}
                      onChange={(e) => setEditFormData({ ...editFormData, pin_code: e.target.value })}
                      placeholder="e.g. 412205"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Village / Town</label>
                    <input
                      type="text"
                      value={editFormData.village_town}
                      onChange={(e) => setEditFormData({ ...editFormData, village_town: e.target.value })}
                      placeholder="e.g. Khed Shivapur"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                    <input
                      type="text"
                      value={editFormData.district}
                      onChange={(e) => setEditFormData({ ...editFormData, district: e.target.value })}
                      placeholder="e.g. Pune"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Contact Name</label>
                    <input
                      type="text"
                      value={editFormData.emergency_contact_name}
                      onChange={(e) => setEditFormData({ ...editFormData, emergency_contact_name: e.target.value })}
                      placeholder="e.g. Spouse / Brother"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Contact Phone</label>
                    <input
                      type="text"
                      value={editFormData.emergency_contact_phone}
                      onChange={(e) => setEditFormData({ ...editFormData, emergency_contact_phone: e.target.value })}
                      placeholder="+91 94220 00000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Known Allergies (Medications / Food)</label>
                  <textarea
                    rows={2}
                    value={editFormData.allergies}
                    onChange={(e) => setEditFormData({ ...editFormData, allergies: e.target.value })}
                    placeholder="e.g. Penicillin, Aspirin, Peanuts"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Chronic Conditions</label>
                  <textarea
                    rows={2}
                    value={editFormData.chronic_conditions}
                    onChange={(e) => setEditFormData({ ...editFormData, chronic_conditions: e.target.value })}
                    placeholder="e.g. Hypertension, Diabetes Type 2, Asthma"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Full-Screen 3D Medical Record Visualizer Modal */}
        {visualizerModalOpen && selectedRecord3D && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-in fade-in duration-200">
            <div className="relative w-full max-w-6xl h-[85vh] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700">
              <MedicalRecord3DVisualizer
                patientRecord={selectedRecord3D}
                activeProcedure={getRecommendedProcedure(selectedRecord3D)}
                onClose={() => setVisualizerModalOpen(false)}
                fullScreen={false}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
