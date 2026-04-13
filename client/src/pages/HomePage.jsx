/**
 * Головна сторінка - Художній музей сучасного мистецтва
 * Стиль: Baroque Luxury
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { newsAPI, excursionsAPI } from '../utils/api'
import { FiArrowRight, FiCalendar, FiClock, FiMapPin, FiPhone, FiMail, FiUsers } from 'react-icons/fi'

const HomePage = () => {
  const [latestNews, setLatestNews] = useState([])
  const [excursions, setExcursions] = useState([])
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    loadData()

    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const loadData = async () => {
    try {
      const [newsRes, excursionsRes] = await Promise.all([
        newsAPI.getAll(),
        excursionsAPI.getAll()
      ])
      setLatestNews(newsRes.data.slice(0, 3))
      setExcursions(excursionsRes.data.slice(0, 3))
    } catch (error) {
      console.error('Помилка завантаження даних:', error)
    }
  }

  return (
    <Layout>
      <PageWrapper>
        {/* Hero Section */}
        <HeroSection>
          <ParallaxBg
            style={{
              transform: `translateY(${scrollY * 0.4}px)`,
              backgroundImage: `url(https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1920&q=80)`
            }}
          />
          <HeroOverlay />
          <HeroDecoration>
            <DecoLine />
            <DecoLine />
          </HeroDecoration>

          <HeroContent>
            <HeroLabel>Ласкаво просимо</HeroLabel>
            <HeroTitle>
              Художній музей
              <GoldText>сучасного мистецтва</GoldText>
            </HeroTitle>
            <HeroDescription>
              Відкрийте для себе унікальну колекцію творів українського народного мистецтва.
              Понад 5000 експонатів традиційної культури.
            </HeroDescription>
            <HeroButtons>
              <PrimaryButton as={Link} to="/excursions">
                <span>Забронювати екскурсію</span>
                <FiArrowRight />
              </PrimaryButton>
              <SecondaryButton as={Link} to="/about">
                <span>Про музей</span>
              </SecondaryButton>
            </HeroButtons>
          </HeroContent>

          <ScrollIndicator>
            <ScrollMouse>
              <ScrollWheel />
            </ScrollMouse>
            <ScrollText>Прокрутіть вниз</ScrollText>
          </ScrollIndicator>
        </HeroSection>

        {/* About Section */}
        <AboutSection>
          <Container>
            <AboutGrid>
              <AboutContent>
                <SectionLabel>Про нас</SectionLabel>
                <SectionTitle>Скарбниця народної культури</SectionTitle>
                <GoldLine />
                <AboutText>
                  Наш музей зберігає понад 5000 експонатів традиційного українського мистецтва.
                  Від вишиванок та килимів до дерев'яних скульптур та ікон - кожен експонат
                  розповідає унікальну історію нашого народу.
                </AboutText>
                <AboutText>
                  Ми пишаємося тим, що зберігаємо та популяризуємо культурну спадщину України,
                  надаючи можливість кожному доторкнутися до витоків нашої ідентичності.
                </AboutText>
                <AboutStats>
                  <StatItem>
                    <StatNumber>5000+</StatNumber>
                    <StatLabel>Експонатів</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatNumber>50+</StatNumber>
                    <StatLabel>Років історії</StatLabel>
                  </StatItem>
                  <StatItem>
                    <StatNumber>100K+</StatNumber>
                    <StatLabel>Відвідувачів</StatLabel>
                  </StatItem>
                </AboutStats>
                <LearnMoreLink as={Link} to="/about">
                  Дізнатись більше
                  <FiArrowRight />
                </LearnMoreLink>
              </AboutContent>

              <AboutImages>
                <ImageMain
                  src="https://images.unsplash.com/photo-1578926375605-eaf7559b1458?w=600&q=80"
                  alt="Експонат музею"
                />
                <ImageSecondary
                  src="https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&q=80"
                  alt="Експонат музею"
                />
                <ImageFrame />
              </AboutImages>
            </AboutGrid>
          </Container>
        </AboutSection>

        {/* Excursions Section */}
        <ExcursionsSection>
          <Container>
            <SectionHeader>
              <SectionLabel>Відвідування</SectionLabel>
              <SectionTitle>Наші екскурсії</SectionTitle>
              <GoldLine style={{ margin: '20px auto' }} />
            </SectionHeader>

            <ExcursionsGrid>
              {excursions.length > 0 ? excursions.map((excursion, index) => (
                <ExcursionCard key={excursion.id} $delay={index * 0.1}>
                  <CardImage
                    src={excursion.image_url || `https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80`}
                    alt={excursion.title}
                  />
                  <CardContent>
                    <CardTitle>{excursion.title}</CardTitle>
                    <CardDescription>
                      {excursion.description.length > 100
                        ? excursion.description.substring(0, 100) + '...'
                        : excursion.description}
                    </CardDescription>
                    <CardInfo>
                      <InfoItem>
                        <FiClock />
                        <span>{excursion.duration} хв</span>
                      </InfoItem>
                      <InfoItem>
                        <FiUsers />
                        <span>до {excursion.max_people} осіб</span>
                      </InfoItem>
                    </CardInfo>
                    <CardFooter>
                      <CardPrice>{excursion.price} грн</CardPrice>
                      <CardButton as={Link} to="/excursions">
                        Детальніше
                        <FiArrowRight />
                      </CardButton>
                    </CardFooter>
                  </CardContent>
                  <CardCorner />
                </ExcursionCard>
              )) : (
                <>
                  <ExcursionCardPlaceholder>
                    <CardIcon>01</CardIcon>
                    <CardTitle>Оглядова екскурсія</CardTitle>
                    <CardDescription>
                      Повний огляд всіх експозицій музею з професійним гідом
                    </CardDescription>
                    <CardInfo>
                      <InfoItem><FiClock /><span>90 хв</span></InfoItem>
                      <InfoItem><FiUsers /><span>до 20 осіб</span></InfoItem>
                    </CardInfo>
                    <CardPrice>150 грн</CardPrice>
                  </ExcursionCardPlaceholder>
                  <ExcursionCardPlaceholder>
                    <CardIcon>02</CardIcon>
                    <CardTitle>Майстер-клас</CardTitle>
                    <CardDescription>
                      Навчіться створювати традиційні вироби під керівництвом майстрів
                    </CardDescription>
                    <CardInfo>
                      <InfoItem><FiClock /><span>120 хв</span></InfoItem>
                      <InfoItem><FiUsers /><span>до 10 осіб</span></InfoItem>
                    </CardInfo>
                    <CardPrice>300 грн</CardPrice>
                  </ExcursionCardPlaceholder>
                  <ExcursionCardPlaceholder>
                    <CardIcon>03</CardIcon>
                    <CardTitle>Сімейна програма</CardTitle>
                    <CardDescription>
                      Інтерактивна екскурсія для всієї родини з іграми та завданнями
                    </CardDescription>
                    <CardInfo>
                      <InfoItem><FiClock /><span>60 хв</span></InfoItem>
                      <InfoItem><FiUsers /><span>до 15 осіб</span></InfoItem>
                    </CardInfo>
                    <CardPrice>100 грн</CardPrice>
                  </ExcursionCardPlaceholder>
                </>
              )}
            </ExcursionsGrid>

            <CenterButton>
              <PrimaryButton as={Link} to="/excursions">
                <span>Всі екскурсії</span>
                <FiArrowRight />
              </PrimaryButton>
            </CenterButton>
          </Container>
        </ExcursionsSection>

        {/* News Section */}
        <NewsSection>
          <NewsBg />
          <Container>
            <SectionHeader $light>
              <SectionLabel>Актуально</SectionLabel>
              <SectionTitle>Останні новини</SectionTitle>
              <GoldLine style={{ margin: '20px auto' }} />
            </SectionHeader>

            <NewsGrid>
              {latestNews.map((news, index) => (
                <NewsCard key={news.id} $delay={index * 0.1}>
                  <NewsImage
                    src={news.image_url || `https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80`}
                    alt={news.title}
                  />
                  <NewsContent>
                    <NewsDate>
                      <FiCalendar />
                      {new Date(news.created_at).toLocaleDateString('uk-UA')}
                    </NewsDate>
                    <NewsTitle>{news.title}</NewsTitle>
                    <NewsExcerpt>
                      {news.content.substring(0, 120)}...
                    </NewsExcerpt>
                    <NewsLink as={Link} to="/news">
                      Читати далі
                      <FiArrowRight />
                    </NewsLink>
                  </NewsContent>
                </NewsCard>
              ))}
            </NewsGrid>
          </Container>
        </NewsSection>

        {/* Contact Section */}
        <ContactSection>
          <Container>
            <ContactGrid>
              <ContactInfo>
                <SectionLabel>Контакти</SectionLabel>
                <SectionTitle>Завітайте до нас</SectionTitle>
                <GoldLine />

                <ContactItems>
                  <ContactItem>
                    <ContactIcon><FiMapPin /></ContactIcon>
                    <ContactDetails>
                      <ContactLabel>Адреса</ContactLabel>
                      <ContactValue>вул. Степана Бандери, 16, Днiпро, 49000</ContactValue>
                    </ContactDetails>
                  </ContactItem>

                  <ContactItem>
                    <ContactIcon><FiClock /></ContactIcon>
                    <ContactDetails>
                      <ContactLabel>Режим роботи</ContactLabel>
                      <ContactValue>Вт-Нд: 10:00 - 18:00</ContactValue>
                      <ContactValue>Пн: Вихідний</ContactValue>
                    </ContactDetails>
                  </ContactItem>

                  <ContactItem>
                    <ContactIcon><FiPhone /></ContactIcon>
                    <ContactDetails>
                      <ContactLabel>Телефон</ContactLabel>
                      <ContactValue>+38 (056) 745-24-17</ContactValue>
                    </ContactDetails>
                  </ContactItem>

                  <ContactItem>
                    <ContactIcon><FiMail /></ContactIcon>
                    <ContactDetails>
                      <ContactLabel>Email</ContactLabel>
                      <ContactValue>info@museum.ua</ContactValue>
                    </ContactDetails>
                  </ContactItem>
                </ContactItems>
              </ContactInfo>

              <ContactMap>
                <MapFrame
                  src="https://www.openstreetmap.org/export/embed.html?bbox=35.01547%2C48.46357%2C35.02547%2C48.46957&layer=mapnik&marker=48.46657%2C35.02047"
                  allowFullScreen=""
                  loading="lazy"
                />
                <MapOverlay>
                  <MapLinkButton
                    href="https://www.google.com/maps?q=48.46657257754015,35.020472950543315"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FiMapPin />
                    Вiдкрити в Google Maps
                  </MapLinkButton>
                </MapOverlay>
              </ContactMap>
            </ContactGrid>
          </Container>
        </ContactSection>
      </PageWrapper>
    </Layout>
  )
}

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
`

const scrollWheel = keyframes`
  0% { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(8px); opacity: 0; }
