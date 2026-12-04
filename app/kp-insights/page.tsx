import type { Metadata } from 'next';
import { getAllKPInsights } from '@/lib/kp-insights';
import KPInsightsIndexClient from '@/components/KPInsightsIndexClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'KP Astrology Insights & Articles',
  description:
    'Explore bilingual KP Astrology articles on Career, Marriage, Wealth, Health, and Children grounded in Cuspal Sub-Lord, Cuspal Interlinks, and 4-Fold Significators.',
  alternates: {
    canonical: 'https://www.vedicwisdom.world/kp-insights',
  },
};

export default function KPInsightsPage() {
  const { articles } = getAllKPInsights();
  return <KPInsightsIndexClient articles={articles} />;
}
