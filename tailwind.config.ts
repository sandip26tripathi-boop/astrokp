import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sandalwood: {
          bg: '#FAF6EE',          // Soft Warm Ivory (Primary Page Background)
          card: '#FFFDF9',        // Clean Cream Silk (Elevated Card & Container Surface)
          panel: '#F3E9D6',       // Soft Sandalwood Ivory (Secondary Panel & Input Field Surface)
          border: '#D9C6A5',      // Warm Sand Border
          borderMuted: '#C2AE8B',  // Soft Umber Border
          text: '#24180C',        // Deep Espresso Charcoal (Primary Headings & Body Text)
          textSub: '#3F2E1D',     // Rich Walnut (Secondary Subtitles & Descriptions)
          textMuted: '#5E4B38',   // Clear Slate-Brown for WCAG AAA (>= 7:1)
          bronze: '#5C3A16',      // Rich Matte Deep Bronze / Antique Teak (Primary Action)
          bronzeHover: '#472C10', // Deep Bronze Hover
          bronzeBorder: '#7A5428',// Matte Bronze Border for Secondary Buttons
          accent: '#5C3A16',      // Primary Action
          accentHover: '#472C10',
          accentText: '#FFFDF9',  // Button Text
          gold: '#B08942',        // Brushed Gold
          goldBorder: '#7A5428',
          sage: '#4A6B53',        // Muted Sage
          terracotta: '#C2592B',  // Muted Terracotta
        },
        cosmic: {
          obsidian: '#16120E',    // Deep Warm Charcoal for dark mode surface
          deep: '#211B15',        // Rich Walnut Card Surface
          card: '#211B15',
          cardBorder: '#443525',
          royalIndigo: '#211B15',
          neonBlue: '#CFA649',
          gold: '#CFA649',        // Brushed Matte Champagne Gold
          goldLight: '#DFB85C',
          goldMuted: '#B89242',
          ruby: '#C2592B',
          emerald: '#4A6B53',
          amethyst: '#E6D7C3',
        },
        ivory: {
          bg: '#FAF6EE',
          card: '#FFFDF9',
          cardBorder: '#D9C6A5',
          text: '#24180C',
          textMuted: '#3F2E1D',
          gold: '#5C3A16',
          goldBorder: '#7A5428',
        },
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'sandalwood-gradient': 'radial-gradient(ellipse at top, #F3E8D2 0%, #FAF4E6 70%)',
        'gold-shimmer': 'linear-gradient(135deg, #B87314 0%, #D4AF37 50%, #9A5E0D 100%)',
        'glass-radial': 'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.15), transparent 70%)',
      },
      boxShadow: {
        'sandalwood': '0 4px 20px -2px rgba(74, 53, 28, 0.06)',
        'sandalwood-lg': '0 8px 30px -4px rgba(74, 53, 28, 0.12)',
        'gold-glow': '0 0 25px -5px rgba(184, 115, 20, 0.25)',
        'metallic-border': '0 0 15px rgba(212, 175, 55, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