`

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`

// Styled Components
const PageWrapper = styled.div`
  width: 100%;
  overflow-x: hidden;
`

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  position: relative;
  z-index: 2;
`

// Hero Section
const HeroSection = styled.section`
  position: relative;
  height: 100vh;
  min-height: 700px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`

const ParallaxBg = styled.div`
  position: absolute;
  top: -20%;
  left: 0;
  right: 0;
  bottom: -20%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  will-change: transform;
`

const HeroOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: ${props => props.theme.gradients.hero};
`

const HeroDecoration = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
`

const DecoLine = styled.div`
  position: absolute;
  background: ${props => props.theme.colors.gold};
  opacity: 0.2;

  &:first-child {
    top: 20%;
    left: 5%;
    width: 1px;
    height: 200px;
  }

  &:last-child {
    bottom: 20%;
    right: 5%;
    width: 1px;
    height: 200px;
  }
`

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  text-align: center;
  color: ${props => props.theme.colors.cream};
  max-width: 900px;
  padding: 0 24px;
  animation: ${fadeInUp} 1s ease-out;
`

const HeroLabel = styled.p`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 4px;
  text-transform: uppercase;
  margin-bottom: 20px;
  color: ${props => props.theme.colors.gold};
`

const HeroTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 72px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 30px;
  text-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);

  @media (max-width: 768px) {
    font-size: 42px;
  }

  @media (max-width: 480px) {
    font-size: 32px;
  }
