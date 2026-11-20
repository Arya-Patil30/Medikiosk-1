import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function EmergencyBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { language, t } = useLanguage();

  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white text-sm py-2.5 px-4 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 bg-red-800/80 rounded-full animate-pulse">
            <AlertTriangle className="w-4 h-4 text-white" />
          </span>
          <div className="flex flex-wrap items-center gap-x-2">
            <span className="font-bold tracking-wide">
              {language === 'mr' ? 'वैद्यकीय आणीबाणी सूचना:' : language === 'hi' ? 'चिकित्सा आपातकाल सूचना:' : 'Medical Emergency Alert:'}
            </span>
            <span className="text-red-100">
              {language === 'mr' 
                ? 'छातीत तीव्र वेदना, अचानक पक्षाघात किंवा श्वास घेण्यास अडथळा असल्यास विनाविलंब कॉल करा:' 
                : language === 'hi' 
                ? 'सीने में तेज दर्द, अचानक लकवा या सांस लेने में दिक्कत होने पर तुरंत संपर्क करें:' 
                : 'For severe chest pain, sudden stroke signs (FAST), or breathing crisis, dial immediately:'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="tel:108"
            className="inline-flex items-center gap-1.5 bg-white text-red-700 hover:bg-red-50 font-bold px-3.5 py-1 rounded-full text-xs transition-colors shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>{t('emergency_call')}</span>
          </a>
          <a
            href="tel:112"
            className="hidden sm:inline-flex items-center gap-1.5 bg-red-800/90 hover:bg-red-900 text-white font-medium px-2.5 py-1 rounded-full text-xs transition-colors"
          >
            <span>Natl: 112</span>
          </a>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
            className="text-red-200 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
