'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import RulingPlanetsBar from '@/components/RulingPlanetsBar';
import KundliForm from '@/components/KundliForm';
import AstrologyChat from '@/components/AstrologyChat';
import PanditJiIcon from '@/components/PanditJiIcon';
import AutoRecoveryBoundary from '@/components/AutoRecoveryBoundary';
import LegalModal, { LegalTab } from '@/components/LegalModal';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { t } from '@/lib/i18n';
import {
  Sparkles,
  Compass,
  Layers,
  Bot,
  ShieldCheck,
  ShieldAlert,
  Download,
  Crown,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Heart,
  Briefcase,
  CheckCircle2,
  Sliders,
  GraduationCap,
  BookOpen,
  Lock,
  Phone,
  Mail,
  MessageSquare,
  Loader2,
  Globe,
  Building2,
  Scale,
  FileText,
} from 'lucide-react';

// Code-split below-the-fold heavy computation & canvas components for 90%+ PageSpeed
const ChartViewer = dynamic(() => import('@/components/ChartViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 flex flex-col items-center justify-center bg-[#FFFDF9] dark:bg-[#211B15] rounded-2xl border border-[#D9C6A5] dark:border-[#443525] p-6 text-center text-xs text-[#5E4B38] dark:text-[#A89886]">
      <Loader2 className="w-6 h-6 animate-spin text-[#5C3A16] dark:text-[#CFA649] mb-2" />
      <p>Loading Kundli Charts...</p>
    </div>
  ),
});

const EventChecklist = dynamic(() => import('@/components/EventChecklist'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-56 flex flex-col items-center justify-center bg-[#FFFDF9] dark:bg-[#211B15] rounded-2xl border border-[#D9C6A5] dark:border-[#443525] p-6 text-center text-xs text-[#5E4B38] dark:text-[#A89886]">
      <Loader2 className="w-6 h-6 animate-spin text-[#5C3A16] dark:text-[#CFA649] mb-2" />
      <p>Loading Event Checklist...</p>
    </div>
  ),
});

const BTRWorkspace = dynamic(() => import('@/components/BTRWorkspace'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-56 flex flex-col items-center justify-center bg-[#FFFDF9] dark:bg-[#211B15] rounded-2xl border border-[#D9C6A5] dark:border-[#443525] p-6 text-center text-xs text-[#5E4B38] dark:text-[#A89886]">
      <Loader2 className="w-6 h-6 animate-spin text-[#5C3A16] dark:text-[#CFA649] mb-2" />
      <p>Loading BTR Workspace...</p>
    </div>
  ),
});

const KPDataTable = dynamic(() => import('@/components/KPDataTable'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-56 flex flex-col items-center justify-center bg-[#FFFDF9] dark:bg-[#211B15] rounded-2xl border border-[#D9C6A5] dark:border-[#443525] p-6 text-center text-xs text-[#5E4B38] dark:text-[#A89886]">
      <Loader2 className="w-6 h-6 animate-spin text-[#5C3A16] dark:text-[#CFA649] mb-2" />
      <p>Loading Cuspal Tables...</p>
    </div>
  ),
});

const ReportView = dynamic(() => import('@/components/ReportView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-72 flex flex-col items-center justify-center bg-[#FFFDF9] dark:bg-[#211B15] rounded-2xl p-6 text-center text-xs text-[#5E4B38] dark:text-[#A89886]">
      <Loader2 className="w-6 h-6 animate-spin text-[#5C3A16] dark:text-[#CFA649] mb-2" />
      <p>Preparing High-Precision PDF Report...</p>
    </div>
  ),
});

const SampleAnalysisModal = dynamic(() => import('@/components/SampleAnalysisModal'), {
  ssr: false,
});

