/**
 * Кольорова палітра та тема додатку
 * Стиль: Baroque Luxury (асфальт + бордо + золото)
 */

export const theme = {
  colors: {
    // Основа - глибокий асфальт/графіт
    primary: '#2C2C2C',
    primaryLight: '#404040',
    primaryDark: '#1A1A1A',
    primaryExtraLight: '#525252',

    // Акцент - бордо/марсала
    secondary: '#722F37',
    secondaryLight: '#8B4049',
    secondaryDark: '#5A252C',
    secondaryExtraLight: '#A45A63',

    // Преміум акцент - золото
    gold: '#D4AF37',
    goldLight: '#E5C76B',
    goldDark: '#B8960C',
    goldMuted: '#C9A227',

    // Додаткові теплі відтінки
    cream: '#F5F0E6',
    ivory: '#FFFFF0',
    champagne: '#F7E7CE',

    // Фони
    background: '#FDFBF7',
    backgroundDark: '#F5F0E6',
    surface: '#FFFFFF',
    surfaceHover: '#FAF8F5',
    surfaceElevated: '#FAF8F5',

    // Текст
    text: '#1A1A1A',
    textSecondary: '#4A4A4A',
    textTertiary: '#7A7A7A',
    textMuted: '#7A7A7A',
    textOnDark: '#F5F0E6',

    // Межі
    border: '#E5DDD0',
    borderLight: '#F0EBE3',
    borderDark: '#D4C9B9',
    borderGold: '#D4AF37',

    // Функціональні
    error: '#C62828',
    errorLight: '#FFEBEE',
    success: '#2E7D32',
    successLight: '#E8F5E9',
    warning: '#F9A825',
    warningLight: '#FFF8E1',
    info: '#1565C0',
    infoLight: '#E3F2FD',

    // Оверлеї
    overlay: 'rgba(26, 26, 26, 0.6)',
    overlayLight: 'rgba(26, 26, 26, 0.3)',
    overlayGold: 'rgba(212, 175, 55, 0.15)',
  },

  // Градієнти
  gradients: {
    gold: 'linear-gradient(135deg, #D4AF37 0%, #E5C76B 50%, #D4AF37 100%)',
    goldSubtle: 'linear-gradient(135deg, #F7E7CE 0%, #E5C76B 100%)',
    burgundy: 'linear-gradient(135deg, #722F37 0%, #8B4049 100%)',
    dark: 'linear-gradient(135deg, #1A1A1A 0%, #2C2C2C 100%)',
    hero: 'linear-gradient(135deg, rgba(114, 47, 55, 0.9) 0%, rgba(26, 26, 26, 0.85) 100%)',
    card: 'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(212, 175, 55, 0.05) 100%)',
  },

  shadows: {
    none: 'none',
    xs: '0 1px 2px 0 rgba(26, 26, 26, 0.05)',
    sm: '0 1px 3px 0 rgba(26, 26, 26, 0.1), 0 1px 2px -1px rgba(26, 26, 26, 0.1)',
    md: '0 4px 6px -1px rgba(26, 26, 26, 0.1), 0 2px 4px -2px rgba(26, 26, 26, 0.1)',
    lg: '0 10px 15px -3px rgba(26, 26, 26, 0.1), 0 4px 6px -4px rgba(26, 26, 26, 0.1)',
    xl: '0 20px 25px -5px rgba(26, 26, 26, 0.1), 0 8px 10px -6px rgba(26, 26, 26, 0.1)',
    xxl: '0 25px 50px -12px rgba(26, 26, 26, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(26, 26, 26, 0.05)',
    glow: '0 0 20px rgba(212, 175, 55, 0.4)',
    glowBurgundy: '0 0 20px rgba(114, 47, 55, 0.3)',
    gold: '0 4px 15px rgba(212, 175, 55, 0.3)',
    elegant: '0 10px 40px rgba(26, 26, 26, 0.12)',
  },

  borderRadius: {
    none: '0',
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
    full: '9999px',
  },

  spacing: {
    px: '1px',
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
    24: '96px',
    md: '16px',
    lg: '24px',
    xl: '40px',
  },

  fonts: {
    // Декоративні заголовки - елегантна антиква
    display: '"Cinzel", "Trajan Pro", Georgia, serif',
    // Основні заголовки
    heading: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
    // Основний текст
    body: '"Lora", "Crimson Text", Georgia, serif',
    // UI елементи
    ui: '"Source Sans 3", "Open Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },

  fontSizes: {
    xs: '12px',
    sm: '14px',
    md: '16px',
    lg: '18px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
    display: '48px',
    hero: '64px',
  },

  fontWeights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },

  transitions: {
    fast: '0.15s ease',
    normal: '0.3s ease',
    slow: '0.5s ease',
    smooth: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  },

  // Барочні декоративні елементи
  decorations: {
    // Орнаментальний розділювач (SVG data URI)
    divider: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 20'%3E%3Cpath d='M0 10 Q25 0 50 10 Q75 20 100 10' stroke='%23D4AF37' fill='none' stroke-width='1'/%3E%3C/svg%3E")`,
    // Кутовий орнамент
    corner: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3E%3Cpath d='M0 30 Q0 0 30 0' stroke='%23D4AF37' fill='none' stroke-width='1'/%3E%3C/svg%3E")`,
  },
}
