'use client';

import React, { useState, useEffect } from 'react';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { getLiveRulingPlanets } from '@/lib/kp-evaluator';
import { RulingPlanets } from '@/types/astrology';
import { MapPin, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

export default function RulingPlanetsBar() {
  const { input, language } = useAstrologyStore();
  const [liveRP, setLiveRP] = useState<RulingPlanets | null>(() => {
    try {
      return getLiveRulingPlanets(28.6139, 77.209, 5.5);
    } catch {
      return null;
    }
  });
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  const refreshLiveRP = () => {
    const lat = input.latitude || 28.6139;
    const lng = input.longitude || 77.209;
    const tz = input.timezone || 5.5;
    const rp = getLiveRulingPlanets(lat, lng, tz);
    setLiveRP(rp);
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  useEffect(() => {
    setMounted(true);
    refreshLiveRP();
    const interval = setInterval(refreshLiveRP, 30000); // 30 sec auto-refresh
    return () => clearInterval(interval);
  }, [input.latitude, input.longitude, input.timezone]);

  if (!mounted || !liveRP) {
    return (
      <div className="w-full bg-[#231A12] text-[#FFFDF7] border-b border-[#D4AF37]/30 px-3 py-2 min-h-[40px] box-border flex items-center justify-between text-xs overflow-visible">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4A6B53]/25 text-[#7CAE89] border border-[#4A6B53]/40 text-[9px] font-bold uppercase tracking-wider">
            <span>{language === 'hi' ? 'शासक ग्रह' : 'Ruling Planets'}</span>
          </div>
          <span className="text-[#D8C39E] text-[10px] font-mono">{language === 'hi' ? 'खगोलीय गणना सक्रिय...' : 'Live Astro Clock Active'}</span>
        </div>
      </div>
    );
  }

  const placeDisplay = input.placeName && input.placeName.trim()
    ? input.placeName.split(',')[0].trim()
    : (language === 'hi' ? 'तात्कालिक कालचक्र' : 'Live Astro Clock');

  return (
    <div className="w-full max-w-full overflow-visible bg-[#231A12] text-[#FFFDF7] border-b border-[#D4AF37]/30 backdrop-blur-md px-3 sm:px-4 py-2 min-h-[40px] box-border transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs">
        {/* Left Status Badge */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#4A6B53]/25 text-[#7CAE89] border border-[#4A6B53]/40 text-[9px] font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7CAE89] animate-ping" />
            <span>{language === 'hi' ? 'शासक ग्रह' : 'Ruling Planets'}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[#D8C39E] text-[11px] font-mono">
            <MapPin className="w-3 h-3 text-[#D4AF37]" />
            <span className="truncate max-w-[120px] lg:max-w-none">{placeDisplay}</span>
            <span className="text-[#D8C39E]">({currentTime})</span>
          </div>
        </div>

        {/* Center: Live RP Keys (Horizontally scrollable on mobile) */}
        <div className="flex items-center gap-1.5 sm:gap-3 overflow-x-auto no-scrollbar py-0.5 text-xs sm:text-xs font-medium">
          <div className="flex items-center gap-1 bg-[#1A140E] px-2 py-0.5 rounded-md border border-[#443525] shrink-0">
            <span className="text-[#D8C39E]">{language === 'hi' ? 'वार:' : 'Day:'}</span>
            <strong className="text-[#D4AF37]">{liveRP.dayLord}</strong>
          </div>

          <div className="flex items-center gap-1 bg-[#1A140E] px-2 py-0.5 rounded-md border border-[#443525] shrink-0">
            <span className="text-[#D8C39E]">{language === 'hi' ? 'चन्द्र:' : 'Moon:'}</span>
            <span className="text-[#FAF4E6]">{liveRP.moonSignLord}</span>
            <span className="text-[#D4AF37] font-semibold">({liveRP.moonStarLord})</span>
          </div>

          <div className="flex items-center gap-1 bg-[#1A140E] px-2 py-0.5 rounded-md border border-[#443525] shrink-0">
            <span className="text-[#D8C39E]">{language === 'hi' ? 'लग्न:' : 'Lagna:'}</span>
            <span className="text-[#FAF4E6]">{liveRP.lagnaSignLord}</span>
            <span className="text-[#D4AF37] font-semibold">({liveRP.lagnaStarLord})</span>
            <span className="text-[#7CAE89] font-bold">[{liveRP.lagnaSubLord}]</span>
          </div>

          {liveRP.purifiedRulingPlanets && liveRP.purifiedRulingPlanets.length > 0 && (
            <div className="hidden md:flex items-center gap-1 bg-[#1A140E] px-2 py-0.5 rounded-md border border-[#D4AF37]/40 shrink-0">
              <span className="text-[#D4AF37] font-semibold">{language === 'hi' ? 'शुद्ध RP:' : 'Purified:'}</span>
              <span className="text-[#7CAE89] font-mono text-[10px]">{liveRP.purifiedRulingPlanets.join(', ')}</span>
            </div>
          )}
        </div>

        {/* Right Toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={refreshLiveRP}
            aria-label="Recalculate Live Ruling Planets"
            title="Recalculate Live RP"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center p-1 rounded-md text-[#D8C39E] hover:text-[#D4AF37] transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? 'Hide RP Rules' : 'RP Prashna Guide'}
            className="min-h-[36px] px-2 py-1 flex items-center gap-1 text-xs text-[#D4AF37] hover:underline font-semibold"
          >
            <span className="hidden sm:inline">{isExpanded ? 'Hide Rules' : 'RP Prashna Guide'}</span>
            <span className="sm:hidden text-sm font-bold">{isExpanded ? '▲' : '▼'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 hidden sm:inline" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 hidden sm:inline" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Educational Drawer */}
      {isExpanded && (
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-[#443525] text-[11px] text-[#FAF4E6] grid grid-cols-1 md:grid-cols-3 gap-2.5 animate-fade-in">
          <div className="p-2 rounded-lg bg-[#1A140E] border border-[#443525]">
            <strong className="text-[#D4AF37] block mb-1">
              {language === 'hi' ? 'प्रश्न कुंडली सत्यापन' : 'Prashna Authentication'}
            </strong>
            <p className="text-[#D8C39E]">
              {language === 'hi'
                ? 'यदि प्रश्न के समय लग्न सब-लॉर्ड का संबंध इन रूलिंग प्लैनेट्स से हो, तो कार्य सिद्धि निश्चित होती है।'
                : 'When the Horary Cusp Sub-Lord connects with current Ruling Planets, the inquiry is confirmed.'}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-[#1A140E] border border-[#443525]">
            <strong className="text-[#D4AF37] block mb-1">
              {language === 'hi' ? 'सटीक समय निर्धारण' : 'Pinpoint Event Timing'}
            </strong>
            <p className="text-[#D8C39E]">
              {language === 'hi'
                ? 'जब गोचरीय सूर्य या चन्द्रमा इन रूलिंग ग्रहों के नक्षत्र अथवा उप-नक्षत्र से गुजरते हैं, तब घटना घटित होती है।'
                : 'Events materialize when transiting Sun or Moon touches the star/sub of these Ruling Planets.'}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-[#1A140E] border border-[#443525]">
            <strong className="text-[#D4AF37] block mb-1">
              {language === 'hi' ? 'जन्म समय संशोधन (BTR)' : 'Birth Time Rectification'}
            </strong>
            <p className="text-[#D8C39E]">
              {language === 'hi'
                ? 'जन्म समय लग्न सब-लॉर्ड और चन्द्रमा के तात्कालिक रूलिंग प्लैनेट्स के बीच सामंजस्य होना अनिवार्य है।'
                : 'Lagna sub-lord at birth must harmonize with active Ruling Planets.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
