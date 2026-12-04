'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Sparkles, MapPin, Loader2, CheckCircle2, Send, ArrowRight, ShieldCheck } from 'lucide-react';
import { signInAnonymously } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase';
import { saveUserProfileToFirestore, saveKundliToFirestore } from '@/lib/firestoreService';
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
  const [question, setQuestion] = useState(defaultQuestion);

  const [suggestions, setSuggestions] = useState<GeoSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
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

  const registerVisitorInFirebase = async (resolvedChart: any) => {
    const cleanPhone = whatsapp.replace(/[^0-9+]/g, '');
    const leadId = `lead_${cleanPhone || Date.now()}_${dob.replace(/[^0-9]/g, '')}`;

    try {
      const auth = getFirebaseAuth();
      const db = getFirebaseDb();
      let uid = auth?.currentUser?.uid || '';

      if (auth && !uid) {
        try {
          const anonCred = await signInAnonymously(auth);
          uid = anonCred.user?.uid || '';
        } catch {
          // Anonymous auth might be restricted; continue with Firestore lead doc
        }
      }

      if (uid) {
        await saveUserProfileToFirestore(uid, {
          displayName: name.trim(),
          whatsappNumber: cleanPhone,
        });
        await saveKundliToFirestore(
          uid,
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
      }

      if (db) {
        await setDoc(
          doc(db, 'kp_leads', leadId),
          {
            uid: uid || leadId,
            name: name.trim(),
            whatsapp: cleanPhone,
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

    // Non-blocking admin lead sync
    fetch('/api/auth/client-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: `${cleanPhone || 'visitor'}@vedicwisdom.world`,
        phone: cleanPhone,
        birthDetails: { dob, tob, placeName, question },
      }),
    }).catch(() => {});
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

      // Register visitor account & Kundli in Firebase
      await registerVisitorInFirebase(data.masterKundli);

      // Sync to global store so clicking "Open Full Kundli" works immediately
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

  return (
    <section
      aria-label={isHi ? 'निःशुल्क KP ज्योतिषीय प्रश्न बॉक्स' : 'Free KP Astrology Quick Ask'}
      className={`my-8 rounded-3xl border-2 border-[#6B9977] bg-gradient-to-br from-[#FFFDF7] via-[#FEF9E7] to-[#EBF5EE] p-5 sm:p-8 shadow-md ${
        variant === 'inline' ? 'ring-1 ring-[#D9C6A5]' : ''
      }`}
    >
      {/* Heading */}
      <div className="space-y-2 mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D6EAD9] text-[#1F4D30] border border-[#6B9977] text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-[#2E6B47]" />
          <span>{isHi ? 'निःशुल्क प्रथम KP परामर्श' : 'Free First KP Consultation'}</span>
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

        {/* Question */}
        <div>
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
            className="w-full px-4 py-3 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-base text-[#24180C] placeholder:text-[#6B5A48] focus:outline-none focus:ring-2 focus:ring-[#2E6B47]"
          />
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
                  {isHi ? 'निःशुल्क KP उत्तर प्राप्त करें' : 'Get Free KP Answer Now'}
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Instant 150-Word Result Card */}
      {result && (
        <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] border-2 border-[#2E6B47] space-y-4 shadow-sm animate-fade-in">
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
                ? 'अस्वीकरण: केवल शैक्षिक एवं आध्यात्मिक मार्गदर्शन।'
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
      )}
    </section>
  );
}
