import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function EmergencyBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { language, setLanguage, t, tr } = useLanguage();

  return (
    <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white text-sm py-2 px-4 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {!dismissed ? (
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-red-800/80 rounded-full animate-pulse">
              <AlertTriangle className="w-4 h-4 text-white" />
            </span>
            <div className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm">
              <span className="font-bold tracking-wide">
                {tr('Medical Emergency Alert:', 'चिकित्सा आपातकाल सूचना:', 'वैद्यकीय आणीबाणी सूचना:')}
              </span>
              <span className="text-red-100">
                {tr(
                  'For severe chest pain, sudden stroke signs (FAST), or breathing crisis, dial immediately:',
                  'सीने में तेज दर्द, अचानक लकवा या सांस लेने में दिक्कत होने पर तुरंत संपर्क करें:',
                  'छातीत तीव्र वेदना, अचानक पक्षाघात किंवा श्वास घेण्यास अडथळा असल्यास विनाविलंब कॉल करा:'
                )}
              </span>
            </div>
          </div>
        ) : (
          <span className="text-xs font-bold tracking-wide text-red-100">
            {tr('Medikiosk 24/7 Healthcare Navigation', 'मेडीकियोस्क 24/7 स्वास्थ्य सेवा', 'मेडीकिओस्क २४/७ आरोग्य सेवा')}
          </span>
        )}

        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          <div className="flex items-center bg-red-900/60 border border-red-400/40 rounded-full p-0.5 text-[11px] font-bold">
            {[
              { code: 'en', label: 'EN' },
              { code: 'hi', label: 'हिन्दी' },
              { code: 'mr', label: 'मराठी' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  language === item.code ? 'bg-white text-red-700 font-black shadow-xs' : 'text-red-100 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <a
            href="tel:108"
            className="inline-flex items-center gap-1.5 bg-white text-red-700 hover:bg-red-50 font-bold px-3 py-1 rounded-full text-xs transition-colors shadow-sm whitespace-nowrap"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>{t('emergency_call')}</span>
          </a>
          <a
            href="tel:112"
            className="hidden sm:inline-flex items-center gap-1.5 bg-red-800/90 hover:bg-red-900 text-white font-medium px-2.5 py-1 rounded-full text-xs transition-colors whitespace-nowrap"
          >
            <span>{tr('Natl: 112', 'राष्ट्रीय: 112', 'राष्ट्रीय: ११२')}</span>
          </a>
          {!dismissed && (
            <button
              onClick={() => setDismissed(true)}
              aria-label="Dismiss banner"
              className="text-red-200 hover:text-white p-1 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
