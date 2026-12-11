import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Mic, MicOff, Volume2, Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../utils/api';

export default function AssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const { language, t, tr } = useLanguage();
  const { user } = useAuth();

  // Initialize greeting on first open
  useEffect(() => {
    if (messages.length === 0) {
      let welcomeMsg = "Hello! I am your Medikiosk Healthcare Navigator. How can I help you with doctors, lab reports, 3D anatomy, or government schemes today?";
      if (language === 'hi') {
        welcomeMsg = "नमस्ते! मैं आपका मेडीकियोस्क स्वास्थ्य मित्र हूँ। डॉक्टर अपॉइंटमेंट, लैब रिपोर्ट, 3D शरीर या सरकारी योजनाओं में मैं आपकी क्या मदद करूँ?";
      } else if (language === 'mr') {
        welcomeMsg = "नमस्कार! मी आपला मेडीकिओस्क आरोग्य सहाय्यक आहे. डॉक्टर अपॉइंटमेंट, रक्त तपासणी अहवाल, 3D शरीर किंवा सरकारी योजनांबाबत मी कशी मदत करू?";
      }
      setMessages([
        {
          id: 1,
          sender: 'bot',
          text: welcomeMsg,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Speech Recognition (Web Speech API)
  const handleToggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(tr(
        "Speech recognition is not supported in this browser. Please try in Google Chrome or Microsoft Edge.",
        "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया Google Chrome या Microsoft Edge का उपयोग करें।",
        "या ब्राउझरमध्ये आवाज ओळख सेवा उपलब्ध नाही. कृपया Google Chrome किंवा Microsoft Edge वापरा."
      ));
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        handleSend(transcript);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  // Text to Speech
  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    // Strip markdown formatting for voice
    const cleanText = text.replace(/[*#_`]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (overrideText) => {
    const textToSend = overrideText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch(apiUrl('/api/assistant/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language: language,
          user_name: user?.full_name?.split(' ')[0] || 'Friend'
        })
      });

      const data = await res.json();
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: data.response,
        isEmergency: data.is_emergency,
        actionLink: data.action_link,
        actionText: data.action_text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: tr(
            "I am having trouble connecting to the healthcare engine. Please check your connection and try again.",
            "हेल्थकेयर इंजन से जुड़ने में समस्या हो रही है। कृपया अपना नेटवर्क जांचें और पुनः प्रयास करें।",
            "आरोग्य यंत्रणेशी संपर्क साधण्यात अडचण येत आहे. कृपया कनेक्शन तपासा आणि पुन्हा प्रयत्न करा."
          ),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    { label: language === 'mr' ? 'अपॉइंटमेंट कशी बुक करावी?' : language === 'hi' ? 'अपॉइंटमेंट कैसे बुक करें?' : 'How to book an appointment?' },
    { label: language === 'mr' ? 'रक्त अहवाल समजून घ्या' : language === 'hi' ? 'ब्लड रिपोर्ट कैसे समझें' : 'Help me understand my lab report' },
    { label: language === 'mr' ? 'आयुष्मान भारत योजना काय आहे?' : language === 'hi' ? 'आयुष्मान भारत योजना की जानकारी' : 'What is Ayushman Bharat PM-JAY?' },
    { label: language === 'mr' ? '3D शरीराचे अवयव पाहा' : language === 'hi' ? '3D शरीर रचना कैसे देखें' : 'Show me the 3D human anatomy' }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white font-bold p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl hover:shadow-sky-500/30 transform hover:-translate-y-1 transition-all duration-200 group"
          aria-label="Open Healthcare Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white"></span>
          </div>
          <span className="hidden sm:inline font-semibold text-sm">
            {t('assistant_title')}
          </span>
        </button>
      )}

      {/* Chat Window Modal */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="bg-gradient-to-r from-sky-700 via-sky-600 to-teal-600 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide">
                  {t('assistant_title')}
                </h3>
                <span className="text-[11px] text-sky-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                  <span>EN • हिन्दी • मराठी Active</span>
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 mt-0.5 border border-sky-200">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl p-3 leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-sky-600 text-white rounded-br-none'
                      : msg.isEmergency
                      ? 'bg-red-50 text-red-900 border border-red-300 rounded-bl-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-line text-[13px]">{msg.text}</p>

                  {/* Emergency / Action Link Pill */}
                  {msg.actionLink && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/60">
                      <Link
                        to={msg.actionLink}
                        onClick={() => setIsOpen(false)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          msg.isEmergency
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200'
                        }`}
                      >
                        <span>{msg.actionText || tr('Proceed', 'आगे बढ़ें', 'पुढे जा')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                    <span>{msg.time}</span>
                    {msg.sender === 'bot' && (
                      <button
                        onClick={() => speakText(msg.text)}
                        title={tr('Listen to response', 'जवाब सुनें', 'उत्तर ऐका')}
                        className="p-1 hover:text-sky-600 transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-500 text-xs italic">
                <Bot className="w-4 h-4 animate-bounce text-sky-600" />
                <span>{tr('Navigating medical information...', 'चिकित्सा जानकारी खोज रहे हैं...', 'वैद्यकीय माहिती शोधत आहे...')}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-3 py-2 bg-slate-100 border-t border-slate-200 flex gap-1.5 overflow-x-auto no-scrollbar">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p.label)}
                className="shrink-0 text-[11px] bg-white hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 rounded-full px-2.5 py-1 font-medium transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`p-2 rounded-xl transition-colors ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
                title="Voice Dictation"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t('assistant_placeholder')}
                className="flex-1 bg-slate-100 border-none rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="p-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white rounded-xl shadow-xs transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              {t('assistant_disclaimer')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
