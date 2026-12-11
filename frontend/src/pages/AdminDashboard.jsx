import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users, Building2, Calendar, FileText, ShieldAlert,
  BarChart3, Activity, Clock, Plus, CheckCircle, XCircle, ShieldCheck,
  Search, Filter, Upload, Database, AlertTriangle, Eye, Sparkles, X, ChevronRight, User,
  Shield, ExternalLink, Copy, CreditCard, BookOpen, Check, Phone, Edit3, Trash2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { AdminPortalLogo, UrgencyBadge } from '../components/RoleBadges';
import { apiUrl } from '../utils/api';

export default function AdminDashboard() {
  const { user, token, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { language, tr } = useLanguage();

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

  // Schemes, Insurance & Golden Card Admin State
  const [adminSchemes, setAdminSchemes] = useState([]);
  const [adminInsurances, setAdminInsurances] = useState([]);
  const [goldenCardInfo, setGoldenCardInfo] = useState(null);
  const [schemesSubTab, setSchemesSubTab] = useState('schemes'); // 'schemes' | 'insurance' | 'golden_card'
  const [schemeSearch, setSchemeSearch] = useState('');
  const [selectedDossier, setSelectedDossier] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState('');

  const [schemeModalOpen, setSchemeModalOpen] = useState(false);
  const [editingSchemeId, setEditingSchemeId] = useState(null);
  const [schemeForm, setSchemeForm] = useState({
    scheme_name: '',
    scheme_code: '',
    authority_level: 'Central',
    state_name: 'All India',
    description: '',
    eligibility_criteria: '',
    key_benefits: '',
    required_documents: '',
    official_portal_url: 'https://beneficiary.nha.gov.in',
    helpline_number: '14555',
    is_active: true
  });

  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [editingInsuranceId, setEditingInsuranceId] = useState(null);
  const [insuranceForm, setInsuranceForm] = useState({
    provider_name: '',
    policy_name: '',
    policy_type: 'Health Insurance',
    coverage_amount: '₹5,00,000',
    key_benefits: '',
    common_exclusions: '',
    claim_process_steps: '',
    official_link: 'https://irdai.gov.in'
  });

  const normalizePortalUrl = (raw) => {
    if (!raw || typeof raw !== 'string') return 'https://beneficiary.nha.gov.in';
    const trimmed = raw.trim();
    if (!trimmed) return 'https://beneficiary.nha.gov.in';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const handleCopyUrl = (url) => {
    const clean = normalizePortalUrl(url);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(clean).catch(() => {});
    }
    setCopiedUrl(clean);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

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
      const statsRes = await fetch(apiUrl('/api/admin/stats'), { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
        setAuditLogs(statsData.recent_audit_logs || []);
      }

      // 2. Fetch Users
      const usersRes = await fetch(apiUrl('/api/admin/users'), { headers });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsersList(usersData.users || []);
      }

      // 3. Fetch Enrolled Patients & Urgency
      const ptsRes = await fetch(apiUrl('/api/admin/patients'), { headers });
      if (ptsRes.ok) {
        const ptsData = await ptsRes.json();
        setEnrolledPatients(ptsData.patients || []);
        setPatientStats(ptsData.stats || {});
        if (ptsData.patients && ptsData.patients.length > 0 && !targetPatientId) {
          setTargetPatientId(ptsData.patients[0].id.toString());
        }
      }

      // 4. Fetch All Schemes, Insurance & Golden Card Reference
      const [schRes, insRes, gcRes] = await Promise.all([
        fetch(apiUrl('/api/admin/schemes'), { headers }),
        fetch(apiUrl('/api/admin/insurance'), { headers }),
        fetch(apiUrl('/api/golden-card'))
      ]);
      if (schRes.ok) {
        const schData = await schRes.json();
        setAdminSchemes(schData.schemes || []);
      }
      if (insRes.ok) {
        const insData = await insRes.json();
        setAdminInsurances(insData.insurance_policies || []);
      }
      if (gcRes.ok) {
        const gcData = await gcRes.json();
        setGoldenCardInfo(gcData);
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
      const res = await fetch(apiUrl(`/api/admin/patients/${patientId}/history`), {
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
        const res = await fetch(apiUrl('/api/admin/load-patient-data'), {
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

        const res = await fetch(apiUrl('/api/admin/reports/upload-for-patient'), {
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
      const res = await fetch(apiUrl(`/api/admin/users/${userId}/toggle-status`), {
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
      const res = await fetch(apiUrl('/api/admin/facilities'), {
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

  const handleToggleSchemeActive = async (scheme) => {
    try {
      const res = await fetch(apiUrl(`/api/admin/schemes/${scheme.id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: !scheme.is_active })
      });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      console.error('Toggle scheme failed:', err);
    }
  };

  const handleOpenAddScheme = () => {
    setEditingSchemeId(null);
    setSchemeForm({
      scheme_name: '',
      scheme_code: '',
      authority_level: 'Central',
      state_name: 'All India',
      description: '',
      eligibility_criteria: '',
      key_benefits: '',
      required_documents: '',
      official_portal_url: 'https://beneficiary.nha.gov.in',
      helpline_number: '14555',
      is_active: true
    });
    setSchemeModalOpen(true);
  };

  const handleOpenEditScheme = (scheme) => {
    setEditingSchemeId(scheme.id);
    setSchemeForm({
      scheme_name: scheme.scheme_name || '',
      scheme_code: scheme.scheme_code || '',
      authority_level: scheme.authority_level || 'Central',
      state_name: scheme.state_name || 'All India',
      description: scheme.description || '',
      eligibility_criteria: scheme.eligibility_criteria || '',
      key_benefits: scheme.key_benefits || '',
      required_documents: scheme.required_documents || '',
      official_portal_url: scheme.official_portal_url || 'https://beneficiary.nha.gov.in',
      helpline_number: scheme.helpline_number || '14555',
      is_active: scheme.is_active !== false
    });
    setSchemeModalOpen(true);
  };

  const handleSaveScheme = async (e) => {
    e.preventDefault();
    try {
      const url = editingSchemeId ? `/api/admin/schemes/${editingSchemeId}` : '/api/admin/schemes';
      const method = editingSchemeId ? 'PUT' : 'POST';
      const res = await fetch(apiUrl(url), {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...schemeForm,
          official_portal_url: normalizePortalUrl(schemeForm.official_portal_url)
        })
      });
      if (res.ok) {
        setSchemeModalOpen(false);
        loadDashboardData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to save scheme');
      }
    } catch (err) {
      alert('Failed to save scheme.');
    }
  };

  const handleOpenAddInsurance = () => {
    setEditingInsuranceId(null);
    setInsuranceForm({
      provider_name: '',
      policy_name: '',
      policy_type: 'Health Insurance',
      coverage_amount: '₹5,00,000',
      key_benefits: '',
      common_exclusions: '',
      claim_process_steps: '',
      official_link: 'https://irdai.gov.in'
    });
    setInsuranceModalOpen(true);
  };

  const handleOpenEditInsurance = (pol) => {
    setEditingInsuranceId(pol.id);
    setInsuranceForm({
      provider_name: pol.provider_name || '',
      policy_name: pol.policy_name || '',
      policy_type: pol.policy_type || 'Health Insurance',
      coverage_amount: pol.coverage_amount || '₹5,00,000',
      key_benefits: pol.key_benefits || '',
      common_exclusions: pol.common_exclusions || '',
      claim_process_steps: pol.claim_process_steps || '',
      official_link: pol.official_link || 'https://irdai.gov.in'
    });
    setInsuranceModalOpen(true);
  };

  const handleSaveInsurance = async (e) => {
    e.preventDefault();
    try {
      const url = editingInsuranceId ? `/api/admin/insurance/${editingInsuranceId}` : '/api/admin/insurance';
      const method = editingInsuranceId ? 'PUT' : 'POST';
      const res = await fetch(apiUrl(url), {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...insuranceForm,
          official_link: normalizePortalUrl(insuranceForm.official_link)
        })
      });
      if (res.ok) {
        setInsuranceModalOpen(false);
        loadDashboardData();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to save insurance policy');
      }
    } catch (err) {
      alert('Failed to save insurance policy.');
    }
  };

  const handleDeleteInsurance = async (id) => {
    if (!window.confirm('Remove this insurance guide from the platform?')) return;
    try {
      const res = await fetch(apiUrl(`/api/admin/insurance/${id}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) loadDashboardData();
    } catch (err) {
      console.error(err);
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('schemes_insurance')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all shrink-0"
            >
              <Shield className="w-4 h-4" />
              <span>{tr('Schemes, Insurance & Golden Card', 'सरकारी योजनाएं, बीमा व गोल्डन कार्ड', 'शासकीय योजना, विमा व गोल्डन कार्ड')}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('load_data');
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-purple-600/20 transition-all shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>{tr('Load Patient Lab Data', 'मरीज का लैब डेटा जोड़ें', 'रुग्णाचा लॅब डेटा भरा')}</span>
            </button>

            <button
              onClick={() => setFacilityModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors shrink-0"
            >
              <Plus className="w-4 h-4 text-slate-600" />
              <span>{tr('Add Facility', 'सुविधा जोड़ें', 'सुविधा जोडा')}</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Total Accounts', 'कुल खाते', 'एकूण खाती')}</span>
              <span className="text-xl font-black text-purple-700 mt-0.5 block">{stats.total_users}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Enrolled Patients', 'पंजीकृत मरीज', 'नोंदणीकृत रुग्ण')}</span>
              <span className="text-xl font-black text-sky-700 mt-0.5 block">{enrolledPatients.length || stats.total_patients}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Verified Doctors', 'सत्यापित डॉक्टर', 'प्रमाणित डॉक्टर')}</span>
              <span className="text-xl font-black text-teal-700 mt-0.5 block">{stats.total_doctors}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Appointments', 'अपॉइंटमेंट्स', 'भेटी (Appointments)')}</span>
              <span className="text-xl font-black text-indigo-700 mt-0.5 block">{stats.total_appointments}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Facilities', 'स्वास्थ्य केंद्र', 'आरोग्य केंद्रे')}</span>
              <span className="text-xl font-black text-amber-700 mt-0.5 block">{stats.total_facilities}</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('OCR Lab Reports', 'लैब रिपोर्ट्स', 'लॅब अहवाल')}</span>
              <span className="text-xl font-black text-emerald-700 mt-0.5 block">{stats.total_reports}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('schemes_insurance')}
              className="bg-gradient-to-br from-emerald-50 to-amber-50 p-3.5 rounded-2xl border border-emerald-200 shadow-xs text-left hover:border-emerald-400 transition-all"
            >
              <span className="text-[11px] text-emerald-800 font-bold block">{tr('Schemes & Insurance', 'योजनाएं व बीमा', 'योजना व विमा')}</span>
              <span className="text-xl font-black text-emerald-900 mt-0.5 block">
                {adminSchemes.length || stats.total_schemes} + {adminInsurances.length || stats.total_insurance || 0}
              </span>
            </button>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 font-bold block">{tr('Critical Triage', 'गंभीर मामले', 'अति गंभीर रुग्ण')}</span>
              <span className="text-xl font-black text-rose-700 mt-0.5 block">{patientStats.critical_count || 0}</span>
            </div>
          </div>
        )}

        {/* Tab Toggle Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-200/70 p-1.5 rounded-2xl overflow-x-auto w-full">
          <button
            onClick={() => setActiveTab('patients')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'patients' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-sky-600" />
            <span>{tr('Enrolled Patients & Urgency', 'पंजीकृत मरीज व प्राथमिकता', 'नोंदणीकृत रुग्ण व स्थिती')} ({enrolledPatients.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('schemes_insurance')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'schemes_insurance' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>{tr('Schemes, Insurance & Golden Card', 'योजनाएं, बीमा व गोल्डन कार्ड', 'योजना, विमा व गोल्डन कार्ड')} ({adminSchemes.length + adminInsurances.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('load_data')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'load_data' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4 text-purple-600" />
            <span>{tr('Load / Upload Patient Data', 'मरीज डेटा अपलोड करें', 'रुग्ण डेटा अपलोड करा')}</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'overview' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>{tr('Analytics & Charts', 'विश्लेषण व चार्ट', 'आकडेवारी व चार्ट्स')}</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'users' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{tr('User Accounts', 'उपयोगकर्ता खाते', 'वापरकर्ता खाती')}</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'logs' ? 'bg-white text-purple-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{tr('Audit Trail', 'ऑडिट लॉग्स', 'तपासणी नोंदी (Audit)')}</span>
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

        {/* TAB 6: Schemes, Insurance & Golden Card Console */}
        {activeTab === 'schemes_insurance' && (
          <div className="space-y-6">
            {/* Control Header Bar */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-1">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Verified Welfare, Cashless Insurance &amp; Golden Card Hub</span>
                </div>
                <h2 className="text-xl font-black text-slate-900">
                  Manage Healthcare Schemes, Insurance Policies &amp; Official Portals
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Every scheme &amp; policy provides both a direct external government link AND a guaranteed in-app Offline Official Dossier (in case a portal is slow or unreachable).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/schemes?tab=${schemesSubTab}`}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-sky-600" />
                  <span>Open Patient View (/schemes)</span>
                </Link>
                <button
                  type="button"
                  onClick={handleOpenAddScheme}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Scheme</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddInsurance}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Insurance</span>
                </button>
              </div>
            </div>

            {/* Sub-tabs & Search */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setSchemesSubTab('schemes')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    schemesSubTab === 'schemes' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Government Schemes ({adminSchemes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSchemesSubTab('insurance')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    schemesSubTab === 'insurance' ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Insurance Policies ({adminInsurances.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSchemesSubTab('golden_card')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                    schemesSubTab === 'golden_card'
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-xs'
                      : 'text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Ayushman Golden Card Guide</span>
                </button>
              </div>

              {schemesSubTab !== 'golden_card' && (
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={schemeSearch}
                    onChange={(e) => setSchemeSearch(e.target.value)}
                    placeholder="Search scheme, code, or policy..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              )}
            </div>

            {/* Sub-tab A: Schemes */}
            {schemesSubTab === 'schemes' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {adminSchemes
                  .filter(s => !schemeSearch ||
                    (s.scheme_name || '').toLowerCase().includes(schemeSearch.toLowerCase()) ||
                    (s.scheme_code || '').toLowerCase().includes(schemeSearch.toLowerCase()) ||
                    (s.description || '').toLowerCase().includes(schemeSearch.toLowerCase())
                  )
                  .map((s) => {
                    const safeUrl = normalizePortalUrl(s.official_portal_url);
                    return (
                      <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                                s.authority_level === 'Central' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {s.authority_level} &bull; {s.state_name}
                              </span>
                              <span className="text-[11px] font-bold text-slate-500">{s.scheme_code}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleSchemeActive(s)}
                              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                                s.is_active
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              {s.is_active ? 'Active' : 'Hidden'}
                            </button>
                          </div>

                          <h3 className="font-black text-base text-slate-900">{s.scheme_name}</h3>
                          <p className="text-xs text-slate-600 line-clamp-2">{s.description}</p>

                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] space-y-1">
                            <p><strong className="text-slate-700">Benefits:</strong> {s.key_benefits}</p>
                            <p><strong className="text-slate-700">Helpline:</strong> <a href={`tel:${s.helpline_number}`} className="text-emerald-700 font-bold hover:underline">{s.helpline_number}</a></p>
                            <p className="truncate"><strong className="text-slate-700">Portal URL:</strong> <span className="text-sky-700">{safeUrl}</span></p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedDossier({ type: 'scheme', data: s, safeUrl })}
                              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-[11px] font-bold flex items-center gap-1"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>In-App Guide</span>
                            </button>
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1"
                            >
                              <span>Open Portal</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(safeUrl)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[11px] font-bold flex items-center gap-1"
                              title="Copy Portal Link"
                            >
                              {copiedUrl === safeUrl ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedUrl === safeUrl ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenEditScheme(s)}
                            className="px-2.5 py-1.5 text-purple-700 hover:bg-purple-50 rounded-xl text-[11px] font-bold flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Sub-tab B: Insurance Policies */}
            {schemesSubTab === 'insurance' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {adminInsurances
                  .filter(ins => !schemeSearch ||
                    (ins.policy_name || '').toLowerCase().includes(schemeSearch.toLowerCase()) ||
                    (ins.provider_name || '').toLowerCase().includes(schemeSearch.toLowerCase()) ||
                    (ins.key_benefits || '').toLowerCase().includes(schemeSearch.toLowerCase())
                  )
                  .map((ins) => {
                    const safeUrl = normalizePortalUrl(ins.official_link);
                    return (
                      <div key={ins.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">
                                {ins.policy_type}
                              </span>
                              <h3 className="font-black text-base text-slate-900 mt-1">{ins.policy_name}</h3>
                              <p className="text-[11px] text-slate-500">{ins.provider_name}</p>
                            </div>
                            <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl shrink-0">
                              {ins.coverage_amount}
                            </span>
                          </div>

                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] space-y-1">
                            <p><strong className="text-slate-700">Inclusions:</strong> {ins.key_benefits}</p>
                            <p><strong className="text-slate-700">Claim Steps:</strong> {ins.claim_process_steps}</p>
                            <p className="truncate"><strong className="text-slate-700">Regulatory URL:</strong> <span className="text-sky-700">{safeUrl}</span></p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedDossier({ type: 'insurance', data: ins, safeUrl })}
                              className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl text-[11px] font-bold flex items-center gap-1"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>In-App Claims Guide</span>
                            </button>
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1"
                            >
                              <span>Open Official Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(safeUrl)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[11px] font-bold flex items-center gap-1"
                            >
                              {copiedUrl === safeUrl ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedUrl === safeUrl ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditInsurance(ins)}
                              className="p-1.5 text-purple-700 hover:bg-purple-50 rounded-lg"
                              title="Edit Policy"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteInsurance(ins.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                              title="Delete Policy"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Sub-tab C: Golden Card Info Hub */}
            {schemesSubTab === 'golden_card' && goldenCardInfo && (
              <div className="space-y-5">
                <div className="bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 text-slate-950 rounded-3xl p-6 sm:p-8 shadow-lg">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/15 text-slate-950 text-[11px] font-black uppercase">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>PM-JAY + MJPJAY + Vaya Vandana 70+</span>
                      </span>
                      <h3 className="text-2xl font-black mt-2">{goldenCardInfo.title}</h3>
                      <p className="text-sm font-bold text-slate-900/90 mt-1">{goldenCardInfo.coverage_limit}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {goldenCardInfo.official_portals?.map((p, idx) => (
                        <a
                          key={idx}
                          href={normalizePortalUrl(p.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-slate-950 text-amber-300 hover:bg-slate-900 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                        >
                          <span>{p.label}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                    <h4 className="font-black text-sm text-slate-900">4-Step Golden Card Application &amp; e-KYC</h4>
                    <div className="space-y-2.5">
                      {goldenCardInfo.steps_to_apply?.map((st) => (
                        <div key={st.step} className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/70 text-xs">
                          <p className="font-bold text-amber-950">Step {st.step}: {st.title}</p>
                          <p className="text-slate-700 mt-0.5">{st.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                      <h4 className="font-black text-sm text-slate-900">Who Qualifies &amp; Required Documents</h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                        {goldenCardInfo.eligibility_groups?.map((g, i) => <li key={i}>{g}</li>)}
                      </ul>
                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-[11px] font-black uppercase text-slate-500 mb-1">Documents Needed</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
                          {goldenCardInfo.required_documents?.map((d, i) => <li key={i}>{d}</li>)}
                        </ul>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                      <h4 className="font-black text-sm text-slate-900">Empaneled Golden Card Desks (Sangli Region)</h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                        {goldenCardInfo.local_kiosk_desks?.map((desk, i) => <li key={i}>{desk}</li>)}
                      </ul>
                      <p className="text-xs font-bold text-emerald-700 pt-1">
                        Toll-Free Helplines: {goldenCardInfo.helplines?.join(' • ')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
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

      {/* In-App Official Dossier & Offline Portal Fallback Modal */}
      {selectedDossier && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wider">
                  {selectedDossier.type === 'scheme' ? 'Government Scheme Official Dossier' : 'Health Insurance Claim Guide'}
                </span>
                <h3 className="font-black text-base text-slate-900">
                  {selectedDossier.type === 'scheme' ? selectedDossier.data.scheme_name : selectedDossier.data.policy_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDossier(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              {selectedDossier.type === 'scheme' ? (
                <>
                  <p className="text-slate-700 leading-relaxed">{selectedDossier.data.description}</p>
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <h4 className="font-black text-emerald-900 mb-1">Coverage &amp; Key Benefits</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.key_benefits}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                    <h4 className="font-black text-sky-900 mb-1">Eligibility Criteria</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.eligibility_criteria}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <h4 className="font-black text-amber-900 mb-1">Required Documents &amp; Desk Procedure</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.required_documents}</p>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-bold text-slate-700">Provider: {selectedDossier.data.provider_name} &bull; Cover: {selectedDossier.data.coverage_amount}</p>
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <h4 className="font-black text-emerald-900 mb-1">Key Inclusions</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.key_benefits}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
                    <h4 className="font-black text-rose-900 mb-1">Common Exclusions</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.common_exclusions}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                    <h4 className="font-black text-sky-900 mb-1">Step-by-Step Cashless &amp; Reimbursement Claim</h4>
                    <p className="text-slate-700 leading-relaxed">{selectedDossier.data.claim_process_steps}</p>
                  </div>
                </>
              )}

              <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">Official Portal &amp; Fallback Access</p>
                <p className="text-[11px] text-slate-600">
                  Direct Link: <span className="font-mono text-sky-700 break-all">{selectedDossier.safeUrl}</span>
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={selectedDossier.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl inline-flex items-center gap-1.5"
                  >
                    <span>Open External Government Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(selectedDossier.safeUrl)}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold rounded-xl inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedUrl === selectedDossier.safeUrl ? 'URL Copied!' : 'Copy URL'}</span>
                  </button>
                  {selectedDossier.type === 'scheme' && selectedDossier.data.helpline_number && (
                    <a
                      href={`tel:${selectedDossier.data.helpline_number}`}
                      className="px-3.5 py-2 bg-amber-100 text-amber-900 font-bold rounded-xl inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call {selectedDossier.data.helpline_number}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Government Scheme Modal */}
      {schemeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveScheme} className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-base text-slate-900">{editingSchemeId ? 'Edit Government Scheme' : 'Add Government Scheme'}</h3>
              <button type="button" onClick={() => setSchemeModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Scheme Name</label>
                <input type="text" required value={schemeForm.scheme_name} onChange={(e) => setSchemeForm({ ...schemeForm, scheme_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Scheme Code</label>
                <input type="text" required placeholder="e.g. PMJAY-STATE" value={schemeForm.scheme_code} onChange={(e) => setSchemeForm({ ...schemeForm, scheme_code: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Authority</label>
                <select value={schemeForm.authority_level} onChange={(e) => setSchemeForm({ ...schemeForm, authority_level: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Central">Central</option>
                  <option value="State">State</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Official Portal URL</label>
                <input type="text" required value={schemeForm.official_portal_url} onChange={(e) => setSchemeForm({ ...schemeForm, official_portal_url: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Helpline Number</label>
                <input type="text" value={schemeForm.helpline_number} onChange={(e) => setSchemeForm({ ...schemeForm, helpline_number: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea rows={2} required value={schemeForm.description} onChange={(e) => setSchemeForm({ ...schemeForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Key Benefits &amp; Coverage</label>
                <textarea rows={2} required value={schemeForm.key_benefits} onChange={(e) => setSchemeForm({ ...schemeForm, key_benefits: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Eligibility Criteria</label>
                <textarea rows={2} required value={schemeForm.eligibility_criteria} onChange={(e) => setSchemeForm({ ...schemeForm, eligibility_criteria: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Required Documents</label>
                <input type="text" required value={schemeForm.required_documents} onChange={(e) => setSchemeForm({ ...schemeForm, required_documents: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSchemeModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-700">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold">Save Scheme</button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Insurance Modal */}
      {insuranceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveInsurance} className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-base text-slate-900">{editingInsuranceId ? 'Edit Insurance Guide' : 'Add Insurance Policy Guide'}</h3>
              <button type="button" onClick={() => setInsuranceModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Policy Name</label>
                <input type="text" required value={insuranceForm.policy_name} onChange={(e) => setInsuranceForm({ ...insuranceForm, policy_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Provider / Authority</label>
                <input type="text" required value={insuranceForm.provider_name} onChange={(e) => setInsuranceForm({ ...insuranceForm, provider_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Coverage Amount</label>
                <input type="text" required value={insuranceForm.coverage_amount} onChange={(e) => setInsuranceForm({ ...insuranceForm, coverage_amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Official Regulatory / Policy URL</label>
                <input type="text" required value={insuranceForm.official_link} onChange={(e) => setInsuranceForm({ ...insuranceForm, official_link: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Key Benefits</label>
                <textarea rows={2} required value={insuranceForm.key_benefits} onChange={(e) => setInsuranceForm({ ...insuranceForm, key_benefits: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Common Exclusions</label>
                <textarea rows={2} required value={insuranceForm.common_exclusions} onChange={(e) => setInsuranceForm({ ...insuranceForm, common_exclusions: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Claim Process Steps</label>
                <textarea rows={2} required value={insuranceForm.claim_process_steps} onChange={(e) => setInsuranceForm({ ...insuranceForm, claim_process_steps: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setInsuranceModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-slate-700">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold">Save Policy</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