const UPCOMING_SERVICES = [
  {
    id: 'corporate-wealth',
    icon: TrendingUp,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'Corporate, Startup & Wealth Scale Audit',
      hi: 'कॉर्पोरेट, स्टार्टअप एवं वेल्थ ग्रोथ ऑडिट',
    },
    description: {
      en: 'Executive chart analysis for founders, investors, and business owners—evaluating partnership synergy, capital expansion windows, debt restructuring, and leadership transitions.',
      hi: 'उद्यमियों, निवेशकों और व्यापार मालिकों के लिए विशेष कुंडली ऑडिट—व्यापारिक साझेदारी, पूंजी विस्तार, निवेश के सही समय और बड़े निर्णयों का गहन विश्लेषण।',
    },
    tag: {
      en: 'Business & Finance',
      hi: 'व्यापार व वित्त',
    },
  },
  {
    id: 'global-relocation',
    icon: Globe,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'Global Relocation, NRI Visa & Foreign Settlement',
      hi: 'विदेश निवास, PR/वीज़ा एवं ग्लोबल करियर विश्लेषण',
    },
    description: {
      en: 'Precision KP 3rd/9th/12th cuspal sub-lord and Dasha timing analysis for international job offers, permanent residency (PR), overseas business, and relocation stability.',
      hi: 'विदेश में नौकरी, स्थायी निवास (PR/वीज़ा), विदेशी व्यापार और स्थान परिवर्तन की सटीक समय-सीमा हेतु केपी (KP) एवं दशा-आधारित विश्लेषण।',
    },
    tag: {
      en: 'Immigration & Career',
      hi: 'विदेश यात्रा व करियर',
    },
  },
  {
    id: 'energy-vastu',
    icon: Building2,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'Non-Demolition Commercial & Residential Energy Vastu',
      hi: 'बिना तोड़-फोड़ कमर्शियल एवं आवासीय एनर्जी वास्तु',
    },
    description: {
      en: 'Precision directional zone mapping, entrance evaluation, and zero-demolition MahaVastu balancing protocols for factories, offices, clinics, and luxury residences.',
      hi: 'फैक्ट्री, कॉर्पोरेट कार्यालय, क्लिनिक और आवास के लिए दिशा-चक्र परीक्षण, मुख्य द्वार विश्लेषण और बिना किसी तोड़-फोड़ के उन्नत वास्तु संतुलन।',
    },
    tag: {
      en: 'AstroVastu Dynamics',
      hi: 'एस्ट्रो-वास्तु ऊर्जा संतुलन',
    },
  },
  {
    id: 'muhurta-timing',
    icon: Scale,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'High-Precision Muhurta & Legal/Property Timing',
      hi: 'शुभ मुहूर्त, प्रॉपर्टी एवं कानूनी निर्णय समय-निर्धारण',
    },
    description: {
      en: 'Electional astrology (Muhurta) and Ruling Planets verification for high-value real estate acquisitions, company incorporation, major surgeries, and legal settlements.',
      hi: 'बड़ी संपत्ति की खरीद, नई कंपनी के पंजीकरण, महत्वपूर्ण चिकित्सा प्रक्रियाओं और कानूनी मामलों के अनुकूल परिणाम हेतु सटीक मुहूर्त व ग्रह-बल गणना।',
    },
    tag: {
      en: 'Timing & Legal Strategy',
      hi: 'मुहूर्त व कानूनी रणनीति',
    },
  },
  {
    id: 'marriage-longevity',
    icon: Heart,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'Vedic Kundli Matching & Marriage Longevity',
      hi: 'वैदिक कुंडली मिलान एवं वैवाहिक सामंजस्य विश्लेषण',
    },
    description: {
      en: 'Comprehensive Ashtakoota Guna Milan paired with KP 7th Cuspal Sub-Lord verification, Manglik cancellation rules, and long-term Dasha compatibility for marriage decisions.',
      hi: 'अष्टकूट गुण मिलान के साथ केपी (KP) 7वें भाव के सब-लॉर्ड, मांगलिक परिहार नियमों और दीर्घकालिक दशा तालमेल का गहन वैवाहिक विश्लेषण।',
    },
    tag: {
      en: 'Relationship Compatibility',
      hi: 'वैवाहिक सामंजस्य व दीर्घायु',
    },
  },
  {
    id: 'horary-dossier',
    icon: FileText,
    badgeText: { en: 'Coming Soon', hi: 'शीघ्र उपलब्ध' },
    title: {
      en: 'Horary 1–249 Prashna & Illustrated Executive Dossier',
      hi: 'प्रश्न कुंडली 1–249 एवं विस्तृत PDF रिपोर्ट',
    },
    description: {
      en: 'Instant KP Prashna (1–249) decision engine for urgent high-stakes queries alongside downloadable multi-page D1/D9/KP Cuspal & 20-year Dasha PDF dossiers.',
      hi: 'तात्कालिक महत्वपूर्ण प्रश्नों के त्वरित उत्तर हेतु 1–249 केपी प्रश्न इंजन तथा लग्न, नवमांश, कस्पल तालिका व 20-वर्षीय दशा सहित विस्तृत PDF रिपोर्ट।',
    },
    tag: {
      en: 'High-Stakes Decision Engine',
      hi: 'त्वरित प्रश्न व संपूर्ण डोजियर',
    },
  },
];

