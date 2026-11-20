import React from 'react';
import {
  Stethoscope, HeartPulse, ShieldCheck, ShieldAlert,
  AlertTriangle, CheckCircle2, Clock, Sparkles, Activity
} from 'lucide-react';

export function DoctorPortalLogo({ size = 'md', className = '' }) {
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
            Doctor<span className="text-teal-600">Portal</span>
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800 ${badgeSizes}`}>
            Clinical
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          Patient History & Triage Desk
        </p>
      </div>
    </div>
  );
}

export function PatientPortalLogo({ size = 'md', className = '' }) {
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
            Patient<span className="text-sky-600">Health</span>
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-sky-100 text-sky-800 ${badgeSizes}`}>
            Personal
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          Lab Reports & Health Records
        </p>
      </div>
    </div>
  );
}

export function AdminPortalLogo({ size = 'md', className = '' }) {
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
            Admin<span className="text-purple-600">Command</span>
          </span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800 ${badgeSizes}`}>
            Ops & Data
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-medium">
          Patient Enrollment & Data Loader
        </p>
      </div>
    </div>
  );
}

export function UrgencyBadge({ level = 'Routine', size = 'md', showIcon = true }) {
  const normalized = (level || 'Routine').toLowerCase();

  let styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let Icon = CheckCircle2;
  let label = 'Routine';

  if (normalized.includes('crit')) {
    styles = 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-400/40 animate-pulse';
    Icon = ShieldAlert;
    label = 'Critical';
  } else if (normalized.includes('sev')) {
    styles = 'bg-orange-50 text-orange-700 border-orange-300 ring-1 ring-orange-400/30';
    Icon = AlertTriangle;
    label = 'Severe';
  } else if (normalized.includes('mod')) {
    styles = 'bg-amber-50 text-amber-700 border-amber-300';
    Icon = Clock;
    label = 'Moderate';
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
