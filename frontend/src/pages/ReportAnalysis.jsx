import React, { useState, useEffect } from 'react';
import { useLocation, useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText, Activity, AlertTriangle, AlertCircle, CheckCircle2,
  Stethoscope, Volume2, VolumeX, Printer, ArrowRight, ArrowLeft,
  Calendar, Layers, ShieldAlert, Sparkles, ExternalLink, RefreshCw,
  Phone, MapPin, Eye, HeartPulse, User, Clock, Info, Droplet
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../utils/api';

export default function ReportAnalysis() {
  const location = useLocation();
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { token } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedBioCategory, setSelectedBioCategory] = useState('all');

  useEffect(() => {
    // 1. Try route state
    if (location.state && location.state.report) {
      setReport(location.state.report);
      setLoading(false);
      return;
    }

    // 2. Try reportId from backend if numeric
    if (reportId && reportId !== 'current' && reportId !== 'demo' && !isNaN(reportId)) {
      fetchReportById(reportId);
      return;
    }

    // 3. Try sessionStorage cached report
    const cached = sessionStorage.getItem('current_analyzed_report');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setReport(parsed);
        setLoading(false);
        return;
      } catch (e) {
        console.warn('Failed parsing cached report:', e);
      }
    }

    // 4. Default fallback: load pneumonia demo scenario
    loadDefaultDemo();
  }, [reportId]);

  const fetchReportById = async (id) => {
    setLoading(true);
    try {
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(apiUrl(`/api/reports/${id}`), { headers });
      if (!res.ok) throw new Error('Report not found');
      const data = await res.json();
      setReport(data.report);
    } catch (err) {
      console.warn('Error fetching report, fallback to demo:', err);
      loadDefaultDemo();
    } finally {
      setLoading(false);
    }
  };

  const loadDefaultDemo = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/reports/analyze-scenario/xray_pneumonia'), { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
      }
    } catch (err) {
      setErrorMsg('Failed to load report analysis.');
    } finally {
      setLoading(false);
    }
  };

  // Text-to-Speech audio reader
  const toggleTTS = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!report) return;

    let textToSpeak = '';
    const multSummary = report.multilingual_summary || report.analysis_json?.multilingual_summary;
    if (multSummary) {
      textToSpeak = multSummary[language] || multSummary.en;
    } else {
      textToSpeak = report.summary || 'Medical analysis report ready.';
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    if (language === 'hi') utterance.lang = 'hi-IN';
    else if (language === 'mr') utterance.lang = 'mr-IN';
    else utterance.lang = 'en-US';

    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md text-center max-w-sm w-full space-y-4">
          <RefreshCw className="w-10 h-10 text-sky-600 animate-spin mx-auto" />
          <h3 className="font-bold text-slate-800">Generating Clinical Analysis...</h3>
          <p className="text-xs text-slate-500">Evaluating observations, organ impact, and severity grading.</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-md text-center max-w-md w-full space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">No Report Selected</h2>
          <p className="text-xs text-slate-500">Please upload a medical report or choose from the demo scenarios.</p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs"
          >
            <span>Go to Upload Report</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Extract structured fields safely
  let analysisData = {};
  try {
    if (report && typeof report.analysis === 'string') {
      analysisData = JSON.parse(report.analysis);
    } else if (report && report.analysis && typeof report.analysis === 'object') {
      analysisData = report.analysis;
    } else if (report && report.analysis_json) {
      analysisData = typeof report.analysis_json === 'string' ? JSON.parse(report.analysis_json) : report.analysis_json;
    }
  } catch (err) {
    console.warn('Failed to parse analysis data:', err);
    analysisData = {};
  }
  if (!analysisData || typeof analysisData !== 'object') {
    analysisData = {};
  }
  const severity = report.severity || analysisData.severity || 'Moderate';
  const affectedOrgan = report.affected_organ || analysisData.affected_organ || analysisData.recommended_organ_3d || 'lungs';
  const conditionName = report.condition_name || analysisData.condition_name || report.title || 'Clinical Observation';
  const specialist = report.specialist_recommended || analysisData.specialist_recommended || 'General Physician';
  const specialistQual = analysisData.specialist_qualification || report.specialist_qualification || '';
  const specialistReason = analysisData.specialist_reason || report.specialist_reason || '';
  const urgency = report.urgency || analysisData.urgency || analysisData.recommendation || '';
  const modality = report.modality || report.report_type || analysisData.modality_display || 'Medical Report';
  const primaryFinding = report.primary_finding || analysisData.primary_finding || report.summary || '';
  const rawObs = analysisData.pathological_details || report.pathological_details || analysisData.key_observations || [];
  const observationsList = Array.isArray(rawObs) ? rawObs : [];

  const isCritical = severity.toLowerCase() === 'critical';
  const isSevere = severity.toLowerCase() === 'severe';
  const isModerate = severity.toLowerCase() === 'moderate';
  const isMild = severity.toLowerCase() === 'mild';

  // Severity styles
  const severityBadgeClass = isCritical
    ? 'bg-rose-100 text-rose-800 border-rose-300'
    : isSevere
    ? 'bg-orange-100 text-orange-800 border-orange-300'
    : isModerate
    ? 'bg-amber-100 text-amber-800 border-amber-300'
    : isMild
    ? 'bg-blue-100 text-blue-800 border-blue-300'
    : 'bg-emerald-100 text-emerald-800 border-emerald-300';

  const multSummary = report.multilingual_summary || analysisData.simple_explanation || analysisData.multilingual_summary || {};
  const currentSummary = multSummary[language] || multSummary.en || report.summary || primaryFinding || 'Analysis complete.';

  // Biomarkers (if blood test)
  const parameters = analysisData.parameters || report.parameters || [];
  const hasBiomarkers = Array.isArray(parameters) && parameters.length > 0;

  // Filter biomarkers
  const filteredParameters = hasBiomarkers ? parameters.filter(param => {
    if (selectedBioCategory === 'all') return true;
    return param.category === selectedBioCategory;
  }) : [];

  const uniqueCategories = ['all', ...new Set(parameters.map(p => p.category).filter(Boolean))];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation & Actions Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/upload"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Upload Another Report</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTTS}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                isSpeaking
                  ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              } shadow-2xs`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
              <span>{isSpeaking ? 'Stop Audio' : 'Listen Explanation'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shadow-2xs"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Print Summary</span>
            </button>
          </div>
        </div>

        {/* Severity Banner */}
        <div
          className={`rounded-3xl p-6 border transition-all shadow-sm ${
            isCritical
              ? 'bg-rose-50/90 border-rose-200 text-rose-950'
              : isSevere
              ? 'bg-orange-50/90 border-orange-200 text-orange-950'
              : isModerate
              ? 'bg-amber-50/90 border-amber-200 text-amber-950'
              : isMild
              ? 'bg-blue-50/90 border-blue-200 text-blue-950'
              : 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${
                  isCritical
                    ? 'bg-rose-600 text-white animate-bounce'
                    : isSevere
                    ? 'bg-orange-600 text-white'
                    : isModerate
                    ? 'bg-amber-500 text-white'
                    : 'bg-sky-600 text-white'
                }`}
              >
                {isCritical || isSevere ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : (
                  <Activity className="w-6 h-6" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${severityBadgeClass}`}>
                    Severity: {severity}
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    Modality: {modality}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                  {conditionName}
                </h1>
                <p className="text-xs sm:text-sm mt-0.5 opacity-90">
                  {isCritical
                    ? '🚨 Immediate Emergency Medical Attention Required! Do not delay.'
                    : isSevere
                    ? '⚠️ Significant clinical abnormality detected. Prompt specialist consultation recommended.'
                    : isModerate
                    ? 'ℹ️ Moderate pathological findings detected requiring clinical correlation and management.'
                    : 'Standard physiological evaluation completed.'}
                </p>
              </div>
            </div>

            {/* Emergency 108 Hotline Button if Critical */}
            {isCritical && (
              <div className="shrink-0 flex items-center gap-2">
                <a
                  href="tel:108"
                  className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm flex items-center gap-2 shadow-lg shadow-rose-600/40 transition-transform hover:scale-105"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Ambulance (108)</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* 4-Core Connection Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: 3D Human Anatomy */}
          <Link
            to={`/anatomy?organ=${encodeURIComponent(affectedOrgan)}&condition=${encodeURIComponent(conditionName)}&severity=${encodeURIComponent(severity)}`}
            className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                Interactive 3D
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors mt-0.5">
                Inspect ({affectedOrgan.toUpperCase()}) in 3D
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Rotate 360°, inspect skeletal/muscular layers, and see pathology localization.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-sky-600">
              <span>Open 3D Anatomy</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Find Recommended Doctor */}
          <Link
            to={`/doctors?specialization=${encodeURIComponent(specialist)}&affected_organ=${encodeURIComponent(affectedOrgan)}&severity=${encodeURIComponent(severity)}`}
            className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-teal-400 hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Stethoscope className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                Tasgaon / Budhgaon / Sangli
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors mt-0.5">
                Consult {specialist}
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Browse verified specialists in Sangli District with Google Maps routes & instant booking.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-teal-600">
              <span>View Doctors</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Blood Stock & Donors */}
          <Link
            to={`/blood-finder?condition=${encodeURIComponent(conditionName)}`}
            className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-rose-400 hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Droplet className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                Blood Stock & Donors
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-rose-700 transition-colors mt-0.5">
                Blood Stock Finder
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Check live blood banks in Tasgaon, Budhgaon, Sangli and evaluate parent ABO compatibility.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-rose-600">
              <span>Find Blood Units</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: Disease Information */}
          <Link
            to={`/disease-info?condition=${encodeURIComponent(conditionName)}&organ=${encodeURIComponent(affectedOrgan)}`}
            className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-purple-400 hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                Medical Encyclopedia
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors mt-0.5">
                Understand Condition
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                Learn symptoms, causes, lifestyle factors, and questions to ask your clinician.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-purple-600">
              <span>Read Guide</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Detailed Findings & Multilingual Explanation */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-600" />
                <span>Patient-Friendly Findings & Explanation</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Written in clear, simple language without unnecessary medical jargon.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Language:
              </span>
              <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 uppercase">
                {language === 'mr' ? 'मराठी' : language === 'hi' ? 'हिन्दी' : 'English'}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800 leading-relaxed">
            {currentSummary}
          </div>

          {/* Multilingual Pills if available */}
          {multSummary.hi && language !== 'hi' && (
            <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-100 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-700">हिन्दी अनुवाद: </span>
              <span>{multSummary.hi}</span>
            </div>
          )}
          {multSummary.mr && language !== 'mr' && (
            <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-100 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-700">मराठी सारांश: </span>
              <span>{multSummary.mr}</span>
            </div>
          )}
        </div>

        {/* Clinical Observations / Imaging Key Findings */}
        {(primaryFinding || observationsList.length > 0 || urgency) && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-600" />
              <span>Diagnostic Observations & Clinical Impression</span>
            </h3>

            {primaryFinding && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm">
                <span className="font-bold text-slate-900 block mb-1">Primary Finding:</span>
                <span>{primaryFinding}</span>
              </div>
            )}

            {observationsList.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {observationsList.map((obs, idx) => {
                  if (typeof obs === 'object' && obs !== null) {
                    const statusColor =
                      obs.status === 'Abnormal' || obs.status === 'Critical'
                        ? 'bg-rose-100 text-rose-800'
                        : obs.status === 'Mild'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800';

                    return (
                      <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">{obs.region || 'Anatomical Structure'}</span>
                          {obs.status && (
                            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${statusColor}`}>
                              {obs.status}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{obs.finding || JSON.stringify(obs)}</p>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-700">{obs}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {specialistReason && (
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-xs sm:text-sm text-teal-950 flex items-start gap-2.5">
                <Stethoscope className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Specialist Evaluation Rationale ({specialistQual}): </span>
                  <span>{specialistReason}</span>
                </div>
              </div>
            )}

            {urgency && (
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-sky-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Next Recommended Clinical Protocol: </span>
                  <span>{urgency}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Biomarkers Table (If Blood Test / Pathology) */}
        {hasBiomarkers && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sky-600" />
                  <span>Biomarker Analysis & Reference Ranges ({parameters.length} Parameters)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Extracted with optical character recognition and calibrated against standard Indian ICMR reference ranges.
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {uniqueCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedBioCategory(cat)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      selectedBioCategory === cat
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px]">
                    <th className="py-3 px-3">Biomarker</th>
                    <th className="py-3 px-3">Measured Value</th>
                    <th className="py-3 px-3">Reference Range</th>
                    <th className="py-3 px-3">Clinical Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredParameters.map((param, i) => {
                    const isHigh = param.status === 'High' || param.status === 'Critical High';
                    const isLow = param.status === 'Low' || param.status === 'Critical Low';
                    const isNormal = param.status === 'Normal';

                    return (
                      <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3">
                          <span className="font-bold text-slate-900 block">{param.name}</span>
                          {param.category && (
                            <span className="text-[10px] text-slate-400 capitalize">{param.category}</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-800">
                          {param.value} {param.unit}
                        </td>
                        <td className="py-3 px-3 text-slate-500 text-xs">
                          {param.reference_range || 'Normal Range'} {param.unit}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              isHigh
                                ? 'bg-orange-100 text-orange-800'
                                : isLow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {param.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Medical Disclaimer */}
        <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-center text-xs text-slate-500">
          This report analysis is generated using machine vision and clinical natural language algorithms.
          It is designed for healthcare navigation, education, and patient empowerment. Never alter or discontinue prescribed
          medication without consulting your certified medical practitioner.
        </div>
      </div>
    </div>
  );
}
