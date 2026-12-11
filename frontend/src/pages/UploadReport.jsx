import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, FileText, CheckCircle2, AlertTriangle, AlertCircle,
  FileCheck, ShieldAlert, Sparkles, RefreshCw, Info, ArrowRight,
  Activity, Stethoscope, HeartPulse, Layers, Image as ImageIcon
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../utils/api';
import { uploadFileToStorage, db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function UploadReport() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [reportTitle, setReportTitle] = useState('');
  const [modality, setModality] = useState('auto_detect');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { token, isAuthenticated } = useAuth();

  const stages = [
    { title: 'Secure Cloud Upload', desc: 'Syncing with Firebase Cloud Storage' },
    { title: 'OCR & Biomarker Parsing', desc: 'Extracting radiological & biochemical observations' },
    { title: 'Specialized Clinical AI', desc: 'Evaluating modality-specific findings & severity' },
    { title: '3D Anatomy Mapping', desc: 'Linking affected organ & verified local doctors' }
  ];

  const demoScenarios = [
    {
      id: 'xray_pneumonia',
      icon: '🫁',
      modality: 'X-Ray',
      organ: 'Lungs',
      severity: 'Moderate',
      title: 'Chest X-Ray: Pneumonia',
      subtitle: 'Right lower lobe consolidation & bronchial breathing'
    },
    {
      id: 'xray_fracture',
      icon: '🦴',
      modality: 'X-Ray',
      organ: 'Bones',
      severity: 'Moderate',
      title: 'Wrist X-Ray: Colles Fracture',
      subtitle: 'Transverse fracture of distal radius bone'
    },
    {
      id: 'mri_spine',
      icon: '🦴',
      modality: 'MRI',
      organ: 'Bones',
      severity: 'Moderate',
      title: 'Lumbar Spine MRI: L4-L5 Herniation',
      subtitle: 'Posterocentral disc extrusion compressing L5 root'
    },
    {
      id: 'mri_brain_stroke',
      icon: '🧠',
      modality: 'MRI',
      organ: 'Brain',
      severity: 'Critical',
      title: 'Brain MRI: Acute Ischemic Stroke',
      subtitle: 'Hyperintensity in left MCA territory with cytotoxic edema'
    },
    {
      id: 'ct_appendicitis',
      icon: '🪱',
      modality: 'CT Scan',
      organ: 'Intestines',
      severity: 'Severe',
      title: 'Abdominal CT: Acute Appendicitis',
      subtitle: 'Dilated appendix (11mm) with periappendiceal fat stranding'
    },
    {
      id: 'usg_fatty_liver',
      icon: '🟤',
      modality: 'Ultrasound',
      organ: 'Liver',
      severity: 'Mild',
      title: 'USG Abdomen: Grade II Fatty Liver',
      subtitle: 'Diffuse increased hepatic echogenicity with deep attenuation'
    },
    {
      id: 'ecg_stemi',
      icon: '❤️',
      modality: 'ECG',
      organ: 'Heart',
      severity: 'Critical',
      title: '12-Lead ECG: Acute Anterior STEMI',
      subtitle: 'ST segment elevation in leads V1-V4; immediate cath lab alert'
    },
    {
      id: 'blood_diabetic_panel',
      icon: '🩸',
      modality: 'Blood Test',
      organ: 'Pancreas',
      severity: 'Severe',
      title: 'Diabetic Profile: Uncontrolled T2D',
      subtitle: 'Fasting Glucose 248 mg/dL & HbA1c 10.4%'
    }
  ];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setErrorMsg('');
      if (!reportTitle) {
        setReportTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
      }
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const runAnalysisStages = async (callback) => {
    setIsAnalyzing(true);
    setErrorMsg('');
    try {
      setActiveStage(0);
      setStatusMessage(stages[0].desc);

      // Fast responsive stage progression
      const stageTimer1 = setTimeout(() => {
        setActiveStage(1);
        setStatusMessage(stages[1].desc);
      }, 120);

      const stageTimer2 = setTimeout(() => {
        setActiveStage(2);
        setStatusMessage(stages[2].desc);
      }, 240);

      const stageTimer3 = setTimeout(() => {
        setActiveStage(3);
        setStatusMessage(stages[3].desc);
      }, 360);

      const result = await callback();

      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      clearTimeout(stageTimer3);
      setActiveStage(3);
      setStatusMessage('Analysis complete. Preparing visualization...');
      await new Promise(r => setTimeout(r, 100));
      return result;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a medical report file (PDF, JPG, PNG) first.');
      return;
    }

    try {
      const result = await runAnalysisStages(async () => {
        // Fast Firebase Cloud Storage upload with 1.2s timeout fallback
        let fbData = null;
        try {
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Storage timeout')), 1200)
          );
          fbData = await Promise.race([uploadFileToStorage(selectedFile), timeoutPromise]);
        } catch (storageErr) {
          console.warn('Firebase storage fast fallback (local direct):', storageErr?.message || storageErr);
        }

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('title', reportTitle || selectedFile.name);
        formData.append('report_type', modality);
        if (fbData && fbData.downloadUrl) {
          formData.append('firebase_url', fbData.downloadUrl);
        }

        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(apiUrl('/api/reports/upload'), {
          method: 'POST',
          headers,
          body: formData
        });

        if (!res.ok) {
          throw new Error('Server analysis failed. Please try a demo scenario or another file.');
        }

        const data = await res.json();
        return data.report;
      });

      if (result) {
        // Cache report in session and navigate immediately
        sessionStorage.setItem('current_analyzed_report', JSON.stringify(result));
        navigate(`/analysis/${result.id || 'current'}`, { state: { report: result } });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error processing report.');
    }
  };

  const handleSelectDemoScenario = async (scenarioId) => {
    try {
      const result = await runAnalysisStages(async () => {
        const headers = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        
        const res = await fetch(apiUrl(`/api/reports/analyze-scenario/${scenarioId}`), {
          method: 'POST',
          headers
        });

        if (!res.ok) {
          throw new Error('Failed to load clinical scenario.');
        }

        const data = await res.json();
        return data.report;
      });

      if (result) {
        sessionStorage.setItem('current_analyzed_report', JSON.stringify(result));
        navigate(`/analysis/${result.id || 'demo'}`, { state: { report: result } });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error analyzing scenario.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-sky-100/40 via-teal-100/30 to-transparent rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold mb-3 border border-sky-100">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                <span>AI Multi-Modality Medical Vision & Biomarker Engine</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Upload & Analyze Medical Report
              </h1>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                Upload scans, radiologic imaging, or pathology reports. Our multi-modality engine
                automatically identifies the modality, grades clinical severity, maps affected organs,
                and connects you with verified specialists in Sangli, Tasgaon, and Budhgaon.
              </p>
            </div>

            <div className="shrink-0 flex md:flex-col gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold text-center">
                7 Supported Modalities
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 text-xs font-bold text-center border border-teal-100">
                100% Private & HIPAA Aware
              </span>
            </div>
          </div>
        </div>

        {/* Medical Emergency Disclaimer */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900">
            <span className="font-bold">Medical Disclaimer: </span>
            This AI-assisted tool is for educational, preliminary triage, and patient comprehension assistance.
            It does not replace certified physician diagnosis. For acute emergencies (severe chest pain, stroke symptoms, major trauma),
            immediately call <a href="tel:108" className="font-black text-red-600 underline">108 (Ambulance)</a> or visit the nearest emergency room.
          </div>
        </div>

        {/* Upload Form Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                1. Select Report File & Modality
              </h2>
              <p className="text-xs text-slate-500">
                Accepts X-Rays, MRI, CT, Ultrasound, Blood Tests, ECGs in PDF, PNG, JPG format (Max 16MB)
              </p>
            </div>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Report Title / Patient Note
                </label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="e.g., Chest X-Ray Frontal, Blood Glucose Fasting"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Report Modality
                </label>
                <select
                  value={modality}
                  onChange={(e) => setModality(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium bg-white"
                >
                  <option value="auto_detect">✨ Auto-Detect Modality (AI Recommendation)</option>
                  <option value="xray">🩻 X-Ray (Chest, Bone, Spine)</option>
                  <option value="mri">🧲 MRI Scan (Brain, Spine, Joint)</option>
                  <option value="ct">🔄 CT Scan (Abdomen, Chest, Head)</option>
                  <option value="ultrasound">📡 Ultrasound / Sonography (USG)</option>
                  <option value="blood_test">🩸 Blood Pathology & Biochemical Panel</option>
                  <option value="ecg">📈 12-Lead ECG / EKG</option>
                  <option value="general_document">📄 Other Medical Discharge / Lab Document</option>
                </select>
              </div>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div className="relative border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-3xl p-6 sm:p-10 text-center transition-all bg-slate-50/50 hover:bg-sky-50/20">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg,.dcm"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isAnalyzing}
              />

              <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none">
                <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-inner">
                  {selectedFile ? (
                    <FileCheck className="w-7 h-7 text-teal-600" />
                  ) : (
                    <Upload className="w-7 h-7" />
                  )}
                </div>

                {selectedFile ? (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900">
                      Selected: <span className="text-sky-700">{selectedFile.name}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB &bull; {selectedFile.type || 'Document'}
                    </p>
                    <span className="inline-block mt-2 text-xs font-semibold text-sky-600 underline">
                      Click to replace file
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800">
                      Click to browse or drag and drop your medical report here
                    </p>
                    <p className="text-xs text-slate-500">
                      Supports PDF, PNG, JPG, JPEG (High-resolution imaging recommended)
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Image Preview if provided */}
            {previewUrl && (
              <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-4">
                <img
                  src={previewUrl}
                  alt="Report Scan Preview"
                  className="w-16 h-16 object-cover rounded-xl border border-slate-300 shadow-xs"
                />
                <div className="text-xs">
                  <p className="font-bold text-slate-800">Visual Scan Preview Loaded</p>
                  <p className="text-slate-500">Our vision system will evaluate anatomical structures and density gradients.</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Upload Action Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={!selectedFile || isAnalyzing}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-sky-600/30 transition-all flex items-center justify-center gap-2 text-sm"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Scan & Biomarkers...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Start AI Report Analysis</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Analysis Progress Steps Card */}
          {isAnalyzing && (
            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Pipeline Execution in Progress
                  </span>
                </div>
                <span className="text-xs font-mono text-sky-400">{statusMessage}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {stages.map((stg, idx) => {
                  const isDone = activeStage > idx;
                  const isCurrent = activeStage === idx;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isDone
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : isCurrent
                          ? 'border-sky-500 bg-sky-500/20'
                          : 'border-slate-800 bg-slate-800/40 opacity-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : isCurrent ? (
                          <RefreshCw className="w-4 h-4 text-sky-400 animate-spin" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px] text-slate-500">
                            {idx + 1}
                          </div>
                        )}
                        <span className="text-xs font-bold truncate">{stg.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{stg.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 1-Click Clinical Demo Scenarios */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-teal-600" />
                <span>Or Test Drive Realistic Clinical Scenarios (1-Click)</span>
              </h2>
              <p className="text-xs text-slate-500">
                Instantly load and evaluate authentic patient records across various modalities, organs, and severity tiers.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 shrink-0">
              8 Pre-Configured Cases
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
            {demoScenarios.map((sc) => {
              const severityColor =
                sc.severity === 'Critical'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : sc.severity === 'Severe'
                  ? 'bg-orange-50 text-orange-700 border-orange-200'
                  : sc.severity === 'Moderate'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200';

              return (
                <button
                  key={sc.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleSelectDemoScenario(sc.id)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-sky-400 bg-slate-50 hover:bg-sky-50/50 text-left transition-all group flex flex-col justify-between shadow-2xs hover:shadow-md"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{sc.icon}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                          {sc.modality}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${severityColor}`}>
                          {sc.severity}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors line-clamp-1">
                        {sc.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                        {sc.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-sky-600 group-hover:text-sky-700">
                    <span>Analyze Record</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
