import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Phone, ShieldCheck, Heart, Info, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { language, t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-8 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Important Disclaimer Notice */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 mb-10 flex items-start gap-3.5">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <span className="font-bold text-amber-300 block mb-0.5">
              {language === 'mr' ? 'वैधानिक वैद्यकीय सूचना (Medical Disclaimer):' : language === 'hi' ? 'वैधानिक चिकित्सा अस्वीकरण (Medical Disclaimer):' : 'Mandatory Medical Disclaimer:'}
            </span>
            {language === 'mr' 
              ? 'मेडीकिओस्क वरील सर्व माहिती, 3D शरीर रचना आणि अहवाल विश्लेषण हे केवळ शैक्षणिक व मार्गदर्शनाच्या उद्देशाने आहे. हे कोणत्याही अधिकृत वैद्यकीय निदानाची किंवा उपचारांची जागा घेत नाही. गंभीर लक्षणे किंवा आजार असल्यास त्वरित प्रमाणित डॉक्टरांचा सल्ला घ्या.'
              : language === 'hi'
              ? 'मेडीकियोस्क पर प्रदान की गई सभी जानकारी, 3D शारीरिक मॉडल और रिपोर्ट विश्लेषण केवल शैक्षणिक उद्देश्यों के लिए हैं। यह पेशेवर चिकित्सा सलाह, निदान या उपचार का विकल्प नहीं है। किसी भी स्वास्थ्य समस्या के लिए योग्य चिकित्सक से मिलें।'
              : 'All content, 3D anatomical models, and report explanations on Medikiosk are intended strictly for educational and health literacy purposes. They do not constitute formal medical diagnoses or prescriptions. Always consult a qualified healthcare provider.'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Platform Overview */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-black text-lg text-white">
                Medi<span className="text-sky-400">kiosk</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === 'mr' 
                ? 'ग्रामीण आणि शहरी भागातील रुग्णांना प्रमाणित आरोग्य सेवा, तज्ज्ञ डॉक्टर्स आणि सोप्या भाषेत वैद्यकीय मार्गदर्शन पुरवणारे डिजिटल व्यासपीठ.'
                : language === 'hi'
                ? 'ग्रामीण और शहरी क्षेत्रों के नागरिकों को गुणवत्तापूर्ण स्वास्थ्य सेवाएं, योग्य चिकित्सक और सरल चिकित्सा समझ प्रदान करने वाला डिजिटल मंच।'
                : 'A unified healthcare access platform connecting patients with verified doctors, clear diagnostics, government welfare schemes, and 3D medical visualization.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Government Schematics & Portals</span>
            </div>
          </div>

          {/* Col 2: Fast Navigation */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3.5 tracking-wide uppercase">
              {language === 'mr' ? 'आरोग्य सेवा' : language === 'hi' ? 'स्वास्थ्य सेवाएं' : 'Healthcare Services'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/doctors" className="hover:text-sky-400 transition-colors">{t('nav_doctors')}</Link></li>
              <li><Link to="/reports" className="hover:text-sky-400 transition-colors">{t('nav_reports')}</Link></li>
              <li><Link to="/anatomy" className="hover:text-sky-400 transition-colors">{t('nav_anatomy')}</Link></li>
              <li><Link to="/facilities" className="hover:text-sky-400 transition-colors">{t('nav_facilities')}</Link></li>
              <li><Link to="/schemes" className="hover:text-sky-400 transition-colors">{t('nav_schemes')}</Link></li>
            </ul>
          </div>

          {/* Col 3: Emergency Helpline numbers in India */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3.5 tracking-wide uppercase text-red-400">
              {language === 'mr' ? 'तातडीचे आपत्कालीन क्रमांक' : language === 'hi' ? 'आपातकालीन हेल्पलाइन' : 'Emergency Contacts'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span>National Ambulance:</span>
                <a href="tel:108" className="font-bold text-red-400 hover:text-red-300">108</a>
              </li>
              <li className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span>Emergency Services:</span>
                <a href="tel:112" className="font-bold text-red-400 hover:text-red-300">112</a>
              </li>
              <li className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span>National Health Helpline:</span>
                <a href="tel:104" className="font-bold text-teal-400 hover:text-teal-300">104</a>
              </li>
              <li className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span>Ayushman Bharat Help:</span>
                <a href="tel:14555" className="font-bold text-amber-400 hover:text-amber-300">14555</a>
              </li>
            </ul>
          </div>

          {/* Col 4: Verified Data Sources & Accessibility */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3.5 tracking-wide uppercase">
              {language === 'mr' ? 'अधिकृत स्रोत' : language === 'hi' ? 'सत्यापित स्रोत' : 'Data Integrity'}
            </h4>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              Scheme guidelines aligned with National Health Authority (NHA), Ministry of Health & Family Welfare (MoHFW), and Government of Maharashtra.
            </p>
            <div className="bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-[11px] text-slate-300">
              <span className="block font-semibold text-sky-400 mb-0.5">Last Record Audit:</span>
              <span>October 2026 • Verified Public Hospital Registry</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Terms */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Medikiosk. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Patient Rights</span>
            <span className="hover:text-slate-400 cursor-pointer">Audit & Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
