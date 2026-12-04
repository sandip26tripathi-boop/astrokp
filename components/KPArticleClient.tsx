'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import KPQuickAskBox from '@/components/KPQuickAskBox';
import { KPInsightArticle } from '@/lib/kp-insights';
import { useAstrologyStore } from '@/store/useAstrologyStore';
import { ArrowLeft, HelpCircle, Sparkles } from 'lucide-react';

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-[#24180C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic text-[#3F2E1D]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-[#FEF9E7] border border-[#E6D7A8] text-[#5C3A16] font-mono text-sm sm:text-base"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function MarkdownRenderer({ markdown }: { markdown: string }) {
  const lines = markdown.split('\n');
  const nodes: React.ReactNode[] = [];

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      nodes.push(<div key={`sp-${idx}`} className="h-2" />);
      return;
    }
    if (line === '---') {
      nodes.push(<hr key={`hr-${idx}`} className="my-6 border-[#D9C6A5]" />);
      return;
    }
    if (line.startsWith('## ')) {
      nodes.push(
        <h2
          key={`h2-${idx}`}
          className="text-2xl sm:text-3xl font-bold font-serif text-[#24180C] mt-6 mb-3 leading-snug"
        >
          {renderInlineMarkdown(line.slice(3))}
        </h2>
      );
      return;
    }
    if (line.startsWith('### ')) {
      nodes.push(
        <h3
          key={`h3-${idx}`}
          className="text-xl sm:text-2xl font-bold font-serif text-[#1F4D30] mt-5 mb-2 leading-snug"
        >
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      return;
    }
    if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
      const content = line.startsWith('- ') ? line.slice(2) : line;
      nodes.push(
        <div
          key={`li-${idx}`}
          className="flex items-start gap-2.5 pl-2 text-base sm:text-lg text-[#24180C] leading-relaxed"
        >
          <span className="text-[#2E6B47] font-bold mt-1">•</span>
          <span>{renderInlineMarkdown(content)}</span>
        </div>
      );
      return;
    }

    nodes.push(
      <p key={`p-${idx}`} className="text-base sm:text-lg text-[#24180C] leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  return <div className="space-y-2">{nodes}</div>;
}

function splitMarkdownInHalf(markdown: string): [string, string] {
  const sections = markdown.split('\n### ');
  if (sections.length >= 3) {
    const mid = Math.ceil(sections.length / 2);
    const firstHalf = sections.slice(0, mid).join('\n### ');
    const secondHalf = '### ' + sections.slice(mid).join('\n### ');
    return [firstHalf, secondHalf];
  }
  const paragraphs = markdown.split('\n\n');
  const mid = Math.ceil(paragraphs.length / 2);
  return [
    paragraphs.slice(0, mid).join('\n\n'),
    paragraphs.slice(mid).join('\n\n'),
  ];
}

export default function KPArticleClient({
  article,
}: {
  article: KPInsightArticle;
}) {
  const router = useRouter();
  const { language } = useAstrologyStore();
  const isHi = language === 'hi';
  const loc = isHi ? article.hi : article.en;

  const [firstHalf, secondHalf] = splitMarkdownInHalf(loc.article_markdown || '');
  const faqs = loc.faq_schema?.mainEntity || [];

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF4] text-[#24180C]">
      <Navbar onOpenReport={() => router.push('/')} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Back Breadcrumb */}
        <div>
          <Link
            href="/kp-insights"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#8C7248] text-sm sm:text-base font-bold text-[#24180C] hover:bg-[#FEF9E7] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isHi ? 'सभी KP लेख देखें' : 'Back to All KP Insights'}</span>
          </Link>
        </div>

        {/* Article Header Card */}
        <article className="rounded-3xl bg-[#FFFDF9] border-2 border-[#D9C6A5] p-6 sm:p-10 shadow-sm space-y-6">
          <header className="space-y-4 pb-6 border-b border-[#E8DEC8]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EBF5EE] text-[#1F4D30] border border-[#6B9977] text-xs sm:text-sm font-bold uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                {article.category}
              </span>
              {article.source_subreddit && (
                <span className="px-3 py-1 rounded-full bg-[#FEF9E7] text-[#5C3A16] border border-[#E6D7A8] text-xs sm:text-sm font-semibold">
                  {article.source_subreddit}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold font-serif text-[#24180C] leading-tight">
              {loc.title}
            </h1>

            <p className="text-base sm:text-lg text-[#3F2E1D] leading-relaxed bg-[#FEF9E7] p-4 rounded-2xl border border-[#E6D7A8]">
              {loc.meta_description}
            </p>
          </header>

          {/* First Half of Article */}
          <MarkdownRenderer markdown={firstHalf} />

          {/* Mid-Article Quick Ask Conversion Box */}
          <KPQuickAskBox
            variant="inline"
            defaultQuestion={article.source_question || ''}
          />

          {/* Second Half of Article */}
          {secondHalf && <MarkdownRenderer markdown={secondHalf} />}

          {/* FAQ Section */}
          {faqs.length > 0 && (
            <section className="pt-6 border-t border-[#E8DEC8] space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#24180C] flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-[#2E6B47]" />
                <span>{isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}</span>
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-2xl bg-[#EBF5EE]/70 border border-[#B8D8C0] space-y-1.5"
                  >
                    <h3 className="text-base sm:text-lg font-bold text-[#1F4D30]">
                      {faq.name}
                    </h3>
                    <p className="text-base text-[#24180C] leading-relaxed">
                      {faq.acceptedAnswer?.text}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Bottom-of-Article Quick Ask Conversion Box */}
        <KPQuickAskBox
          variant="bottom"
          defaultQuestion={article.source_question || ''}
        />
      </main>
    </div>
  );
}
