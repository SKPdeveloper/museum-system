/**
 * Сторінка реєстрації - бароковий дизайн
 */

import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import { useAuth } from '../context/AuthContext'
import { FiUser, FiMail, FiLock, FiCheck, FiUserPlus, FiShield, FiStar, FiMessageSquare, FiFileText } from 'react-icons/fi'

const RegisterPage = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('client')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Паролі не співпадають')
      return
    }

    setLoading(true)

    const result = await register(username, email, password, role)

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
      <GoldPattern />

      <ContentWrapper>
        <FormCard>
          <MuseumLogo>
            <LogoIcon>M</LogoIcon>
            <LogoText>MUSEUM</LogoText>
          </MuseumLogo>

          <FormHeader>
            <GoldLine />
            <Title>Створити обліковий запис</Title>
            <Subtitle>Приєднуйтесь до спільноти цінителів мистецтва</Subtitle>
          </FormHeader>

          {error && (
            <ErrorMessage>
              <FiShield />
              {error}
            </ErrorMessage>
          )}

          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Ім'я користувача</Label>
              <InputWrapper>
                <InputIcon>
                  <FiUser />
                </InputIcon>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Введіть ім'я користувача"
                />
              </InputWrapper>
            </FormGroup>

            <FormGroup>
              <Label>Email адреса</Label>
              <InputWrapper>
                <InputIcon>
                  <FiMail />
                </InputIcon>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="example@email.com"
                />
              </InputWrapper>
            </FormGroup>

            <FormRow>
              <FormGroup>
                <Label>Пароль</Label>
                <InputWrapper>
                  <InputIcon>
                    <FiLock />
                  </InputIcon>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Мін. 6 символів"
                  />
                </InputWrapper>
              </FormGroup>

              <FormGroup>
                <Label>Підтвердження</Label>
                <InputWrapper>
                  <InputIcon>
                    <FiCheck />
                  </InputIcon>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Повторіть пароль"
                  />
                </InputWrapper>
              </FormGroup>
            </FormRow>

            <FormGroup>
              <Label>Роль в системі</Label>
              <RoleSelector>
                <RoleOption
                  selected={role === 'client'}
                  onClick={() => setRole('client')}
                >
                  <RoleIcon selected={role === 'client'}>
                    <FiUser />
                  </RoleIcon>
                  <RoleInfo>
                    <RoleName>Клієнт</RoleName>
                    <RoleDesc>Відвідувач музею</RoleDesc>
                  </RoleInfo>
                  {role === 'client' && <RoleCheck><FiCheck /></RoleCheck>}
                </RoleOption>
                <RoleOption
                  selected={role === 'manager'}
                  onClick={() => setRole('manager')}
                >
                  <RoleIcon selected={role === 'manager'}>
                    <FiShield />
                  </RoleIcon>
                  <RoleInfo>
                    <RoleName>Менеджер</RoleName>
                    <RoleDesc>Адміністратор</RoleDesc>
                  </RoleInfo>
                  {role === 'manager' && <RoleCheck><FiCheck /></RoleCheck>}
                </RoleOption>
              </RoleSelector>
            </FormGroup>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner />
                  Реєстрація...
                </>
              ) : (
                <>
                  <FiUserPlus />
                  Зареєструватися
                </>
              )}
            </Button>
          </Form>

          <Divider>
            <DividerLine />
            <DividerOrnament />
            <DividerLine />
          </Divider>

          <FooterText>
            Вже є обліковий запис?{' '}
            <LoginLink to="/login">Увійти</LoginLink>
          </FooterText>
        </FormCard>

        <InfoCard>
          <InfoHeader>
            <InfoTitle>Переваги реєстрації</InfoTitle>
            <InfoSubtitle>Станьте частиною музейної спільноти</InfoSubtitle>
          </InfoHeader>

          <BenefitsList>
            <BenefitItem>
              <BenefitIcon>
                <FiStar />
              </BenefitIcon>
              <BenefitText>
                <BenefitTitle>Бронюйте екскурсії</BenefitTitle>
                <BenefitDesc>Зручне онлайн бронювання з електронними квитками</BenefitDesc>
              </BenefitText>
            </BenefitItem>
            <BenefitItem>
              <BenefitIcon>
                <FiMessageSquare />
              </BenefitIcon>
              <BenefitText>
                <BenefitTitle>Персональний чат</BenefitTitle>
                <BenefitDesc>Спілкуйтеся з менеджерами музею напряму</BenefitDesc>
              </BenefitText>
            </BenefitItem>
            <BenefitItem>
              <BenefitIcon>
                <FiFileText />
              </BenefitIcon>
              <BenefitText>
                <BenefitTitle>Залишайте відгуки</BenefitTitle>
                <BenefitDesc>Діліться враженнями та оцінюйте екскурсії</BenefitDesc>
              </BenefitText>
            </BenefitItem>
          </BenefitsList>

          <MuseumInfo>
            <MuseumInfoTitle>Художній музей</MuseumInfoTitle>
            <MuseumInfoText>
              Понад 10 000 експонатів та 50+ унікальних екскурсій
            </MuseumInfoText>
          </MuseumInfo>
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
  to {
    transform: rotate(360deg);
  }
`

const shimmer = keyframes`
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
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
  background-image: url('https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=1920&q=80');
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
  background: linear-gradient(
    135deg,
    rgba(26, 26, 26, 0.95) 0%,
    rgba(114, 47, 55, 0.9) 50%,
    rgba(44, 44, 44, 0.95) 100%
  );
  z-index: 1;
