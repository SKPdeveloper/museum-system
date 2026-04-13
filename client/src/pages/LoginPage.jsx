/**
 * Сторінка входу
 * Стиль: Baroque Luxury
 */

import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { useAuth } from '../context/AuthContext'
import { FiUser, FiLock, FiLogIn, FiArrowRight } from 'react-icons/fi'

const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(username, password)

    if (result.success) {
      navigate('/')
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  const handleQuickLogin = async (user, pass) => {
    setUsername(user)
    setPassword(pass)
    setError('')
    setLoading(true)

    const result = await login(user, pass)

    if (result.success) {
      navigate('/')
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <PageWrapper>
      <BackgroundImage />
      <BackgroundOverlay />

      <ContentWrapper>
        <FormCard>
          <LogoSection>
            <LogoIcon>M</LogoIcon>
            <LogoText>Художній музей</LogoText>
          </LogoSection>

          <FormHeader>
            <Title>Вхід в систему</Title>
            <Subtitle>Введіть свої дані для входу</Subtitle>
          </FormHeader>

          {error && (
            <ErrorMessage>{error}</ErrorMessage>
          )}

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Ім'я користувача</Label>
              <InputWrapper>
                <InputIcon><FiUser /></InputIcon>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Введіть ім'я"
                />
              </InputWrapper>
            </FormGroup>

            <FormGroup>
              <Label>Пароль</Label>
              <InputWrapper>
                <InputIcon><FiLock /></InputIcon>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Введіть пароль"
                />
              </InputWrapper>
            </FormGroup>

            <SubmitButton type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner />
                  <span>Вхід...</span>
                </>
              ) : (
                <>
                  <FiLogIn />
                  <span>Увійти</span>
                </>
              )}
            </SubmitButton>
          </Form>

          <Divider>
            <DividerLine />
            <DividerText>тестовий вхід</DividerText>
            <DividerLine />
          </Divider>

          <QuickLoginButtons>
            <QuickButton
              type="button"
              onClick={() => handleQuickLogin('Олександр', 'client123')}
              disabled={loading}
              $variant="client"
            >
              <FiUser /> Клiєнт
            </QuickButton>
            <QuickButton
              type="button"
              onClick={() => handleQuickLogin('manager', 'manager123')}
              disabled={loading}
              $variant="manager"
            >
              <FiUser /> Менеджер
            </QuickButton>
            <QuickButton
              type="button"
              onClick={() => handleQuickLogin('admin', 'admin123')}
              disabled={loading}
              $variant="admin"
            >
              <FiUser /> Адмiн
            </QuickButton>
          </QuickLoginButtons>

          <FooterText>
            Немає облікового запису?{' '}
            <RegisterLink to="/register">
              Зареєструватися
              <FiArrowRight />
            </RegisterLink>
          </FooterText>
        </FormCard>

        <InfoCard>
          <InfoContent>
            <InfoTitle>Ласкаво просимо</InfoTitle>
            <InfoSubtitle>до Художнього музею сучасного мистецтва</InfoSubtitle>
            <GoldLine />
            <InfoDescription>
              Увійдіть, щоб отримати доступ до персоналізованого досвіду відвідування музею
            </InfoDescription>

            <FeaturesList>
              <FeatureItem>
                <FeatureCheck>+</FeatureCheck>
                <span>Бронювання екскурсій онлайн</span>
              </FeatureItem>
              <FeatureItem>
                <FeatureCheck>+</FeatureCheck>
                <span>Персональні рекомендації</span>
              </FeatureItem>
              <FeatureItem>
                <FeatureCheck>+</FeatureCheck>
                <span>Історія відвідувань</span>
              </FeatureItem>
              <FeatureItem>
                <FeatureCheck>+</FeatureCheck>
                <span>Спілкування з менеджерами</span>
              </FeatureItem>
            </FeaturesList>
          </InfoContent>

          <QuoteBox>
            <QuoteText>
              "Мистецтво - це не те, що ви бачите, а те, що ви змушуєте побачити інших"
            </QuoteText>
            <QuoteAuthor>Едгар Дега</QuoteAuthor>
          </QuoteBox>
        </InfoCard>
      </ContentWrapper>
    </PageWrapper>
  )
}

// Animations
const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const spin = keyframes`
  to { transform: rotate(360deg); }
`

// Styled Components
const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;
`

const BackgroundImage = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1920&q=80');
  background-size: cover;
  background-position: center;
  z-index: 0;
`

const BackgroundOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${props => props.theme.gradients.hero};
  z-index: 1;
`

const ContentWrapper = styled.div`
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 420px 420px;
  gap: 40px;
  max-width: 920px;
  width: 100%;
  animation: ${fadeIn} 0.6s ease-out;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    max-width: 420px;
  }
