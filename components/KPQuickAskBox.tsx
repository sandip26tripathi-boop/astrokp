'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  MapPin,
  Loader2,
  CheckCircle2,
  Send,
  ArrowRight,
  ShieldCheck,
  Coins,
  FileText,
  Download,
  MessageSquare,
  CreditCard,
} from 'lucide-react';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase';
import {
  saveUserProfileToFirestore,
  saveKundliToFirestore,
  getUserAICredits,
  addUserAICredits,
  consumeUserAICredit,
  recordKPReportPurchase,
} from '@/lib/firestoreService';
import { KP_PRODUCTS, KPProductType, CurrencyCode } from '@/lib/monetization';
import { useAstrologyStore } from '@/store/useAstrologyStore';

interface GeoSuggestion {
  name: string;
  latitude: number;
  longitude: number;
  timezone: number;
}

interface KPQuickAskBoxProps {
  defaultQuestion?: string;
  variant?: 'inline' | 'bottom';
}

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export default function KPQuickAskBox({
  defaultQuestion = '',
  variant = 'bottom',
}: KPQuickAskBoxProps) {
  const { language, setInput } = useAstrologyStore();
  const isHi = language === 'hi';

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [tob, setTob] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [latitude, setLatitude] = useState(28.6139);
  const [longitude, setLongitude] = useState(77.209);
  const [timezone, setTimezone] = useState(5.5);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState(defaultQuestion);

  const [suggestions, setSuggestions] = useState<GeoSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Firebase Wallet & Free Question State
  const [firebaseUid, setFirebaseUid] = useState('');
  const [aiCredits, setAiCredits] = useState<number>(0);
  const [freeUsed, setFreeUsed] = useState<boolean>(false);

  // Payment & PDF State
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [usdGateway, setUsdGateway] = useState<'stripe' | 'paypal'>('stripe');
  const [payingProduct, setPayingProduct] = useState<KPProductType | null>(null);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfReady, setPdfReady] = useState<{
    fileName: string;
    pdfBase64: string;
    whatsappSummaryText: string;
    emailDispatched: boolean;
  } | null>(null);

  const [result, setResult] = useState<{
    answer: string;
    kundliSummary: {
      lagna: string;
      moonSign: string;
      seventhCsl: string;
      tenthCsl: string;
      activeDasha: string;
    };
  } | null>(null);

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (defaultQuestion && !question) {
      setQuestion(defaultQuestion);
    }
  }, [defaultQuestion, question]);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const uid = auth?.currentUser?.uid;
    if (uid) {
      setFirebaseUid(uid);
      getUserAICredits(uid).then((c) => setAiCredits(c));
    }
  }, []);

  const handlePlaceChange = (val: string) => {
    setPlaceName(val);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geo/search?q=${encodeURIComponent(val.trim())}`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.results) ? data.results : [];
          setSuggestions(list.slice(0, 5));
          setShowSuggestions(list.length > 0);
        }
      } catch {
        // Ignore transient geo search failure
      }
    }, 300);
  };

  const selectPlace = (item: GeoSuggestion) => {
    setPlaceName(item.name);
    setLatitude(item.latitude);
    setLongitude(item.longitude);
    setTimezone(item.timezone);
    setShowSuggestions(false);
  };

  const registerVisitorInFirebase = async (resolvedChart: any): Promise<string> => {
    const cleanPhone = whatsapp.replace(/[^0-9+]/g, '');
    const leadId = `lead_${cleanPhone || Date.now()}_${dob.replace(/[^0-9]/g, '')}`;
    let activeUid = firebaseUid;

    try {
      const auth = getFirebaseAuth();
      const db = getFirebaseDb();
      if (!activeUid) {
        activeUid = auth?.currentUser?.uid || '';
      }

      if (auth && !activeUid) {
        try {
          const anonCred = await signInAnonymously(auth);
          activeUid = anonCred.user?.uid || '';
        } catch {
          // Anonymous auth might be restricted; continue with deterministic leadId
        }
      }

      if (activeUid) {
        setFirebaseUid(activeUid);
        await saveUserProfileToFirestore(activeUid, {
          displayName: name.trim(),
          email: email.trim() || undefined,
          whatsappNumber: cleanPhone,
        });
        await saveKundliToFirestore(
          activeUid,
          {
            name: name.trim(),
            dateOfBirth: dob,
            timeOfBirth: tob,
            placeName: placeName.trim() || 'New Delhi, India',
            latitude,
            longitude,
            timezone,
            whatsapp: cleanPhone,
            ayanamsa: 'KP_NEW',
            gender: 'male',
            isHorary: false,
            language,
          },
          resolvedChart
        );
        const currentCredits = await getUserAICredits(activeUid);
        setAiCredits(currentCredits);
      }

      if (db) {
        await setDoc(
          doc(db, 'kp_leads', leadId),
          {
            uid: activeUid || leadId,
            name: name.trim(),
            whatsapp: cleanPhone,
            email: email.trim(),
            dob,
            tob,
            placeName: placeName.trim() || 'New Delhi, India',
            latitude,
            longitude,
            timezone,
            question: question.trim(),
            source: 'kp-insights',
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
    } catch (fbErr) {
      console.warn('[KPQuickAskBox] Firebase registration notice:', fbErr);
    }

    fetch('/api/auth/client-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim() || `${cleanPhone || 'visitor'}@vedicwisdom.world`,
        phone: cleanPhone,
        birthDetails: { dob, tob, placeName, question },
      }),
    }).catch(() => {});

    return activeUid || leadId;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !dob || !tob || !placeName.trim() || !whatsapp.trim() || !question.trim()) {
      setErrorMsg(
        isHi
          ? 'कृपया नाम, जन्म तिथि, समय, स्थान, WhatsApp नंबर और अपना प्रश्न सभी भरें।'
          : 'Please fill in your name, birth date, time, place, WhatsApp number, and question.'
      );
      return;
    }

    if (freeUsed && aiCredits <= 0) {
      setErrorMsg(
        isHi
          ? 'आपका पहला निःशुल्क प्रश्न पूरा हो चुका है। कृपया नीचे दिए गए विकल्प A से +3 AI क्रेडिट्स जोड़ें।'
          : 'Your first free question is used. Please add +3 AI credits using Option A below.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/kp-insights/quick-ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          dob,
          tob,
          placeName: placeName.trim(),
          latitude,
          longitude,
          timezone,
          whatsapp: whatsapp.trim(),
          question: question.trim(),
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'KP engine failed.');
      }

      const activeUid = await registerVisitorInFirebase(data.masterKundli);

      if (!freeUsed) {
        setFreeUsed(true);
      } else if (aiCredits > 0) {
        const consumed = await consumeUserAICredit(activeUid);
        setAiCredits(consumed.ok ? consumed.remaining : Math.max(0, aiCredits - 1));
      }

      setInput({
        name: name.trim(),
        dateOfBirth: dob,
        timeOfBirth: tob,
        placeName: placeName.trim(),
        latitude,
        longitude,
        timezone,
        whatsapp: whatsapp.trim(),
        ayanamsa: 'KP_NEW',
      });

      setResult({
        answer: data.answer,
        kundliSummary: data.kundliSummary,
      });
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (isHi
            ? 'क्षमा करें, अभी उत्तर तैयार करने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Sorry, could not generate your KP reading right now. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const generateFullPdfReport = async () => {
    setIsGeneratingPdf(true);
    try {
      const res = await fetch('/api/kp-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Native',
          dob: dob || '1990-01-01',
          tob: tob || '12:00',
          placeName: placeName.trim() || 'New Delhi, India',
          latitude,
          longitude,
          timezone,
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          question: question.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'PDF generation failed.');
      }
      setPdfReady({
        fileName: data.fileName,
        pdfBase64: data.pdfBase64,
        whatsappSummaryText: data.whatsappSummaryText,
        emailDispatched: Boolean(data.emailDispatched),
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not generate PDF report.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const completeVerifiedEntitlement = async (
    productType: KPProductType,
    verifyPayload: Record<string, any>
  ) => {
    const verifyRes = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verifyPayload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyRes.ok || !verifyData.verified) {
      throw new Error(verifyData.error || 'Payment verification failed.');
    }

    const uid = firebaseUid || getFirebaseAuth()?.currentUser?.uid || `guest_${Date.now()}`;
    if (productType === 'credits_3') {
      const updatedCredits = await addUserAICredits(uid, 3, {
        productType,
        currency,
        gateway: verifyData.gateway,
        paymentRef: verifyData.paymentRef,
      });
      setAiCredits((prev) => Math.max(updatedCredits, prev + 3));
      setPaymentNotice(
        isHi
          ? '✅ पेमेंट सफल! आपके Firebase अकाउंट में +3 KP AI प्रश्न क्रेडिट्स जोड़ दिए गए हैं।'
          : '✅ Payment verified! +3 KP AI Question Credits have been added to your Firebase wallet.'
      );
    } else {
      await recordKPReportPurchase(uid, {
        productType,
        currency,
        gateway: verifyData.gateway,
        paymentRef: verifyData.paymentRef,
      });
      setPaymentNotice(
        isHi
          ? '✅ पेमेंट सफल! आपकी विस्तृत KP PDF रिपोर्ट तैयार की जा रही है...'
          : '✅ Payment verified! Generating your comprehensive KP PDF Report...'
      );
      await generateFullPdfReport();
    }
  };

  const handleUpgradePurchase = async (productType: KPProductType) => {
    setErrorMsg('');
    setPaymentNotice('');
    setPayingProduct(productType);

    try {
      const gateway = currency === 'INR' ? 'razorpay' : usdGateway;
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productType,
          currency,
          gateway,
          uid: firebaseUid,
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || 'Could not initiate payment.');
      }

      // Live/Test Razorpay Checkout
      if (orderData.gateway === 'razorpay' && orderData.mode !== 'sandbox') {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout SDK.');
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amountSubunits,
          currency: 'INR',
          name: 'Vedic Wisdom — KP Research Engine',
          description: isHi ? KP_PRODUCTS[productType].titleHi : KP_PRODUCTS[productType].titleEn,
          order_id: orderData.orderId,
          prefill: {
            name: name.trim(),
            contact: whatsapp.trim(),
            email: email.trim(),
          },
          handler: async (response: any) => {
            await completeVerifiedEntitlement(productType, {
              gateway: 'razorpay',
              productType,
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              isSandbox: false,
            });
            setPayingProduct(null);
          },
          modal: {
            ondismiss: () => setPayingProduct(null),
          },
        });
        rzp.open();
        return;
      }

      // Live/Test Stripe or PayPal Redirect
      if (orderData.mode !== 'sandbox' && (orderData.checkoutUrl || orderData.approvalUrl)) {
        window.location.href = orderData.checkoutUrl || orderData.approvalUrl;
        return;
      }

      // Sandbox Mode (when gateway keys are not yet configured in .env.local)
      await completeVerifiedEntitlement(productType, {
        gateway: orderData.gateway,
        productType,
        orderId: orderData.orderId,
        isSandbox: true,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment failed.');
    } finally {
      setPayingProduct(null);
    }
  };

  const triggerPdfDownload = () => {
    if (!pdfReady) return;
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,${pdfReady.pdfBase64}`;
    link.download = pdfReady.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      aria-label={isHi ? 'निःशुल्क KP ज्योतिषीय प्रश्न बॉक्स' : 'Free KP Astrology Quick Ask'}
      className={`my-8 rounded-3xl border-2 border-[#6B9977] bg-gradient-to-br from-[#FFFDF7] via-[#FEF9E7] to-[#EBF5EE] p-5 sm:p-8 shadow-md ${
        variant === 'inline' ? 'ring-1 ring-[#D9C6A5]' : ''
      }`}
    >
      {/* Heading + Wallet Pill */}
      <div className="space-y-2 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D6EAD9] text-[#1F4D30] border border-[#6B9977] text-xs sm:text-sm font-bold">
            <Sparkles className="w-4 h-4 text-[#2E6B47]" />
            <span>{isHi ? 'निःशुल्क प्रथम KP परामर्श' : 'Free First KP Consultation'}</span>
          </div>

          {(aiCredits > 0 || freeUsed) && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF9E7] text-[#5C3A16] border border-[#B08942] text-xs sm:text-sm font-bold">
              <Coins className="w-4 h-4 text-[#B08942]" />
              <span>
                {isHi ? `AI क्रेडिट्स: ${aiCredits}` : `AI Credits: ${aiCredits}`}
              </span>
            </div>
          )}
        </div>

        <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] leading-snug">
          {isHi
            ? 'अपनी जन्म तिथि, समय और स्थान डालकर अपना पहला KP ज्योतिषीय प्रश्न निःशुल्क पूछें'
            : 'Enter your Birth Date, Time & Place to ask your first KP Astrology Question FREE'}
        </h3>

        <p className="text-sm sm:text-base text-[#3F2E1D] leading-relaxed">
          {isHi
            ? 'हमारा Placidus Cusp इंजन और KP AI तुरंत आपकी कुंडली की गणना करके ~150 शब्दों का सटीक प्रारंभिक उत्तर देगा।'
            : 'Our Placidus Cusp engine & KP AI will calculate your chart instantly and deliver a ~150-word rule-based initial answer.'}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'पूरा नाम *' : 'Full Name *'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isHi ? 'जैसे: राहुल शर्मा' : 'e.g. Rahul Sharma'}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>

          {/* DOB */}
          <div>
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'जन्म तिथि *' : 'Date of Birth *'}
            </label>
            <input
              type="date"
              required
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>

          {/* TOB */}
          <div>
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'जन्म समय *' : 'Time of Birth *'}
            </label>
            <input
              type="time"
              required
              value={tob}
              onChange={(e) => setTob(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>

          {/* Birth Place */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'जन्म स्थान (शहर) *' : 'Birth Place (City) *'}
            </label>
            <div className="relative">
              <MapPin className="w-5 h-5 text-[#2E6B47] absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={placeName}
                onChange={(e) => handlePlaceChange(e.target.value)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder={isHi ? 'शहर का नाम लिखें (जैसे: New Delhi, Jaipur)' : 'Type birth city (e.g. New Delhi, Mumbai)'}
                className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-30 mt-1 w-full bg-[#FFFDF9] border-[1.5px] border-[#6B9977] rounded-xl shadow-xl max-h-52 overflow-y-auto">
                {suggestions.map((item, idx) => (
                  <li key={`${item.name}-${idx}`}>
                    <button
                      type="button"
                      onMouseDown={() => selectPlace(item)}
                      className="w-full text-left px-4 py-3 text-sm sm:text-base text-[#24180C] hover:bg-[#EBF5EE] border-b border-[#E8DEC8] last:border-none"
                    >
                      {item.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* WhatsApp */}
          <div>
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'WhatsApp नंबर *' : 'WhatsApp Number *'}
            </label>
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>
        </div>

        {/* Optional Email for PDF Delivery */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'ईमेल (PDF रिपोर्ट हेतु - वैकल्पिक)' : 'Email (for PDF delivery - optional)'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-[#24180C] mb-1.5">
              {isHi ? 'आपका KP ज्योतिषीय प्रश्न *' : 'Your KP Astrology Question *'}
            </label>
            <textarea
              rows={2}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                isHi
                  ? 'जैसे: मेरी नौकरी में बदलाव या पदोन्नति कब होगी? / विवाह में देरी क्यों हो रही है?'
                  : 'e.g. When will my job change or promotion happen? / Why is marriage delayed?'
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#3F2E1D] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#2E6B47] shrink-0" />
            <span>
              {isHi
                ? 'Firebase में सुरक्षित पंजीकरण • Placidus KP गणना'
                : 'Secured via Firebase • Live Placidus KP Engine'}
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-xl bg-[#2E6B47] hover:bg-[#225235] text-[#FFFDF9] font-bold text-base shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>
                  {isHi ? 'Placidus कुंडली व उत्तर तैयार हो रहा है...' : 'Calculating Placidus Cusps...'}
                </span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>
                  {freeUsed && aiCredits > 0
                    ? isHi
                      ? `1 क्रेडिट से अगला KP प्रश्न पूछें (${aiCredits} शेष)`
                      : `Ask Next KP Question (1 Credit • ${aiCredits} left)`
                    : isHi
                    ? 'निःशुल्क KP उत्तर प्राप्त करें'
                    : 'Get Free KP Answer Now'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Instant 150-Word Result Card */}
      {result && (
        <div className="mt-6 space-y-6 animate-fade-in">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border-2 border-[#2E6B47] space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D6EAD9]">
              <div className="flex items-center gap-2 text-[#1F4D30] font-bold text-base sm:text-lg">
                <CheckCircle2 className="w-5 h-5 text-[#2E6B47]" />
                <span>
                  {isHi
                    ? 'आपका सटीक प्रारंभिक KP विश्लेषण (Placidus Cusps + Dasha)'
                    : 'Your Verified Initial KP Reading (Placidus Cusps + Dasha)'}
                </span>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EBF5EE] text-[#1F4D30] border border-[#6B9977]">
                {result.kundliSummary.activeDasha}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs sm:text-sm">
              <div className="p-2.5 rounded-xl bg-[#FEF9E7] border border-[#E6D7A8]">
                <span className="text-[#5E4B38] block">{isHi ? 'लग्न (Lagna):' : 'Ascendant:'}</span>
                <strong className="text-[#24180C]">{result.kundliSummary.lagna}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FEF9E7] border border-[#E6D7A8]">
                <span className="text-[#5E4B38] block">{isHi ? 'चंद्र राशि:' : 'Moon Sign:'}</span>
                <strong className="text-[#24180C]">{result.kundliSummary.moonSign}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#EBF5EE] border border-[#B8D8C0]">
                <span className="text-[#3F2E1D] block">{isHi ? '7वां CSL (विवाह):' : '7th CSL (Marriage):'}</span>
                <strong className="text-[#1F4D30]">{result.kundliSummary.seventhCsl}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#EBF5EE] border border-[#B8D8C0]">
                <span className="text-[#3F2E1D] block">{isHi ? '10वां CSL (करियर):' : '10th CSL (Career):'}</span>
                <strong className="text-[#1F4D30]">{result.kundliSummary.tenthCsl}</strong>
              </div>
            </div>

            <div className="text-base sm:text-lg leading-relaxed text-[#24180C] whitespace-pre-line">
              {result.answer}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8DEC8]">
              <span className="text-xs sm:text-sm text-[#5E4B38]">
                {isHi
                  ? 'अस्वीकरण: यह सामग्री केवल शैक्षिक एवं आध्यात्मिक मार्गदर्शन के उद्देश्य से प्रदान की गई है।'
                  : 'Disclaimer: For educational and spiritual guidance only.'}
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] text-sm font-bold transition"
              >
                <span>{isHi ? 'संपूर्ण कुंडली व चैट खोलें' : 'Open Full Kundli & AI Chat'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Post-Answer Conversion Card (Upgrade Box: Option A & Option B) */}
          <div className="rounded-3xl border-2 border-[#B08942] bg-gradient-to-br from-[#FFFDF9] via-[#FEF9E7] to-[#EBF5EE] p-5 sm:p-7 shadow-md space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D9C6A5]">
              <div>
                <h4 className="text-lg sm:text-xl font-bold font-serif text-[#24180C]">
                  {isHi
                    ? 'गहन KP विश्लेषण एवं अतिरिक्त प्रश्न अनलॉक करें'
                    : 'Unlock Deeper KP Analysis & Follow-Up Questions'}
                </h4>
                <p className="text-sm text-[#3F2E1D]">
                  {isHi
                    ? 'भारत (INR - Razorpay) या विदेश (USD - Stripe/PayPal) में से चुनें'
                    : 'Choose India (INR - Razorpay) or International (USD - Stripe/PayPal)'}
                </p>
              </div>

              {/* Currency Switcher */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248]">
                <button
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs sm:text-sm font-bold transition ${
                    currency === 'INR'
                      ? 'bg-[#5C3A16] text-[#FFFDF9]'
                      : 'text-[#24180C] hover:bg-[#FEF9E7]'
                  }`}
                >
                  🇮🇳 INR (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs sm:text-sm font-bold transition ${
                    currency === 'USD'
                      ? 'bg-[#2E6B47] text-[#FFFDF9]'
                      : 'text-[#24180C] hover:bg-[#EBF5EE]'
                  }`}
                >
                  🌐 USD ($)
                </button>
              </div>
            </div>

            {currency === 'USD' && (
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="font-bold text-[#3F2E1D]">
                  {isHi ? 'USD पेमेंट माध्यम:' : 'USD Gateway:'}
                </span>
                <button
                  type="button"
                  onClick={() => setUsdGateway('stripe')}
                  className={`px-3 py-1.5 rounded-lg font-bold border ${
                    usdGateway === 'stripe'
                      ? 'bg-[#2E6B47] text-white border-[#2E6B47]'
                      : 'bg-[#FFFDF9] text-[#24180C] border-[#8C7248]'
                  }`}
                >
                  Stripe (Card)
                </button>
                <button
                  type="button"
                  onClick={() => setUsdGateway('paypal')}
                  className={`px-3 py-1.5 rounded-lg font-bold border ${
                    usdGateway === 'paypal'
                      ? 'bg-[#2E6B47] text-white border-[#2E6B47]'
                      : 'bg-[#FFFDF9] text-[#24180C] border-[#8C7248]'
                  }`}
                >
                  PayPal
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Option A: +3 AI Credits */}
              <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FFFDF9] border-[1.5px] border-[#6B9977] space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF5EE] text-[#1F4D30] text-xs font-bold border border-[#6B9977]">
                      <Coins className="w-3.5 h-3.5" />
                      {isHi ? 'विकल्प A • AI क्रेडिट पैक' : 'Option A • AI Credit Pack'}
                    </span>
                    <span className="text-lg font-extrabold text-[#1F4D30]">
                      {currency === 'INR'
                        ? `₹${KP_PRODUCTS.credits_3.priceInr}`
                        : `$${KP_PRODUCTS.credits_3.priceUsd}`}
                    </span>
                  </div>
                  <h5 className="text-base sm:text-lg font-bold font-serif text-[#24180C]">
                    {isHi ? KP_PRODUCTS.credits_3.titleHi : KP_PRODUCTS.credits_3.titleEn}
                  </h5>
                  <p className="text-sm text-[#3F2E1D] leading-relaxed">
                    {isHi ? KP_PRODUCTS.credits_3.descriptionHi : KP_PRODUCTS.credits_3.descriptionEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpgradePurchase('credits_3')}
                  disabled={payingProduct !== null}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#2E6B47] hover:bg-[#225235] text-[#FFFDF9] font-bold text-sm sm:text-base transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {payingProduct === 'credits_3' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  <span>
                    {isHi
                      ? `+3 AI क्रेडिट्स जोड़ें (${currency === 'INR' ? '₹199' : '$5'})`
                      : `Add +3 AI Credits (${currency === 'INR' ? '₹199' : '$5'})`}
                  </span>
                </button>
              </div>

              {/* Option B: Full KP PDF Report */}
              <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#FEF9E7] border-[1.5px] border-[#B08942] space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9] text-[#5C3A16] text-xs font-bold border border-[#B08942]">
                      <FileText className="w-3.5 h-3.5" />
                      {isHi ? 'विकल्प B • पूर्ण PDF डोजियर' : 'Option B • Full PDF Report'}
                    </span>
                    <span className="text-lg font-extrabold text-[#5C3A16]">
                      {currency === 'INR'
                        ? `₹${KP_PRODUCTS.kp_pdf_report.priceInr}`
                        : `$${KP_PRODUCTS.kp_pdf_report.priceUsd}`}
                    </span>
                  </div>
                  <h5 className="text-base sm:text-lg font-bold font-serif text-[#24180C]">
                    {isHi ? KP_PRODUCTS.kp_pdf_report.titleHi : KP_PRODUCTS.kp_pdf_report.titleEn}
                  </h5>
                  <p className="text-sm text-[#3F2E1D] leading-relaxed">
                    {isHi ? KP_PRODUCTS.kp_pdf_report.descriptionHi : KP_PRODUCTS.kp_pdf_report.descriptionEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleUpgradePurchase('kp_pdf_report')}
                  disabled={payingProduct !== null || isGeneratingPdf}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] font-bold text-sm sm:text-base transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {payingProduct === 'kp_pdf_report' || isGeneratingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {isHi
                      ? `KP PDF रिपोर्ट प्राप्त करें (${currency === 'INR' ? '₹499' : '$12'})`
                      : `Get Full KP PDF Report (${currency === 'INR' ? '₹499' : '$12'})`}
                  </span>
                </button>
              </div>
            </div>

            {paymentNotice && (
              <div className="p-4 rounded-2xl bg-[#EBF5EE] border border-[#2E6B47] text-[#1F4D30] text-sm sm:text-base font-bold">
                {paymentNotice}
              </div>
            )}

            {/* Downloadable PDF & WhatsApp Dispatch Panel */}
            {pdfReady && (
              <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#2E6B47] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-base text-[#1F4D30]">
                    📄 {pdfReady.fileName} {isHi ? 'डाउनलोड के लिए तैयार है!' : 'is ready to download!'}
                  </span>
                  {pdfReady.emailDispatched && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#EBF5EE] text-[#1F4D30] border border-[#6B9977]">
                      {isHi ? '✓ ईमेल पर भेजा गया' : '✓ Sent to Email'}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={triggerPdfDownload}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#2E6B47] hover:bg-[#225235] text-[#FFFDF9] font-bold text-sm flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isHi ? 'PDF रिपोर्ट डाउनलोड करें' : 'Download PDF Report'}</span>
                  </button>

                  <a
                    href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(pdfReady.whatsappSummaryText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#EBF5EE] text-[#1F4D30] border-[1.5px] border-[#2E6B47] font-bold text-sm flex items-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{isHi ? 'WhatsApp पर सारांश भेजें' : 'Send Summary on WhatsApp'}</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