`

const GoldPattern = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(circle at 20% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%),
                    radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.05) 0%, transparent 70%);
  z-index: 1;
  pointer-events: none;
`

const ContentWrapper = styled.div`
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 500px 380px;
  gap: 40px;
  max-width: 1000px;
  width: 100%;
  animation: ${fadeIn} 0.6s ease-out;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    max-width: 500px;
  }
`

const FormCard = styled.div`
  background: rgba(253, 251, 247, 0.98);
  backdrop-filter: blur(20px);
  padding: 40px;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4),
              inset 0 1px 0 rgba(212, 175, 55, 0.3);
  border: 1px solid rgba(212, 175, 55, 0.2);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.theme.gradients.gold};
  }

  @media (max-width: 480px) {
    padding: 30px 24px;
  }
`

const MuseumLogo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
`

const LogoIcon = styled.div`
  width: 48px;
  height: 48px;
  background: ${props => props.theme.gradients.gold};
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
  box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
`

const LogoText = styled.span`
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 4px;
  color: ${props => props.theme.colors.primary};
`

const FormHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
`

const GoldLine = styled.div`
  width: 60px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 0 auto 20px;
  border-radius: 2px;
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.heading};
  color: ${props => props.theme.colors.primary};
  margin: 0 0 10px 0;
  font-size: 28px;
  font-weight: 600;
`

const Subtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.textSecondary};
  font-size: 15px;
  margin: 0;
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const Label = styled.label`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  font-size: 14px;
`

const InputWrapper = styled.div`
  position: relative;
`

const InputIcon = styled.div`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.gold};
  font-size: 18px;
  pointer-events: none;
  z-index: 1;
`

const Input = styled.input`
  width: 100%;
  padding: 14px 14px 14px 44px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: 12px;
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  transition: all 0.3s;
  background: white;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.15);
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
    font-family: ${props => props.theme.fonts.body};
    font-style: italic;
  }
`

const RoleSelector = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`

const RoleOption = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 2px solid ${props => props.selected ? props.theme.colors.gold : props.theme.colors.border};
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: ${props => props.selected ? props.theme.colors.overlayGold : 'white'};
  position: relative;

  &:hover {
    border-color: ${props => props.theme.colors.gold};
  }
`

const RoleIcon = styled.div`
  width: 36px;
  height: 36px;
  background: ${props => props.selected ? props.theme.gradients.gold : props.theme.colors.backgroundDark};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.selected ? props.theme.colors.primaryDark : props.theme.colors.textSecondary};
  font-size: 16px;
  transition: all 0.3s;
`

const RoleInfo = styled.div`
  flex: 1;
`

const RoleName = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
`

const RoleDesc = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
`

const RoleCheck = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 20px;
  height: 20px;
  background: ${props => props.theme.colors.gold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
`

const Button = styled.button`
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  padding: 16px 32px;
  border-radius: 12px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 16px;
  font-weight: 600;
  margin-top: 8px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px rgba(114, 47, 55, 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.2), transparent);
    transition: left 0.5s;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(114, 47, 55, 0.4);

    &::before {
      left: 100%;
    }
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  svg {
    font-size: 20px;
  }
`

const Spinner = styled.div`
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`

const ErrorMessage = styled.div`
  background: linear-gradient(135deg, ${props => props.theme.colors.error} 0%, #a31f1f 100%);
  color: white;
  padding: 14px 18px;
  border-radius: 12px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 500;
  font-size: 14px;
  box-shadow: 0 4px 15px rgba(198, 40, 40, 0.3);

  svg {
    font-size: 20px;
    flex-shrink: 0;
  }
`

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 28px 0 20px;
`

const DividerLine = styled.div`
  flex: 1;
  height: 1px;
  background: ${props => props.theme.colors.border};
`

const DividerOrnament = styled.div`
  width: 8px;
  height: 8px;
  background: ${props => props.theme.colors.gold};
  transform: rotate(45deg);
`

const FooterText = styled.p`
  text-align: center;
  margin: 0;
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.textSecondary};
  font-size: 15px;
`

const LoginLink = styled(Link)`
  color: ${props => props.theme.colors.secondary};
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: ${props => props.theme.colors.gold};
    transition: width 0.3s;
  }

  &:hover {
    color: ${props => props.theme.colors.gold};

    &::after {
      width: 100%;
    }
  }
`

const InfoCard = styled.div`
  background: rgba(26, 26, 26, 0.8);
  backdrop-filter: blur(20px);
  padding: 40px 30px;
  border-radius: 24px;
  border: 1px solid rgba(212, 175, 55, 0.2);
  color: white;
  display: flex;
  flex-direction: column;

  @media (max-width: 968px) {
    display: none;
  }
`

const InfoHeader = styled.div`
  text-align: center;
  margin-bottom: 32px;
`

const InfoTitle = styled.h2`
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: ${props => props.theme.colors.gold};
`

const InfoSubtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 14px;
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
`

const BenefitsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  flex: 1;
`

const BenefitItem = styled.div`
  display: flex;
  gap: 16px;
  align-items: flex-start;
`

const BenefitIcon = styled.div`
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1));
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
  color: ${props => props.theme.colors.gold};
`

const BenefitText = styled.div`
  flex: 1;
`

const BenefitTitle = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 4px;
  color: white;
`

const BenefitDesc = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.5;
`

const MuseumInfo = styled.div`
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid rgba(212, 175, 55, 0.2);
  text-align: center;
`

const MuseumInfoTitle = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  margin-bottom: 8px;
`

const MuseumInfoText = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
`

export default RegisterPage