`

const GoldText = styled.span`
  display: block;
  color: ${props => props.theme.colors.gold};
  font-family: ${props => props.theme.fonts.heading};
  font-style: italic;
  font-weight: 500;
  font-size: 0.6em;
  margin-top: 10px;
`

const HeroDescription = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 20px;
  line-height: 1.7;
  margin-bottom: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  opacity: 0.95;

  @media (max-width: 768px) {
    font-size: 16px;
  }
`

const HeroButtons = styled.div`
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
`

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 16px 32px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 30px rgba(212, 175, 55, 0.4);

    svg {
      transform: translateX(4px);
    }
  }

  svg {
    transition: transform 0.3s ease;
  }
`

const SecondaryButton = styled(PrimaryButton)`
  background: transparent;
  color: ${props => props.theme.colors.cream};
  border: 2px solid ${props => props.theme.colors.gold};
  box-shadow: none;

  &:hover {
    background: ${props => props.theme.colors.gold};
    color: ${props => props.theme.colors.primaryDark};
  }
`

const ScrollIndicator = styled.div`
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  animation: ${float} 3s ease-in-out infinite;
`

const ScrollMouse = styled.div`
  width: 26px;
  height: 40px;
  border: 2px solid ${props => props.theme.colors.gold};
  border-radius: 13px;
  position: relative;
