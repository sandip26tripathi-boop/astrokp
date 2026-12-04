import { MetadataRoute } from 'next';
import { getAllKPInsights } from '@/lib/kp-insights';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.vedicwisdom.world/';
  const { articles } = getAllKPInsights();

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `https://www.vedicwisdom.world/kp-insights/${article.slug}`,
    lastModified: article.created_at ? new Date(article.created_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: 'https://www.vedicwisdom.world/kp-insights',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...articleEntries,
  ];
}
