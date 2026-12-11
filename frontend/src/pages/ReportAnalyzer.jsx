import React, { useState, useEffect } from 'react';
import { useLocation, useParams, Link, useNavigate } from 'react-router-dom';
import {
  Upload, FileText, CheckCircle2, AlertTriangle, AlertCircle,
  FileCheck, ShieldAlert, Sparkles, RefreshCw, Info, ArrowUpRight,
  ArrowDownRight, Eye, Volume2, VolumeX, Printer, Sliders,
  Stethoscope, HeartPulse, Clipboard, ChevronRight, Activity, X,
  MapPin, Star, Calendar, Clock, Phone, Award, Navigation
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { translateTerm } from '../utils/localizeContent';
import { apiUrl } from '../utils/api';
import { uploadFileToStorage, db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import MedicalRecord3DVisualizer, { getRecommendedProcedure } from '../components/MedicalRecord3DVisualizer';
import Anatomy3DCanvas from '../components/Anatomy3DCanvas';

const EMPTY_MANUAL_FORM = {
  hemoglobin: '',
  glucose_fasting: '',
  glucose_pp: '',
  cholesterol: '',
  triglycerides: '',
  ldl: '',
  hdl: '',
  creatinine: '',
  blood_urea: '',
  sgpt: '',
  sgot: '',
  calcium: '',
  alkaline_phosphatase: '',
  vitamin_d: '',
  tsh: '',
  platelets: '',
  wbc: ''
};

export default function ReportAnalyzer() {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload', 'manual', 'paste'
  const [selectedFile, setSelectedFile] = useState(null);
  const [reportTitle, setReportTitle] = useState('');
  const [uploadModality, setUploadModality] = useState('');
  const [uploadBonePart, setUploadBonePart] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [firebaseUploadInfo, setFirebaseUploadInfo] = useState(null);
  const [firestoreDocInfo, setFirestoreDocInfo] = useState(null);
  const [firebaseNotice, setFirebaseNotice] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [show3DVisualizer, setShow3DVisualizer] = useState(true);
  const [visualizerType, setVisualizerType] = useState('organs'); // 'organs' or 'procedure'
  const [highlightedOrgan, setHighlightedOrgan] = useState('general');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Structured manual entry fields for realistic, natural patient reporting
  const [manualForm, setManualForm] = useState(EMPTY_MANUAL_FORM);

  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [showQuickEntryWithFile, setShowQuickEntryWithFile] = useState(false);

  // Severity-based doctor suggestion & inline booking state
  const [suggestedDoctors, setSuggestedDoctors] = useState([]);
  const [severityTriage, setSeverityTriage] = useState(null);
  const [emergencyNotice, setEmergencyNotice] = useState(null);
  const [doctorLocationFilter, setDoctorLocationFilter] = useState('');
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingSymptoms, setBookingSymptoms] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  const { language, t, tr } = useLanguage();
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Strip '#' symbols and raw markdown tags for clean plain text display
  const stripMarkdownMarkers = (txt) => {
    if (typeof txt !== 'string') return txt || '';
    return txt.replace(/#/g, '').replace(/\*\*(.*?)\*\*/g, '$1').trim();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMsg('');
      // Clear stale lab values when choosing a new document so imaging scans aren't overridden
      setManualForm(EMPTY_MANUAL_FORM);
      setReportTitle(file.name.replace(/\.[^/.]+$/, ''));
      if (file.type && file.type.startsWith('image/')) {
        const previewUrl = URL.createObjectURL(file);
        setImagePreviewUrl(previewUrl);
        setShowQuickEntryWithFile(false);
      } else {
        setImagePreviewUrl(null);
        setShowQuickEntryWithFile(false);
      }
    }
  };

  // Helper to trigger 3D anatomy view on the primary affected organ and auto-open issues view
  const syncAnatomyWithResult = (reportData) => {
    if (!reportData) return;
    const rawOrgan = reportData.affected_organ || reportData.recommended_organ_3d;
    const organ = (rawOrgan && rawOrgan !== 'general')
      ? rawOrgan
      : (reportData.modality === 'xray' ? 'bones' : 'general');
    setHighlightedOrgan(organ);
    setShow3DVisualizer(true);
    setVisualizerType('organs');
    const hasProblem = Boolean(
      (reportData.severity && !['normal', 'verification needed'].includes(reportData.severity.toLowerCase())) ||
      (Array.isArray(reportData.parameters) && reportData.parameters.some(p => p.status !== 'Normal'))
    );
    setTimeout(() => {
      const targetId = hasProblem ? 'anatomy-3d-section' : 'analysis-results-section';
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
  };

  const location = useLocation();
  const { reportId } = useParams();

  // Load report from navigation state, route parameter, or session storage if available
  useEffect(() => {
    if (location.state && location.state.report) {
      setAnalysisResult(location.state.report);
      syncAnatomyWithResult(location.state.report);
      return;
    }
    if (reportId && !isNaN(reportId)) {
      fetch(apiUrl(`/api/reports/${reportId}`), {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
        .then(res => res.json())
        .then(data => {
          if (data.report) {
            setAnalysisResult(data.report);
            syncAnatomyWithResult(data.report);
          }
        })
        .catch(console.error);
      return;
    }
    const cached = sessionStorage.getItem('current_analyzed_report');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed) {
          setAnalysisResult(parsed);
          syncAnatomyWithResult(parsed);
        }
      } catch (e) {}
    }
  }, [location.state, reportId]);

  // Fetch or sync severity-matched doctors whenever analysisResult or regional filter changes
  useEffect(() => {
    if (!analysisResult) {
      setSuggestedDoctors([]);
      setSeverityTriage(null);
      setEmergencyNotice(null);
      return;
    }

    if (!doctorLocationFilter && Array.isArray(analysisResult.suggested_doctors) && analysisResult.suggested_doctors.length > 0) {
      setSuggestedDoctors(analysisResult.suggested_doctors);
      setSeverityTriage(analysisResult.severity_triage || null);
      setEmergencyNotice(analysisResult.emergency_notice || null);
      return;
    }

    const params = new URLSearchParams();
    if (analysisResult.severity) params.set('severity', analysisResult.severity);
    if (analysisResult.affected_organ) params.set('affected_organ', analysisResult.affected_organ);
    if (analysisResult.specialist_recommended) params.set('specialization', analysisResult.specialist_recommended);
    if (analysisResult.condition_name) params.set('condition', analysisResult.condition_name);
    if (doctorLocationFilter) params.set('location', doctorLocationFilter);
    params.set('limit', '4');

    setLoadingDoctors(true);
    fetch(apiUrl(`/api/doctors/recommend?${params.toString()}`))
      .then(res => res.json())
      .then(data => {
        setSuggestedDoctors(data.doctors || []);
        setSeverityTriage(data.severity_triage || analysisResult.severity_triage || null);
        setEmergencyNotice(data.emergency_notice || analysisResult.emergency_notice || null);
      })
      .catch(err => console.error('Doctor recommendation fetch error:', err))
      .finally(() => setLoadingDoctors(false));
  }, [analysisResult, doctorLocationFilter]);

  const handleOpenQuickBook = (doctor) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setBookingDoctor(doctor);
    setSelectedSlot(doctor.available_time_slots?.[0] || '10:00 AM');
    const sevText = analysisResult?.severity ? `[Severity: ${analysisResult.severity}] ` : '';
    const condText = analysisResult?.condition_name || 'Medical report review';
    setBookingSymptoms(`${sevText}${condText}`);
    setBookingSuccess(null);
    setBookingError('');
  };

  const handleConfirmQuickBook = async (e) => {
    e.preventDefault();
    if (!bookingDoctor || !bookingDate || !selectedSlot) return;

    setIsSubmittingBooking(true);
    setBookingError('');
    try {
      const res = await fetch(apiUrl('/api/appointments'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctor_id: bookingDoctor.id,
          appointment_date: bookingDate,
          time_slot: selectedSlot,
          symptoms_description: bookingSymptoms
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to book appointment');
      }
      setBookingSuccess(data.appointment);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleClearAnalysis = () => {
    setAnalysisResult(null);
    setSuggestedDoctors([]);
    setSeverityTriage(null);
    setEmergencyNotice(null);
    setDoctorLocationFilter('');
    sessionStorage.removeItem('current_analyzed_report');
    setSelectedFile(null);
    setImagePreviewUrl(null);
    setUploadModality('');
    setUploadBonePart('');
    setPastedText('');
    setErrorMsg('');
  };

  // File Upload & OCR Analysis
  const handleUploadAndAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a PDF or image file first.');
      return;
    }

    const startTime = performance.now();
    setIsAnalyzing(true);
    setErrorMsg('');
    setUploadStatusText('Extracting biomarkers & analyzing reference ranges with fast OCR...');
    setFirebaseUploadInfo(null);
    setFirestoreDocInfo(null);
    setFirebaseNotice('');

    // Prepare upload payload immediately - 0ms delay
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', reportTitle || selectedFile.name);
    formData.append('report_type', uploadModality || 'Medical Report');
    if (uploadModality) {
      formData.append('modality', uploadModality);
    }
    if (uploadBonePart) {
      formData.append('bone_part', uploadBonePart);
    }

    // Only pass manual blood biomarkers if user did not specify an imaging scan (X-ray/MRI/CT/USG/ECG)
    const isImagingSelection = ['xray', 'mri', 'ct_scan', 'ultrasound', 'ecg'].includes(uploadModality);
    const activeValues = Object.fromEntries(
      Object.entries(manualForm).filter(([_, v]) => v !== '' && v !== null)
    );
    if (!isImagingSelection && Object.keys(activeValues).length > 0) {
      formData.append('manual_data', JSON.stringify(activeValues));
    }

    // Fire-and-forget Firebase Cloud backup in the background without blocking OCR analysis
    (async () => {
      try {
        const fbData = await uploadFileToStorage(selectedFile);
        setFirebaseUploadInfo(fbData);
      } catch (fbErr) {
        console.warn('Firebase Storage background notice:', fbErr.message);
        try {
          if (selectedFile.size < 800 * 1024) {
            const reader = new FileReader();
            reader.onload = async () => {
              try {
                const docRef = await addDoc(collection(db, 'patient_reports_data'), {
                  title: reportTitle || selectedFile.name,
                  fileName: selectedFile.name,
                  fileSize: selectedFile.size,
                  fileType: selectedFile.type,
                  imageData: reader.result,
                  createdAt: serverTimestamp()
                });
                setFirestoreDocInfo({
                  id: docRef.id,
                  collection: 'patient_reports_data',
                  fileName: selectedFile.name
                });
              } catch (_) {}
            };
            reader.readAsDataURL(selectedFile);
          }
        } catch (_) {}
      }
    })();

    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(apiUrl('/api/reports/upload'), {
        method: 'POST',
        headers: headers,
        body: formData
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Analysis failed. Please check the document format.');
      }

      const data = await res.json();
      const elapsedSec = ((performance.now() - startTime) / 1000).toFixed(1);
      if (data.report) {
        data.report.upload_elapsed_sec = elapsedSec;
      }
      setAnalysisResult(data.report);
      try { sessionStorage.setItem('current_analyzed_report', JSON.stringify(data.report)); } catch (e) {}
      syncAnatomyWithResult(data.report);
    } catch (err) {
      console.error('Report upload analysis error:', err);
      setErrorMsg(err.message || 'Failed to process report. Please ensure file is valid or try entering values manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Submit Pasted Report Text
  const handlePastedTextSubmit = async (e) => {
    e.preventDefault();
    if (!pastedText.trim()) {
      setErrorMsg('Please paste text from your lab report.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');
    setUploadStatusText('Analyzing report text and evaluating clinical intervals...');

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(apiUrl('/api/reports/analyze'), {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          title: reportTitle || 'Clinical Report Text Analysis',
          text: pastedText
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Text analysis failed.');
      }

      const data = await res.json();
      setAnalysisResult(data.report);
      try { sessionStorage.setItem('current_analyzed_report', JSON.stringify(data.report)); } catch (e) {}
      syncAnatomyWithResult(data.report);
    } catch (err) {
      console.error('Pasted text analysis error:', err);
      setErrorMsg(err.message || 'Could not analyze pasted text. Please verify formatting.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Submit Manual Form Entry with 100% precision
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const activeValues = Object.fromEntries(
      Object.entries(manualForm).filter(([_, v]) => v !== '' && v !== null)
    );

    if (Object.keys(activeValues).length === 0) {
      setErrorMsg('Please enter at least one biomarker value to analyze.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');
    setUploadStatusText('Evaluating entered biomarkers with clinical reference intervals...');

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(apiUrl('/api/reports/analyze'), {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          title: reportTitle || 'Direct Biomarker Panel Evaluation',
          manual_data: activeValues
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Biomarker analysis failed.');
      }

      const data = await res.json();
      setAnalysisResult(data.report);
      try { sessionStorage.setItem('current_analyzed_report', JSON.stringify(data.report)); } catch (e) {}
      syncAnatomyWithResult(data.report);
    } catch (err) {
      console.error('Manual biomarker analysis error:', err);
      setErrorMsg(err.message || 'Could not evaluate entered biomarkers.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Text to speech explainer
  const toggleTTS = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const comp = analysisResult?.comprehensive_explanation?.[language] || analysisResult?.comprehensive_explanation?.en;
    let summaryText = '';
    if (comp) {
      summaryText = `${analysisResult.condition_name}. ${comp.organ_analogy || ''}. ${comp.what_happened || ''}`;
    } else if (analysisResult?.simple_explanation) {
      summaryText = typeof analysisResult.simple_explanation === 'object'
        ? (analysisResult.simple_explanation[language] || analysisResult.simple_explanation.en)
        : analysisResult.simple_explanation;
    } else {
      summaryText = analysisResult?.multilingual_summary?.[language] || analysisResult?.multilingual_summary?.en || '';
    }

    // Clean up markdown formatting for speech synthesis
    summaryText = summaryText.replace(/[#*`•_]/g, '').trim();

    if (!summaryText) return;

    const utterance = new SpeechSynthesisUtterance(summaryText);
    if (language === 'hi') utterance.lang = 'hi-IN';
    else if (language === 'mr') utterance.lang = 'mr-IN';
    else utterance.lang = 'en-US';

    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Compute overall Health Index Score (0 - 100)
  const calculateHealthScore = () => {
    if (!analysisResult || !analysisResult.parameters || analysisResult.parameters.length === 0) return 85;
    const total = analysisResult.parameters.length;
    const abnormal = analysisResult.parameters.filter(p => p.status !== 'Normal').length;
    const score = Math.max(30, Math.round(100 - (abnormal / total) * 55));
    return score;
  };

  const healthScore = calculateHealthScore();

  // Filter parameters by selected category
  const filteredParameters = analysisResult?.parameters ? analysisResult.parameters.filter(param => {
    if (selectedCategory === 'all') return true;
    return param.category === selectedCategory;
  }) : [];

  // Focus specific organ in 3D visualizer
  const handleInspectOrganIn3D = (organCode, param = null) => {
    const targetOrgan = organCode || 'general';
    setHighlightedOrgan(targetOrgan);
    setShow3DVisualizer(true);
    const element = document.getElementById('anatomy-3d-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Build active pathology object for 3D canvas
  const primaryOrgan = (highlightedOrgan && highlightedOrgan !== 'general')
    ? highlightedOrgan
    : (analysisResult?.affected_organ || (analysisResult?.modality === 'xray' ? 'bones' : 'general'));
  const organAbnormalParams = analysisResult?.parameters?.filter(
    p => p.associated_organ === primaryOrgan && p.status !== 'Normal'
  ) || [];

  const organNamesMap = {
    bones: { en: 'Skeletal Bones & Joints', hi: 'कंकाल व हड्डियां', mr: 'हाडे व सांगाडा', icon: '🦴' },
    kidneys: { en: 'Renal Kidneys', hi: 'गुर्दे (किडनी)', mr: 'मूत्रपिंड (किडनी)', icon: '🟣' },
    liver: { en: 'Hepatic Liver', hi: 'यकृत (लिवर)', mr: 'यकृत (लिव्हर)', icon: '🟤' },
    pancreas: { en: 'Pancreas (Endocrine)', hi: 'अग्न्याशय (पैंक्रियाज)', mr: 'स्वादुपिंड (इन्सुलिन)', icon: '🩸' },
    heart: { en: 'Cardiovascular Heart', hi: 'हृदय व रक्तवाहिनियां', mr: 'हृदय व रक्तवाहिन्या', icon: '❤️' },
    lungs: { en: 'Respiratory Lungs', hi: 'श्वसन तंत्र (फेफड़े)', mr: 'फुफ्फुसे', icon: '🫁' },
    brain: { en: 'Neurological Brain', hi: 'मस्तिष्क व नर्वस सिस्टम', mr: 'मेंदू व मज्जासंस्था', icon: '🧠' },
    stomach: { en: 'Gastric Stomach', hi: 'आमाशय (पेट)', mr: 'जठर (पोट)', icon: '🟢' },
    intestines: { en: 'Intestines & Colon', hi: 'आंतें', mr: 'आतडे', icon: '🪱' },
    general: { en: 'Full Body / Clinical Review', hi: 'सामान्य शारीरिक जांच', mr: 'संपूर्ण शरीर / वैद्यकीय तपासणी', icon: '🩺' }
  };

  const activeOrganInfo = organNamesMap[primaryOrgan] || { en: primaryOrgan, hi: primaryOrgan, mr: primaryOrgan, icon: '🫀' };

  const activePathologyData = {
    condition_name: analysisResult?.condition_name || (organAbnormalParams.length > 0 ? `${organAbnormalParams[0].name} Variance` : 'Clinical Finding'),
    affected_organ: primaryOrgan,
    organ_display: analysisResult?.organ_display,
    bone_part: analysisResult?.bone_part,
    severity: analysisResult?.severity || (organAbnormalParams.length > 0 ? 'Moderate' : 'Normal'),
    simple_explanation: analysisResult?.simple_explanation || analysisResult?.multilingual_summary,
    specialist_recommended: analysisResult?.specialist_recommended || 'General Physician',
    primary_finding: analysisResult?.primary_finding,
    parameters: organAbnormalParams,
    pathological_details: analysisResult?.pathological_details || []
  };

  // Find all distinct organs with abnormalities in the current report
  const distinctAffectedOrgans = Array.from(
    new Set(analysisResult?.parameters?.filter(p => p.status !== 'Normal').map(p => p.associated_organ) || [])
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold mb-2">
              <FileCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Smart Medical OCR & 3D Anatomical Twin</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('report_title')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              {t('report_subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {analysisResult && (
              <button
                type="button"
                onClick={handleClearAnalysis}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all"
              >
                <RefreshCw className="w-4 h-4 text-slate-600" />
                <span>Upload New Report</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Print Summary</span>
            </button>
          </div>
        </div>

        {/* NATURAL INPUT SYSTEM: Tab Navigation (File Upload | Manual Biomarkers | Paste Report Text) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                <span>{tr('Analyze Your Diagnostic Health Report', 'अपनी मेडिकल जांच रिपोर्ट का विश्लेषण करें', 'तुमच्या वैद्यकीय अहवालाचे विश्लेषण करा')}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {tr('Upload your pathology lab report, paste extracted text, or enter specific test values directly.', 'अपनी लैब रिपोर्ट या एक्स-रे अपलोड करें, टेक्स्ट पेस्ट करें या सीधे मान दर्ज करें।', 'तुमचा लॅब अहवाल किंवा एक्स-रे अपलोड करा, मजकूर पेस्ट करा किंवा थेट मूल्ये भरा.')}
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{tr('Upload File', 'फ़ाइल अपलोड', 'फाईल अपलोड')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{tr('Manual Entry', 'मान दर्ज करें', 'स्वतः नोंद')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('paste')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'paste' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span>{tr('Paste Text', 'टेक्स्ट पेस्ट', 'मजकूर पेस्ट')}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: File Upload Form */}
          {activeTab === 'upload' && (
            <form onSubmit={handleUploadAndAnalyze} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Report Title / Patient Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    placeholder="e.g. Annual Health Checkup / CBC & Renal Panel"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Select Medical Document (PDF or Clear Image)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Report / Scan Type (Optional)
                  </label>
                  <select
                    value={uploadModality}
                    onChange={(e) => setUploadModality(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                  >
                    <option value="">Auto-Detect (Smart AI)</option>
                    <option value="xray">X-Ray / Bone Fracture Scan</option>
                    <option value="blood_test">Blood Test / Lab Biomarker Report</option>
                    <option value="mri">MRI Scan</option>
                    <option value="ct_scan">CT Scan</option>
                    <option value="ultrasound">Ultrasound (USG)</option>
                    <option value="ecg">ECG / Heart Tracing</option>
                  </select>
                </div>

                {(!uploadModality || uploadModality === 'xray' || uploadModality === 'mri') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Body Part / Bone Region (For X-Ray / Fracture Scans)
                    </label>
                    <select
                      value={uploadBonePart}
                      onChange={(e) => setUploadBonePart(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800"
                    >
                      <option value="">Auto-Detect from Scan Text / Caption</option>
                      <option value="hand">Hand / Fingers (Metacarpals & Phalanges)</option>
                      <option value="forearm">Wrist / Forearm (Radius & Ulna)</option>
                      <option value="arm">Upper Arm / Shoulder (Humerus & Clavicle)</option>
                      <option value="femur">Femur / Thigh Bone</option>
                      <option value="knee">Knee Joint (Patella)</option>
                      <option value="lower_leg">Lower Leg / Shin (Tibia & Fibula)</option>
                      <option value="foot">Foot / Ankle Bones</option>
                      <option value="spine">Spine / Vertebrae</option>
                      <option value="ribs">Ribs / Chest Cage</option>
                      <option value="skull">Skull / Jaw</option>
                    </select>
                  </div>
                )}
              </div>

              {selectedFile && (
                <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl flex items-center justify-between text-xs text-teal-900 font-medium">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <button type="button" onClick={() => { setSelectedFile(null); setImagePreviewUrl(null); }} className="text-teal-700 hover:text-rose-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Live Image Preview & Optional Quick Field Verification */}
              {imagePreviewUrl && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-teal-600" />
                      <span>Uploaded Report Image Preview</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowQuickEntryWithFile(!showQuickEntryWithFile)}
                      className="text-xs font-bold text-teal-700 hover:text-teal-800 underline"
                    >
                      {showQuickEntryWithFile ? 'Hide Quick Field Entry' : 'Look at Photo & Confirm Numbers (Optional)'}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-full sm:w-1/3 max-h-48 rounded-xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center p-1">
                      <img
                        src={imagePreviewUrl}
                        alt="Report Preview"
                        className="max-h-44 w-auto object-contain rounded-lg"
                      />
                    </div>

                    {!showQuickEntryWithFile && (
                      <div className="w-full sm:w-2/3 space-y-2">
                        <p className="text-[11px] font-bold text-slate-700">
                          {tr('Is this an X-Ray / Fracture photo? Tap the injured bone below (optional — auto-detected when possible):', 'क्या यह एक्स-रे / फ्रैक्चर फोटो है? नीचे चोट वाली हड्डी चुनें (वैकल्पिक):', 'हा एक्स-रे / फ्रॅक्चर फोटो आहे का? खालील दुखापत झालेले हाड निवडा (ऐच्छिक):')}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { id: '', label: tr('Auto-Detect', 'ऑटो-डिटेक्ट', 'स्वयंचलित ओळख') },
                            { id: 'hand', label: tr('Hand / Fingers', 'हाथ / उंगलियां', 'हात / बोटे') },
                            { id: 'forearm', label: tr('Wrist / Forearm', 'कलाई / अग्रबाहु', 'मनगट / हात') },
                            { id: 'arm', label: tr('Upper Arm / Shoulder', 'कंधा / ऊपरी बांह', 'खांदा / दंड') },
                            { id: 'femur', label: tr('Femur / Thigh', 'जांघ की हड्डी', 'मांडीचे हाड') },
                            { id: 'knee', label: tr('Knee', 'घुटना', 'गुडघा') },
                            { id: 'lower_leg', label: tr('Lower Leg', 'निचला पैर', 'नडगी / पाय') },
                            { id: 'foot', label: tr('Foot / Ankle', 'पैर / टखना', 'पाऊल / घोटा') },
                            { id: 'spine', label: tr('Spine', 'रीढ़ की हड्डी', 'मणका') },
                            { id: 'ribs', label: tr('Ribs', 'पसलियां', 'बरगड्या') },
                            { id: 'skull', label: tr('Skull', 'खोपड़ी', 'कवटी') }
                          ].map(item => (
                            <button
                              key={item.id || 'auto'}
                              type="button"
                              onClick={() => {
                                setUploadBonePart(item.id);
                                if (item.id && !uploadModality) setUploadModality('xray');
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border ${
                                uploadBonePart === item.id
                                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {showQuickEntryWithFile && (
                      <div className="w-full sm:w-2/3 space-y-2">
                        <p className="text-[11px] text-slate-500 font-medium">
                          You can type or confirm the numbers visible in your photo below for immediate 100% precision:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">Calcium (mg/dL)</label>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="e.g. 7.4"
                              value={manualForm.calcium}
                              onChange={(e) => setManualForm({ ...manualForm, calcium: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">Alkaline Phos. (U/L)</label>
                            <input
                              type="number"
                              step="1"
                              placeholder="e.g. 185"
                              value={manualForm.alkaline_phosphatase}
                              onChange={(e) => setManualForm({ ...manualForm, alkaline_phosphatase: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">Creatinine (mg/dL)</label>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="e.g. 1.8"
                              value={manualForm.creatinine}
                              onChange={(e) => setManualForm({ ...manualForm, creatinine: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">Fasting Sugar (mg/dL)</label>
                            <input
                              type="number"
                              step="1"
                              placeholder="e.g. 145"
                              value={manualForm.glucose_fasting}
                              onChange={(e) => setManualForm({ ...manualForm, glucose_fasting: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">Hemoglobin (g/dL)</label>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="e.g. 10.5"
                              value={manualForm.hemoglobin}
                              onChange={(e) => setManualForm({ ...manualForm, hemoglobin: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600">SGPT / ALT (U/L)</label>
                            <input
                              type="number"
                              step="1"
                              placeholder="e.g. 65"
                              value={manualForm.sgpt}
                              onChange={(e) => setManualForm({ ...manualForm, sgpt: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500">
                  Supported formats: PDF, PNG, JPG, WebP. High clarity documents yield highest OCR accuracy.
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzing || !selectedFile}
                  className="w-full sm:w-auto px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{uploadStatusText || 'Extracting biomarkers...'}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Analyze Uploaded Report</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Manual Biomarker Entry */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Hemoglobin (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ref: 12 - 16.5"
                    value={manualForm.hemoglobin}
                    onChange={(e) => setManualForm({ ...manualForm, hemoglobin: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Fasting Glucose (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="Ref: 70 - 100"
                    value={manualForm.glucose_fasting}
                    onChange={(e) => setManualForm({ ...manualForm, glucose_fasting: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">PP Glucose (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="Ref: 80 - 140"
                    value={manualForm.glucose_pp}
                    onChange={(e) => setManualForm({ ...manualForm, glucose_pp: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Total Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="Ref: 125 - 200"
                    value={manualForm.cholesterol}
                    onChange={(e) => setManualForm({ ...manualForm, cholesterol: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Serum Creatinine (mg/dL)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Ref: 0.6 - 1.2"
                    value={manualForm.creatinine}
                    onChange={(e) => setManualForm({ ...manualForm, creatinine: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Blood Urea (mg/dL)</label>
                  <input
                    type="number"
                    placeholder="Ref: 15 - 40"
                    value={manualForm.blood_urea}
                    onChange={(e) => setManualForm({ ...manualForm, blood_urea: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">SGPT / ALT (U/L)</label>
                  <input
                    type="number"
                    placeholder="Ref: 7 - 50"
                    value={manualForm.sgpt}
                    onChange={(e) => setManualForm({ ...manualForm, sgpt: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">SGOT / AST (U/L)</label>
                  <input
                    type="number"
                    placeholder="Ref: 8 - 45"
                    value={manualForm.sgot}
                    onChange={(e) => setManualForm({ ...manualForm, sgot: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Serum Calcium (mg/dL) 🦴</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ref: 8.5 - 10.5"
                    value={manualForm.calcium}
                    onChange={(e) => setManualForm({ ...manualForm, calcium: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Alkaline Phos. (ALP) (U/L) 🦴</label>
                  <input
                    type="number"
                    placeholder="Ref: 44 - 147"
                    value={manualForm.alkaline_phosphatase}
                    onChange={(e) => setManualForm({ ...manualForm, alkaline_phosphatase: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Vitamin D3 (ng/mL) 🦴</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ref: 30 - 100"
                    value={manualForm.vitamin_d}
                    onChange={(e) => setManualForm({ ...manualForm, vitamin_d: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">TSH (uIU/mL)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Ref: 0.45 - 4.5"
                    value={manualForm.tsh}
                    onChange={(e) => setManualForm({ ...manualForm, tsh: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sliders className="w-4 h-4" />}
                  <span>Evaluate Entered Biomarkers</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: Paste Text Directly */}
          {activeTab === 'paste' && (
            <form onSubmit={handlePastedTextSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Paste Lab Report Text / Pathology Summary
                </label>
                <textarea
                  rows={6}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste text here, for example:&#10;Hemoglobin: 11.2 g/dL&#10;Fasting Blood Sugar: 165 mg/dL&#10;Serum Creatinine: 2.1 mg/dL&#10;Serum Calcium: 7.4 mg/dL&#10;SGPT / ALT: 75 U/L"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 font-mono"
                />
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isAnalyzing || !pastedText.trim()}
                  className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Clipboard className="w-4 h-4" />}
                  <span>Parse & Analyze Pasted Text</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* NATURAL EMPTY STATE (When no report is uploaded yet) */}
        {!analysisResult && !isAnalyzing && (
          <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-4 shadow-xs">
            <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto text-teal-600">
              <FileCheck className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-lg font-black text-slate-900">Ready for Clinical Analysis</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Upload your medical report above or enter your lab values. Our system will extract biomarkers, evaluate reference ranges, and instantly localize any health issues on the interactive 3D anatomical body.
              </p>
            </div>
          </div>
        )}

        {/* ANALYSIS RESULTS & 3D ANATOMICAL PROBLEM LOCALIZATION */}
        {analysisResult && (
          <div id="analysis-results-section" className="space-y-6 animate-in fade-in duration-300">
            
            {/* Automatic Extraction Success Banner */}
            {analysisResult.parameters && analysisResult.parameters.length > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between flex-wrap gap-2 text-xs text-emerald-900 font-semibold shadow-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'mr'
                      ? `रिपोर्टमधून ${analysisResult.parameters.length} महत्त्वाचे तपासणी घटक यशस्वीरीत्या वाचले गेले!`
                      : language === 'hi'
                      ? `रिपोर्ट से ${analysisResult.parameters.length} महत्वपूर्ण जांच घटक सफलतापूर्वक पढ़े गए!`
                      : `Successfully extracted ${analysisResult.parameters.length} clinical biomarkers directly from your uploaded report!`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {analysisResult.upload_elapsed_sec && (
                    <span className="text-[11px] bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                      ⚡ {analysisResult.upload_elapsed_sec}s
                    </span>
                  )}
                  <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                    {analysisResult.modality_display || 'High-Speed Neural OCR'}
                  </span>
                </div>
              </div>
            )}
            
            {/* Severity & Clinical Care Triage Banner */}
            {(() => {
              const sevLower = (analysisResult.severity || 'Normal').toLowerCase();
              const isCrit = sevLower.includes('critical');
              const isSev = sevLower.includes('severe');
              const isMod = sevLower.includes('moderate');
              const isMild = sevLower.includes('mild');
              const bannerStyles = isCrit
                ? 'bg-rose-50 border-rose-300 text-rose-950'
                : isSev
                ? 'bg-orange-50 border-orange-300 text-orange-950'
                : isMod
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : isMild
                ? 'bg-sky-50 border-sky-200 text-sky-950'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950';
              const badgeStyles = isCrit
                ? 'bg-rose-600 text-white'
                : isSev
                ? 'bg-orange-600 text-white'
                : isMod
                ? 'bg-amber-500 text-white'
                : isMild
                ? 'bg-sky-600 text-white'
                : 'bg-emerald-600 text-white';
              const careLevel = analysisResult.care_level || severityTriage?.care_level || (isCrit ? 'Immediate Emergency & ICU Care' : isSev ? 'Urgent Senior Specialist Care' : isMod ? 'Scheduled Specialist Evaluation' : isMild ? 'Primary Care & Lifestyle Management' : 'Preventive Wellness & Routine Check-up');
              const consultWindow = analysisResult.consultation_window || severityTriage?.consultation_window || analysisResult.urgency;

              return (
                <div className={`rounded-3xl p-5 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 ${bannerStyles}`}>
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${badgeStyles}`}>
                      {isCrit || isSev ? <ShieldAlert className="w-5 h-5" /> : <Stethoscope className="w-5 h-5" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${badgeStyles}`}>
                          {tr('Disease Severity:', 'रोग की गंभीरता:', 'आजाराची तीव्रता:')} {translateTerm(analysisResult.severity || 'Normal', language)}
                        </span>
                        <span className="text-xs font-extrabold opacity-85">
                          {careLevel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold">
                        {tr('Suggested Doctor:', 'सुझाए गए विशेषज्ञ:', 'शिफारस केलेले तज्ज्ञ डॉक्टर:')} {translateTerm(analysisResult.specialist_recommended || 'General Physician', language)}
                      </p>
                      {consultWindow && (
                        <p className="text-xs opacity-85 font-medium">
                          {consultWindow}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isCrit && (
                      <a
                        href="tel:108"
                        className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{tr('Call 108 Emergency', '108 आपातकालीन कॉल', '१०८ आणीबाणी कॉल')}</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => document.getElementById('anatomy-3d-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
                    >
                      <span>{activeOrganInfo.icon}</span>
                      <span>{tr(`Inspect ${activeOrganInfo.en.split(' ')[0]} Issues in 3D`, `3D में ${activeOrganInfo[language] || activeOrganInfo.en} देखें`, `3D मध्ये ${activeOrganInfo[language] || activeOrganInfo.en} पहा`)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => document.getElementById('suggested-doctors-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="px-4 py-2.5 rounded-2xl bg-white/90 hover:bg-white text-slate-900 border border-slate-200 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
                    >
                      <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                      <span>{tr(`View Suggested Doctors (${suggestedDoctors.length || 'Match'})`, `सुझाए गए डॉक्टर देखें (${suggestedDoctors.length || 'Match'})`, `शिफारस डॉक्टर पहा (${suggestedDoctors.length || 'Match'})`)}</span>
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Executive Health Index & Plain Language Summary */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Circular Score Gauge */}
                <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-200"
                        strokeWidth="3.2"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={healthScore >= 80 ? 'text-emerald-500' : healthScore >= 60 ? 'text-amber-500' : 'text-rose-500'}
                        strokeDasharray={`${healthScore}, 100`}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-black text-slate-900">{healthScore}</span>
                      <span className="text-[9px] font-bold uppercase text-slate-500">{tr('Health Index', 'स्वास्थ्य स्कोर', 'आरोग्य निर्देशांक')}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      healthScore >= 80 ? 'bg-emerald-100 text-emerald-800' : healthScore >= 60 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {healthScore >= 80
                        ? tr('Optimal Status', 'सामान्य स्थिति', 'उत्तम स्थिती')
                        : healthScore >= 60
                        ? tr('Moderate Variance', 'मध्यम विचलन', 'मध्यम बदल')
                        : tr('Action Recommended', 'चिकित्सा परामर्श आवश्यक', 'डॉक्टर सल्ला आवश्यक')}
                    </span>
                  </div>
                </div>

                {/* Multilingual Plain-Language Explanation */}
                <div className="md:col-span-8 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                      <span>{language === 'mr' ? 'आरोग्य अहवाल सारांश' : language === 'hi' ? 'स्वास्थ्य सारांश' : 'Executive Clinical Summary'}</span>
                    </div>

                    <button
                      type="button"
                      onClick={toggleTTS}
                      className="flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-800 bg-teal-50 px-2.5 py-1 rounded-xl transition-all"
                    >
                      {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeaking ? tr('Stop Audio', 'ऑडियो रोकें', 'आवाज थांबवा') : tr('Listen in Audio', 'ऑडियो में सुनें', 'आवाजात ऐका')}</span>
                    </button>
                  </div>

                  <h2 className="text-xl font-black text-slate-900">{analysisResult.title || analysisResult.condition_name}</h2>

                  {/* Plain-Language Bodily Analogy & Mechanism */}
                  {analysisResult?.comprehensive_explanation?.[language]?.organ_analogy || analysisResult?.comprehensive_explanation?.en?.organ_analogy ? (
                    (() => {
                      const comp = analysisResult.comprehensive_explanation[language] || analysisResult.comprehensive_explanation.en;
                      return (
                        <div className="space-y-3">
                          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
                              <span>💡</span>
                              <span>{language === 'mr' ? 'हा अवयव शरीरात कसा कार्य करतो (सोपे उदाहरण)' : language === 'hi' ? 'यह अंग सामान्य रूप से कैसे काम करता है (शारीरिक उदाहरण)' : 'How This Organ Normally Works (Bodily Analogy)'}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-medium">
                              {comp.organ_analogy}
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/90 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-teal-900">
                              <span>🔬</span>
                              <span>{language === 'mr' ? 'तुमच्या शरीरात नेमके काय घडले' : language === 'hi' ? 'आपके शरीर में क्या हुआ है' : 'What Happened in Your Body'}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-teal-950 leading-relaxed font-medium">
                              {comp.what_happened}
                            </p>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-teal-50/50 p-4 rounded-2xl border border-teal-100 whitespace-pre-line">
                      {stripMarkdownMarkers(
                        typeof analysisResult.simple_explanation === 'object' && analysisResult.simple_explanation !== null
                          ? (analysisResult.simple_explanation[language] || analysisResult.simple_explanation.en)
                          : (analysisResult.multilingual_summary?.[language] || analysisResult.multilingual_summary?.en || analysisResult.simple_explanation || 'Biomarkers evaluated successfully.')
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1">
                    <span>{tr('Total Biomarkers:', 'कुल पैरामीटर्स:', 'एकूण घटक:')} <strong>{analysisResult.parameters?.length || 0}</strong></span>
                    <span>&bull;</span>
                    <span className="text-emerald-700 font-bold">
                      {tr('Normal:', 'सामान्य:', 'सामान्य:')} {analysisResult.parameters?.filter(p => p.status === 'Normal').length || 0}
                    </span>
                    <span>&bull;</span>
                    <span className="text-rose-700 font-bold">
                      {tr('Variances:', 'असामान्य:', 'असामान्य:')} {analysisResult.parameters?.filter(p => p.status !== 'Normal').length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3D ANATOMICAL PROBLEM LOCALIZATION & TWIN CANVAS */}
            <div id="anatomy-3d-section" className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 text-white border border-slate-800 shadow-2xl space-y-4">
              
              {/* Problem Localization Header Bar */}
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
                      {tr('Exact Body Part Localized', 'सटीक प्रभावित अंग चिह्नित', 'प्रभावित अवयव निश्चित केला')}
                    </span>
                    <span className="text-xs text-slate-400 font-bold">{tr('3D Medical Twin', '3D मेडिकल मॉडल', '3D वैद्यकीय मॉडेल')}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-2xl">{activeOrganInfo.icon}</span>
                    <h3 className="text-lg font-black text-white">
                      {primaryOrgan === 'bones' && analysisResult.organ_display
                        ? `${activeOrganInfo[language] || activeOrganInfo.en} — ${analysisResult.organ_display}`
                        : (activeOrganInfo[language] || activeOrganInfo.en)}
                    </h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${
                      analysisResult.severity === 'Critical' ? 'bg-rose-600 text-white animate-pulse' :
                      analysisResult.severity === 'Severe' ? 'bg-orange-600 text-white' :
                      analysisResult.severity === 'Moderate' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
                    }`}>
                      {translateTerm(analysisResult.severity || 'Normal', language)}
                    </span>
                  </div>

                  {/* Exactly WHAT issues happened in this organ */}
                  {organAbnormalParams.length > 0 ? (
                    <div className="pt-2 space-y-2">
                      <p className="text-[11px] uppercase tracking-wider text-rose-300 font-black">
                        {tr(`Issues Detected in ${activeOrganInfo.en}:`, `${activeOrganInfo.hi} में पाई गई समस्याएं:`, `${activeOrganInfo.mr} मधील आढळलेल्या समस्या:`)}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-3xl">
                        {organAbnormalParams.map((p, i) => (
                          <div key={i} className="bg-slate-950/80 border border-rose-500/40 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{p.name}</p>
                              <p className="text-[10px] text-slate-400">{tr('Safe Range:', 'सामान्य सीमा:', 'सामान्य मर्यादा:')} {p.reference_range}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs font-black text-amber-300">{p.value} {p.unit}</span>
                              <span className={`block text-[10px] font-black uppercase ${p.status === 'High' ? 'text-rose-400' : 'text-amber-400'}`}>
                                {translateTerm(p.status, language)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : Array.isArray(analysisResult.pathological_details) && analysisResult.pathological_details.length > 0 ? (
                    <div className="pt-2 space-y-1.5 max-w-2xl">
                      <p className="text-[11px] uppercase tracking-wider text-amber-300 font-black">
                        {tr(`Clinical Findings in ${activeOrganInfo.en}:`, `${activeOrganInfo.hi} के मुख्य निष्कर्ष:`, `${activeOrganInfo.mr} मधील मुख्य निष्कर्ष:`)}
                      </p>
                      {analysisResult.pathological_details.map((d, i) => (
                        <p key={i} className="text-xs text-slate-200 leading-relaxed">
                          &bull; <strong className="text-amber-300">{d.region}:</strong> {d.finding}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-300 font-medium pt-1 max-w-2xl leading-relaxed">
                      <strong>Status: </strong>
                      {analysisResult.condition_name || 'All evaluated parameters in this organ are within normal reference limits.'}
                    </p>
                  )}
                </div>

                {/* Multiple Affected Organs Switcher */}
                {distinctAffectedOrgans.length > 0 && (
                  <div className="shrink-0 space-y-1.5">
                    <p className="text-[10px] uppercase font-bold text-slate-400">
                      {distinctAffectedOrgans.length > 1 ? 'Switch Affected Organ in 3D:' : 'Affected Organ Focused in 3D:'}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {distinctAffectedOrgans.map(org => {
                        const info = organNamesMap[org] || { icon: '🫀', en: org };
                        return (
                          <button
                            key={org}
                            type="button"
                            onClick={() => handleInspectOrganIn3D(org)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                              primaryOrgan === org ? 'bg-rose-500 text-white ring-2 ring-rose-300 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            <span>{info.icon}</span>
                            <span>{info[language] || info.en}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* View Mode Tabs (Core Anatomy 3D vs Surgical Procedure) */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setVisualizerType('organs')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      visualizerType === 'organs' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Core Anatomy 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualizerType('procedure')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      visualizerType === 'procedure' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Surgical Procedure 3D
                  </button>
                </div>

                <span className="text-[11px] text-slate-400 font-medium">
                  Use mouse/touch to rotate 360°, scroll to zoom, click organs or bones to inspect.
                </span>
              </div>

              {/* 3D Canvas Rendering */}
              {visualizerType === 'organs' ? (
                <Anatomy3DCanvas
                  selectedOrgan={highlightedOrgan}
                  onSelectOrgan={(organ) => setHighlightedOrgan(organ)}
                  onSelectBonePart={(bonePartId, boneDisplay) => {
                    setHighlightedOrgan('bones');
                    setAnalysisResult((prev) => prev ? ({
                      ...prev,
                      bone_part: bonePartId,
                      organ_display: boneDisplay,
                      condition_name: `Bone Fracture (${boneDisplay})`
                    }) : prev);
                  }}
                  pathologyData={activePathologyData}
                  onFindDoctor={() => document.getElementById('suggested-doctors-section')?.scrollIntoView({ behavior: 'smooth' })}
                />
              ) : (
                <MedicalRecord3DVisualizer
                  patientRecord={analysisResult}
                  activeProcedure={getRecommendedProcedure(analysisResult)}
                />
              )}
            </div>

            {/* Biomarker Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs">
              {[
                { id: 'all', label: 'All Biomarkers' },
                { id: 'bones', label: '🦴 Bone & Minerals' },
                { id: 'cbc', label: '🩸 CBC & Blood' },
                { id: 'diabetes', label: '🍬 Diabetes & Sugar' },
                { id: 'lipids', label: '❤️ Heart & Lipids' },
                { id: 'kidney', label: '🟣 Kidneys (KFT)' },
                { id: 'liver', label: '🟤 Liver (LFT)' },
                { id: 'thyroid', label: '🧠 Thyroid & Neuro' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Extracted Biomarkers Grid with Linear Range Bars */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-black text-base text-slate-900">
                {language === 'mr' ? 'तपासणी केलेले घटक व मूल्ये' : language === 'hi' ? 'जांच किए गए पैरामीटर्स एवं सीमा' : 'Biomarkers & Visual Reference Intervals'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredParameters.map((param, idx) => {
                  const isNormal = param.status === 'Normal';
                  const isHigh = param.status === 'High';
                  const isLow = param.status === 'Low';

                  const meaningText = param.meaning ? (param.meaning[language] || param.meaning.en) : '';
                  const adviceText = param.guidance ? (param.guidance[language] || param.guidance.en) : '';

                  // Calculate percentage on linear range bar
                  const min = param.low_ref * 0.7;
                  const max = param.high_ref * 1.3;
                  const range = max - min || 1;
                  const clampedVal = Math.min(Math.max(param.value, min), max);
                  const needlePercent = Math.round(((clampedVal - min) / range) * 100);

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl p-4.5 border transition-all ${
                        isNormal
                          ? 'bg-slate-50/70 border-slate-200/90'
                          : isHigh
                          ? 'bg-rose-50/50 border-rose-200'
                          : 'bg-amber-50/50 border-amber-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">
                            {param.name}
                          </h4>
                    <span className="text-[11px] text-slate-500">
                            {tr('Reference:', 'सामान्य सीमा:', 'संदर्भ मर्यादा:')} {param.reference_range} {param.unit}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <span className={`inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full ${
                          isNormal
                            ? 'bg-emerald-100 text-emerald-800'
                            : isHigh
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {isHigh && <ArrowUpRight className="w-3.5 h-3.5" />}
                          {isLow && <ArrowDownRight className="w-3.5 h-3.5" />}
                          {isNormal && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{translateTerm(param.status, language)}</span>
                        </span>
                      </div>

                      {/* Detected Value & 3D Link */}
                      <div className="my-2.5 p-2.5 bg-white rounded-xl border border-slate-200/80 flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-slate-500 font-medium block">{tr('Your Value:', 'आपका मान:', 'तुमचे मूल्य:')}</span>
                          <span className={`text-base font-black ${
                            isNormal ? 'text-slate-900' : isHigh ? 'text-rose-700' : 'text-amber-700'
                          }`}>
                            {param.value} <span className="text-xs font-semibold text-slate-500">{param.unit}</span>
                          </span>
                        </div>

                        {param.associated_organ && (
                          <button
                            type="button"
                            onClick={() => handleInspectOrganIn3D(param.associated_organ, param)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 rounded-lg text-[11px] font-bold border border-teal-200 transition-colors"
                          >
                            <span>Inspect {param.associated_organ} in 3D</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Visual Linear Range Bar */}
                      <div className="space-y-1 mb-3">
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                          <span>Low (&lt;{param.low_ref})</span>
                          <span>Normal</span>
                          <span>High (&gt;{param.high_ref})</span>
                        </div>
                        <div className="relative h-2.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
                          <div className="w-[30%] bg-amber-400/80" />
                          <div className="w-[40%] bg-emerald-500/80" />
                          <div className="w-[30%] bg-rose-500/80" />
                        </div>
                        {/* Needle */}
                        <div className="relative w-full h-2">
                          <div
                            className="absolute -top-3 w-2 h-3.5 bg-slate-900 rounded-xs shadow-md -translate-x-1/2"
                            style={{ left: `${needlePercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Clinical Meaning & Advice */}
                      <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-200/60 pt-2">
                        {meaningText && (
                          <p className="leading-relaxed">
                            <strong className="text-slate-700">Role: </strong>
                            {meaningText}
                          </p>
                        )}
                        {adviceText && (
                          <p className={`leading-relaxed ${
                            isNormal ? 'text-slate-600' : isHigh ? 'text-rose-900 font-medium' : 'text-amber-950 font-medium'
                          }`}>
                            <strong className="text-slate-800">Recommendation: </strong>
                            {adviceText}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COMPREHENSIVE CLINICAL GUIDANCE SUITE (NOT A ONE-LINE SUMMARY) */}
            {(() => {
              const comp = analysisResult?.comprehensive_explanation?.[language] || analysisResult?.comprehensive_explanation?.en;
              return (
                <div className="space-y-6">

                  {/* 1. SYMPTOMS TO MONITOR CARD */}
                  {comp?.symptoms && comp.symptoms.length > 0 && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center gap-2">
                        <HeartPulse className="w-5 h-5 text-rose-600" />
                        <h3 className="font-black text-base text-slate-900">
                          {language === 'mr' ? 'लक्षणे व शरीरातील बदल ज्याकडे लक्ष द्यावे' : language === 'hi' ? 'संभावित लक्षण एवं शारीरिक संकेत' : 'What You Might Feel: Physical Symptoms to Monitor'}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">
                        {language === 'mr'
                          ? 'तपासणी घटकांतील बदलांमुळे शरीरात खालील लक्षणे जाणवू शकतात. यापैकी काही त्रास असल्यास डॉक्टरांशी संपर्क साधा.'
                          : language === 'hi'
                          ? 'जांच में आए असंतुलन से शरीर में नीचे दिए गए लक्षण महसूस हो सकते हैं। डॉक्टर से परामर्श लेते समय इन्हें बताएं।'
                          : 'These common bodily sensations correlate with the detected parameter variances. Report any persistent symptoms to your physician.'}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                        {comp.symptoms.map((sym, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 flex items-start gap-2.5 text-xs text-rose-950 font-medium">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>{sym}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. ACTIONABLE NUTRITION PLAN: FOODS TO EAT VS FOODS TO AVOID */}
                  {comp?.foods_to_eat && comp.foods_to_eat.length > 0 && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                      <div>
                        <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-teal-600" />
                          <span>{language === 'mr' ? 'आहार व पोषण मार्गदर्शन (काय खावे व काय टाळावे)' : language === 'hi' ? 'आहार एवं पोषण योजना (क्या खाएं और क्या न खाएं)' : 'Wholesome Nutrition Action Plan: Foods to Eat vs Foods to Avoid'}</span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {language === 'mr'
                            ? 'स्थानिक व सहज उपलब्ध असणारा सकस आहार जो शरीराला पुन्हा संतुलित करण्यास मदत करतो.'
                            : language === 'hi'
                            ? 'सुलभ और पौष्टिक आहार जो प्रभावित अंग को स्वस्थ बनाने में मदद करता है।'
                            : 'Targeted whole-food nutrition tailored to restore balance to your affected organ system.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Foods to Eat */}
                        <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200 space-y-3">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <h4 className="font-extrabold text-sm text-emerald-950">
                              {language === 'mr' ? 'खाण्यायोग्य गुणकारी पदार्थ (Foods to Eat)' : language === 'hi' ? 'लाभकारी आहार (Foods to Eat)' : 'Beneficial Foods to Emphasize (Foods to Eat)'}
                            </h4>
                          </div>
                          <ul className="space-y-2 text-xs text-emerald-900 font-medium">
                            {comp.foods_to_eat.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-emerald-600 font-bold mt-0.5">✔</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Foods to Avoid */}
                        <div className="bg-rose-50/70 p-5 rounded-2xl border border-rose-200 space-y-3">
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-rose-600" />
                            <h4 className="font-extrabold text-sm text-rose-950">
                              {language === 'mr' ? 'टाळावयाचे अपायकारक पदार्थ (Foods to Avoid)' : language === 'hi' ? 'परहेज करने योग्य चीजें (Foods to Avoid)' : 'Items to Restrict or Avoid (Foods to Avoid)'}
                            </h4>
                          </div>
                          <ul className="space-y-2 text-xs text-rose-900 font-medium">
                            {comp.foods_to_avoid.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-rose-600 font-bold mt-0.5">✖</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. DAILY LIFESTYLE & HYDRATION ROUTINE */}
                  {comp?.lifestyle_routine && comp.lifestyle_routine.length > 0 && (
                    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-sky-600" />
                        <h3 className="font-black text-base text-slate-900">
                          {language === 'mr' ? 'दैनिक दिनचर्या व पाणी पिण्याचे प्रमाण' : language === 'hi' ? 'दैनिक दिनचर्या एवं हाइड्रेशन योजना' : 'Daily Lifestyle, Movement & Hydration Routine'}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {comp.lifestyle_routine.map((act, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-100 flex items-start gap-2.5 text-xs text-sky-950 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. SEVERITY-BASED SUGGESTED DOCTORS & CONSULTATION CHECKLIST */}
                  <div id="suggested-doctors-section" className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
                    {(() => {
                      const sevLower = (analysisResult.severity || 'Normal').toLowerCase();
                      const isCrit = sevLower.includes('critical');
                      const isSev = sevLower.includes('severe');
                      const isMod = sevLower.includes('moderate');
                      const isMild = sevLower.includes('mild');
                      const tierBadgeClass = isCrit
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : isSev
                        ? 'bg-orange-100 text-orange-800 border-orange-200'
                        : isMod
                        ? 'bg-amber-100 text-amber-800 border-amber-200'
                        : isMild
                        ? 'bg-sky-100 text-sky-800 border-sky-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200';

                      const consultAllUrl = `/doctors?specialization=${encodeURIComponent(analysisResult.specialist_recommended || '')}&affected_organ=${encodeURIComponent(analysisResult.affected_organ || '')}&severity=${encodeURIComponent(analysisResult.severity || 'Moderate')}&condition=${encodeURIComponent(analysisResult.condition_name || '')}`;

                      return (
                        <>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${tierBadgeClass}`}>
                                  Severity: {analysisResult.severity || 'Normal'}
                                </span>
                                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                                  {analysisResult.care_level || severityTriage?.care_level || 'Clinical Care Match'}
                                </span>
                              </div>
                              <h3 className="font-black text-base sm:text-lg text-slate-900 flex items-center gap-2">
                                <Stethoscope className="w-5 h-5 text-teal-600" />
                                <span>
                                  {language === 'mr'
                                    ? 'आजाराच्या तीव्रतेनुसार सुचवलेले तज्ज्ञ डॉक्टर'
                                    : language === 'hi'
                                    ? 'रोग की गंभीरता के अनुसार अनुशंसित डॉक्टर्स'
                                    : 'Suggested Doctors Based on Disease Severity'}
                                </span>
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {severityTriage?.action_summary || analysisResult.consultation_window || 'Verified doctors ranked by clinical severity tier, organ specialty, and hospital capability.'}
                              </p>
                            </div>

                            <Link
                              to={consultAllUrl}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-all shrink-0"
                            >
                              <span>Browse All Matched Doctors</span>
                              <ChevronRight className="w-4 h-4" />
                            </Link>
                          </div>

                          {/* Critical Emergency Triage Alert */}
                          {isCrit && (
                            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-3">
                                <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5 animate-pulse" />
                                <div>
                                  <p className="text-xs font-black uppercase tracking-wider text-rose-800">
                                    {emergencyNotice?.level || 'Critical Emergency Alert'}
                                  </p>
                                  <p className="text-xs sm:text-sm text-rose-950 font-semibold mt-0.5">
                                    {emergencyNotice?.message || 'Immediate emergency hospital / ICU evaluation required. Do not wait for a routine appointment.'}
                                  </p>
                                  <p className="text-[11px] text-rose-800 font-bold mt-1">
                                    Nearest Emergency Center: {emergencyNotice?.emergency_hospital || 'Civil Hospital Sangli / Bharati Hospital Trauma Center'}
                                  </p>
                                </div>
                              </div>
                              <a
                                href="tel:108"
                                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-2 shrink-0 shadow-md"
                              >
                                <Phone className="w-4 h-4" />
                                <span>Call 108 Ambulance</span>
                              </a>
                            </div>
                          )}

                          {/* Specialist Summary + Regional Filter */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-sky-50/70 p-4 rounded-2xl border border-sky-100">
                            <div className="space-y-1">
                              <span className="text-[10px] font-black uppercase tracking-wider text-sky-900">
                                Recommended Specialist Role ({analysisResult.consultation_window || analysisResult.urgency || 'OPD Review'})
                              </span>
                              <p className="text-sm font-black text-sky-950">
                                {analysisResult.specialist_recommended || 'General Physician'}
                              </p>
                              {analysisResult.specialist_qualification && (
                                <p className="text-[11px] font-bold text-sky-700">
                                  {analysisResult.specialist_qualification}
                                </p>
                              )}
                              <p className="text-xs text-sky-800 leading-relaxed">
                                {analysisResult.specialist_reason || 'Schedule a clinical consultation to evaluate biomarker trends and discuss preventative management.'}
                              </p>
                            </div>

                            {/* Quick Regional Location Filter */}
                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mr-1">
                                <MapPin className="w-3.5 h-3.5 text-teal-600" /> Location:
                              </span>
                              {[
                                { id: '', label: 'All' },
                                { id: 'Sangli', label: 'Sangli' },
                                { id: 'Tasgaon', label: 'Tasgaon' },
                                { id: 'Budhgaon', label: 'Budhgaon' }
                              ].map(loc => (
                                <button
                                  key={loc.id || 'all'}
                                  type="button"
                                  onClick={() => setDoctorLocationFilter(loc.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                                    doctorLocationFilter === loc.id
                                      ? 'bg-teal-600 text-white shadow-xs'
                                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {loc.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Matched Doctor Cards */}
                          {loadingDoctors ? (
                            <div className="p-6 text-center text-xs font-semibold text-slate-500 flex items-center justify-center gap-2">
                              <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
                              <span>Matching verified specialists for {analysisResult.severity || 'your'} severity tier...</span>
                            </div>
                          ) : suggestedDoctors.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {suggestedDoctors.map((doc) => (
                                <div
                                  key={doc.id}
                                  className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                                    isCrit
                                      ? 'bg-rose-50/40 border-rose-200 hover:border-rose-300'
                                      : isSev
                                      ? 'bg-orange-50/30 border-orange-200 hover:border-orange-300'
                                      : 'bg-slate-50/70 border-slate-200 hover:border-teal-300'
                                  }`}
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 ${tierBadgeClass}`}>
                                          {doc.match_badge || severityTriage?.badge_label || 'Verified Match'}
                                        </span>
                                        <h4 className="text-sm font-black text-slate-900">{doc.name}</h4>
                                        <p className="text-xs font-bold text-teal-700">{doc.specialization}</p>
                                      </div>
                                      <div className="text-right shrink-0">
                                        <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                          {doc.rating}
                                        </span>
                                        <p className="text-xs font-black text-slate-900 mt-1">₹{doc.consultation_fee}</p>
                                      </div>
                                    </div>

                                    <p className="text-[11px] font-semibold text-slate-600">{doc.qualification} &bull; {doc.experience_years} yrs exp.</p>

                                    <div className="text-[11px] text-slate-600 flex items-start gap-1.5">
                                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                      <span>{doc.hospital_affiliation} ({doc.location})</span>
                                    </div>

                                    {doc.match_reason && (
                                      <p className="text-[11px] text-slate-700 bg-white/80 p-2.5 rounded-xl border border-slate-200/80 leading-relaxed font-medium">
                                        {doc.match_reason}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                                    {doc.google_maps_url ? (
                                      <a
                                        href={doc.google_maps_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-[11px] font-bold text-slate-600 hover:text-sky-700 flex items-center gap-1"
                                      >
                                        <Navigation className="w-3.5 h-3.5" />
                                        <span>Clinic Map</span>
                                      </a>
                                    ) : <span />}

                                    <button
                                      type="button"
                                      onClick={() => handleOpenQuickBook(doc)}
                                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs transition-all flex items-center gap-1.5 ${
                                        isCrit
                                          ? 'bg-rose-600 hover:bg-rose-700'
                                          : isSev
                                          ? 'bg-orange-600 hover:bg-orange-700'
                                          : 'bg-teal-600 hover:bg-teal-700'
                                      }`}
                                    >
                                      <Calendar className="w-3.5 h-3.5" />
                                      <span>{isCrit || isSev ? 'Priority Book' : 'Book Consultation'}</span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                              <span>No doctors listed for this specific location filter. Try switching location to "All".</span>
                              <button
                                type="button"
                                onClick={() => setDoctorLocationFilter('')}
                                className="text-teal-700 font-bold underline"
                              >
                                Show All Locations
                              </button>
                            </div>
                          )}

                          {/* Doctor Questions Checklist */}
                          <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-2">
                            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
                              {language === 'mr' ? 'डॉक्टरांना विचारण्यासाठी ४ महत्त्वाचे प्रश्न' : language === 'hi' ? 'डॉक्टर से पूछने के लिए 4 जरूरी सवाल' : '4 Empowered Questions to Ask Your Doctor'}
                            </h4>
                            {comp?.doctor_questions && comp.doctor_questions.length > 0 ? (
                              <ul className="space-y-1.5 text-xs text-slate-700 font-medium list-disc list-inside">
                                {comp.doctor_questions.map((q, idx) => (
                                  <li key={idx} className="leading-relaxed">{q}</li>
                                ))}
                              </ul>
                            ) : (
                              <ul className="space-y-1.5 text-xs text-slate-700 font-medium list-disc list-inside">
                                <li>What is the primary underlying cause of these biomarker variances?</li>
                                <li>Do I require prescription therapy or structured lifestyle intervention?</li>
                                <li>Are there any imaging or secondary confirmatory tests advised?</li>
                                <li>When should we repeat this lab panel to verify recovery?</li>
                              </ul>
                            )}
                          </div>

                          {/* Mandatory Medical Disclaimer Banner */}
                          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-3">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-amber-900 leading-relaxed font-medium">
                              {analysisResult.disclaimer || t('report_disclaimer_banner')}
                            </p>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                </div>
              );
            })()}

          </div>
        )}

      </div>

      {/* Inline Quick Appointment Booking Modal */}
      {bookingDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  {bookingDoctor.match_badge || 'Priority Consultation'}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">{bookingDoctor.name}</h3>
                <p className="text-xs font-bold text-slate-600">{bookingDoctor.specialization} &bull; {bookingDoctor.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingDoctor(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900">Appointment Confirmed!</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Booked with <strong>{bookingDoctor.name}</strong> on <strong>{bookingDate}</strong> at <strong>{selectedSlot}</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                  >
                    View My Appointments
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingDoctor(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmQuickBook} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Consultation Date</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Available Time Slot</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(bookingDoctor.available_time_slots || ['09:30 AM', '11:30 AM', '04:00 PM']).map(slot => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                          selectedSlot === slot
                            ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Report Context & Symptoms</label>
                  <textarea
                    rows={2}
                    value={bookingSymptoms}
                    onChange={(e) => setBookingSymptoms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {bookingError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
                    {bookingError}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-slate-600">
                    Consultation Fee: <strong className="text-slate-900">₹{bookingDoctor.consultation_fee}</strong>
                  </span>
                  <button
                    type="submit"
                    disabled={isSubmittingBooking}
                    className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    {isSubmittingBooking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
                    <span>Confirm Slot</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
