import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Building2, Calendar, FileText, ShieldAlert,
  BarChart3, Activity, Clock, Plus, CheckCircle, XCircle, ShieldCheck,
  Search, Filter, Upload, Database, AlertTriangle, Eye, Sparkles, X, ChevronRight, User
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminPortalLogo, UrgencyBadge } from '../components/RoleBadges';

export default function AdminDashboard() {
  const { user, token, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [enrolledPatients, setEnrolledPatients] = useState([]);
  const [patientStats, setPatientStats] = useState({});
  const [activeTab, setActiveTab] = useState('patients'); // 'patients', 'load_data', 'overview', 'users', 'logs'
  const [loading, setLoading] = useState(true);

  // Filter & Search for Enrolled Patients
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [patientSearch, setPatientSearch] = useState('');

  // Patient History Modal
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [patientHistory, setPatientHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Data Loader State
  const [targetPatientId, setTargetPatientId] = useState('');
  const [loadMode, setLoadMode] = useState('scenario'); // 'scenario', 'file', 'text'
  const [selectedScenario, setSelectedScenario] = useState('blood_diabetic_panel');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadModality, setUploadModality] = useState('blood_test');
  const [uploadFile, setUploadFile] = useState(null);
  const [manualText, setManualText] = useState('');
  const [isSubmittingData, setIsSubmittingData] = useState(false);
  const [dataLoadResult, setDataLoadResult] = useState(null);

  // Add Facility Modal
  const [facilityModalOpen, setFacilityModalOpen] = useState(false);
  const [newFacility, setNewFacility] = useState({
    name: '',
    facility_type: 'hospital',
    address: '',
    village_town: '',
    district: 'Sangli',
    pin_code: '416416',
    phone: '',
    services_summary: ''
  });

  const clinicalScenarios = [
    {
      id: 'blood_diabetic_panel',
      title: 'Diabetic Biochemistry Panel (HbA1c & Fasting Glucose)',
      modality: 'Blood Test',
      severity: 'Severe',
      description: 'Fasting Plasma Glucose 248 mg/dL, HbA1c 10.4% - Severe hyperglycemia requiring medication review.'
    },
    {
      id: 'ecg_stemi',
      title: '12-Lead Emergency ECG (Acute Anterior STEMI)',
      modality: 'ECG',
      severity: 'Critical',
      description: 'ST Elevation in V2-V4 (>3.5mm), Troponin I 2.8 ng/mL - Immediate ICU evaluation needed.'
    },
    {
      id: 'xray_pneumonia',
      title: 'Chest X-Ray (Right Lower Lobe Pneumonia)',
      modality: 'X-Ray',
      severity: 'Moderate',
      description: 'Patchy alveolar consolidation in the right lung base with air bronchograms.'
    },
    {
      id: 'mri_spine',
      title: 'Lumbar Spine Sagittal MRI (L4-L5 Disc Extrusion)',
      modality: 'MRI',
      severity: 'Moderate',
      description: 'Broad-based posterocentral disc protrusion at L4-L5 with mild spinal canal impingement.'
    },
    {
      id: 'usg_fatty_liver',
      title: 'Abdominal Ultrasound (Grade II Hepatic Steatosis)',
      modality: 'Ultrasound',
      severity: 'Moderate',
      description: 'Diffusely increased hepatic parenchymal echogenicity with sound attenuation.'
    }
  ];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }

    loadDashboardData();
  }, [isAuthenticated, isAdmin, token]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Fetch Admin Stats & Audit Logs
      const statsRes = await fetch('/api/admin/stats', { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
        setAuditLogs(statsData.recent_audit_logs || []);
      }

      // 2. Fetch Users
      const usersRes = await fetch('/api/admin/users', { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData.users || []);
      }

      // 3. Fetch Enrolled Patients & Urgency
      const ptsRes = await fetch('/api/admin/patients', { headers });
      if (ptsRes.ok) {
        const ptsData = await ptsRes.json();
        setEnrolledPatients(ptsData.patients || []);
        setPatientStats(ptsData.stats || {});
        if (ptsData.patients && ptsData.patients.length > 0 && !targetPatientId) {
          setTargetPatientId(ptsData.patients[0].id.toString());
        }
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPatientHistory = async (patientId) => {
    setSelectedPatientId(patientId);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/admin/patients/${patientId}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPatientHistory(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleLoadDataForPatient = async (e) => {
    e.preventDefault();
    if (!targetPatientId) {
      alert('Please select an enrolled patient first.');
      return;
    }

    setIsSubmittingData(true);
    setDataLoadResult(null);

    try {
      if (loadMode === 'scenario') {
        const res = await fetch('/api/admin/load-patient-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            patient_id: parseInt(targetPatientId),
            scenario_id: selectedScenario
          })
        });
        const json = await res.json();
        if (res.ok) {
          setDataLoadResult({
            success: true,
            message: json.message,
            report: json.report,
            patient: json.patient
          });
          loadDashboardData();
        } else {
          setDataLoadResult({ success: false, message: json.error || 'Failed to load dataset' });
        }
      } else {
        const formData = new FormData();
        formData.append('patient_id', targetPatientId);
        formData.append('title', uploadTitle || 'Medical Investigation Report');
        formData.append('modality', uploadModality);
        if (loadMode === 'file' && uploadFile) {
          formData.append('file', uploadFile);
        } else if (loadMode === 'text') {
          formData.append('text', manualText);
        }

        const res = await fetch('/api/admin/reports/upload-for-patient', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });
        const json = await res.json();
        if (res.ok) {
          setDataLoadResult({
            success: true,
            message: json.message,
            report: json.report,
            patient: json.patient
          });
          setUploadFile(null);
          setManualText('');
          setUploadTitle('');
          loadDashboardData();
        } else {
          setDataLoadResult({ success: false, message: json.error || 'Upload failed' });
        }
      }
    } catch (err) {
      setDataLoadResult({ success: false, message: err.message });
    } finally {
      setIsSubmittingData(false);
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-status`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUsersList(prev => prev.map(u => u.id === userId ? { ...u, is_active: data.user.is_active } : u));
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFacility = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/facilities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newFacility)
      });
      if (res.ok) {
        alert("Facility registered successfully!");
        setFacilityModalOpen(false);
        setNewFacility({
          name: '',
          facility_type: 'hospital',
          address: '',
          village_town: '',
          district: 'Sangli',
          pin_code: '416416',
          phone: '',
          services_summary: ''
        });
        loadDashboardData();
      }
    } catch (err) {
      alert("Failed to register facility.");
    }
  };

  const chartData = stats ? [
    { name: 'Users', count: stats.total_users, fill: '#7c3aed' },
    { name: 'Patients', count: stats.total_patients, fill: '#0284c7' },
    { name: 'Doctors', count: stats.total_doctors, fill: '#0d9488' },
    { name: 'Appts', count: stats.total_appointments, fill: '#6366f1' },
    { name: 'Facilities', count: stats.total_facilities, fill: '#f59e0b' },
    { name: 'Reports', count: stats.total_reports, fill: '#10b981' },
    { name: 'Schemes', count: stats.total_schemes, fill: '#8b5cf6' },
  ] : [];

  const filteredPatients = enrolledPatients.filter(p => {
    const matchesUrgency = urgencyFilter === 'all' || p.urgency.toLowerCase() === urgencyFilter.toLowerCase();
    const matchesSearch = !patientSearch ||
      p.full_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.phone.includes(patientSearch) ||
      (p.village_town && p.village_town.toLowerCase().includes(patientSearch.toLowerCase()));
    return matchesUrgency && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <AdminPortalLogo size="lg" />

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('load_data');
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>Load Patient Lab Data</span>
            </button>

            <button
              onClick={() => setFacilityModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors shrink-0"
            >
              <Plus className="w-4 h-4 text-slate-600" />
              <span>Add Facility</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Total Accounts</span>
              <span className="text-xl font-black text-purple-700 mt-0.5 block">{stats.total_users}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Enrolled Patients</span>
              <span className="text-xl font-black text-sky-700 mt-0.5 block">{enrolledPatients.length || stats.total_patients}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Verified Doctors</span>
              <span className="text-xl font-black text-teal-700 mt-0.5 block">{stats.total_doctors}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Appointments</span>
              <span className="text-xl font-black text-indigo-700 mt-0.5 block">{stats.total_appointments}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Facilities</span>
              <span className="text-xl font-black text-amber-700 mt-0.5 block">{stats.total_facilities}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">OCR Lab Reports</span>
              <span className="text-xl font-black text-emerald-700 mt-0.5 block">{stats.total_reports}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">Critical Triage</span>
              <span className="text-xl font-black text-rose-700 mt-0.5 block">{patientStats.critical_count || 0}</span>
            </div>
          </div>
        )}

        {/* Tab Toggle Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-200/70 p-1.5 rounded-2xl overflow-x-auto w-full sm:w-fit">
          <button
            onClick={() => setActiveTab('patients')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'patients' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-sky-600" />
            <span>Enrolled Patients & Urgency ({enrolledPatients.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('load_data')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'load_data' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4 text-purple-600" />
            <span>Load / Upload Patient Data</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'overview' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>Analytics & Charts</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'users' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>User Accounts</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'logs' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Audit Trail</span>
          </button>
        </div>

        {/* TAB 1: Enrolled Patients & Urgency */}
        {activeTab === 'patients' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter enrolled patients by name, phone, village..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              {/* Urgency Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <span className="text-xs text-slate-500 font-semibold mr-1">Triage:</span>
                {['all', 'critical', 'severe', 'moderate', 'routine'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setUrgencyFilter(level)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors ${
                      urgencyFilter === level
                        ? 'bg-purple-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatients.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-purple-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400">PATIENT #{p.id}</span>
                        <h3 className="font-bold text-base text-slate-900">{p.full_name}</h3>
                        <p className="text-xs text-slate-500">{p.email}</p>
                      </div>
                      <UrgencyBadge level={p.urgency} size="sm" />
                    </div>

                    <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <p><span className="font-semibold text-slate-700">Demographics:</span> {p.gender} &bull; Blood: {p.blood_group}</p>
                      <p><span className="font-semibold text-slate-700">Location:</span> {p.village_town || 'Sangli'}, {p.district}</p>
                      <p><span className="font-semibold text-slate-700">Phone:</span> {p.phone || 'None'}</p>
                      <p><span className="font-semibold text-slate-700">Chronic:</span> {p.chronic_conditions || 'None'}</p>
                    </div>

                    {/* Latest Medical Report */}
                    {p.latest_report ? (
                      <div className="bg-sky-50/70 border border-sky-100 p-2.5 rounded-xl text-xs space-y-0.5">
                        <div className="flex items-center justify-between text-sky-900 font-bold">
                          <span>Latest Lab Report</span>
                          <span className="text-[10px] uppercase">{p.latest_report.modality}</span>
                        </div>
                        <p className="font-bold text-slate-800 truncate">{p.latest_report.title}</p>
                        <p className="text-slate-600 text-[11px]">Finding: {p.latest_report.condition_name} ({p.latest_report.severity})</p>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-dashed border-slate-200 p-2.5 rounded-xl text-xs text-slate-500 text-center">
                        No lab reports on file
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleOpenPatientHistory(p.id)}
                      className="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>History</span>
                    </button>

                    <button
                      onClick={() => {
                        setTargetPatientId(p.id.toString());
                        setActiveTab('load_data');
                      }}
                      className="py-1.5 px-2 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Load Data</span>
                    </button>
                  </div>
                </div>
              ))}

              {filteredPatients.length === 0 && (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No enrolled patients found</p>
                  <p className="text-xs text-slate-500 mt-1">Try adjusting the urgency or search query.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Load / Upload Patient Data */}
        {activeTab === 'load_data' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold mb-1">
                  <Database className="w-3.5 h-3.5" />
                  <span>Admin Clinical Data Loader</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Load & Store Lab Reports for Enrolled Patients
                </h2>
                <p className="text-xs text-slate-500">
                  Select any enrolled patient and either upload a real lab report (PDF/Image) or load clinical benchmark test results. Reports are immediately analyzed by OCR and saved directly to the patient's record.
                </p>
              </div>

              {/* Feedback Alert */}
              {dataLoadResult && (
                <div className={`p-4 rounded-2xl text-xs flex items-start gap-3 border ${
                  dataLoadResult.success
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}>
                  {dataLoadResult.success ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-bold">{dataLoadResult.message}</p>
                    {dataLoadResult.report && (
                      <p className="text-[11px] text-emerald-800">
                        Saved: #{dataLoadResult.report.id} - {dataLoadResult.report.title} ({dataLoadResult.report.modality}, Severity: {dataLoadResult.report.severity})
                      </p>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleLoadDataForPatient} className="space-y-5">
                {/* Step 1: Select Enrolled Patient */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    1. Target Enrolled Patient
                  </label>
                  <select
                    value={targetPatientId}
                    onChange={(e) => setTargetPatientId(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600"
                    required
                  >
                    <option value="">-- Choose an enrolled patient --</option>
                    {enrolledPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        Patient #{p.id}: {p.full_name} ({p.gender}, Blood: {p.blood_group}, Urgency: {p.urgency})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Step 2: Choose Data Source Method */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    2. Select Data Source Mode
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setLoadMode('scenario')}
                      className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        loadMode === 'scenario'
                          ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-purple-600" />
                      <span>Clinical Scenarios</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLoadMode('file')}
                      className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        loadMode === 'file'
                          ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Upload className="w-4 h-4 text-purple-600" />
                      <span>Upload File (PDF/Image)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLoadMode('text')}
                      className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        loadMode === 'text'
                          ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-purple-600" />
                      <span>Manual OCR Text</span>
                    </button>
                  </div>
                </div>

                {/* Mode A: Clinical Scenarios */}
                {loadMode === 'scenario' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">
                      Choose Verified Diagnostic Profile
                    </label>
                    <div className="space-y-2">
                      {clinicalScenarios.map((sc) => (
                        <label
                          key={sc.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedScenario === sc.id
                              ? 'border-purple-600 bg-purple-50/70 ring-1 ring-purple-500/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="scenario"
                            value={sc.id}
                            checked={selectedScenario === sc.id}
                            onChange={(e) => setSelectedScenario(e.target.value)}
                            className="mt-1 text-purple-600 focus:ring-purple-500"
                          />
                          <div className="space-y-0.5 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-slate-900">{sc.title}</span>
                              <UrgencyBadge level={sc.severity} size="sm" />
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug">{sc.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mode B: File Upload */}
                {loadMode === 'file' && (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Report Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Fasting Lipid Profile & Renal Screen"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                        required={loadMode === 'file'}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Diagnostic Modality</label>
                      <select
                        value={uploadModality}
                        onChange={(e) => setUploadModality(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                      >
                        <option value="blood_test">Blood Test / Biochemistry</option>
                        <option value="ecg">Electrocardiogram (ECG)</option>
                        <option value="xray">Digital X-Ray</option>
                        <option value="mri">Magnetic Resonance Imaging (MRI)</option>
                        <option value="ct">Computed Tomography (CT)</option>
                        <option value="ultrasound">Ultrasound (USG)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Select File (PDF, PNG, JPG)</label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => setUploadFile(e.target.files[0])}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-100 file:text-purple-800 hover:file:bg-purple-200"
                        required={loadMode === 'file'}
                      />
                    </div>
                  </div>
                )}

                {/* Mode C: Manual Text */}
                {loadMode === 'text' && (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Report Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Fasting Blood Sugar Test"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Diagnostic Modality</label>
                      <select
                        value={uploadModality}
                        onChange={(e) => setUploadModality(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                      >
                        <option value="blood_test">Blood Test / Biochemistry</option>
                        <option value="ecg">Electrocardiogram (ECG)</option>
                        <option value="xray">Digital X-Ray</option>
                        <option value="mri">MRI</option>
                        <option value="ct">CT</option>
                        <option value="ultrasound">Ultrasound</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Raw Report Content</label>
                      <textarea
                        rows={4}
                        placeholder="Enter lab values, findings, or doctor impressions..."
                        value={manualText}
                        onChange={(e) => setManualText(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                        required={loadMode === 'text'}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingData}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-md shadow-purple-600/20 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmittingData ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Processing & Saving to Patient Record...</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4" />
                      <span>Process & Save to Selected Patient</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: Analytics Overview */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-purple-600" />
                <span>Platform Metrics Distribution</span>
              </h3>
              <div className="h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Users Directory */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">User Accounts Directory</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-3">User</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Phone</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-bold text-slate-800">
                        {u.full_name}
                        <span className="block text-[10px] font-normal text-slate-500">{u.email}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="capitalize px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3">{u.phone || 'N/A'}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {u.is_active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {u.id !== user?.id && (
                          <button
                            onClick={() => handleToggleUserStatus(u.id)}
                            className="text-xs font-bold text-purple-700 hover:text-purple-800 hover:underline"
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: Audit Logs */}
        {activeTab === 'logs' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">System Security Audit Trail</h3>
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-0.5 border border-slate-100">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-purple-900">{log.action}</span>
                    <span className="text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-700">{log.details}</p>
                  <p className="text-[10px] text-slate-400">Target: {log.target_table} #{log.record_id} &bull; IP: {log.ip_address}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Patient History Modal */}
      {selectedPatientId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-purple-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {patientHistory?.patient?.full_name || 'Enrolled Patient Record'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Clinical Overview & Stored Medical Reports
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {patientHistory?.urgency && (
                  <UrgencyBadge level={patientHistory.urgency} size="md" />
                )}
                <button
                  onClick={() => { setSelectedPatientId(null); setPatientHistory(null); }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {historyLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-semibold">Loading dossier...</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Gender & DOB</span>
                      <span className="font-bold text-slate-900">{patientHistory?.profile?.gender || 'N/A'} ({patientHistory?.profile?.date_of_birth || 'N/A'})</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Blood Group</span>
                      <span className="font-bold text-slate-900">{patientHistory?.profile?.blood_group || 'Unknown'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Location</span>
                      <span className="font-bold text-slate-900 truncate block">{patientHistory?.profile?.village_town || 'Sangli'}, {patientHistory?.profile?.district}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Emergency Contact</span>
                      <span className="font-bold text-slate-900 truncate block">{patientHistory?.profile?.emergency_contact_phone || 'None'}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      <span>Stored Lab Reports ({patientHistory?.reports?.length || 0})</span>
                    </h4>

                    {patientHistory?.reports && patientHistory.reports.length > 0 ? (
                      <div className="space-y-2">
                        {patientHistory.reports.map((rep) => (
                          <div key={rep.id} className="border border-slate-200 rounded-xl p-3 bg-white space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900">{rep.title}</span>
                              <UrgencyBadge level={rep.severity} size="sm" />
                            </div>
                            <p className="text-slate-600">
                              Modality: <span className="font-semibold uppercase">{rep.modality}</span> &bull; Condition: {rep.condition_name}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl text-center">
                        No lab reports recorded for this patient.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
              <button
                onClick={() => {
                  setTargetPatientId(selectedPatientId.toString());
                  setSelectedPatientId(null);
                  setActiveTab('load_data');
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Load Data for this Patient</span>
              </button>

              <button
                onClick={() => setSelectedPatientId(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Facility Modal */}
      {facilityModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateFacility}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Add Healthcare Facility</h3>
              <button
                type="button"
                onClick={() => setFacilityModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Facility Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sangli Diagnostic Center"
                  value={newFacility.name}
                  onChange={(e) => setNewFacility({ ...newFacility, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Facility Type</label>
                <select
                  value={newFacility.facility_type}
                  onChange={(e) => setNewFacility({ ...newFacility, facility_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="hospital">Hospital</option>
                  <option value="clinic">Clinic</option>
                  <option value="pharmacy">Pharmacy</option>
                  <option value="diagnostic_lab">Diagnostic Lab</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Address & Town</label>
                <input
                  type="text"
                  placeholder="Street / Landmark"
                  value={newFacility.address}
                  onChange={(e) => setNewFacility({ ...newFacility, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFacilityModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl"
              >
                Save Facility
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
