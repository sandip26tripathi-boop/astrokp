'use client';

import React from 'react';
import { X, Sparkles, Compass, CheckCircle2, Calendar, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import PanditJiIcon from './PanditJiIcon';

interface SampleAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'hi' | 'en';
  onTryNow: () => void;
}

export default function SampleAnalysisModal({
  isOpen,
  onClose,
  language,
  onTryNow,
}: SampleAnalysisModalProps) {
  if (!isOpen) return null;

  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#231A12]/80 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-2xl bg-[#FFFDF7] dark:bg-[#1A140E] border-2 border-[#D4AF37] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E4D5B7] dark:border-[#443525] flex items-center justify-between bg-[#F3E8D2]/60 dark:bg-[#231A12]/60">
          <div className="flex items-center gap-2.5">
            <PanditJiIcon size={32} />
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif text-[#231A12] dark:text-[#FFFDF7] flex items-center gap-1.5">
                <span>{isHi ? 'उदाहरण ज्योतिषीय विश्लेषण (Sample Preview)' : 'Sample Astrological Analysis Preview'}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#4A6B53]/15 text-[#4A6B53] dark:text-emerald-400 border border-[#4A6B53]/30">
                  {isHi ? 'सत्यापित नमूना' : 'Verified Sample'}
                </span>
              </h3>
              <p className="text-[11px] sm:text-xs text-[#5C4D3C] dark:text-[#D8C39E]">
                {isHi
                  ? 'देखें कि वैदिकविज़डम AI आपकी कुंडली के आधार पर कैसा सटीक उत्तर प्रस्तुत करता है'
                  : 'See how VedicWisdom AI generates precise, rule-based answers for your chart'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-[#5C4D3C] hover:text-[#231A12] dark:text-[#D8C39E] dark:hover:text-white hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-[#231A12] dark:text-[#FAF4E6] leading-relaxed">
          {/* Sample Chart Coordinates Ribbon */}
          <div className="p-3 rounded-xl bg-[#F3E8D2]/50 dark:bg-[#2A1F16]/50 border border-[#E4D5B7] dark:border-[#443525] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#B87314] dark:text-[#D4AF37]">
                {isHi ? 'नमूना कुंडली:' : 'Sample Chart:'}
              </span>
              <span className="font-semibold text-[#231A12] dark:text-[#FFFDF7]">
                {isHi ? 'जातक (जन्म: नई दिल्ली)' : 'Native (Born: New Delhi)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C4D3C] dark:text-[#D8C39E] font-mono">
              <span className="bg-[#FFFDF7] dark:bg-[#1E1710] px-2 py-0.5 rounded border border-[#E4D5B7] dark:border-[#443525]">
                {isHi ? 'लग्न: वृश्चिक (14°)' : 'Asc: Scorpio (14°)'}
              </span>
              <span className="bg-[#FFFDF7] dark:bg-[#1E1710] px-2 py-0.5 rounded border border-[#E4D5B7] dark:border-[#443525]">
                {isHi ? 'राशि: सिंह (मघा)' : 'Moon: Leo (Magha)'}
              </span>
              <span className="bg-[#FFFDF7] dark:bg-[#1E1710] px-2 py-0.5 rounded border border-[#E4D5B7] dark:border-[#443525]">
                {isHi ? 'दशा: गुरु-शनि-बुध' : 'Dasha: Jup-Sat-Mer'}
              </span>
            </div>
          </div>

          {/* User Question */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF4E6] dark:bg-[#1E1710] border border-[#E4D5B7] dark:border-[#443525]">
            <span className="text-base">💬</span>
            <div>
              <p className="text-[10px] uppercase font-bold text-[#574838] dark:text-[#A89886]">
                {isHi ? 'उपयोगकर्ता का प्रश्न (User Query):' : 'Sample User Question:'}
              </p>
              <p className="font-semibold text-sm text-[#231A12] dark:text-[#FFFDF7] mt-0.5">
                {isHi
                  ? 'मेरी नौकरी में पदोन्नति (Promotion) और वेतन वृद्धि का योग कब बन रहा है?'
                  : 'When will I get my job promotion and salary appraisal?'}
              </p>
            </div>
          </div>

          {/* AI Guide Response */}
          <div className="p-4 rounded-2xl bg-[#FFFDF7] dark:bg-[#1A140E] border border-[#D4AF37]/40 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B87314] dark:text-[#D4AF37]">
              <Sparkles className="w-4 h-4 text-[#B87314]" />
              <span>{isHi ? 'वैदिकविज़डम AI मार्गदर्शक का उत्तर:' : 'VedicWisdom AI Guide Analysis:'}</span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#231A12] dark:text-[#FAF4E6]">
              {isHi
                ? 'आपकी कुंडली में १०वें भाव (करियर एवं प्रतिष्ठा) के कस्पल सब-लॉर्ड सूर्य हैं, जो ९वें भाव में स्थित होकर अपने नक्षत्र स्वामी शनि के माध्यम से २रे, ६ठे और १०वें भाव से सकारात्मक संबंध बना रहे हैं। यह संयोजन पद-प्रतिष्ठा एवं अधिकार वृद्धि की स्पष्ट पुष्टि करता है।'
                : 'In your chart, the 10th Cuspal Sub-Lord (Career & Authority) is the Sun situated in the 9th house, connecting via its Star Lord Saturn to houses 2 (wealth), 6 (promotions/responsibilities), and 10 (status). This confirms favorable recognition and elevation.'}
            </p>

            <div className="p-3 rounded-xl bg-[#F3E8D2]/40 dark:bg-[#2A1F16]/40 border border-[#E4D5B7] dark:border-[#443525] space-y-1 text-xs">
              <p className="font-bold text-[#B87314] dark:text-[#D4AF37] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{isHi ? 'सटीक समयावधि (Calculated Event Window):' : 'Calculated Timing Window:'}</span>
              </p>
              <p className="text-[#5C4D3C] dark:text-[#D8C39E]">
                {isHi
                  ? 'वर्तमान में बृहस्पति की महादशा में शनि की अंतर्दशा और बुध की प्रत्यंतर्दशा के दौरान पदोन्नति का समय अत्यधिक प्रबल है।'
                  : 'The planetary alignment activates decisively during the upcoming Jupiter-Saturn-Mercury period, aligning with favorable double transit aspects.'}
              </p>
            </div>

            {/* Concluding Plain-Language Summary Box */}
            <div className="pt-2 border-t border-[#E4D5B7] dark:border-[#443525] space-y-1.5">
              <h5 className="font-bold text-xs sm:text-sm text-[#B87314] dark:text-[#D4AF37] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#B87314]" />
                <span>{isHi ? 'सरल शब्दों में मुख्य निष्कर्ष (आसान सारांश)' : 'Simple Takeaway (Easy Summary)'}</span>
              </h5>
              <p className="text-xs text-[#5C4D3C] dark:text-[#D8C39E] leading-relaxed">
                {isHi
                  ? 'आपकी मेहनत का उचित फल मिलने का समय निकट है। आने वाले महीनों में कार्यक्षेत्र में नई जिम्मेदारियां और वरिष्ठ अधिकारियों का सहयोग प्राप्त होगा। बातचीत में स्पष्टता रखें और आधिकारिक चर्चाओं में सकारात्मक रुख अपनाएं। सूर्य देव को नियमित जल अर्पित करना मानसिक एकाग्रता में सहायक रहेगा।'
                  : 'Your career efforts are heading into an encouraging, supportive phase. In the coming months, your workplace contributions will gain positive executive attention. Stay confident during performance evaluations and maintain open dialogue with mentors. Daily morning grounding habits will further steady your focus.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3.5 sm:p-4 border-t border-[#E4D5B7] dark:border-[#443525] bg-[#FAF4E6]/50 dark:bg-[#15100B] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[11px] text-[#574838] dark:text-[#A89886]">
            {isHi ? '१००% निःशुल्क • कोई क्रेडिट कार्ड आवश्यक नहीं' : 'Free to Explore • Instant Calculation'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl border border-[#E4D5B7] dark:border-[#443525] text-[#5C4D3C] dark:text-[#D8C39E] font-semibold text-xs hover:bg-[#F3E8D2] dark:hover:bg-[#2A1F16] transition"
            >
              {isHi ? 'बंद करें' : 'Close'}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onTryNow();
              }}
              className="px-4 py-1.5 rounded-xl bg-[#B87314] hover:bg-[#9A5E0D] text-[#FFFDF7] font-bold text-xs transition shadow-sm flex items-center gap-1.5"
            >
              <span>{isHi ? 'अपनी कुंडली बनाएं' : 'Try With Your Birth Chart'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