`

const ScrollWheel = styled.div`
  width: 4px;
  height: 8px;
  background: ${props => props.theme.colors.gold};
  border-radius: 2px;
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  animation: ${scrollWheel} 1.5s ease-in-out infinite;
`

const ScrollText = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: ${props => props.theme.colors.gold};
  opacity: 0.8;
`

// About Section
const AboutSection = styled.section`
  padding: 120px 0;
  background: ${props => props.theme.colors.background};
  position: relative;

  @media (max-width: 768px) {
    padding: 80px 0;
  }
`

const AboutGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    gap: 60px;
  }
`

const AboutContent = styled.div``

const SectionLabel = styled.p`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: ${props => props.theme.colors.gold};
  margin-bottom: 12px;
`

const SectionTitle = styled.h2`
  font-family: ${props => props.theme.fonts.display};
  font-size: 42px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  line-height: 1.2;
  margin-bottom: 0;

  @media (max-width: 768px) {
    font-size: 32px;
  }
`

const GoldLine = styled.div`
  width: 60px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 20px 0;
  border-radius: 2px;
`

const AboutText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 17px;
  line-height: 1.8;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 20px;
`

const AboutStats = styled.div`
  display: flex;
  gap: 40px;
  margin: 40px 0;
  padding: 30px 0;
  border-top: 1px solid ${props => props.theme.colors.border};
  border-bottom: 1px solid ${props => props.theme.colors.border};

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 20px;
  }
`

const StatItem = styled.div`
  text-align: center;
`

const StatNumber = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.secondary};
  margin-bottom: 4px;
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 1px;
`

const LearnMoreLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.gold};
    gap: 14px;
  }
`

const AboutImages = styled.div`
  position: relative;
  height: 500px;

  @media (max-width: 968px) {
    height: 400px;
  }
`

const ImageMain = styled.img`
  position: absolute;
  top: 0;
  left: 0;
  width: 80%;
  height: 70%;
  object-fit: cover;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.xl};
`

const ImageSecondary = styled.img`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 60%;
  height: 50%;
  object-fit: cover;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.xl};
  border: 4px solid ${props => props.theme.colors.surface};
`

const ImageFrame = styled.div`
  position: absolute;
  top: -20px;
  left: -20px;
  width: 200px;
  height: 200px;
  border: 2px solid ${props => props.theme.colors.gold};
  border-radius: ${props => props.theme.borderRadius.lg};
  z-index: -1;
`

