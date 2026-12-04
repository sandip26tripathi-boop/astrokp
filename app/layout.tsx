import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.vedicwisdom.world'),
  applicationName: 'VedicWisdom',
  title: {
    default: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
    template: '%s | VedicWisdom — Authentic Vedic & KP Astrology Insights',
  },
  description:
    'Generate Vedic D1 Rashi & KP Placidus Kundlis with Vimshottari Dasha, Bhavat Bhavam derived house analysis, and AI-powered astrological guidance by Sandeep K. Tripathi.',
  authors: [{ name: 'Sandeep K. Tripathi — Astro-Vastu Researcher & Application Developer' }],
  creator: 'VedicWisdom',
  publisher: 'VedicWisdom',
  alternates: {
    canonical: 'https://www.vedicwisdom.world/',
  },
      verification: {
    google: 'EiGKzc3lDECwpLwLBk1cTEijhMrhjC3Vk8e3PbRTAHg',
  },
  
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
    description:
      'Generate Vedic D1 Rashi & KP Placidus Kundlis with Vimshottari Dasha, Bhavat Bhavam derived house analysis, and AI-powered astrological guidance by Sandeep K. Tripathi.',
    url: 'https://www.vedicwisdom.world/',
    siteName: 'VedicWisdom',
    images: [
      {
        url: '/images/sandeep-tripathi.webp',
        width: 800,
        height: 800,
        alt: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
      },
    ],
    locale: 'en_US',
    alternateLocale: ['hi_IN'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
    description:
      'Generate Vedic D1 Rashi & KP Placidus Kundlis with Vimshottari Dasha, Bhavat Bhavam derived house analysis, and AI-powered astrological guidance by Sandeep K. Tripathi.',
    images: ['/images/sandeep-tripathi.webp'],
  },
  category: 'Astrology & Horoscope',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF6EE' },
    { media: '(prefers-color-scheme: dark)', color: '#16120E' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'VedicWisdom',
      alternateName: ['Vedic Wisdom', 'vedicwisdom.world'],
      url: 'https://www.vedicwisdom.world/',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'All',
      url: 'https://www.vedicwisdom.world/',
      description:
        'Generate Vedic D1 Rashi & KP Placidus Kundlis with Vimshottari Dasha, Bhavat Bhavam derived house analysis, and AI-powered astrological guidance by Sandeep K. Tripathi.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'VedicWisdom — Authentic Vedic & KP Astrology Insights',
      image: 'https://www.vedicwisdom.world/images/sandeep-tripathi.webp',
      url: 'https://www.vedicwisdom.world/',
      priceRange: 'Free / ₹0',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IN',
      },
      founder: {
        '@type': 'Person',
        name: 'Sandeep K. Tripathi',
        jobTitle: 'Astrology Researcher & App Developer (10+ years of experience in Vedic & KP Jyotish research)',
      },
    },
  ];

  return (
    <html lang="hi" suppressHydrationWarning className="overflow-x-hidden max-w-full w-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen antialiased bg-[#FAF6EE] text-[#24180C] dark:bg-[#16120E] dark:text-[#FFFDF9] overflow-x-hidden max-w-full w-full selection:bg-[#5C3A16] selection:text-[#FFFDF9] dark:selection:bg-[#CFA649] dark:selection:text-[#16120E]">
        {/* Server-Rendered Semantic Fallback for Search Engines and Non-JS Crawlers */}
        <noscript>
          <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#FAF6EE', color: '#24180C', fontFamily: 'serif' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
              VedicWisdom — Ancient Jyotish Wisdom, Modern AI Precision
            </h1>
            <p style={{ maxWidth: '700px', margin: '0 auto 12px auto', lineHeight: '1.6' }}>
              Generate authentic Vedic D1 and Bhava Chalit Kundlis with exact planetary positions, Placidus Cusps, Vimshottari Dasha, and real-time AI astrological guidance by Sandeep K. Tripathi.
            </p>
            <p style={{ maxWidth: '700px', margin: '0 auto 12px auto', lineHeight: '1.6' }}>
              शास्त्रीय वैदिक ज्योतिष की गहराई, आधुनिक AI की सटीकता। सटीक खगोलीय गणना, कस्पल सब-लॉर्ड विश्लेषण एवं वास्तविक समय गोचर।
            </p>
            <a href="https://www.vedicwisdom.world/" style={{ color: '#5C3A16', fontWeight: 'bold' }}>
              https://www.vedicwisdom.world/
            </a>
          </div>
        </noscript>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
