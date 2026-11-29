'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { useAuth } from '@/context/AuthContext';
import { saveChatMessageToFirestore, saveKundliToFirestore } from '@/lib/firestoreService';
import { t } from '@/lib/i18n';
import { GeminiConsultMessage } from '@/types/astrology';
import PanditJiIcon from '@/components/PanditJiIcon';
import WhatsAppReportModal from '@/components/WhatsAppReportModal';
import { resilientFetch } from '@/lib/resilientFetch';
import {
  Sparkles,
  Send,
  User,
  Trash2,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  Briefcase,
  Heart,
  Coins,
  Plane,
  Home,
  Baby,
  Terminal,
  Code,
  Cpu,
  Loader2,
  Lock,
  Activity,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

function formatDashaDisplay(dasha: any, isEn: boolean = false): string {
  if (!dasha) return isEn ? 'N/A' : 'उपलब्ध नहीं';
  if (typeof dasha === 'string') return dasha;

  const extractPlanet = (d: any) => {
    if (!d) return null;
    if (typeof d === 'string') return d;
    if (typeof d === 'object') return d.planet || d.name || d.lord || null;
    return String(d);
  };

  const maha = extractPlanet(dasha.mahadasha) || extractPlanet(dasha.major) || 'N/A';
  const antar =
    extractPlanet(dasha.antardasha) ||
    extractPlanet(dasha.antardasha_Bhukti) ||
    extractPlanet(dasha.sub) ||
    'N/A';
  const prat =
    extractPlanet(dasha.pratyantardasha) ||
    extractPlanet(dasha.pratyantardasha_Antara) ||
    extractPlanet(dasha.pratyantar) ||
    null;

  if (isEn) {
    if (prat) {
      return `Mahadasha: ${maha} → Antardasha: ${antar} → Pratyantardasha: ${prat}`;
    }
    return `Mahadasha: ${maha} → Antardasha: ${antar}`;
  }

  if (prat) {
    return `महादशा: ${maha} → अंतर्दशा: ${antar} → प्रत्यंतर्दशा: ${prat}`;
  }
  return `महादशा: ${maha} → अंतर्दशा: ${antar}`;
}

function parseInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-[#231A12] dark:text-[#D4AF37]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic text-[#3F2E1D] dark:text-[#E6D7C3]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function renderFormattedContent(content: string, onSelectQuestion?: (q: string) => void) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  const followUpQuestions: string[] = [];
  let inFollowUpSection = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      elements.push(<div key={`empty-${i}`} className="h-1.5" />);
      continue;
    }

    if (
      trimmed.includes('अगले संभावित प्रश्न') ||
      trimmed.includes('Suggested Follow-up') ||
      trimmed.includes('५.')
    ) {
      inFollowUpSection = true;
    }

    if (inFollowUpSection && /^[1-9]\.\s*[\*\_]?(.*?)[\*\_]?$/.test(trimmed)) {
      const match = trimmed
        .replace(/^[1-9]\.\s*[\*\_]?/, '')
        .replace(/[\*\_]+$/, '')
        .trim();
      if (match.length > 5) {
        followUpQuestions.push(match);
      }
    }

    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      elements.push(
        <hr key={`hr-${i}`} className="my-3 border-t border-[#E4D5B7] dark:border-[#443525]" />
      );
      continue;
    }

    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^#+\s*/, '');
      const isPlainSummary = title.includes('सरल शब्दों में मुख्य निष्कर्ष') || title.includes('Simple Takeaway');
      elements.push(
        <div
          key={`h-${i}`}
          className={`font-bold ${
            isPlainSummary
              ? 'text-[#B87314] dark:text-[#D4AF37] mt-3 mb-1.5 text-sm sm:text-base flex items-center gap-1.5'
              : 'text-[#B87314] dark:text-[#D4AF37] mt-2.5 mb-1 text-sm sm:text-base border-b border-[#E4D5B7] dark:border-[#443525] pb-0.5'
          }`}
        >
          {isPlainSummary && <Sparkles className="w-4 h-4 text-[#B87314] shrink-0" />}
          <span>{title}</span>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      const bulletText = trimmed.substring(2);
      elements.push(
        <div key={`b-${i}`} className="flex items-start gap-1.5 my-0.5 pl-0.5">
          <span className="text-[#B87314] font-bold shrink-0">•</span>
          <span className="flex-1 leading-relaxed">{parseInlineMarkdown(bulletText)}</span>
        </div>
      );
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="my-0.5 leading-relaxed">
        {parseInlineMarkdown(trimmed)}
      </p>
    );
  }

  return (
    <div className="space-y-1 text-sm sm:text-base leading-relaxed text-[#231A12] dark:text-[#FAF4E6]">
      {elements}

      {followUpQuestions.length > 0 && onSelectQuestion && (
        <div className="mt-3 pt-2 border-t border-[#E4D5B7] dark:border-[#443525]">
          <div className="text-xs sm:text-sm font-bold text-[#B87314] dark:text-[#D4AF37] mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#B87314]" />
            <span>सुझाए गए प्रश्न (क्लिक करके पूछें):</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {followUpQuestions.map((q, qIdx) => (
              <button
                key={qIdx}
                type="button"
                onClick={() => onSelectQuestion(q)}
                className="text-left px-3 py-2 rounded-xl bg-[#F3E8D2] hover:bg-[#E4D5B7] dark:bg-[#2A1F16] dark:hover:bg-[#443525] border border-[#E4D5B7] dark:border-[#443525] text-[#231A12] dark:text-[#FFFDF7] text-xs sm:text-sm font-medium transition flex items-center justify-between group shadow-sm"
              >
                <span>{q}</span>
                <span className="text-[#B87314] group-hover:translate-x-0.5 transition-transform text-xs sm:text-sm">
                  →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AstrologyChat() {
  const { input, kpMatrix, language, chatMessages, addChatMessage, clearChat } = useAstrologyStore();
  const { user, uid, signInWithGoogle, signInWithGoogleRedirect } = useAuth();

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showLoginGateModal, setShowLoginGateModal] = useState(false);
  const [showWhatsAppReportModal, setShowWhatsAppReportModal] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [isGateLoggingIn, setIsGateLoggingIn] = useState(false);
  const [gateLoginError, setGateLoginError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const isInitialMount = useRef(true);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    setIsMounted(true);
    // Initial auto-focus
    setTimeout(() => {
      chatInputRef.current?.focus();
    }, 100);
  }, []);

  // Auto-answer queued question when user logs in (including returning from mobile redirect)
  useEffect(() => {
    if (!isMounted || !user?.isLoggedIn) return;

    let savedQ: string | null = null;
    try {
      savedQ =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('vedic_pending_question')
          : null;
    } catch (e) {}

    const questionToRun = savedQ || pendingQuestion;
    if (questionToRun) {
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('vedic_pending_question');
        }
      } catch (e) {}
      setPendingQuestion(null);
      setShowLoginGateModal(false);
      setGateLoginError(null);

      const timer = setTimeout(() => {
        executePrediction(questionToRun);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [user?.isLoggedIn, isMounted]);

  // Auto-focus input when AI response finishes (isLoading goes from true to false)
  useEffect(() => {
    if (wasLoadingRef.current && !isLoading) {
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 50);
    }
    wasLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    // Only scroll the internal chat container, NEVER the window/page
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [chatMessages, isLoading, streamingText]);

  // Voice Recognition Handler
  const toggleSpeechRecognition = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition: unknown }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        language === 'hi'
          ? 'आपके ब्राउज़र में वॉयस इनपुट समर्थित नहीं है। कृपया Chrome या Edge का उपयोग करें।'
          : 'Speech recognition is not supported in this browser. Please use Chrome or Edge.'
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRecognition as any)();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSend = async (customPrompt?: string) => {
    const promptToSend = customPrompt || inputMessage.trim();
    if (!promptToSend || isLoading || !kpMatrix) return;

    // Gated Google (Gmail) login enforcement
    if (!user?.isLoggedIn) {
      setPendingQuestion(promptToSend);
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem('vedic_pending_question', promptToSend);
        } catch (e) {}
      }
      setGateLoginError(null);
      setShowLoginGateModal(true);
      return;
    }

    await executePrediction(promptToSend);
  };

  const handleGateLogin = async () => {
    if (isGateLoggingIn) return;
    setIsGateLoggingIn(true);
    setGateLoginError(null);

    // Save pending question to sessionStorage so it persists across potential redirects
    const currentQ = pendingQuestion;
    if (currentQ && typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('vedic_pending_question', currentQ);
      } catch (e) {}
    }

    try {
      const fbUser = await signInWithGoogle();
      if (fbUser) {
        setShowLoginGateModal(false);
        const questionToRun = currentQ;
        setPendingQuestion(null);
        if (typeof window !== 'undefined') {
          try {
            sessionStorage.removeItem('vedic_pending_question');
          } catch (e) {}
        }
        if (questionToRun) {
          setTimeout(() => {
            executePrediction(questionToRun);
          }, 200);
        }
      }
    } catch (err: any) {
      console.warn('Login gate error:', err);
      const code = err?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setGateLoginError(
          language === 'hi'
            ? 'लॉगिन विंडो बंद कर दी गई। यदि आपके ब्राउज़र में पॉपअप समस्या है, तो कृपया नीचे दिए गए "पेज रीडायरेक्ट" विकल्प का उपयोग करें।'
            : 'Sign-in window was closed. If popups are restricted in your browser, please use the "Direct Redirect" option below.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setGateLoginError(
          language === 'hi'
            ? 'यह डोमेन Firebase Authentication में अधिकृत नहीं है (Unauthorized Domain)। कृपया Firebase Console > Authentication > Settings > Authorized Domains में vedicwisdom.world तथा वर्तमान डोमेन जोड़ें।'
            : 'This domain is not authorized in Firebase Authentication. Please add vedicwisdom.world and your Vercel deployment domain to Firebase Console > Authentication > Settings > Authorized domains.'
        );
      } else if (code === 'auth/popup-blocked') {
        setGateLoginError(
          language === 'hi'
            ? 'ब्राउज़र द्वारा पॉपअप ब्लॉक किया गया। Google लॉगिन पेज पर पुनः निर्देशित किया जा रहा है...'
            : 'Popup blocked by browser. Redirecting to Google Sign-In page...'
        );
        try {
          await signInWithGoogleRedirect();
        } catch (redirectErr: any) {
          setGateLoginError(redirectErr?.message || 'Redirect failed');
        }
      } else {
        setGateLoginError(
          err?.message ||
            (language === 'hi'
              ? 'Google लॉगिन में त्रुटि हुई। कृपया पुनः प्रयास करें।'
              : 'Google Sign-In failed. Please try again.')
        );
      }
    } finally {
      setIsGateLoggingIn(false);
    }
  };

  const handleDirectRedirectLogin = async () => {
    if (isGateLoggingIn) return;
    setIsGateLoggingIn(true);
    setGateLoginError(null);

    if (pendingQuestion && typeof window !== 'undefined') {
      try {
        sessionStorage.setItem('vedic_pending_question', pendingQuestion);
      } catch (e) {}
    }

    try {
      await signInWithGoogleRedirect();
    } catch (err: any) {
      console.warn('Direct redirect error:', err);
      setGateLoginError(err?.message || 'Redirect failed');
      setIsGateLoggingIn(false);
    }
  };

  const executePrediction = async (promptToSend: string) => {
    const userMsg: GeminiConsultMessage = {
      role: 'user',
      content: promptToSend,
      timestamp: new Date().toISOString(),
    };

    addChatMessage(userMsg);
    setInputMessage('');
    setIsLoading(true);
    setStreamingText('');

    if (uid) {
      saveChatMessageToFirestore(uid, {
        role: 'user',
        content: promptToSend,
        language,
      });
    }

    // Immediately restore cursor focus to input box
    setTimeout(() => {
      chatInputRef.current?.focus();
    }, 50);

    try {
      const res = await resilientFetch('/api/gemini/kp-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDetails: input,
          kpMatrix,
          kundliData: kpMatrix,
          messages: [...chatMessages, userMsg],
          presetQuery: promptToSend,
          language,
          stream: true,
        }),
      });

      if (!res.ok) {
        const errorJson = await res.json().catch(() => null);
        const errDetail = errorJson?.details || errorJson?.error || 'Prediction request failed';
        throw new Error(errDetail);
      }

      let finalBotReply = '';
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const dataStr = trimmed.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  accumulated += parsed.text;
                  setStreamingText(accumulated);
                }
              } catch (e) {
                // Ignore split JSON
              }
            }
          }
        }

        finalBotReply = accumulated.trim();
        if (finalBotReply) {
          addChatMessage({
            role: 'model',
            content: finalBotReply,
            timestamp: new Date().toISOString(),
          });
        }
        setStreamingText('');
      } else {
        const data = await res.json();
        finalBotReply = data.reply || data.text || 'Unable to generate prediction response.';
        const modelMsg: GeminiConsultMessage = {
          role: 'model',
          content: finalBotReply,
          timestamp: new Date().toISOString(),
          debugInfo: data.debug || data.debugInfo,
        };
        addChatMessage(modelMsg);
      }

      // Persist assistant response and latest Kundli to Cloud Firestore
      if (uid && finalBotReply) {
        saveChatMessageToFirestore(uid, {
          role: 'assistant',
          content: finalBotReply,
          language,
        });
        saveKundliToFirestore(uid, input, kpMatrix);
      }
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : String(err);
      let userFriendlyNotice =
        language === 'hi'
          ? 'परामर्श प्राप्त करने में अस्थायी समस्या हुई। कृपया पुनः प्रयास करें।'
          : 'A temporary error occurred while communicating with the Astrological AI Engine. Please try again.';

      if (/quota|RESOURCE_EXHAUSTED|limit/i.test(errMsg)) {
        userFriendlyNotice =
          language === 'hi'
            ? 'Google Gemini API का दैनिक कोटा (Free Tier Request Limit) पूरा हो गया है। कृपया कुछ समय बाद प्रयास करें या नया API Key अपडेट करें।'
            : 'Gemini API daily quota limit reached. Please try again later or update the API Key.';
      }

      addChatMessage({
        role: 'model',
        content: userFriendlyNotice,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
      setStreamingText('');
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 50);
    }
  };

  const PRESET_CHIPS = [
    {
      id: 'marriage',
      icon: Heart,
      labelEn: 'When will I get married?',
      labelHi: 'मेरी शादी कब होगी?',
      promptEn:
        'When will I get married? Analyze marriage timing, spouse characteristics, and marital harmony based on my 7th cusp sub-lord and active Dasha.',
      promptHi:
        'मेरी शादी कब होगी? ७वें भाव के उप-स्वामी और वर्तमान दशा के आधार पर विवाह के समय और वैवाहिक जीवन का विश्लेषण करें।',
    },
    {
      id: 'career_business',
      icon: Briefcase,
      labelEn: 'Which career or business is best for me?',
      labelHi: 'मेरे लिए सबसे अच्छा करियर या बिज़नेस क्या रहेगा?',
      promptEn:
        'Which career or business is best for me? Evaluate suitable professions, job vs business prospects, and success factors based on my 10th, 6th, and 7th houses.',
      promptHi:
        'मेरे लिए सबसे अच्छा करियर या बिज़नेस क्या रहेगा? १०वें, ६वें और ७वें भाव के आधार पर नौकरी बनाम व्यवसाय और अनुकूल कार्यक्षेत्र का विश्लेषण करें।',
    },
    {
      id: 'child',
      icon: Baby,
      labelEn: 'When will we be blessed with a child?',
      labelHi: 'संतान सुख कब प्राप्त होगा?',
      promptEn:
        'When will we be blessed with a child? Assess childbirth promise and timing using the 5th and 11th cusp sub-lords and active Dasha.',
      promptHi:
        'संतान सुख कब प्राप्त होगा? ५वें एवं ११वें भाव के उप-स्वामी और दशा के आधार पर संतान प्राप्ति के योग एवं समय का विश्लेषण करें।',
    },
    {
      id: 'wealth',
      icon: Coins,
      labelEn: 'How will my financial growth and wealth be?',
      labelHi: 'मेरी आर्थिक स्थिति और धन-लाभ कैसा रहेगा?',
      promptEn:
        'How will my financial growth and wealth be? Analyze wealth accumulation, earnings, and financial stability from the 2nd and 11th houses.',
      promptHi:
        'मेरी आर्थिक स्थिति और धन-लाभ कैसा रहेगा? २रे और ११वें भाव के अनुसार धन संचय, आमदनी और आर्थिक समृद्धि का विश्लेषण करें।',
    },
    {
      id: 'property',
      icon: Home,
      labelEn: 'When will I buy my own house or property?',
      labelHi: 'अपना घर या प्रॉपर्टी खरीदने का योग कब है?',
      promptEn:
        'When will I buy my own house or property? Evaluate real estate, vehicle, and land purchase prospects from the 4th and 11th houses.',
      promptHi:
        'अपना घर या प्रॉपर्टी खरीदने का योग कब है? ४थे और ११वें भाव के आधार पर भूमि, मकान और संपत्ति क्रय के योग बताएं।',
    },
    {
      id: 'foreign',
      icon: Plane,
      labelEn: 'Are there chances of foreign travel or settlement?',
      labelHi: 'विदेश यात्रा या विदेश में बसने के क्या योग हैं?',
      promptEn:
        'Are there chances of foreign travel or settlement? Evaluate overseas travel, work, and settlement prospects from the 3rd, 9th, and 12th houses.',
      promptHi:
        'विदेश यात्रा या विदेश में बसने के क्या योग हैं? ३रे, ९वें और १२वें भाव के आधार पर विदेश यात्रा, शिक्षा या स्थायी निवास के योग बताएं।',
    },
    {
      id: 'promotion',
      icon: TrendingUp,
      labelEn: 'How is my upcoming year for job change or promotion?',
      labelHi: 'नौकरी में प्रमोशन या बदलाव कब होगा?',
      promptEn:
        'How is my upcoming year for job change or promotion? Evaluate job promotion, appraisal, or career shift timing in the upcoming period.',
      promptHi:
        'नौकरी में प्रमोशन या बदलाव कब होगा? आने वाले समय में पदोन्नति, स्थानांतरण या नई नौकरी के योग का विश्लेषण करें।',
    },
    {
      id: 'health',
      icon: Activity,
      labelEn: 'How will my health and mental peace remain?',
      labelHi: 'मेरा स्वास्थ्य और मानसिक शांति कैसी रहेगी?',
      promptEn:
        'How will my health and mental peace remain? Analyze physical vitality, mental peace, and precautions indicated by the 1st, 6th, and 8th houses.',
      promptHi:
        'मेरा स्वास्थ्य और मानसिक शांति कैसी रहेगी? १ले, ६ठे और ८वें भाव के आधार पर स्वास्थ्य, मानसिक शांति और आवश्यक सावधानियों का विश्लेषण करें।',
    },
    {
      id: 'obstacles',
      icon: ShieldCheck,
      labelEn: 'When will my current financial or career obstacles end?',
      labelHi: 'वर्तमान समस्याएं और रुकावटें कब दूर होंगी?',
      promptEn:
        'When will my current financial or career obstacles end? Analyze the timing of relief from active challenges and upcoming favorable transit/dasha.',
      promptHi:
        'वर्तमान समस्याएं और रुकावटें कब दूर होंगी? चल रही कठिनाइयों से मुक्ति का समय और आने वाले शुभ समय का विश्लेषण करें।',
    },
    {
      id: 'remedies',
      icon: Sparkles,
      labelEn: 'What simple remedies should I follow right now?',
      labelHi: 'अभी मुझे कौन-से सरल उपाय करने चाहिए?',
      promptEn:
        'What simple remedies should I follow right now? Provide practical, authentic Vedic and Astro-Vastu remedies for planetary pacification.',
      promptHi:
        'अभी मुझे कौन-से सरल उपाय करने चाहिए? वर्तमान दशा और ग्रह शांति के लिए व्यावहारिक और सरल वैदिक एवं वास्तु उपाय बताएं।',
    },
  ];

  return (
    <div
      className={`w-full max-w-full overflow-hidden bg-[#FFFDF9] dark:bg-[#211B15] border border-[#D9C6A5] dark:border-[#443525] rounded-2xl shadow-sandalwood flex flex-col transition-all duration-300 ${
        isExpanded ? 'min-h-[750px]' : 'min-h-[580px]'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-[#D9C6A5] dark:border-[#443525] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PanditJiIcon size={40} />
          <div>
            <h3 className="text-base sm:text-lg font-bold font-serif text-[#24180C] dark:text-[#FFFDF9] flex items-center gap-2">
              {language === 'hi' ? 'वैदिकविज़डम AI मार्गदर्शक' : 'VedicWisdom AI Guide'}
              <span className="w-2 h-2 rounded-full bg-[#4A6B53] animate-pulse" />
            </h3>
            <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3]">
              {language === 'hi'
                ? 'शास्त्रीय ज्योतिष नियमों पर आधारित विश्लेषणात्मक AI सहायक।'
                : 'AI-powered analytical assistant based on classical Jyotish rules.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Send Report on WhatsApp Trigger */}
          <button
            type="button"
            onClick={() => setShowWhatsAppReportModal(true)}
            aria-label={language === 'hi' ? 'व्हाट्सएप पर रिपोर्ट प्राप्त करें' : 'Send Report on WhatsApp'}
            className="min-h-[46px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] font-semibold text-xs sm:text-sm transition shadow-xs"
            title={language === 'hi' ? 'व्हाट्सएप पर रिपोर्ट प्राप्त करें' : 'Send Report on WhatsApp'}
          >
            <span>📲</span>
            <span className="hidden sm:inline">
              {language === 'hi' ? 'व्हाट्सएप रिपोर्ट' : 'WhatsApp Report'}
            </span>
          </button>

          <button
            type="button"
            onClick={clearChat}
            aria-label={language === 'hi' ? 'चैट इतिहास साफ़ करें' : 'Clear Chat History'}
            title="Clear Chat History"
            className="min-h-[46px] min-w-[46px] p-2 rounded-xl text-[#5E4B38] dark:text-[#A89886] hover:text-[#C2592B] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] transition flex items-center justify-center border border-transparent hover:border-[#D9C6A5] dark:hover:border-[#443525]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? 'Collapse Chat Window' : 'Expand Chat Window'}
            title={isExpanded ? 'Collapse' : 'Expand'}
            className="p-1.5 rounded-lg text-[#574838] dark:text-[#A89886] hover:text-[#231A12] dark:hover:text-[#FFFDF7] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] transition"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Active Kundli Calculation HUD Status Bar */}
      <div className="px-4 py-2.5 bg-[#F3E8D2] dark:bg-[#1A140E] border-b border-[#E4D5B7] dark:border-[#443525] text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 text-[#231A12] dark:text-[#FFFDF7]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#B87314] dark:text-[#D4AF37] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#B87314]" />
            {input.name
              ? language === 'hi'
                ? `${input.name} की कुंडली:`
                : `${input.name}'s Chart:`
              : language === 'hi'
              ? 'सक्रिय कुंडली गणना:'
              : 'Active Kundli Grounding:'}
          </span>
          <span className="bg-[#FFFDF7] dark:bg-[#2A1F16] border border-[#E4D5B7] dark:border-[#443525] px-2.5 py-1 rounded text-xs">
            {language === 'hi' ? 'लग्न: ' : 'Asc: '}
            <strong className="text-[#231A12] dark:text-[#D4AF37]">
              {language === 'hi'
                ? kpMatrix?.cusps?.[0]?.hindiSignName || kpMatrix?.cusps?.[0]?.signName || 'वृश्चिक'
                : kpMatrix?.cusps?.[0]?.signName || 'Scorpio'}
            </strong>
          </span>
          <span className="bg-[#FFFDF7] dark:bg-[#2A1F16] border border-[#E4D5B7] dark:border-[#443525] px-2.5 py-1 rounded text-xs">
            {language === 'hi' ? 'चन्द्र: ' : 'Moon: '}
            <strong className="text-[#231A12] dark:text-[#D4AF37]">
              {language === 'hi'
                ? kpMatrix?.planets?.find((p) => p.name.toLowerCase() === 'moon')?.hindiSignName || kpMatrix?.planets?.find((p) => p.name.toLowerCase() === 'moon')?.signName || 'वृश्चिक'
                : kpMatrix?.planets?.find((p) => p.name.toLowerCase() === 'moon')?.signName || 'Scorpio'}
            </strong>
          </span>
          <span className="hidden sm:inline bg-[#FFFDF7] dark:bg-[#2A1F16] border border-[#E4D5B7] dark:border-[#443525] px-2.5 py-1 rounded text-xs">
            {formatDashaDisplay(kpMatrix?.currentDasha, language === 'en')}
          </span>
        </div>
        {input.dateOfBirth && (
          <div className="text-xs text-[#3F2E1D] dark:text-[#E6D7C3] font-medium">
            {input.dateOfBirth} | {input.timeOfBirth || '12:00'} | {input.placeName || (language === 'hi' ? 'भारत' : 'India')}
          </div>
        )}
      </div>

      {/* Preset Inquiry Chips */}
      <div className="p-3.5 border-b border-[#D9C6A5] dark:border-[#443525] bg-[#FAF6EE]/80 dark:bg-[#16120E]/50 overflow-x-auto">
        <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm whitespace-nowrap">
          {PRESET_CHIPS.map((chip) => {
            const Icon = chip.icon;
            const label = language === 'hi' ? chip.labelHi : chip.labelEn;
            const prompt = language === 'hi' ? chip.promptHi : chip.promptEn;

            return (
              <button
                key={chip.id}
                type="button"
                disabled={isLoading}
                onClick={() => handleSend(prompt)}
                className="min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] text-[#24180C] dark:text-[#F9F3E6] font-semibold text-xs sm:text-sm shadow-xs transition disabled:opacity-50"
              >
                <Icon className="w-4 h-4 text-[#5C3A16] dark:text-[#CFA649]" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feed */}
      <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[490px]">
        {chatMessages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={index}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {isUser ? (
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E]">
                  <User className="w-4 h-4" />
                </div>
              ) : (
                <PanditJiIcon size={28} />
              )}

              <div
                className={`max-w-[88%] sm:max-w-[85%] rounded-2xl p-4 text-[15px] sm:text-base leading-relaxed ${
                  isUser
                    ? 'bg-[#F3E9D6] dark:bg-[#28211A] text-[#24180C] dark:text-[#FFFDF9] border border-[#D9C6A5] dark:border-[#443525]'
                    : 'bg-[#FFFDF9] dark:bg-[#16120E] text-[#24180C] dark:text-[#FFFDF9] border border-[#D9C6A5] dark:border-[#443525] shadow-xs'
                }`}
              >
                {isUser ? (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                ) : (
                  renderFormattedContent(
                    index === 0 &&
                      (msg.content.includes('Gemini Astro') || msg.content.includes('VedicWisdom'))
                      ? language === 'hi'
                        ? 'नमस्ते! मैं वैदिकविज़डम AI मार्गदर्शक हूँ। आप अपनी कुंडली के बारे में क्या जानना चाहते हैं?'
                        : 'Namaste! I am VedicWisdom AI Guide. How may I assist with your birth chart today?'
                      : msg.content,
                    (q) => handleSend(q)
                  )
                )}
                <div
                  suppressHydrationWarning
                  className="text-xs mt-1.5 text-[#5E4B38] dark:text-[#A89886]"
                >
                  {isMounted && msg.timestamp
                    ? new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : ''}
                </div>
              </div>
            </div>
          );
        })}

        {streamingText && (
          <div className="flex items-start gap-3 animate-fade-in">
            <PanditJiIcon size={28} />
            <div className="max-w-[88%] sm:max-w-[85%] rounded-2xl p-4 text-[15px] sm:text-base leading-relaxed bg-[#FFFDF9] dark:bg-[#16120E] text-[#24180C] dark:text-[#FFFDF9] border border-[#D9C6A5] dark:border-[#443525] shadow-xs">
              <div className="whitespace-pre-wrap">{streamingText}</div>
              <span className="inline-block w-1.5 h-3.5 ml-1 bg-[#5C3A16] dark:bg-[#CFA649] animate-pulse rounded-full align-middle" />
            </div>
          </div>
        )}

        {isLoading && !streamingText && (
          <div className="flex items-start gap-3 animate-fade-in">
            <PanditJiIcon size={28} />
            <div className="bg-[#FFFDF9] dark:bg-[#16120E] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3] flex items-center gap-2 border border-[#D9C6A5] dark:border-[#443525]">
              <Sparkles className="w-4 h-4 text-[#5C3A16] dark:text-[#CFA649] animate-spin" />
              <span>{language === 'hi' ? 'वैदिकविज़डम AI गणना कर रहा है...' : 'VedicWisdom AI Guide is evaluating kundli coordinates...'}</span>
            </div>
          </div>
        )}

        {/* Post-Consultation WhatsApp Report Prompt */}
        {chatMessages.filter((m) => m.role === 'user').length >= 1 && !isLoading && !streamingText && (
          <div className="mt-2 p-3.5 sm:p-4 rounded-2xl bg-[#FFFDF9] dark:bg-[#16120E] border-[1.5px] border-[#7A5428] dark:border-[#B89242] shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg">📲</span>
              <div>
                <p className="font-bold text-[#24180C] dark:text-[#FFFDF9]">
                  {language === 'hi'
                    ? 'परामर्श सारांश व्हाट्सएप पर प्राप्त करें'
                    : 'Get Full Consultation on WhatsApp'}
                </p>
                <p className="text-[11px] sm:text-xs text-[#3F2E1D] dark:text-[#E6D7C3]">
                  {language === 'hi'
                    ? 'अपनी संपूर्ण जन्मकुंडली व चैट उत्तरों की ब्रांडेड रिपोर्ट प्राप्त करें।'
                    : 'Receive your customized birth chart & answers directly.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowWhatsAppReportModal(true)}
              className="min-h-[46px] px-4 py-2 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] border border-[#B08942] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] font-semibold text-xs transition shadow-xs flex items-center gap-1.5"
            >
              <span>📲</span>
              <span>{language === 'hi' ? 'व्हाट्सएप पर भेजें' : 'Send to WhatsApp'}</span>
            </button>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Sticky Mobile Input Bar with 46px Touch Targets */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="sticky bottom-0 z-20 p-2.5 sm:p-3.5 border-t border-[#D9C6A5] dark:border-[#443525] flex items-center gap-2 sm:gap-3 bg-[#FFFDF9]/95 dark:bg-[#16120E]/95 backdrop-blur-md w-full min-w-0"
      >
        <button
          type="button"
          disabled={isLoading}
          onClick={toggleSpeechRecognition}
          aria-label={
            isListening
              ? language === 'hi'
                ? 'आवाज़ पहचानना रोकें'
                : 'Stop voice input'
              : language === 'hi'
              ? 'आवाज़ द्वारा पूछें'
              : 'Start voice input'
          }
          title={isListening ? 'Stop listening' : 'Start voice input'}
          className={`shrink-0 min-h-[46px] min-w-[46px] w-12 h-12 flex items-center justify-center rounded-xl border-[1.5px] transition disabled:opacity-50 ${
            isListening
              ? 'bg-[#C2592B] text-white border-[#C2592B] animate-pulse'
              : 'bg-[#FFFDF9] dark:bg-[#28211A] text-[#24180C] dark:text-[#F9F3E6] border-[#7A5428] dark:border-[#B89242] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21]'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <div className="flex-1 min-w-0">
          <input
            ref={chatInputRef}
            id="chat-query-input"
            aria-label={language === 'hi' ? 'अपनी शंका पूछें' : 'Ask specific astrological question'}
            type="text"
            value={inputMessage}
            autoFocus
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={
              isListening
                ? language === 'hi'
                  ? 'सुन रहा हूँ... बोलिए...'
                  : 'Listening... Speak now...'
                : language === 'hi'
                ? 'अपनी शंका पूछें (उदा. मेरी शादी कब होगी?)...'
                : 'Ask specific question (e.g., When will I get married?)...'
            }
            className="w-full min-w-0 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] dark:bg-[#16120E] border border-[#D9C6A5] dark:border-[#443525] text-[15px] sm:text-base text-[#24180C] dark:text-[#FFFDF9] placeholder:text-[#5E4B38] dark:placeholder:text-[#A89886] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A5428] dark:focus-visible:ring-[#CFA649] transition"
          />
        </div>

        <button
          type="submit"
          aria-label={language === 'hi' ? 'संदेश भेजें' : 'Send message'}
          disabled={!inputMessage.trim() || isLoading}
          className="shrink-0 min-h-[46px] min-w-[46px] w-12 h-12 flex items-center justify-center rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] border border-[#B08942] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] font-bold transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Gated Google Login Modal before AI Answer Generation */}
      {showLoginGateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#231A12]/80 backdrop-blur-sm animate-fade-in">
          <div
            className="relative w-full max-w-md bg-[#FFFDF7] dark:bg-[#1A140E] border-2 border-[#D4AF37] rounded-2xl shadow-2xl overflow-hidden p-5 sm:p-6 text-center space-y-4 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setShowLoginGateModal(false);
                setTimeout(() => chatInputRef.current?.focus(), 50);
              }}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center absolute right-3.5 top-3.5 p-1 rounded-lg text-[#3F2E1D] hover:text-[#24180C] dark:text-[#E6D7C3] dark:hover:text-white hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] transition"
            >
              ✕
            </button>

            <div className="w-14 h-14 mx-auto rounded-full bg-[#5C3A16]/10 dark:bg-[#CFA649]/10 border border-[#B08942] dark:border-[#B89242] flex items-center justify-center">
              <svg className="w-7 h-7" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.28-2.1 3.645-5.2 3.645-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.9-3.05c-1.08.72-2.46 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.24C.45 8.16 0 9.92 0 12c0 2.08.45 3.84 1.24 5.41l4.04-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.59l4.04 3.15c.95-2.83 3.6-4.99 6.72-4.99z"
                />
              </svg>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif text-[#24180C] dark:text-[#FFFDF9]">
                {language === 'hi'
                  ? 'सटीक ज्योतिषीय विश्लेषण अनलॉक करें'
                  : 'Unlock Your Astrological Guidance'}
              </h3>
              <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3] mt-1.5 leading-relaxed">
                {language === 'hi'
                  ? 'अपना सटीक ज्योतिषीय विश्लेषण देखने और अपनी कुंडली सुरक्षित रखने के लिए कृपया Google (Gmail) से लॉगिन करें।'
                  : 'Sign in with Google to unlock your personalized astrological analysis and save your chart.'}
              </p>
            </div>

            {pendingQuestion && (
              <div className="p-3 rounded-xl bg-[#F3E8D2]/60 dark:bg-[#2A1F16]/60 border border-[#E4D5B7] dark:border-[#443525] text-xs text-left">
                <span className="font-semibold text-[#B87314] dark:text-[#D4AF37] block mb-0.5">
                  {language === 'hi' ? 'आपका प्रश्न:' : 'Your Question:'}
                </span>
                <p className="text-[#231A12] dark:text-[#FFFDF7] italic line-clamp-2">
                  &ldquo;{pendingQuestion}&rdquo;
                </p>
              </div>
            )}

            {gateLoginError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-950 dark:text-amber-200 text-xs text-left leading-relaxed flex items-start gap-2 animate-fade-in">
                <span className="shrink-0 text-sm">⚠️</span>
                <div className="flex-1">
                  <p className="font-semibold text-[#B87314] dark:text-[#D4AF37]">
                    {language === 'hi' ? 'लॉगिन सूचना' : 'Sign-In Notice'}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs leading-relaxed">{gateLoginError}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleGateLogin}
              disabled={isGateLoggingIn}
              className="w-full py-3 px-4 rounded-xl bg-[#FFFDF7] dark:bg-[#231A12] hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] border-2 border-[#D4AF37] text-[#231A12] dark:text-[#FFFDF7] font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2.5 active:scale-95 disabled:opacity-70"
            >
              {isGateLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#B87314]" />
                  <span>
                    {language === 'hi' ? 'Google से कनेक्ट हो रहा है...' : 'Connecting with Google...'}
                  </span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.28-2.1 3.645-5.2 3.645-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.96-1.08 7.95-2.92l-3.9-3.05c-1.08.72-2.46 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.26c-.25-.72-.38-1.49-.38-2.26s.13-1.54.38-2.26V6.59H1.24C.45 8.16 0 9.92 0 12c0 2.08.45 3.84 1.24 5.41l4.04-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.59l4.04 3.15c.95-2.83 3.6-4.99 6.72-4.99z"
                    />
                  </svg>
                  <span>
                    {language === 'hi'
                      ? 'Google (Gmail) से लॉगिन करें'
                      : 'Sign in with Google (Gmail)'}
                  </span>
                </>
              )}
            </button>

            <div className="pt-0.5">
              <button
                type="button"
                onClick={handleDirectRedirectLogin}
                disabled={isGateLoggingIn}
                className="text-[11px] text-[#B87314] dark:text-[#D4AF37] hover:underline transition font-medium"
              >
                {language === 'hi'
                  ? 'पॉपअप नहीं खुल रहा? सीधे पेज रीडायरेक्ट द्वारा लॉगिन करें →'
                  : 'Popup blocked or not opening? Sign in via direct redirect →'}
              </button>
            </div>

            <p className="text-[10.5px] text-[#574838] dark:text-[#A89886] leading-tight">
              {language === 'hi'
                ? 'लॉगिन के तुरंत बाद आपका उत्तर प्रदर्शित हो जाएगा तथा कुंडली सुरक्षित सहेजी जाएगी।'
                : 'Your reading will display immediately upon login and your chart will be safely preserved.'}
            </p>
          </div>
        </div>
      )}

      {/* WhatsApp Report Modal */}
      <WhatsAppReportModal
        isOpen={showWhatsAppReportModal}
        onClose={() => setShowWhatsAppReportModal(false)}
      />
    </div>
  );
}
