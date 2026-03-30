import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        neon_bg_dark: '#1B2430',
        neon_bg_light: '#51557E',
        neon_accent_muted: '#816797',
        neon_text_light: '#D6D5A8',
        neon_bg_darkest: '#180A0A',
        neon_primary: '#711A75',
        neon_secondary: '#F10086',
        neon_tertiary: '#F582A7',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
        'pulse-border': 'pulseBorder 2s infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseBorder: {
          '0%, 100%': { borderColor: 'rgba(199, 125, 255, 0.3)' },
          '50%': { borderColor: 'rgba(199, 125, 255, 0.8)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
export default config;
