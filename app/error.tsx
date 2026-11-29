'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home, Sparkles } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[VedicWisdom Self-Healing Guardian] Caught error:', error);
  }, [error]);

  const handleSelfHealAndReset = () => {
    try {
      // Clear potentially corrupted local session storage keys
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('vedic_pending_question');
      }
    } catch (e) {}
    reset();
  };

  const handleHardRefresh = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 sm:p-6 bg-[#FAF6EE] dark:bg-[#16120E] text-[#24180C] dark:text-[#FFFDF9]">
      <div className="w-full max-w-md bg-[#FFFDF9] dark:bg-[#211B15] border-[1.5px] border-[#7A5428] dark:border-[#B89242] rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-4 animate-scale-up">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#5C3A16]/10 dark:bg-[#CFA649]/10 border border-[#B08942] dark:border-[#B89242] flex items-center justify-center text-2xl">
          🛡️
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold font-serif text-[#24180C] dark:text-[#FFFDF9]">
            सिस्टम स्व-सुधार सक्रिय (Auto-Recovery Active)
          </h2>
          <p className="text-xs sm:text-sm text-[#3F2E1D] dark:text-[#E6D7C3] mt-1.5 leading-relaxed">
            एक क्षणिक विसंगति उत्पन्न हुई थी। वैदिक विज़डम के स्व-उपचार इंजन ने इसे सुरक्षित रूप से नियंत्रित कर लिया है।
          </p>
          <p className="text-[11px] text-[#5E4B38] dark:text-[#A89886] mt-1">
            A temporary glitch was safely caught by the VedicWisdom Self-Healing Guardian.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleSelfHealAndReset}
            className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl bg-[#5C3A16] hover:bg-[#472C10] text-[#FFFDF9] dark:bg-[#CFA649] dark:hover:bg-[#DFB85C] dark:text-[#16120E] border border-[#B08942] dark:border-[#B89242] font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>पुनः प्रयास करें (Auto-Recover)</span>
          </button>

          <button
            type="button"
            onClick={handleHardRefresh}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#FFFDF7] dark:bg-[#231A12] border border-[#D4AF37] text-[#231A12] dark:text-[#FFFDF7] font-semibold text-xs sm:text-sm hover:bg-[#F3E8D2] transition flex items-center justify-center gap-2 active:scale-95"
          >
            <Home className="w-4 h-4 text-[#B87314]" />
            <span>होमपेज (Home)</span>
          </button>
        </div>

        <p className="text-[10px] text-[#574838] dark:text-[#A89886] pt-1">
          VedicWisdom High-Precision Resilient Architecture • vedicwisdom.world
        </p>
      </div>
    </div>
  );
}
