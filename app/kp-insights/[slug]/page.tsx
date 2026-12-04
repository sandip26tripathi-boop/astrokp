import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getKPInsightBySlug } from '@/lib/kp-insights';
import KPArticleClient from '@/components/KPArticleClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = getKPInsightBySlug(params.slug);
  if (!article) {
    return {
      title: 'Article Not Found | VedicWisdom KP Insights',
    };
  }

  return {
    title: article.en.title,
    description: article.en.meta_description,
    keywords: article.en.keywords || [],
    alternates: {
      canonical: `https://www.vedicwisdom.world/kp-insights/${article.slug}`,
    },
    openGraph: {
      title: article.en.title,
      description: article.en.meta_description,
      url: `https://www.vedicwisdom.world/kp-insights/${article.slug}`,
      siteName: 'VedicWisdom',
      type: 'article',
    },
  };
}

export default function KPInsightArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getKPInsightBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const faqSchema = article.hi?.faq_schema || article.en?.faq_schema;

  return (
    <>
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <KPArticleClient article={article} />
    </>
  );
}
