export type KPProductType = 'credits_3' | 'kp_pdf_report';
export type CurrencyCode = 'INR' | 'USD';
export type PaymentGateway = 'razorpay' | 'stripe' | 'paypal';

export interface KPProductConfig {
  id: KPProductType;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  descriptionEn: string;
  priceInr: number; // Rupees
  priceUsd: number; // Dollars
  creditsAdded: number;
}

export const KP_PRODUCTS: Record<KPProductType, KPProductConfig> = {
  credits_3: {
    id: 'credits_3',
    titleHi: 'अगले 3 KP प्रश्न पूछने के लिए AI क्रेडिट्स जोड़ें',
    titleEn: 'Add AI Credits for Your Next 3 KP Questions',
    descriptionHi:
      'अपनी कुंडली के Placidus Cusps और Dasha के आधार पर तुरंत 3 और गहन KP प्रश्न पूछें।',
    descriptionEn:
      'Ask 3 more detailed KP questions grounded in your Placidus Cusps & Vimshottari Dasha.',
    priceInr: 199,
    priceUsd: 5,
    creditsAdded: 3,
  },
  kp_pdf_report: {
    id: 'kp_pdf_report',
    titleHi:
      'पूर्ण विस्तृत KP कुंडली, 4-Fold Significators, दशा-गोचर एवं उपाय PDF रिपोर्ट प्राप्त करें',
    titleEn:
      'Get Complete KP Kundli, 4-Fold Significators, Dasha-Gochar & Remedies PDF Report',
    descriptionHi:
      'Placidus Cusp तालिका, 4-Fold Significators, दशा-गोचर विश्लेषण व व्यावहारिक उपायों सहित मल्टी-पेज PDF।',
    descriptionEn:
      'Multi-page PDF with Placidus Cusp table, 4-Fold Significators, Dasha-Gochar timing & remedies.',
    priceInr: 499,
    priceUsd: 12,
    creditsAdded: 0,
  },
};
