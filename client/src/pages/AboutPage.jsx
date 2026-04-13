/**
 * Сторінка "Про музей" - бароковий дизайн
 */

import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { FiEdit2, FiSave, FiX, FiInfo, FiBook, FiTarget, FiMapPin, FiClock, FiPhone } from 'react-icons/fi'
import axios from 'axios'

const AboutPage = () => {
  const { isManager } = useAuth()
  const [content, setContent] = useState({
    title: 'Про наш музей',
    description: 'Ласкаво просимо до Художнього музею сучасного мистецтва! Ми зберігаємо та демонструємо унікальні експонати, які розповідають історію мистецтва нашого краю та світу.',
    history: 'Музей був заснований у 1950 році і з тих пір став одним з провідних культурних центрів регіону. За понад 70 років існування наша колекція зросла до більш ніж 10 000 експонатів.',
    mission: 'Наша місія - зберігати культурну спадщину, популяризувати мистецтво та робити його доступним для кожного відвідувача.'
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState(content)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    loadAbout()
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const loadAbout = async () => {
    try {
      const response = await axios.get('/api/about')
      if (response.data) {
        setContent(response.data)
        setEditData(response.data)
      }
    } catch (error) {
      console.error('Помилка завантаження:', error)
    }
  }

  const handleSave = async () => {
    try {
      await axios.put('/api/about', editData)
      setContent(editData)
      setIsEditing(false)
      alert('Зміни збережено!')
    } catch (error) {
      console.error('Помилка збереження:', error)
      alert('Помилка збереження')
    }
  }

  const handleCancel = () => {
    setEditData(content)
    setIsEditing(false)
  }

  return (
    <Layout>
      <HeroSection>
        <HeroBackground style={{ transform: `translateY(${scrollY * 0.5}px)` }} />
        <HeroOverlay />
        <HeroPattern />
        <HeroContent>
          <HeroIcon><FiInfo /></HeroIcon>
          <HeroTitle>Про музей</HeroTitle>
          <GoldLine />
          <HeroSubtitle>Історія та місія нашого закладу</HeroSubtitle>
        </HeroContent>
      </HeroSection>

      <Container>
        <ContentWrapper>
          <MainContent>
            <Header>
              {isEditing ? (
                <TitleInput
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  placeholder="Заголовок"
                />
              ) : (
                <Title>{content.title}</Title>
              )}

              {isManager && (
                <ButtonGroup>
                  {isEditing ? (
                    <>
                      <SaveButton onClick={handleSave}>
                        <FiSave /> Зберегти
                      </SaveButton>
                      <CancelButton onClick={handleCancel}>
                        <FiX /> Скасувати
                      </CancelButton>
                    </>
                  ) : (
                    <EditButton onClick={() => setIsEditing(true)}>
                      <FiEdit2 /> Редагувати
                    </EditButton>
                  )}
                </ButtonGroup>
              )}
            </Header>

            <Section>
              <SectionHeader>
                <SectionIcon><FiInfo /></SectionIcon>
                <SectionTitle>Опис</SectionTitle>
              </SectionHeader>
              {isEditing ? (
                <Textarea
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  rows={4}
                  placeholder="Опис музею..."
                />
              ) : (
                <Text>{content.description}</Text>
              )}
            </Section>

            <Section>
              <SectionHeader>
                <SectionIcon><FiBook /></SectionIcon>
                <SectionTitle>Історія</SectionTitle>
              </SectionHeader>
              {isEditing ? (
                <Textarea
                  value={editData.history}
                  onChange={(e) => setEditData({ ...editData, history: e.target.value })}
                  rows={4}
                  placeholder="Історія музею..."
                />
              ) : (
                <Text>{content.history}</Text>
              )}
            </Section>

            <Section>
              <SectionHeader>
                <SectionIcon><FiTarget /></SectionIcon>
                <SectionTitle>Місія</SectionTitle>
              </SectionHeader>
              {isEditing ? (
                <Textarea
                  value={editData.mission}
                  onChange={(e) => setEditData({ ...editData, mission: e.target.value })}
                  rows={4}
                  placeholder="Місія музею..."
                />
              ) : (
                <Text>{content.mission}</Text>
              )}
            </Section>
          </MainContent>

          <Sidebar>
            <InfoCard>
              <InfoCardTitle>Контактна інформація</InfoCardTitle>
              <InfoItem>
                <InfoIcon><FiMapPin /></InfoIcon>
                <InfoText>
                  <InfoLabel>Адреса</InfoLabel>
                  <InfoValue>вул. Степана Бандери, 16</InfoValue>
                  <InfoValue className="muted">Днiпро, 49000</InfoValue>
                </InfoText>
              </InfoItem>
              <InfoItem>
                <InfoIcon><FiClock /></InfoIcon>
                <InfoText>
                  <InfoLabel>Години роботи</InfoLabel>
                  <InfoValue>Вт-Нд: 10:00 - 18:00</InfoValue>
                  <InfoValue className="muted">Понеділок - вихідний</InfoValue>
                </InfoText>
              </InfoItem>
              <InfoItem>
                <InfoIcon><FiPhone /></InfoIcon>
                <InfoText>
                  <InfoLabel>Телефон</InfoLabel>
                  <InfoValue>+38 (056) 745-24-17</InfoValue>
                </InfoText>
              </InfoItem>
            </InfoCard>

            <MapCard>
              <MapTitle><FiMapPin /> Ми на карті</MapTitle>
              <MapFrame
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2645.8!2d35.020473!3d48.466573!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDjCsDI3JzU5LjciTiAzNcKwMDEnMTMuNyJF!5e0!3m2!1suk!2sua!4v1"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <MapLink
                href="https://www.google.com/maps?q=48.46657257754015,35.020472950543315"
                target="_blank"
                rel="noopener noreferrer"
              >
                Вiдкрити в Google Maps
              </MapLink>
            </MapCard>

            <StatsCard>
              <StatsTitle>Музей у цифрах</StatsTitle>
              <StatItem>
                <StatNumber>10 000+</StatNumber>
                <StatLabel>експонатів</StatLabel>
              </StatItem>
              <StatItem>
                <StatNumber>70+</StatNumber>
                <StatLabel>років історії</StatLabel>
              </StatItem>
              <StatItem>
                <StatNumber>50+</StatNumber>
                <StatLabel>екскурсій</StatLabel>
              </StatItem>
              <StatItem>
                <StatNumber>100 000+</StatNumber>
                <StatLabel>відвідувачів щороку</StatLabel>
              </StatItem>
            </StatsCard>
          </Sidebar>
        </ContentWrapper>
      </Container>
    </Layout>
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

// Styled Components
const HeroSection = styled.div`
  position: relative;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin: -32px -24px 0;

  @media (max-width: 768px) {
    height: 300px;
  }
`

const HeroBackground = styled.div`
  position: absolute;
  top: -50%;
  left: 0;
  right: 0;
  bottom: -50%;
  background-image: url('https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=1920&q=80');
  background-size: cover;
  background-position: center;
  will-change: transform;
`

const HeroOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(26, 26, 26, 0.92) 0%,
    rgba(114, 47, 55, 0.88) 50%,
    rgba(44, 44, 44, 0.92) 100%
  );
`

const HeroPattern = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(circle at 20% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%);
  pointer-events: none;
`

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
  padding: 0 20px;
`

const HeroIcon = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1));
  border: 2px solid rgba(212, 175, 55, 0.4);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  font-size: 32px;
  color: ${props => props.theme.colors.gold};
`

const HeroTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 56px;
  font-weight: 600;
  margin: 0 0 20px 0;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  letter-spacing: 2px;

  @media (max-width: 768px) {
    font-size: 38px;
  }
`

const GoldLine = styled.div`
  width: 80px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 0 auto 20px;
  border-radius: 2px;
`

const HeroSubtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  font-style: italic;
  opacity: 0.9;
`

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 20px;
`

const ContentWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 40px;
  animation: ${fadeIn} 0.6s ease-out;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`

const MainContent = styled.div``

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 20px;
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 42px;
  color: ${props => props.theme.colors.primary};
  margin: 0;
`

const TitleInput = styled.input`
  font-family: ${props => props.theme.fonts.display};
  font-size: 42px;
  color: ${props => props.theme.colors.primary};
  border: 2px solid ${props => props.theme.colors.gold};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 10px 16px;
  width: 100%;
  max-width: 500px;
  background: white;

  &:focus {
    outline: none;
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.15);
  }
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
`

const EditButton = styled.button`
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  padding: 12px 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  border: none;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
  }
`

const SaveButton = styled.button`
  background: ${props => props.theme.colors.success};
  color: white;
  padding: 12px 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  border: none;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: #059669;
    transform: translateY(-2px);
  }
