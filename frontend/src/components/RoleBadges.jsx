import React from 'react';
import {
  Stethoscope, HeartPulse, ShieldCheck, ShieldAlert,
  AlertTriangle, CheckCircle2, Clock, Sparkles, Activity
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function DoctorPortalLogo({ size = 'md', className = '' }) {
  const { language, tr } = useLanguage();
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const containerSizes = isSm ? 'w-8 h-8 rounded-lg' : isLg ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSizes = isSm ? 'w-4 h-4' : isLg ? 'w-7 h-7' : 'w-5 h-5';
  const titleSizes = isSm ? 'text-xs' : isLg ? 'text-xl' : 'text-sm font-bold';
  const badgeSizes = isSm ? 'text-[9px]' : isLg ? 'text-xs' : 'text-[10px]';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${containerSizes} bg-gradient-to-br from-teal-500 via-teal-600 to-sky-700 flex items-center justify-center text-white shadow-md shadow-teal-600/25 shrink-0`}>
        <Stethoscope className={`${iconSizes} stroke-[2.2]`} />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight text-slate-900 ${titleSizes}`}>
            {language === 'mr' ? <>डॉक्टर<span className="text-teal-600">पोर्टल</span></> : language === 'hi' ? <>डॉक्टर<span className="text-teal-600">पोर्टल</span></> : <>Doctor<span className="text-teal-600">Portal</span></>}
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800 ${badgeSizes}`}>
            {tr('Clinical', 'क्लिनिकल', 'वैद्यकीय')}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          {tr('Patient History & Triage Desk', 'मरीज इतिहास एवं ट्राइएज डेस्क', 'रुग्ण इतिहास व तपासणी डेस्क')}
        </p>
      </div>
    </div>
  );
}

export function PatientPortalLogo({ size = 'md', className = '' }) {
  const { language, tr } = useLanguage();
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const containerSizes = isSm ? 'w-8 h-8 rounded-lg' : isLg ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSizes = isSm ? 'w-4 h-4' : isLg ? 'w-7 h-7' : 'w-5 h-5';
  const titleSizes = isSm ? 'text-xs' : isLg ? 'text-xl' : 'text-sm font-bold';
  const badgeSizes = isSm ? 'text-[9px]' : isLg ? 'text-xs' : 'text-[10px]';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${containerSizes} bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-sky-600/25 shrink-0`}>
        <HeartPulse className={`${iconSizes} stroke-[2.2]`} />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight text-slate-900 ${titleSizes}`}>
            {language === 'mr' ? <>रुग्ण<span className="text-sky-600">आरोग्य</span></> : language === 'hi' ? <>रोगी<span className="text-sky-600">स्वास्थ्य</span></> : <>Patient<span className="text-sky-600">Health</span></>}
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-sky-100 text-sky-800 ${badgeSizes}`}>
            {tr('Personal', 'व्यक्तिगत', 'वैयक्तिक')}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          {tr('Lab Reports & Health Records', 'लैब रिपोर्ट व स्वास्थ्य रिकॉर्ड', 'लॅब अहवाल व आरोग्य नोंदी')}
        </p>
      </div>
    </div>
  );
}

export function AdminPortalLogo({ size = 'md', className = '' }) {
  const { language, tr } = useLanguage();
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const containerSizes = isSm ? 'w-8 h-8 rounded-lg' : isLg ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSizes = isSm ? 'w-4 h-4' : isLg ? 'w-7 h-7' : 'w-5 h-5';
  const titleSizes = isSm ? 'text-xs' : isLg ? 'text-xl' : 'text-sm font-bold';
  const badgeSizes = isSm ? 'text-[9px]' : isLg ? 'text-xs' : 'text-[10px]';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`${containerSizes} bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-purple-600/25 shrink-0`}>
        <ShieldCheck className={`${iconSizes} stroke-[2.2]`} />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight text-slate-900 ${titleSizes}`}>
            {language === 'mr' ? <>प्रशासक<span className="text-purple-600">केंद्र</span></> : language === 'hi' ? <>प्रशासन<span className="text-purple-600">कमांड</span></> : <>Admin<span className="text-purple-600">Command</span></>}
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800 ${badgeSizes}`}>
            {tr('Ops & Data', 'प्रबंधन', 'व्यवस्थापन')}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          {tr('Patient Enrollment & Data Loader', 'मरीज नामांकन व डेटा प्रबंधन', 'रुग्ण नोंदणी व डेटा व्यवस्थापन')}
        </p>
      </div>
    </div>
  );
}

export function UrgencyBadge({ level = 'Routine', size = 'md', showIcon = true }) {
  const { tr } = useLanguage();
  const normalized = (level || 'Routine').toLowerCase();

  let styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let Icon = CheckCircle2;
  let label = tr('Routine', 'नियमित', 'नियमित');

  if (normalized.includes('crit')) {
    styles = 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-400/40 animate-pulse';
    Icon = ShieldAlert;
    label = tr('Critical', 'अति गंभीर', 'अति गंभीर');
  } else if (normalized.includes('sev')) {
    styles = 'bg-orange-50 text-orange-700 border-orange-300 ring-1 ring-orange-400/30';
    Icon = AlertTriangle;
    label = tr('Severe', 'गंभीर', 'गंभीर');
  } else if (normalized.includes('mod')) {
    styles = 'bg-amber-50 text-amber-700 border-amber-300';
    Icon = Clock;
    label = tr('Moderate', 'मध्यम', 'मध्यम');
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-bold ${padding} ${styles}`}>
      {showIcon && <Icon className={`${iconSize} shrink-0`} />}
      <span>{label}</span>
    </span>
  );
}