`

const FormCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 48px 40px;
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xxl};
  border: 1px solid ${props => props.theme.colors.borderGold};

  @media (max-width: 480px) {
    padding: 40px 28px;
  }
`

const LogoSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 32px;
`

const LogoIcon = styled.div`
  width: 48px;
  height: 48px;
  background: ${props => props.theme.gradients.burgundy};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
`

const LogoText = styled.span`
  font-family: ${props => props.theme.fonts.display};
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  text-transform: uppercase;
  letter-spacing: 0.05em;
`

const FormHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 28px;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px;
`

const Subtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.textMuted};
  margin: 0;
`

const ErrorMessage = styled.div`
  background: ${props => props.theme.colors.errorLight};
  color: ${props => props.theme.colors.error};
  padding: 14px 18px;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 24px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  text-align: center;
  border: 1px solid ${props => props.theme.colors.error}30;
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const FormGroup = styled.div``

const Label = styled.label`
  display: block;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`

const InputWrapper = styled.div`
  position: relative;
`

const InputIcon = styled.div`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.gold};
  font-size: 18px;
  pointer-events: none;
`

const Input = styled.input`
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  transition: all 0.2s ease;
  background: ${props => props.theme.colors.backgroundDark};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
    background: ${props => props.theme.colors.surface};
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
  }
`

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 32px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 16px;
  font-weight: 600;
  margin-top: 8px;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  svg {
    font-size: 18px;
  }
`

const Spinner = styled.div`
  width: 18px;
  height: 18px;
  border: 2px solid rgba(26, 26, 26, 0.2);
  border-top-color: ${props => props.theme.colors.primaryDark};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 28px 0;
`

const DividerLine = styled.div`
  flex: 1;
  height: 1px;
  background: ${props => props.theme.colors.border};
`

const DividerText = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 1px;
`

const QuickLoginButtons = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 28px;
`

const QuickButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  ${props => props.$variant === 'client' && `
    background: ${props.theme.colors.backgroundDark};
    color: ${props.theme.colors.textSecondary};
    border: 1px solid ${props.theme.colors.border};

    &:hover:not(:disabled) {
      background: ${props.theme.colors.overlayGold};
      border-color: ${props.theme.colors.gold};
      color: ${props.theme.colors.gold};
    }
  `}

  ${props => props.$variant === 'manager' && `
    background: ${props.theme.colors.secondary}10;
    color: ${props.theme.colors.secondary};
    border: 1px solid ${props.theme.colors.secondary}30;

    &:hover:not(:disabled) {
      background: ${props.theme.colors.secondary};
      color: ${props.theme.colors.cream};
    }
  `}

  ${props => props.$variant === 'admin' && `
    background: linear-gradient(135deg, ${props.theme.colors.gold}15, ${props.theme.colors.gold}05);
    color: ${props.theme.colors.gold};
    border: 1px solid ${props.theme.colors.gold}50;

    &:hover:not(:disabled) {
      background: ${props.theme.gradients.gold};
      color: ${props.theme.colors.primaryDark};
    }
  `}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

const FooterText = styled.p`
  text-align: center;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`

const RegisterLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${props => props.theme.colors.secondary};
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.gold};
    gap: 8px;
  }

  svg {
    font-size: 14px;
  }
`

const InfoCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  padding: 48px 36px;
  border-radius: ${props => props.theme.borderRadius.xl};
  border: 1px solid ${props => props.theme.colors.gold}30;
  color: ${props => props.theme.colors.cream};
  display: flex;
  flex-direction: column;

  @media (max-width: 968px) {
    display: none;
  }
`

const InfoContent = styled.div`
  flex: 1;
`

const InfoTitle = styled.h2`
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 700;
  margin: 0;
  color: ${props => props.theme.colors.gold};
`

const InfoSubtitle = styled.p`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 18px;
  font-style: italic;
  margin: 8px 0 0;
  opacity: 0.9;
`

const GoldLine = styled.div`
  width: 60px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 24px 0;
  border-radius: 2px;
`

const InfoDescription = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.7;
  opacity: 0.9;
  margin: 0 0 32px;
`

const FeaturesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`

const FeatureItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
`

const FeatureCheck = styled.span`
  width: 24px;
  height: 24px;
  background: ${props => props.theme.colors.gold}30;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
  font-weight: 700;
  font-size: 14px;
`

const QuoteBox = styled.div`
  background: rgba(255, 255, 255, 0.05);
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  border-left: 3px solid ${props => props.theme.colors.gold};
  margin-top: 32px;
`

const QuoteText = styled.p`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
  margin: 0 0 12px;
  opacity: 0.95;
`

const QuoteAuthor = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.gold};
  font-weight: 600;
`

export default LoginPage