`

const CancelButton = styled.button`
  background: ${props => props.theme.colors.error};
  color: white;
  padding: 12px 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  border: none;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: #a31f1f;
    transform: translateY(-2px);
  }
`

const Section = styled.div`
  margin-bottom: 40px;
  background: ${props => props.theme.colors.surface};
  padding: 32px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
  transition: all 0.3s;

  &:hover {
    border-color: ${props => props.theme.colors.gold};
    box-shadow: ${props => props.theme.shadows.md};
  }
`

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
`

const SectionIcon = styled.div`
  width: 44px;
  height: 44px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: ${props => props.theme.colors.gold};
`

const SectionTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 26px;
  color: ${props => props.theme.colors.primary};
  margin: 0;
`

const Text = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 17px;
  line-height: 1.9;
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const Textarea = styled.textarea`
  width: 100%;
  padding: 16px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  resize: vertical;
  line-height: 1.7;
  background: white;
  transition: all 0.3s;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.15);
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
    font-style: italic;
  }
`

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`

const InfoCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.md};
`

const InfoCardTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  color: ${props => props.theme.colors.primary};
  margin: 0 0 24px 0;
  padding-bottom: 16px;
  border-bottom: 2px solid ${props => props.theme.colors.gold};
`

const InfoItem = styled.div`
  display: flex;
  gap: 14px;
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
`

const InfoIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: ${props => props.theme.colors.gold};
  flex-shrink: 0;
`

const InfoText = styled.div``

const InfoLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 4px;
`

const InfoValue = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.text};

  &.muted {
    color: ${props => props.theme.colors.textMuted};
    font-size: 13px;
    margin-top: 2px;
  }
`

const StatsCard = styled.div`
  background: ${props => props.theme.gradients.burgundy};
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.elegant};
`

const StatsTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  color: ${props => props.theme.colors.cream};
  margin: 0 0 24px 0;
  padding-bottom: 16px;
  border-bottom: 2px solid ${props => props.theme.colors.gold};
`

const StatItem = styled.div`
  margin-bottom: 20px;
  text-align: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: ${props => props.theme.borderRadius.md};

  &:last-child {
    margin-bottom: 0;
  }
`

const StatNumber = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  margin-bottom: 4px;
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
`

const MapCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.md};
`

const MapTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ${props => props.theme.fonts.heading};
  font-size: 18px;
  color: ${props => props.theme.colors.primary};
  margin: 0 0 16px 0;

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const MapFrame = styled.iframe`
  width: 100%;
  height: 250px;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 12px;
`

const MapLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
  transition: all 0.2s;

  &:hover {
    color: ${props => props.theme.colors.gold};
  }
`

export default AboutPage