// Excursions Section
const ExcursionsSection = styled.section`
  padding: 120px 0;
  background: ${props => props.theme.colors.cream};

  @media (max-width: 768px) {
    padding: 80px 0;
  }
`

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 60px;

  ${props => props.$light && `
    ${SectionTitle} {
      color: ${props.theme.colors.cream};
    }
  `}
`

const ExcursionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  margin-bottom: 50px;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`

const ExcursionCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.4s ease;
  position: relative;
  animation: ${fadeInUp} 0.6s ease-out;
  animation-delay: ${props => props.$delay || 0}s;
  animation-fill-mode: both;

  &:hover {
    transform: translateY(-8px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};

    img {
      transform: scale(1.05);
    }
  }
`

const CardCorner = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, transparent 50%, ${props => props.theme.colors.gold}20 50%);
`

const CardImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.6s ease;
`

const CardContent = styled.div`
  padding: 24px;
`

const CardTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 22px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`

const CardDescription = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.6;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 16px;
`

const CardInfo = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
`

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const CardFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid ${props => props.theme.colors.border};
`

const CardPrice = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
`

const CardButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    gap: 12px;
    color: ${props => props.theme.colors.goldDark};
  }
`

const ExcursionCardPlaceholder = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 40px 30px;
  text-align: center;
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.4s ease;

  &:hover {
    transform: translateY(-8px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};
  }

  ${CardInfo} {
    justify-content: center;
  }
`

const CardIcon = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 48px;
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
  margin-bottom: 20px;
  opacity: 0.3;
`

const CenterButton = styled.div`
  text-align: center;
`

// News Section
const NewsSection = styled.section`
  padding: 120px 0;
  background: ${props => props.theme.colors.secondary};
  position: relative;
  overflow: hidden;

  @media (max-width: 768px) {
    padding: 80px 0;
  }
`

const NewsBg = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=1920&q=80');
  background-size: cover;
  background-position: center;
  opacity: 0.1;
`

const NewsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`

const NewsCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  transition: all 0.4s ease;
  animation: ${fadeInUp} 0.6s ease-out;
  animation-delay: ${props => props.$delay || 0}s;
  animation-fill-mode: both;

  &:hover {
    transform: translateY(-8px);
    box-shadow: ${props => props.theme.shadows.xxl};

    img {
      transform: scale(1.05);
    }
  }
`

const NewsImage = styled.img`
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: transform 0.6s ease;
`

const NewsContent = styled.div`
  padding: 24px;
`

const NewsDate = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 12px;

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const NewsTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
  line-height: 1.4;
`

const NewsExcerpt = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.6;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 16px;
`

const NewsLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.gold};
    gap: 12px;
  }
`

// Contact Section
const ContactSection = styled.section`
  padding: 120px 0;
  background: ${props => props.theme.colors.primaryDark};
  color: ${props => props.theme.colors.cream};

  @media (max-width: 768px) {
    padding: 80px 0;
  }
`

const ContactGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: start;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`

const ContactInfo = styled.div`
  ${SectionTitle} {
    color: ${props => props.theme.colors.cream};
  }
`

const ContactItems = styled.div`
  margin-top: 30px;
`

const ContactItem = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
`

const ContactIcon = styled.div`
  width: 50px;
  height: 50px;
  background: ${props => props.theme.gradients.gold};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: ${props => props.theme.colors.primaryDark};
  flex-shrink: 0;
`

const ContactDetails = styled.div``

const ContactLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: ${props => props.theme.colors.gold};
  margin-bottom: 6px;
`

const ContactValue = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  color: ${props => props.theme.colors.cream};
  line-height: 1.6;
`

const ContactMap = styled.div`
  position: relative;
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  border: 2px solid ${props => props.theme.colors.gold}50;
  box-shadow: ${props => props.theme.shadows.lg};
`

const MapFrame = styled.iframe`
  width: 100%;
  height: 400px;
  border: none;
  display: block;
`

const MapOverlay = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: linear-gradient(transparent, rgba(26, 26, 26, 0.9));
  display: flex;
  justify-content: center;
`

const MapLinkButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  }

  svg {
    font-size: 16px;
  }
`

export default HomePage
