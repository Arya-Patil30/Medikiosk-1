import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users, FileText, Calendar, Clock, AlertTriangle, ShieldAlert,
  CheckCircle2, Search, Filter, Stethoscope, ChevronRight, Eye,
  Activity, ArrowRight, User, Phone, MapPin, Heart, Sparkles, Edit3, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DoctorPortalLogo, UrgencyBadge } from '../components/RoleBadges';
import { apiUrl } from '../utils/api';

export default function DoctorDashboard() {
  const { user, token, isDoctor, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { language, tr } = useLanguage();

  const [activeTab, setActiveTab] = useState('patients'); // 'patients', 'reports', 'appointments'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Patient History Drawer / Modal
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [patientHistory, setPatientHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Doctor Consultation Note Modal
  const [editingAppt, setEditingAppt] = useState(null);
  const [consultNotes, setConsultNotes] = useState('');
  const [consultStatus, setConsultStatus] = useState('completed');
  const [submittingNote, setSubmittingNote] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isDoctor && !isAdmin) {
      navigate('/dashboard');
      return;
    }

    fetchDoctorDashboard();
  }, [isAuthenticated, isDoctor, isAdmin, token]);

  const fetchDoctorDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/doctor/dashboard'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load doctor dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPatientHistory = async (patientId) => {
    setSelectedPatientId(patientId);
    setHistoryLoading(true);
    try {
      const res = await fetch(apiUrl(`/api/doctor/patients/${patientId}/history`), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setPatientHistory(json);
      }
    } catch (err) {
      console.error('Failed to load patient history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSaveNotes = async (e) => {
    e.preventDefault();
    if (!editingAppt) return;
    setSubmittingNote(true);
    try {
      const res = await fetch(apiUrl(`/api/doctor/appointments/${editingAppt.id}/notes`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes: consultNotes, status: consultStatus })
      });
      if (res.ok) {
        setEditingAppt(null);
        fetchDoctorDashboard();
      }
    } catch (err) {
      console.error('Failed to save notes:', err);
    } finally {
      setSubmittingNote(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-600 font-semibold">Loading Doctor Clinical Desk...</p>
        </div>
      </div>
    );
  }

  const doctor = data?.doctor || {};
  const stats = data?.stats || {};
  const enrolledPatients = data?.enrolled_patients || [];
  const appointments = data?.appointments || [];
  const reports = data?.reports || [];

  // Filter patients by urgency & search
  const filteredPatients = enrolledPatients.filter(p => {
    const matchesUrgency = urgencyFilter === 'all' || p.urgency.toLowerCase() === urgencyFilter.toLowerCase();
    const matchesSearch = !searchQuery || 
      p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery) ||
      (p.village_town && p.village_town.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesUrgency && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-16">
      {/* Top Doctor Header Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <DoctorPortalLogo size="lg" />

            <div className="flex items-center gap-3 bg-teal-50 border border-teal-200/80 rounded-2xl p-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black">
                {doctor.name ? doctor.name[0] : 'D'}
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 leading-tight">{doctor.name}</h2>
                <p className="text-xs text-teal-700 font-medium">
                  {doctor.specialization} &bull; {doctor.hospital_affiliation}
                </p>
                <p className="text-[11px] text-slate-500">
                  {doctor.location}, {doctor.district} &bull; {tr('Consultation Fee:', 'परामर्श शुल्क:', 'तपासणी शुल्क:')} &#8377;{doctor.consultation_fee}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">{tr('Enrolled Patients', 'पंजीकृत मरीज', 'नोंदणीकृत रुग्ण')}</span>
                <Users className="w-4 h-4 text-teal-600" />
              </div>
              <p className="text-2xl font-black text-slate-900">{stats.total_enrolled_patients || 0}</p>
              <p className="text-[11px] text-slate-500 mt-1">{tr('Assigned to your care', 'आपकी देखरेख में', 'तुमच्या देखरेखीखाली')}</p>
            </div>

            <div className="bg-rose-50/80 border border-rose-200 rounded-2xl p-4">
              <div className="flex items-center justify-between text-rose-700 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">{tr('Critical Cases', 'गंभीर मामले', 'अति गंभीर रुग्ण')}</span>
                <ShieldAlert className="w-4 h-4 text-rose-600 animate-pulse" />
              </div>
              <p className="text-2xl font-black text-rose-900">{stats.critical_cases || 0}</p>
              <p className="text-[11px] text-rose-700 mt-1">{tr('Requires immediate triage', 'तत्काल जांच आवश्यक', 'तात्काळ उपचार आवश्यक')}</p>
            </div>

            <div className="bg-orange-50/80 border border-orange-200 rounded-2xl p-4">
              <div className="flex items-center justify-between text-orange-700 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">{tr('Severe / Moderate', 'गंभीर / मध्यम', 'गंभीर / मध्यम')}</span>
                <AlertTriangle className="w-4 h-4 text-orange-600" />
              </div>
              <p className="text-2xl font-black text-orange-900">
                {(stats.severe_cases || 0) + (stats.moderate_cases || 0)}
              </p>
              <p className="text-[11px] text-orange-700 mt-1">{tr('Ongoing monitoring', 'नियमित निगरानी', 'नियमित तपासणी')}</p>
            </div>

            <div className="bg-sky-50/80 border border-sky-200 rounded-2xl p-4">
              <div className="flex items-center justify-between text-sky-700 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider">{tr('Stored Lab Reports', 'कुल लैब रिपोर्ट्स', 'एकूण लॅब अहवाल')}</span>
                <FileText className="w-4 h-4 text-sky-600" />
              </div>
              <p className="text-2xl font-black text-sky-900">{stats.total_lab_reports || 0}</p>
              <p className="text-[11px] text-sky-700 mt-1">{tr('Uploaded by Admin/Patient', 'एडमिन/मरीज द्वारा अपलोड', 'अॅडमिन/रुग्णाने अपलोड केलेले')}</p>
            </div>
          </div>

          {/* Scoped Feature Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-slate-200 overflow-x-auto">
            <button
              onClick={() => setActiveTab('patients')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'patients'
                  ? 'border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-xl'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{tr('Enrolled Patients & Triage', 'पंजीकृत मरीज व प्राथमिकता', 'नोंदणीकृत रुग्ण व तपासणी')}</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-800">
                {enrolledPatients.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'reports'
                  ? 'border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-xl'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{tr('Patient Lab Reports Data', 'मरीज की लैब रिपोर्ट्स', 'रुग्णांचे लॅब अहवाल')}</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-800">
                {reports.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('appointments')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'appointments'
                  ? 'border-teal-600 text-teal-700 bg-teal-50/50 rounded-t-xl'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{tr('Consultations & Clinical Notes', 'परामर्श व क्लिनिकल नोट्स', 'सल्लामसलत व वैद्यकीय नोंदी')}</span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 text-slate-800">
                {appointments.length}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* TAB 1: Enrolled Patients & Triage */}
        {activeTab === 'patients' && (
          <div className="space-y-4">
            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={tr('Search enrolled patient by name, phone, or village...', 'नाम, फोन या गांव से मरीज खोजें...', 'नाव, फोन किंवा गावावरून रुग्ण शोधा...')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>

              {/* Urgency Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <span className="text-xs text-slate-500 font-semibold mr-1">{tr('Urgency:', 'प्राथमिकता:', 'तातडी:')}</span>
                {['all', 'critical', 'severe', 'moderate', 'routine'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setUrgencyFilter(level)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors ${
                      urgencyFilter === level
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Patients List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatients.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-teal-400 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base text-slate-900">{p.full_name}</h3>
                        <p className="text-xs text-slate-500">
                          {p.gender} &bull; Blood: <span className="font-semibold text-slate-800">{p.blood_group}</span>
                        </p>
                      </div>
                      <UrgencyBadge level={p.urgency} size="sm" />
                    </div>

                    <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.village_town || 'Sangli'}, {p.district}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.phone || 'No phone recorded'}</span>
                      </p>
                      {p.chronic_conditions && (
                        <p className="text-amber-800 font-medium">
                          <span className="font-bold">Conditions:</span> {p.chronic_conditions}
                        </p>
                      )}
                    </div>

                    {/* Latest Medical Finding */}
                    {p.latest_report ? (
                      <div className="bg-sky-50/70 border border-sky-100 p-2.5 rounded-xl text-xs">
                        <div className="flex items-center justify-between text-sky-900 font-semibold mb-1">
                          <span>Latest Lab Report:</span>
                          <span className="text-[10px] text-sky-700 uppercase font-bold">{p.latest_report.modality}</span>
                        </div>
                        <p className="text-slate-800 font-bold truncate">{p.latest_report.title}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                          Severity: <span className="font-semibold">{p.latest_report.severity}</span> &bull; {p.latest_report.condition_name}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-dashed border-slate-200 p-2.5 rounded-xl text-xs text-slate-500 text-center">
                        No lab reports on record yet
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleOpenPatientHistory(p.id)}
                    className="mt-4 w-full py-2 px-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-teal-200"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Patient History & Lab Reports</span>
                  </button>
                </div>
              ))}

              {filteredPatients.length === 0 && (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No enrolled patients match your filter</p>
                  <p className="text-xs text-slate-500 mt-1">Try switching urgency levels or clearing the search bar.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Patient Lab Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Stored Patient Lab Reports</h3>
                <p className="text-xs text-slate-500">
                  Reports uploaded by Administrators or Patients for clinical interpretation and review.
                </p>
              </div>
              <span className="px-3 py-1 bg-teal-50 text-teal-800 text-xs font-bold rounded-full border border-teal-200">
                {reports.length} Reports on file
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reports.map((rep) => {
                const patient = enrolledPatients.find(p => p.id === rep.patient_id);
                return (
                  <div
                    key={rep.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                            {rep.modality || rep.report_type}
                          </span>
                          <span className="text-xs text-slate-500">
                            Uploaded: {new Date(rep.uploaded_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-bold text-base text-slate-900 mt-1">{rep.title}</h4>
                        <p className="text-xs font-semibold text-teal-700">
                          Patient: {patient?.full_name || `Patient #${rep.patient_id}`}
                        </p>
                      </div>
                      <UrgencyBadge level={rep.severity} size="sm" />
                    </div>

                    {/* Condition & Organ */}
                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Condition</span>
                        <span className="font-semibold text-slate-800">{rep.condition_name || 'Investigation'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Affected Organ</span>
                        <span className="font-semibold text-slate-800 capitalize">{rep.affected_organ || 'General'}</span>
                      </div>
                    </div>

                    {/* Parameters Table Preview */}
                    {rep.parameters && rep.parameters.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500">Key Parameters:</span>
                        <div className="space-y-1">
                          {rep.parameters.slice(0, 3).map((param, i) => (
                            <div key={i} className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-50">
                              <span className="font-medium text-slate-700">{param.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{param.value} {param.unit}</span>
                                {param.status && param.status !== 'Normal' ? (
                                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                                    {param.status}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                                    Normal
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Report Action Buttons */}
                    <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                      <Link
                        to={`/anatomy?organ=${encodeURIComponent(rep.affected_organ || 'heart')}`}
                        className="text-xs font-bold text-teal-700 hover:text-teal-800 hover:underline flex items-center gap-1"
                      >
                        <Activity className="w-3.5 h-3.5" />
                        <span>3D Organ Visualizer</span>
                      </Link>

                      <button
                        onClick={() => handleOpenPatientHistory(rep.patient_id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                      >
                        View Full History
                      </button>
                    </div>
                  </div>
                );
              })}

              {reports.length === 0 && (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No lab reports found for your patients</p>
                  <p className="text-xs text-slate-500 mt-1">
                    When patients or administrators upload lab reports, they will automatically appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Consultations & Clinical Notes */}
        {activeTab === 'appointments' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Consultation Schedule & Triage Queue</h3>
                <p className="text-xs text-slate-500">
                  Record consultation findings, write medical prescriptions, and mark appointments.
                </p>
              </div>
              <span className="px-3 py-1 bg-teal-50 text-teal-800 text-xs font-bold rounded-full border border-teal-200">
                {appointments.length} Consultations
              </span>
            </div>

            <div className="space-y-3">
              {appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        appt.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : appt.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {appt.status}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {appt.appointment_date} at {appt.time_slot}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900">
                      {appt.patient_name || `Patient #${appt.patient_id}`}
                    </h4>

                    {appt.symptoms_description && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-xl">
                        <span className="font-bold text-slate-700">Reported Symptoms:</span> {appt.symptoms_description}
                      </p>
                    )}

                    {appt.notes && (
                      <p className="text-xs text-teal-900 bg-teal-50/70 p-2 rounded-xl border border-teal-100">
                        <span className="font-bold text-teal-900">Doctor's Clinical Notes:</span> {appt.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenPatientHistory(appt.patient_id)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>History</span>
                    </button>

                    <button
                      onClick={() => {
                        setEditingAppt(appt);
                        setConsultNotes(appt.notes || '');
                        setConsultStatus(appt.status || 'completed');
                      }}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Update Notes / Status</span>
                    </button>
                  </div>
                </div>
              ))}

              {appointments.length === 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No scheduled appointments</p>
                  <p className="text-xs text-slate-500 mt-1">Appointments booked with you will appear here.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Patient History Modal */}
      {selectedPatientId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-teal-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {patientHistory?.patient?.full_name || 'Patient Clinical Dossier'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Comprehensive Health History & Lab Investigations
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {patientHistory?.urgency && (
                  <UrgencyBadge level={patientHistory.urgency} size="md" />
                )}
                <button
                  onClick={() => { setSelectedPatientId(null); setPatientHistory(null); }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {historyLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-semibold">Retrieving patient history...</p>
                </div>
              ) : (
                <>
                  {/* Demographic & Vital Info */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Gender & Age</span>
                      <span className="font-bold text-slate-900 text-sm">
                        {patientHistory?.profile?.gender || 'N/A'} &bull; {patientHistory?.profile?.date_of_birth || 'N/A'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Blood Group</span>
                      <span className="font-bold text-slate-900 text-sm">
                        {patientHistory?.profile?.blood_group || 'Unknown'}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Location</span>
                      <span className="font-bold text-slate-900 text-sm truncate block">
                        {patientHistory?.profile?.village_town || 'Sangli'}, {patientHistory?.profile?.district}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Emergency Contact</span>
                      <span className="font-bold text-slate-900 text-sm truncate block">
                        {patientHistory?.profile?.emergency_contact_phone || 'None'}
                      </span>
                    </div>
                  </div>

                  {/* Chronic Conditions & Allergies */}
                  <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 text-xs space-y-1">
                    <p className="font-bold text-amber-950">
                      Clinical Alerts:
                    </p>
                    <p className="text-amber-900">
                      <span className="font-semibold">Chronic Conditions:</span> {patientHistory?.profile?.chronic_conditions || 'None recorded'}
                    </p>
                    <p className="text-amber-900">
                      <span className="font-semibold">Known Allergies:</span> {patientHistory?.profile?.allergies || 'None recorded'}
                    </p>
                  </div>

                  {/* Stored Lab Reports Section */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-teal-600" />
                      <span>Stored Lab Reports ({patientHistory?.reports?.length || 0})</span>
                    </h4>

                    {patientHistory?.reports && patientHistory.reports.length > 0 ? (
                      <div className="space-y-2">
                        {patientHistory.reports.map((rep) => (
                          <div key={rep.id} className="border border-slate-200 rounded-xl p-3 bg-white space-y-2">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-bold text-slate-900 text-sm">{rep.title}</span>
                                <span className="ml-2 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                                  {rep.modality}
                                </span>
                              </div>
                              <UrgencyBadge level={rep.severity} size="sm" />
                            </div>

                            <p className="text-xs text-slate-600">
                              <span className="font-semibold">Condition:</span> {rep.condition_name} &bull; <span className="font-semibold">Organ:</span> {rep.affected_organ}
                            </p>

                            {/* Parameters if present */}
                            {rep.parameters && rep.parameters.length > 0 && (
                              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                                {rep.parameters.map((param, i) => (
                                  <div key={i} className="flex items-center justify-between bg-slate-50 px-2 py-1 rounded">
                                    <span className="text-slate-600">{param.name}:</span>
                                    <span className={`font-bold ${param.status && param.status !== 'Normal' ? 'text-rose-600' : 'text-slate-800'}`}>
                                      {param.value} {param.unit}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl text-center">
                        No lab reports on file for this patient.
                      </p>
                    )}
                  </div>

                  {/* Past Consultations with Doctor */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-teal-600" />
                      <span>Past Consultations with You</span>
                    </h4>

                    {patientHistory?.appointments && patientHistory.appointments.length > 0 ? (
                      <div className="space-y-2">
                        {patientHistory.appointments.map((a) => (
                          <div key={a.id} className="border border-slate-200 rounded-xl p-3 bg-white text-xs space-y-1">
                            <div className="flex items-center justify-between font-bold text-slate-800">
                              <span>{a.appointment_date} at {a.time_slot}</span>
                              <span className="capitalize text-teal-700">{a.status}</span>
                            </div>
                            {a.symptoms_description && (
                              <p className="text-slate-600"><span className="font-semibold">Symptoms:</span> {a.symptoms_description}</p>
                            )}
                            {a.notes && (
                              <p className="text-teal-900 font-medium bg-teal-50 p-2 rounded-lg"><span className="font-bold">Your Notes:</span> {a.notes}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl text-center">
                        No prior consultations recorded with this doctor.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => { setSelectedPatientId(null); setPatientHistory(null); }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Doctor Consultation Notes Modal */}
      {editingAppt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveNotes}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Update Clinical Consultation</h3>
                <p className="text-xs text-slate-500">
                  Patient: {editingAppt.patient_name} &bull; {editingAppt.appointment_date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAppt(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Appointment Status</label>
              <select
                value={consultStatus}
                onChange={(e) => setConsultStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="completed">Completed (Consultation Finished)</option>
                <option value="booked">Booked (Pending Visit)</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Doctor Diagnosis & Prescription Notes
              </label>
              <textarea
                rows={4}
                value={consultNotes}
                onChange={(e) => setConsultNotes(e.target.value)}
                placeholder="Enter clinical assessment, prescription drugs, dosage, dietary advice, and follow-up timeline..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAppt(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingNote}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs"
              >
                {submittingNote ? 'Saving Notes...' : 'Save Consultation Notes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
