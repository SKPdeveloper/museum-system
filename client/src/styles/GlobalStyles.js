import { createGlobalStyle } from 'styled-components'

export const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    font-family: ${props => props.theme.fonts.body};
    font-size: ${props => props.theme.fontSizes.md};
    color: ${props => props.theme.colors.text};
    background: ${props => props.theme.colors.background};
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
  }

  /* Заголовки */
  h1, h2, h3, h4, h5, h6 {
    font-family: ${props => props.theme.fonts.heading};
    line-height: 1.3;
    margin-bottom: 16px;
    font-weight: 600;
    color: ${props => props.theme.colors.text};
  }

  h1 {
    font-family: ${props => props.theme.fonts.display};
    font-size: ${props => props.theme.fontSizes.hero};
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;

    @media (max-width: 768px) {
      font-size: ${props => props.theme.fontSizes.display};
    }
  }

  h2 {
    font-size: ${props => props.theme.fontSizes.display};
    font-weight: 600;

    @media (max-width: 768px) {
      font-size: ${props => props.theme.fontSizes.xxxl};
    }
  }

  h3 {
    font-size: ${props => props.theme.fontSizes.xxl};
    font-weight: 600;
  }

  h4 {
    font-size: ${props => props.theme.fontSizes.xl};
    font-weight: 600;
  }

  /* Посилання */
  a {
    color: ${props => props.theme.colors.secondary};
    text-decoration: none;
    transition: ${props => props.theme.transitions.smooth};

    &:hover {
      color: ${props => props.theme.colors.gold};
    }
  }

  /* Кнопки */
  button {
    font-family: ${props => props.theme.fonts.ui};
    cursor: pointer;
    border: none;
    outline: none;
    transition: ${props => props.theme.transitions.smooth};
    font-weight: 500;

    &:active {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  /* Форми */
  input, textarea, select {
    font-family: ${props => props.theme.fonts.ui};
    font-size: ${props => props.theme.fontSizes.md};
    transition: ${props => props.theme.transitions.smooth};
    border: 1px solid ${props => props.theme.colors.border};
    border-radius: ${props => props.theme.borderRadius.sm};
    padding: 12px 16px;
    background: ${props => props.theme.colors.surface};
    color: ${props => props.theme.colors.text};

    &:focus {
      outline: none;
      border-color: ${props => props.theme.colors.gold};
      box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
    }

    &::placeholder {
      color: ${props => props.theme.colors.textMuted};
      font-style: italic;
    }
  }

  /* Скролбар */
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.cream};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.gold};
    border-radius: 10px;
    border: 2px solid ${props => props.theme.colors.cream};

    &:hover {
      background: ${props => props.theme.colors.goldDark};
    }
  }

  /* Виділення тексту */
  ::selection {
    background: ${props => props.theme.colors.gold};
    color: ${props => props.theme.colors.primaryDark};
  }

  /* Анімації */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(40px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes scaleIn {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  @keyframes float {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }

  @keyframes goldGlow {
    0%, 100% {
      box-shadow: 0 0 5px rgba(212, 175, 55, 0.3);
    }
    50% {
      box-shadow: 0 0 20px rgba(212, 175, 55, 0.6);
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* Класи анімацій */
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out forwards;
  }

  .animate-fadeInUp {
    animation: fadeInUp 0.6s ease-out forwards;
  }

  .animate-slideIn {
    animation: slideIn 0.5s ease-out forwards;
  }

  .animate-scaleIn {
    animation: scaleIn 0.4s ease-out forwards;
  }

  /* Утиліти */
  .text-gold {
    color: ${props => props.theme.colors.gold};
  }

  .text-burgundy {
    color: ${props => props.theme.colors.secondary};
  }

  .bg-gold {
    background: ${props => props.theme.gradients.gold};
  }

  .border-gold {
    border: 1px solid ${props => props.theme.colors.gold};
  }

  /* Декоративний розділювач */
  .ornament-divider {
    width: 100%;
    height: 20px;
    background-image: ${props => props.theme.decorations.divider};
    background-repeat: no-repeat;
    background-position: center;
    background-size: 200px 20px;
    margin: 40px 0;
    opacity: 0.8;
  }

  /* Золота лінія */
  .gold-line {
    width: 60px;
    height: 3px;
    background: ${props => props.theme.gradients.gold};
    margin: 16px 0;
    border-radius: 2px;
  }

  .gold-line-center {
    width: 80px;
    height: 3px;
    background: ${props => props.theme.gradients.gold};
    margin: 20px auto;
    border-radius: 2px;
  }
`
