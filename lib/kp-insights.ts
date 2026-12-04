import fs from 'fs';
import path from 'path';

export interface KPFAQItem {
  '@type': 'Question';
  name: string;
  acceptedAnswer: {
    '@type': 'Answer';
    text: string;
  };
}

export interface KPFAQSchema {
  '@context': string;
  '@type': 'FAQPage';
  mainEntity: KPFAQItem[];
}

export interface KPArticleLocaleContent {
  title: string;
  meta_description: string;
  keywords?: string[];
  article_markdown: string;
  faq_schema?: KPFAQSchema;
}

export interface KPInsightArticle {
  id: string;
  slug: string;
  category: 'career' | 'marriage' | 'wealth' | 'health' | 'children' | string;
  source_subreddit?: string;
  source_question?: string;
  created_at?: string;
  en: KPArticleLocaleContent;
  hi: KPArticleLocaleContent;
}

export interface KPInsightsFile {
  updated_at?: string | null;
  total_articles?: number;
  articles: KPInsightArticle[];
}

const INSIGHTS_PATH = path.join(process.cwd(), 'data', 'kp_insights.json');

export function getAllKPInsights(): KPInsightsFile {
  try {
    if (!fs.existsSync(INSIGHTS_PATH)) {
      return { updated_at: null, total_articles: 0, articles: [] };
    }
    const raw = fs.readFileSync(INSIGHTS_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.articles)) {
      return parsed as KPInsightsFile;
    }
  } catch (err) {
    console.warn('[kp-insights] Failed to read data/kp_insights.json:', err);
  }
  return { updated_at: null, total_articles: 0, articles: [] };
}

export function getKPInsightBySlug(slug: string): KPInsightArticle | null {
  const { articles } = getAllKPInsights();
  return articles.find((a) => a.slug === slug) || null;
}
