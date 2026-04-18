import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Şantiye Panel Renk Sistemi
        zemin: '#0F1117',
        yuzey: '#1C1F26',
        yuzey2: '#252830',
        kenar: '#2D3748',
        vurgu: '#F5A623',
        'vurgu-koyu': '#D4881C',
        kar: '#22C55E',
        zarar: '#EF4444',
        'metin-1': '#F1F5F9',
        'metin-2': '#94A3B8',
        'metin-3': '#64748B',
      },
      fontFamily: {
        baslik: ['var(--font-barlow)', 'system-ui', 'sans-serif'],
        govde: ['var(--font-ibm-plex)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'bar-fill': 'barFill 1s ease-out forwards',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        barFill: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--bar-width)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
