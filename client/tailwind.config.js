/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Музейна палітра
        museum: {
          gold: '#D4AF37',
          'gold-light': '#E5C158',
          'gold-dark': '#B8962F',
          dark: '#1A1A2E',
          'dark-lighter': '#252538',
          cream: '#F5F5DC',
          'cream-dark': '#E5E5CC',
          burgundy: '#722F37',
          'burgundy-light': '#8A3A44',
          bronze: '#CD7F32',
          'bronze-light': '#D99545',
        },
        // Основна палітра (збережено з поточної теми)
        primary: {
          DEFAULT: '#076465',
          dark: '#044344',
          light: '#56A4A7',
          'extra-light': '#7DBEC0',
        },
        secondary: {
          DEFAULT: '#ED9954',
          dark: '#D4803B',
          light: '#F4AC5C',
          'extra-light': '#FFCB8E',
        },
        accent: {
          DEFAULT: '#CCB494',
          light: '#E5D7C3',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          hover: '#FCFDFD',
        },
        background: {
          DEFAULT: '#F8FAFB',
          dark: '#E8ECEF',
        },
        border: {
          DEFAULT: '#E2E8F0',
          light: '#F1F5F9',
          dark: '#CBD5E1',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'xxl': '24px',
      },
      boxShadow: {
        'glow': '0 0 15px rgba(7, 100, 101, 0.3)',
        'glow-gold': '0 0 15px rgba(212, 175, 55, 0.3)',
        'glow-secondary': '0 0 15px rgba(237, 153, 84, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
}
