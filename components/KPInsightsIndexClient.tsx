'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import KPQuickAskBox from '@/components/KPQuickAskBox';
import { KPInsightArticle } from '@/lib/kp-insights';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { BookOpen, ArrowRight, Sparkles, Tag } from 'lucide-react';

const CATEGORY_LABELS: Record<string, { en: string; hi: string }> = {
  all: { en: 'All Topics', hi: 'सभी विषय' },
  career: { en: 'Career & Job', hi: 'करियर व नौकरी' },
  marriage: { en: 'Marriage', hi: 'विवाह' },
  wealth: { en: 'Wealth & Finance', hi: 'धन व व्यापार' },
  health: { en: 'Health', hi: 'स्वास्थ्य' },
  children: { en: 'Children', hi: 'संतान' },
};

export default function KPInsightsIndexClient({
  articles,
}: {
  articles: KPInsightArticle[];
}) {
  const router = useRouter();
  const { language } = useAstrologyStore();
  const isHi = language === 'hi';
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredArticles =
    selectedCategory === 'all'
      ? articles
      : articles.filter((a) => (a.category || '').toLowerCase() === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF4] text-[#24180C]">
      <Navbar onOpenReport={() => router.push('/')} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Hero Header */}
        <header className="rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-[#FEF9E7] to-[#EBF5EE] border-2 border-[#D9C6A5] p-6 sm:p-10 text-center space-y-4 shadow-sm">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D6EAD9] text-[#1F4D30] border border-[#6B9977] text-xs sm:text-sm font-bold">
            <Sparkles className="w-4 h-4 text-[#2E6B47]" />
            <span>
              {isHi
                ? 'कृष्णमूर्ति पद्धति (KP) ज्ञान भंडार'
                : 'Krishnamurti Paddhati (KP) Knowledge Hub'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold font-serif text-[#24180C] leading-tight">
            {isHi
              ? 'KP ज्योतिष लेख एवं वास्तविक जीवन प्रश्नों के सटीक विश्लेषण'
              : 'KP Astrology Insights & Rule-Based Life Solutions'}
          </h1>

          <p className="text-base sm:text-lg text-[#3F2E1D] max-w-3xl mx-auto leading-relaxed">
            {isHi
              ? 'केपी सब-लॉर्ड (CSL), कस्पल इंटरलिंक्स और 4-फोल्ड सिग्निफिकेटर्स के तर्कसंगत नियमों पर आधारित करियर, विवाह, धन, स्वास्थ्य और संतान से जुड़े गहन लेख।'
              : 'Evidence-based articles on Career, Marriage, Wealth, Health, and Children grounded in KP Cuspal Sub-Lord, Cuspal Interlinks, and 4-Fold Significators.'}
          </p>
        </header>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
            const active = selectedCategory === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedCategory(key)}
                className={`min-h-[46px] px-4 py-2 rounded-xl text-sm sm:text-base font-bold transition border-[1.5px] ${
                  active
                    ? 'bg-[#2E6B47] text-[#FFFDF9] border-[#2E6B47] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#24180C] border-[#8C7248] hover:bg-[#FEF9E7]'
                }`}
              >
                {isHi ? label.hi : label.en}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#FEF9E7] border border-[#D9C6A5] text-center text-base text-[#3F2E1D]">
            {isHi
              ? 'इस श्रेणी में अभी कोई लेख उपलब्ध नहीं है।'
              : 'No articles available in this category yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => {
              const loc = isHi ? article.hi : article.en;
              const catInfo = CATEGORY_LABELS[article.category] || {
                en: article.category,
                hi: article.category,
              };

              return (
                <article
                  key={article.id}
                  className="flex flex-col justify-between rounded-3xl bg-[#FFFDF9] border-[1.5px] border-[#D9C6A5] hover:border-[#2E6B47] p-6 sm:p-7 shadow-sm transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF5EE] text-[#1F4D30] border border-[#6B9977] text-xs sm:text-sm font-bold">
                        <Tag className="w-3.5 h-3.5" />
                        {isHi ? catInfo.hi : catInfo.en}
                      </span>
                      {article.source_subreddit && (
                        <span className="text-xs font-medium text-[#5E4B38] bg-[#FEF9E7] px-2.5 py-1 rounded-full border border-[#E6D7A8]">
                          {article.source_subreddit}
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] leading-snug">
                      <Link href={`/kp-insights/${article.slug}`} className="hover:text-[#2E6B47] transition">
                        {loc.title}
                      </Link>
                    </h2>

                    <p className="text-base text-[#3F2E1D] leading-relaxed">
                      {loc.meta_description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E8DEC8] flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5E4B38]">
                      <BookOpen className="w-4 h-4 text-[#2E6B47]" />
                      {isHi ? 'विस्तृत केपी विश्लेषण' : 'Full KP Analysis'}
                    </span>
                    <Link
                      href={`/kp-insights/${article.slug}`}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B47] hover:bg-[#225235] text-[#FFFDF9] text-sm font-bold transition"
                    >
                      <span>{isHi ? 'पूरा लेख पढ़ें' : 'Read Article'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quick Ask Conversion Box */}
        <KPQuickAskBox variant="bottom" />
      </main>
    </div>
  );
}