export default function Home() {
  const { kpMatrix, language } = useAstrologyStore();
  const [showReport, setShowReport] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [showCalculations, setShowCalculations] = useState(false);
  const [activeCalcTab, setActiveCalcTab] = useState<'chart' | 'events' | 'matrix' | 'btr'>('chart');
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>('privacy');

  const openLegalModal = (tab: LegalTab) => {
    setActiveLegalTab(tab);
    setLegalModalOpen(true);
  };

  // Ensure page starts at top
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden w-full max-w-full bg-[#FAF6EE] dark:bg-[#16120E] text-[#24180C] dark:text-[#FFFDF9] selection:bg-[#5C3A16] selection:text-[#FFFDF9]">
      {/* Background Sandalwood Warm Radial Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] max-w-[100vw] h-[550px] bg-gradient-to-b from-[#5C3A16]/10 via-[#B08942]/5 to-transparent blur-3xl" />
        <div className="absolute top-[800px] -left-40 w-96 h-96 bg-[#B08942]/10 rounded-full blur-3xl" />
        <div className="absolute top-[1400px] -right-40 w-96 h-96 bg-[#5C3A16]/10 rounded-full blur-3xl" />
      </div>

      {/* Real-time Ruling Planets HUD Header Banner */}
      <AutoRecoveryBoundary moduleName="RulingPlanetsHUD">
        <RulingPlanetsBar />
      </AutoRecoveryBoundary>

      {/* Main Navigation */}
      <Navbar onOpenReport={() => setShowReport(true)} />

      {/* Report View Modal */}
      {showReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md p-4 sm:p-8">
          <ReportView onClose={() => setShowReport(false)} />
        </div>
      )}


      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* Semantic Server-Rendered Crawler Summary for Googlebot & SEO Crawlers */}
        <div className="sr-only">
          <h2>Personal AI Astrologer | Authentic Ephemeris Calculations &amp; Kundli</h2>
          <p>
            Generate authentic Vedic D1 and Bhava Chalit Kundlis with exact planetary positions, Placidus Cusps, Vimshottari Dasha, and real-time AI astrological guidance by Sandeep K. Tripathi.
          </p>
          <p>
            सटीक खगोलीय गणना और शास्त्रीय वैदिक एवं केपी (KP) विश्लेषण।
          </p>
        </div>

        {/* Hero Section */}
        <div className="text-center space-y-2.5 sm:space-y-4 max-w-3xl mx-auto pt-1 sm:pt-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-semibold bg-[#F3E9D6] text-[#5C3A16] dark:bg-[#28211A] dark:text-[#CFA649] border border-[#B08942] dark:border-[#B89242] shadow-sm animate-fade-in max-w-full flex-wrap justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#5C3A16] dark:text-[#CFA649]" />
            <span>
              {language === 'hi'
                ? 'प्रामाणिक वैदिक ज्योतिष एवं AI इंटेलिजेंस'
                : 'Vedic Astrological Standard & AI Intelligence'}
            </span>
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold font-serif tracking-tight text-[#24180C] dark:text-[#FFFDF9] leading-snug sm:leading-tight">
              Ancient Jyotish Wisdom,{' '}
              <span className="gold-gradient-text">Modern AI Precision</span>.
            </h1>
            <p className="text-base sm:text-xl md:text-2xl font-serif font-bold text-[#3F2E1D] dark:text-[#CFA649] tracking-wide leading-relaxed">
              शास्त्रीय ज्योतिष की गहराई, आधुनिक AI की सटीकता।
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#3F2E1D] dark:text-[#E6D7C3] max-w-2xl mx-auto leading-relaxed px-1">
            {language === 'hi'
              ? 'सटीक खगोलीय गणना और शास्त्रीय वैदिक एवं केपी (KP) विश्लेषण आधारित VedicWisdom फलादेश।'
              : 'Authentic Ephemeris Calculations & Rule-Based Vedic/KP Insights powered by VedicWisdom.'}
          </p>

          {/* Quick Metrics Bar & Sample Analysis Trigger */}
          <div className="pt-2 sm:pt-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-semibold text-[#3F2E1D] dark:text-[#E6D7C3]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5C3A16] dark:text-[#CFA649]" />
              <span>{language === 'hi' ? 'वैदिक अयनांश' : 'Vedic Ayanamsa'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5C3A16] dark:text-[#CFA649]" />
              <span>{language === 'hi' ? 'लग्न व भाव कस्प्स' : 'D1 & Bhava Cusps'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5C3A16] dark:text-[#CFA649]" />
              <span>{language === 'hi' ? 'वैदिकविज़डम AI मार्गदर्शक' : 'VedicWisdom AI Guide'}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowSampleModal(true)}
              className="min-h-[38px] flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] font-bold text-xs transition active:scale-95 shadow-sm"
            >
              <span>👁️</span>
              <span>{language === 'hi' ? 'उदाहरण विश्लेषण देखें' : 'View Sample Analysis'}</span>
            </button>
          </div>
        </div>

        {/* Section 1: Birth Details & Geocoding Input Form */}
        <div className="w-full">
          <AutoRecoveryBoundary moduleName="KundliForm">
            <KundliForm />
          </AutoRecoveryBoundary>
        </div>

        {/* Section 2: VedicWisdom AI Assistant (Chatbot - placed directly beneath Birth Details) */}
        <div className="w-full space-y-4 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] dark:text-[#FFFDF9] flex items-center gap-2">
                <PanditJiIcon size={28} />
                {language === 'hi' ? 'वैदिकविज़डम AI मार्गदर्शक' : 'VedicWisdom AI Guide'}
              </h2>
              <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3]">
                {language === 'hi'
                  ? 'शास्त्रीय ज्योतिष नियमों पर आधारित विश्लेषणात्मक AI सहायक।'
                  : 'AI-powered analytical assistant based on classical Jyotish rules.'}
              </p>
            </div>

            <button
              onClick={() => setShowReport(true)}
              className="min-h-[46px] flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] border border-[#B08942] dark:border-[#B89242] shadow-sm transition active:scale-[0.98]"
            >
              <Download className="w-4 h-4 text-[#FFFDF9] dark:text-[#16120E]" />
              {t('exportPdf', language)}
            </button>
          </div>

          <AutoRecoveryBoundary moduleName="AstrologyChat">
            <AstrologyChat />
          </AutoRecoveryBoundary>
        </div>

        {/* Section 3: Astrological Calculations & Charts Suite (Hidden by default; opens on demand) */}
        <div id="chart-viewer-section" className="w-full pt-1">
          <button
            type="button"
            onClick={() => setShowCalculations(!showCalculations)}
            aria-expanded={showCalculations}
            aria-label={
              showCalculations
                ? language === 'hi'
                  ? 'गणनाएं छुपाएं'
                  : 'Hide Calculations'
                : language === 'hi'
                ? 'गणनाएं देखें'
                : 'View Calculations'
            }
            className="w-full text-left flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-[#FFFDF9] dark:bg-[#211B15] border-[1.5px] border-[#7A5428] dark:border-[#B89242] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A] cursor-pointer transition shadow-sm group select-none min-h-[46px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F3E9D6] text-[#5C3A16] dark:bg-[#28211A] dark:text-[#CFA649] flex items-center justify-center shrink-0 border border-[#B08942] dark:border-[#B89242] group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-[#5C3A16] dark:text-[#CFA649]" />
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-bold font-serif text-[#24180C] dark:text-[#FFFDF9] flex items-center gap-2">
                  <span>
                    {language === 'hi'
                      ? 'विस्तृत कुंडली चक्र एवं ज्योतिषीय गणनाएं'
                      : 'Kundli Charts & Astrological Calculations'}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3] mt-0.5">
                  {language === 'hi'
                    ? 'D1 राशि चक्र, केपी प्लासिडस कस्प्स, ग्रह स्थितियां एवं इवेंट वेरिफिकेशन देखने के लिए खोलें'
                    : 'Click to view D1 Rashi, KP Placidus Cusps, Planet Longitudes & Event Verification'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="min-h-[46px] flex items-center text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] text-[#24180C] dark:text-[#F9F3E6] border-[1.5px] border-[#7A5428] dark:border-[#B89242]">
                {showCalculations
                  ? (language === 'hi' ? 'गणनाएं छुपाएं ▲' : 'Hide Calculations ▲')
                  : (language === 'hi' ? 'गणनाएं देखें ▼' : 'View Calculations ▼')}
              </span>
              {showCalculations ? (
                <ChevronUp className="w-5 h-5 text-[#5C3A16] dark:text-[#CFA649]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#5C3A16] dark:text-[#CFA649]" />
              )}
            </div>
          </button>

          {showCalculations && (
            <div className="mt-4 space-y-6 animate-fade-in">
              {/* Tab Navigation inside calculations */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-[#D9C6A5] dark:border-[#443525]">
                <div className="flex items-center flex-wrap gap-2 p-1.5 rounded-2xl bg-[#FFFDF9] dark:bg-[#211B15] border border-[#D9C6A5] dark:border-[#443525]">
                  <button
                    type="button"
                    onClick={() => setActiveCalcTab('chart')}
                    className={`min-h-[46px] flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
                      activeCalcTab === 'chart'
                        ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                        : 'text-[#3F2E1D] dark:text-[#E6D7C3] hover:text-[#24180C] dark:hover:text-[#FFFDF9] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A]'
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    <span>{language === 'hi' ? 'D1 राशि व केपी भाव चार्ट' : 'D1 Rashi & KP Bhava Charts'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCalcTab('events')}
                    className={`min-h-[46px] flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
                      activeCalcTab === 'events'
                        ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                        : 'text-[#3F2E1D] dark:text-[#E6D7C3] hover:text-[#24180C] dark:hover:text-[#FFFDF9] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'hi' ? 'इवेंट चेकलिस्ट (Event Scores)' : 'Event Checklist'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCalcTab('matrix')}
                    className={`min-h-[46px] flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
                      activeCalcTab === 'matrix'
                        ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                        : 'text-[#3F2E1D] dark:text-[#E6D7C3] hover:text-[#24180C] dark:hover:text-[#FFFDF9] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A]'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>{language === 'hi' ? 'कस्पल व ग्रह तालिकाएं' : 'Cuspal & Planet Tables'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCalcTab('btr')}
                    className={`min-h-[46px] flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl transition ${
                      activeCalcTab === 'btr'
                        ? 'bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] shadow-sm'
                        : 'text-[#3F2E1D] dark:text-[#E6D7C3] hover:text-[#24180C] dark:hover:text-[#FFFDF9] hover:bg-[#F3E9D6] dark:hover:bg-[#28211A]'
                    }`}
                  >
                    <Sliders className="w-4 h-4" />
                    <span>{language === 'hi' ? 'जन्म समय शुद्धि (BTR)' : 'BTR Workspace'}</span>
                  </button>
                </div>
              </div>

              {/* Tab Contents */}
              <AutoRecoveryBoundary moduleName="CalculationsSuite">
                {activeCalcTab === 'chart' && (
                  <div className="w-full space-y-4">
                    <ChartViewer />
                  </div>
                )}

                {activeCalcTab === 'events' && (
                  <div className="w-full">
                    <EventChecklist />
                  </div>
                )}

                {activeCalcTab === 'matrix' && (
                  <div className="w-full">
                    <KPDataTable />
                  </div>
                )}

                {activeCalcTab === 'btr' && (
                  <div className="w-full">
                    <BTRWorkspace />
                  </div>
                )}
              </AutoRecoveryBoundary>
            </div>
          )}
        </div>

        {/* Section 5: Legal Disclaimer Box */}
        <div className="w-full pt-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F3E9D6]/60 dark:bg-[#16120E]/80 border border-[#D9C6A5] dark:border-[#443525] text-[#24180C] dark:text-[#FFFDF9] space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#5C3A16] dark:text-[#CFA649]">
              <ShieldAlert className="w-4 h-4 shrink-0 text-[#5C3A16] dark:text-[#CFA649]" />
              <span>
                {language === 'hi' ? 'महत्वपूर्ण कानूनी अस्वीकरण (Legal Disclaimer)' : 'Important Legal Disclaimer'}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#3F2E1D] dark:text-[#E6D7C3]">
              {language === 'hi'
                ? '⚠️ यह रिपोर्ट, कुंडली गणनाएं एवं सभी भविष्यवाणियां आर्टिफिशियल इंटेलिजेंस (AI Generated) तथा वैदिक व कस्पल ज्योतिष के प्रामाणिक गणितीय नियमों पर आधारित एल्गोरिदम द्वारा स्वतः जनरेट की गई हैं। यह केवल शोध, अध्ययन एवं सामान्य मार्गदर्शन के उद्देश्य से प्रस्तुत की गई हैं। किसी भी महत्वपूर्ण जीवन निर्णय, विवाह, करियर, कानूनी या स्वास्थ्य (चिकित्सा) संबंधी मामलों में शत-प्रतिशत सटीक व अंतिम मार्गदर्शन हेतु अनुभवी एवं प्रमाणित विशेषज्ञ ज्योतिषी (Expert Astrologer) से व्यक्तिगत परामर्श अवश्य लें।'
                : '⚠️ All astrological charts, predictive insights, and analysis presented on this platform are automatically generated through Artificial Intelligence (AI Generated) and algorithmic Vedic principles. They are intended strictly for educational, research, and general exploratory guidance. For life-altering decisions regarding health, relationships, career, legal, or financial matters, please seek individualized consultation from a qualified, certified expert astrologer.'}
            </p>
          </div>
        </div>

        {/* Section 6: Research & Concept Developer Profile (Sandeep K Tripathi) */}
        <div className="w-full pt-4">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#FFFDF9] dark:bg-[#211B15] border border-[#D9C6A5] dark:border-[#443525] border-t-4 border-t-[#7A5428] dark:border-t-[#CFA649] shadow-sm">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              {/* Profile Avatar / Photo */}
              <div className="relative shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-[#5C3A16] via-[#B08942] to-[#7A5428] dark:from-[#CFA649] dark:via-[#B89242] dark:to-[#472C10] p-1 shadow-md overflow-hidden">
                  <Image
                    src="/images/sandeep-tripathi.webp"
                    alt={language === 'hi' ? 'संदीप के. त्रिपाठी' : 'Sandeep K. Tripathi'}
                    width={160}
                    height={160}
                    sizes="160px"
                    quality={75}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <div className="absolute -bottom-2 -right-1 px-2.5 py-0.5 rounded-full bg-[#5C3A16] text-[#FFFDF9] dark:bg-[#CFA649] dark:text-[#16120E] text-[10px] font-extrabold shadow-md uppercase tracking-wider">
                  {language === 'hi' ? 'संस्थापक' : 'FOUNDER'}
                </div>
              </div>

              {/* Developer Info */}
              <div className="flex-1 space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] dark:text-[#FFFDF9]">
                  {language === 'hi'
                    ? 'संरचना एवं परिकल्पना: संदीप के. त्रिपाठी'
                    : 'Architected by Sandeep K. Tripathi'}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-[#5C3A16] dark:text-[#CFA649] tracking-wide">
                  {language === 'hi'
                    ? 'संदीप के. त्रिपाठी — ज्योतिष शोधकर्ता एवं ऐप डेवलपर'
                    : 'Sandeep K. Tripathi — Astrology Researcher & App Developer'}
                </p>
                <p className="text-[11px] sm:text-xs text-[#5E4B38] dark:text-[#A89886] font-medium">
                  {language === 'hi'
                    ? '(वैदिक एवं केपी ज्योतिष शोध में 10+ वर्षों का अनुभव)'
                    : '(10+ years of experience in Vedic & KP Jyotish research)'}
                </p>

                <p className="text-sm sm:text-base text-[#24180C] dark:text-[#FFFDF9] leading-relaxed max-w-3xl">
                  {language === 'hi'
                    ? 'शास्त्रीय वैदिक, के.पी. (KP) एवं पाराशरी ज्योतिष के साथ-साथ स्थानिक ऊर्जा विज्ञान (एस्ट्रो-वास्तु) में वर्षों के गहन शोध पर आधारित। संदीप के. त्रिपाठी द्वारा परिकल्पित यह प्रणाली प्राचीन खगोलीय गणित और आधुनिक बुद्धिमत्ता का समन्वय करती है—जो जीवन और व्यवसाय के महत्वपूर्ण निर्णयों के लिए तर्कसंगत और सटीक अंतर्दृष्टि प्रदान करती है।'
                    : 'Built upon years of rigorous research in classical Vedic, KP, and Parashari astrology alongside spatial energy dynamics (AstroVastu). Conceived by Sandeep K. Tripathi to bridge ancient astronomical mathematics with modern computational intelligence—delivering structured, logic-driven insights for strategic life and executive decisions.'}
                </p>

                {/* Expertise Badges */}
                <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs sm:text-sm font-semibold text-[#24180C] dark:text-[#FFFDF9]">
                  <span className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] shadow-sm flex items-center gap-1.5">
                    <span>🔭</span>
                    <span>{language === 'hi' ? 'वैदिक व के.पी. ज्योतिष अनुसंधान' : 'Vedic & KP Astrological Research'}</span>
                  </span>
                  <span className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] shadow-sm flex items-center gap-1.5">
                    <span>🏛️</span>
                    <span>{language === 'hi' ? 'एस्ट्रो-वास्तु ऊर्जा संतुलन' : 'AstroVastu Energy Dynamics'}</span>
                  </span>
                  <span className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-[#24180C] dark:text-[#F9F3E6] shadow-sm flex items-center gap-1.5">
                    <span>📈</span>
                    <span>{language === 'hi' ? 'वेल्थ एवं बिज़नेस ग्रोथ' : 'Wealth & Business Growth'}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 7: Upcoming Specialized Modules (Coming Soon) */}
        <section className="w-full pt-8 pb-4">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F3E9D6] dark:bg-[#28211A] text-[#5C3A16] dark:text-[#CFA649] border border-[#B08942] dark:border-[#B89242] mb-2.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#5C3A16] dark:text-[#CFA649]" />
              <span>
                {language === 'hi' ? 'उच्च-स्तरीय परामर्श सुइट' : 'High-Value Advisory Suite'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] dark:text-[#FFFDF9]">
              {language === 'hi' ? 'आगामी विशेष प्रीमियम मॉड्यूल' : 'Upcoming Specialized Modules'}
            </h2>
            <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3] mt-1.5">
              {language === 'hi'
                ? 'उच्च-स्तरीय एवं सटीक गणनाओं पर आधारित सेवाएं शीघ्र उपलब्ध होंगी'
                : 'High-precision analytical engines currently under calibration'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {UPCOMING_SERVICES.map((service) => {
              const IconComponent = service.icon;
              return (
                <div
                  key={service.id}
                  className="group relative flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-[#FFFDF9] dark:bg-[#211B15] border border-[#D9C6A5] dark:border-[#443525] hover:border-[#7A5428] dark:hover:border-[#B89242] shadow-sm transition-all duration-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#FAF6EE] dark:bg-[#16120E] border border-[#D9C6A5] dark:border-[#443525] flex items-center justify-center text-[#5C3A16] dark:text-[#CFA649] group-hover:scale-105 transition-transform">
                        <IconComponent className="w-5 h-5 text-[#5C3A16] dark:text-[#CFA649]" />
                      </div>
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F3E9D6] dark:bg-[#28211A] text-[#5C3A16] dark:text-[#CFA649] border border-[#B08942] dark:border-[#B89242] tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5C3A16] dark:bg-[#CFA649] animate-pulse" />
                        <span>{language === 'hi' ? service.badgeText.hi : service.badgeText.en}</span>
                      </div>
                    </div>

                    <div className="mb-1 text-[11px] font-semibold text-[#5C3A16] dark:text-[#CFA649] uppercase tracking-wider">
                      {language === 'hi' ? service.tag.hi : service.tag.en}
                    </div>

                    <h3 className="text-base font-bold font-serif text-[#24180C] dark:text-[#FFFDF9] leading-snug mb-2.5">
                      {language === 'hi' ? service.title.hi : service.title.en}
                    </h3>

                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#3F2E1D] dark:text-[#E6D7C3]">
                      {language === 'hi' ? service.description.hi : service.description.en}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#D9C6A5]/50 dark:border-[#443525]/50 flex items-center justify-between text-[11px] text-[#5E4B38] dark:text-[#A89886] font-medium">
                    <span>{language === 'hi' ? 'विशेषज्ञ परामर्श' : 'Executive Advisory'}</span>
                    <span className="text-[#5C3A16] dark:text-[#CFA649] font-semibold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5">
                      ✦ {language === 'hi' ? 'कैलिब्रेशन जारी' : 'In Calibration'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="w-full border-t border-[#D9C6A5] dark:border-[#443525] py-8 text-xs text-[#3F2E1D] dark:text-[#E6D7C3] bg-[#FFFDF9]/95 dark:bg-[#16120E]/95">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start pb-6 border-b border-[#D9C6A5]/60 dark:border-[#443525]/60">
            {/* Column 1: Brand & Attribution */}
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <span className="font-serif text-base font-bold text-[#24180C] dark:text-[#FFFDF9]">
                  VedicWisdom PRO
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3E9D6] text-[#5C3A16] dark:bg-[#28211A] dark:text-[#CFA649] border border-[#B08942] dark:border-[#B89242] font-semibold">
                  Rule-Based Jyotish & AI
                </span>
              </div>
              <p className="font-semibold text-[#24180C] dark:text-[#FFFDF9] text-xs sm:text-sm">
                Ancient Jyotish Wisdom, Modern AI Precision.
              </p>
              <p className="text-[#5C3A16] dark:text-[#CFA649] text-xs sm:text-sm font-semibold leading-relaxed">
                {language === 'hi'
                  ? 'संदीप के. त्रिपाठी — ज्योतिष शोधकर्ता एवं ऐप डेवलपर (वैदिक एवं केपी ज्योतिष शोध में 10+ वर्षों का अनुभव)'
                  : 'Sandeep K. Tripathi — Astrology Researcher & App Developer (10+ years of experience in Vedic & KP Jyotish research)'}
              </p>
              <p className="text-[11px] text-[#5E4B38] dark:text-[#A89886]">
                Authentic Ephemeris Calculations & Rule-Based Vedic/KP Insights.
              </p>
            </div>

            {/* Column 2: Dedicated Contact Us Block */}
            <div className="rounded-2xl p-4 sm:p-5 bg-[#FAF6EE] dark:bg-[#211B15] border border-[#D9C6A5] dark:border-[#443525] space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-sm text-[#24180C] dark:text-[#FFFDF9] flex items-center gap-1.5">
                  <span className="text-[#5C3A16] dark:text-[#CFA649]">✦</span>
                  {language === 'hi' ? 'संपर्क करें (Contact Us)' : 'Contact Us'}
                </h3>
                <span className="text-[11px] font-semibold text-[#5C3A16] dark:text-[#CFA649]">
                  {language === 'hi' ? 'संदीप के. त्रिपाठी' : 'Sandeep K. Tripathi'}
                </span>
              </div>
              <p className="text-[11px] text-[#3F2E1D] dark:text-[#E6D7C3]">
                {language === 'hi'
                  ? 'शोध, तकनीकी परामर्श अथवा सहायता हेतु संपर्क करें:'
                  : 'For research inquiries, technical assistance, or collaboration:'}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="tel:+919039757766"
                  className="min-h-[46px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-xs font-bold text-[#24180C] dark:text-[#F9F3E6] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] transition shadow-xs"
                >
                  <Phone className="w-4 h-4 text-[#5C3A16] dark:text-[#CFA649]" />
                  <span>+91 9039757766</span>
                </a>
                <a
                  href="https://wa.me/919039757766"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#2E6B47] dark:border-[#4E9F70] text-xs font-bold text-[#1E4D31] dark:text-[#7FD4A2] hover:bg-[#E8F3EC] dark:hover:bg-[#1E3828] transition shadow-xs"
                >
                  <MessageSquare className="w-4 h-4 text-[#2E6B47] dark:text-[#7FD4A2]" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href="mailto:ask.sandeepktripathi@gmail.com"
                  className="min-h-[46px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] dark:bg-[#28211A] border-[1.5px] border-[#7A5428] dark:border-[#B89242] text-xs font-bold text-[#24180C] dark:text-[#F9F3E6] hover:bg-[#F3E9D6] dark:hover:bg-[#342A21] transition shadow-xs"
                >
                  <Mail className="w-4 h-4 text-[#5C3A16] dark:text-[#CFA649]" />
                  <span>ask.sandeepktripathi@gmail.com</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright & Legal Links */}
          <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-[11px] text-[#5E4B38] dark:text-[#A89886]">
            <p>
              © {new Date().getFullYear()} VedicWisdom (vedicwisdom.world). High-Precision Astrological Intelligence. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 font-semibold text-[#3F2E1D] dark:text-[#E6D7C3]">
              <button
                type="button"
                onClick={() => openLegalModal('privacy')}
                className="hover:text-[#5C3A16] dark:hover:text-[#CFA649] hover:underline transition min-h-[36px] flex items-center px-1"
              >
                {language === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
              </button>
              <span className="text-[#D9C6A5] dark:text-[#443525]">•</span>
              <button
                type="button"
                onClick={() => openLegalModal('terms')}
                className="hover:text-[#5C3A16] dark:hover:text-[#CFA649] hover:underline transition min-h-[36px] flex items-center px-1"
              >
                {language === 'hi' ? 'उपयोग की शर्तें' : 'Terms of Use'}
              </button>
              <span className="text-[#D9C6A5] dark:text-[#443525]">•</span>
              <button
                type="button"
                onClick={() => openLegalModal('disclaimer')}
                className="hover:text-[#5C3A16] dark:hover:text-[#CFA649] hover:underline transition min-h-[36px] flex items-center px-1"
              >
                {language === 'hi' ? 'अस्वीकरण (Disclaimer)' : 'Disclaimer'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Minimal Legal Information Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        initialTab={activeLegalTab}
        language={language}
        onClose={() => setLegalModalOpen(false)}
      />

      {/* Sample Astrological Analysis Preview Modal */}
      <SampleAnalysisModal
        isOpen={showSampleModal}
        onClose={() => setShowSampleModal(false)}
        language={language}
        onTryNow={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
