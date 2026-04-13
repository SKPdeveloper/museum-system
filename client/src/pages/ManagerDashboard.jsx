/**
 * Панель менеджера - бароковий дизайн
 */

import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { reportsAPI } from '../utils/api'
import {
  FiUsers,
  FiDollarSign,
  FiShoppingCart,
  FiTrendingUp,
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiBarChart2,
  FiPieChart,
} from 'react-icons/fi'

const ManagerDashboard = () => {
  const [summary, setSummary] = useState(null)
  const [ticketReports, setTicketReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const ticketsResponse = await reportsAPI.getTickets()
      setSummary(ticketsResponse.data)
      setTicketReports(ticketsResponse.data.tickets || [])
    } catch (error) {
      console.error('Помилка завантаження даних:', error)
      alert('Не вдалося завантажити статистику')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <PageWrapper>
          <ParallaxBackground style={{ transform: `translateY(${scrollY * 0.3}px)` }}>
            <BackgroundImage />
            <Overlay />
            <GoldPattern />
          </ParallaxBackground>
          <Container>
            <LoadingContainer>
              <Spinner />
              <LoadingMessage>Завантаження статистики...</LoadingMessage>
            </LoadingContainer>
          </Container>
        </PageWrapper>
      </Layout>
    )
  }

  return (
    <Layout>
      <PageWrapper>
        <ParallaxBackground style={{ transform: `translateY(${scrollY * 0.3}px)` }}>
          <BackgroundImage />
          <Overlay />
          <GoldPattern />
        </ParallaxBackground>

        <Container>
          <PageHeader>
            <HeaderContent>
              <HeaderDecor>
                <DecorLine />
                <HeaderIcon><FiBarChart2 /></HeaderIcon>
                <DecorLine />
              </HeaderDecor>
              <Title>Панель менеджера</Title>
              <GoldLine />
              <Subtitle>Аналітика продажів та відвідуваності музею</Subtitle>
            </HeaderContent>
            <RefreshButton onClick={loadData}>
              <FiRefreshCw /> Оновити дані
            </RefreshButton>
          </PageHeader>

          {/* Статистичні картки */}
          <StatsGrid>
            <StatCard>
              <StatIconWrapper className="primary">
                <FiShoppingCart />
              </StatIconWrapper>
              <StatContent>
                <StatValue>{summary?.total_tickets || 0}</StatValue>
                <StatLabel>Всього квитків</StatLabel>
              </StatContent>
            </StatCard>

            <StatCard>
              <StatIconWrapper className="success">
                <FiCheckCircle />
              </StatIconWrapper>
              <StatContent>
                <StatValue>{summary?.active_tickets || 0}</StatValue>
                <StatLabel>Активні квитки</StatLabel>
              </StatContent>
            </StatCard>

            <StatCard>
              <StatIconWrapper className="error">
                <FiXCircle />
              </StatIconWrapper>
              <StatContent>
                <StatValue>{summary?.cancelled_tickets || 0}</StatValue>
                <StatLabel>Скасовані квитки</StatLabel>
              </StatContent>
            </StatCard>

            <StatCard>
              <StatIconWrapper className="gold">
                <FiDollarSign />
              </StatIconWrapper>
              <StatContent>
                <StatValue className="highlight">{summary?.total_revenue || 0} грн</StatValue>
                <StatLabel>Загальний дохід</StatLabel>
              </StatContent>
            </StatCard>

            <StatCard>
              <StatIconWrapper className="info">
                <FiUsers />
              </StatIconWrapper>
              <StatContent>
                <StatValue>{summary?.total_participants || 0}</StatValue>
                <StatLabel>Всього учасників</StatLabel>
              </StatContent>
            </StatCard>

            <StatCard>
              <StatIconWrapper className="accent">
                <FiTrendingUp />
              </StatIconWrapper>
              <StatContent>
                <StatValue>
                  {summary?.total_revenue && summary?.total_tickets
                    ? Math.round(summary.total_revenue / summary.total_tickets)
                    : 0}{' '}
                  грн
                </StatValue>
                <StatLabel>Середня ціна квитка</StatLabel>
              </StatContent>
            </StatCard>
          </StatsGrid>

          {/* Таблиця продажів квитків */}
          <ReportsSection>
            <SectionHeader>
              <SectionIcon><FiPieChart /></SectionIcon>
              <SectionTitle>Звіт по продажах квитків</SectionTitle>
            </SectionHeader>
            {ticketReports.length === 0 ? (
              <EmptyMessage>
                <FiShoppingCart />
                <span>Немає даних про продажі</span>
              </EmptyMessage>
            ) : (
              <TableContainer>
                <Table>
                  <thead>
                    <tr>
                      <Th>Дата покупки</Th>
                      <Th>Клієнт</Th>
                      <Th>Екскурсія</Th>
                      <Th>Дата екскурсії</Th>
                      <Th>Учасників</Th>
                      <Th>Сума</Th>
                      <Th>Статус</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticketReports.map((ticket) => (
                      <tr key={ticket.id}>
                        <Td>
                          <DateCell>
                            <FiCalendar />
                            {new Date(ticket.purchase_date).toLocaleDateString('uk-UA', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            })}
                          </DateCell>
                        </Td>
                        <Td>{ticket.client_username}</Td>
                        <Td>
                          <ExcursionName>{ticket.excursion_name}</ExcursionName>
                        </Td>
                        <Td>
                          {new Date(ticket.excursion_date).toLocaleDateString('uk-UA', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })}
                        </Td>
                        <Td>
                          <ParticipantsCell>
                            <FiUsers />
                            {ticket.participants_count}
                          </ParticipantsCell>
                        </Td>
                        <Td>
                          <PriceCell>{ticket.total_price} грн</PriceCell>
                        </Td>
                        <Td>
                          <StatusBadge $status={ticket.status}>
                            {ticket.status === 'active' ? (
                              <>
                                <FiCheckCircle /> Активний
                              </>
                            ) : (
                              <>
                                <FiXCircle /> Скасований
                              </>
                            )}
                          </StatusBadge>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </TableContainer>
            )}
          </ReportsSection>

          {/* Підсумкова статистика по екскурсіях */}
          {summary?.excursion_stats && summary.excursion_stats.length > 0 && (
            <ReportsSection>
              <SectionHeader>
                <SectionIcon><FiTrendingUp /></SectionIcon>
                <SectionTitle>Статистика по екскурсіях</SectionTitle>
              </SectionHeader>
              <ExcursionsStatsGrid>
                {summary.excursion_stats.map((stat) => (
                  <ExcursionStatCard key={stat.excursion_name}>
                    <ExcursionStatName>{stat.excursion_name}</ExcursionStatName>
                    <ExcursionStatDetails>
                      <ExcursionStatItem>
                        <ExcursionStatLabel>
                          <FiShoppingCart /> Продано квитків
                        </ExcursionStatLabel>
                        <ExcursionStatValue>{stat.tickets_sold}</ExcursionStatValue>
                      </ExcursionStatItem>
                      <ExcursionStatItem>
                        <ExcursionStatLabel>
                          <FiUsers /> Учасників
                        </ExcursionStatLabel>
                        <ExcursionStatValue>
                          {stat.total_participants}
                        </ExcursionStatValue>
                      </ExcursionStatItem>
                      <ExcursionStatItem className="highlight">
                        <ExcursionStatLabel>
                          <FiDollarSign /> Дохід
                        </ExcursionStatLabel>
                        <ExcursionStatValue className="gold">
                          {stat.revenue} грн
                        </ExcursionStatValue>
                      </ExcursionStatItem>
                    </ExcursionStatDetails>
                  </ExcursionStatCard>
                ))}
              </ExcursionsStatsGrid>
            </ReportsSection>
          )}
        </Container>
      </PageWrapper>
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

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`

// Styled Components
const PageWrapper = styled.div`
  position: relative;
  min-height: 100vh;
  padding: 80px 0 50px;
`

const ParallaxBackground = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 120%;
  z-index: -1;
`

const BackgroundImage = styled.div`
  width: 100%;
  height: 100%;
  background-image: url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1920&q=80');
  background-size: cover;
  background-position: center;
`

const Overlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    135deg,
    rgba(26, 26, 26, 0.94) 0%,
    rgba(114, 47, 55, 0.90) 50%,
    rgba(44, 44, 44, 0.94) 100%
  );
`

const GoldPattern = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(circle at 20% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%);
  pointer-events: none;
`

const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
`

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
  gap: 24px;
`

const Spinner = styled.div`
  width: 60px;
  height: 60px;
  border: 4px solid rgba(212, 175, 55, 0.2);
  border-top-color: ${props => props.theme.colors.gold};
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`

const LoadingMessage = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  color: white;
`

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 50px;
  flex-wrap: wrap;
  gap: 30px;
  animation: ${fadeIn} 0.6s ease-out;
`

const HeaderContent = styled.div`
  text-align: center;
`

const HeaderDecor = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
`

const DecorLine = styled.div`
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, transparent, ${props => props.theme.colors.gold}, transparent);
`

const HeaderIcon = styled.div`
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1));
  border: 2px solid rgba(212, 175, 55, 0.4);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  font-size: 28px;
  color: ${props => props.theme.colors.gold};
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  color: white;
  margin: 0 0 16px 0;
  font-size: 48px;
  font-weight: 600;
  letter-spacing: 2px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`

const GoldLine = styled.div`
  width: 120px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 0 auto 16px;
  border-radius: 2px;
  position: relative;

  &::before,
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 8px;
    height: 8px;
    background: ${props => props.theme.colors.gold};
    border-radius: 50%;
  }

  &::before {
    left: -4px;
  }

  &::after {
    right: -4px;
  }
`

const Subtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
  font-style: italic;
  margin: 0;
`

const RefreshButton = styled.button`
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  padding: 14px 28px;
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  font-size: 15px;
  box-shadow: ${props => props.theme.shadows.gold};
  display: flex;
  align-items: center;
  gap: 10px;

  svg {
    font-size: 18px;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  }
`

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 50px;
`

const StatCard = styled.div`
  background: linear-gradient(145deg, ${props => props.theme.colors.surface}, rgba(245, 240, 230, 0.95));
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.elegant};
  border: 1px solid ${props => props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 20px;
  transition: all 0.3s ease;
  animation: ${fadeIn} 0.6s ease-out both;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: ${props => props.theme.gradients.gold};
  }

  &::after {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle, rgba(212, 175, 55, 0.05) 0%, transparent 70%);
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15), 0 0 30px rgba(212, 175, 55, 0.1);
    border-color: ${props => props.theme.colors.gold};
  }
`

const StatIconWrapper = styled.div`
  width: 64px;
  height: 64px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;

  &.primary {
    background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.primaryLight});
    color: white;
  }

  &.success {
    background: linear-gradient(135deg, ${props => props.theme.colors.success}, #3d9f40);
    color: white;
  }

  &.error {
    background: linear-gradient(135deg, ${props => props.theme.colors.error}, #d63031);
    color: white;
  }

  &.gold {
    background: ${props => props.theme.gradients.gold};
    color: ${props => props.theme.colors.primaryDark};
  }

  &.info {
    background: linear-gradient(135deg, ${props => props.theme.colors.info}, #3b82f6);
    color: white;
  }

  &.accent {
    background: ${props => props.theme.gradients.burgundy};
    color: white;
  }
`

const StatContent = styled.div`
  flex: 1;
`

const StatValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;

  &.highlight {
    color: ${props => props.theme.colors.gold};
  }
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
  font-weight: 500;
`

const ReportsSection = styled.div`
  margin-bottom: 50px;
  animation: ${fadeIn} 0.6s ease-out 0.2s both;
  background: linear-gradient(145deg, rgba(26, 26, 26, 0.6), rgba(44, 44, 44, 0.4));
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 32px;
  border: 1px solid rgba(212, 175, 55, 0.2);
`

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
`

const SectionIcon = styled.div`
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1));
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  color: ${props => props.theme.colors.gold};
`

const SectionTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  color: white;
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`

const EmptyMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  color: ${props => props.theme.colors.textMuted};
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;

  svg {
    font-size: 48px;
    color: ${props => props.theme.colors.gold};
    opacity: 0.5;
  }
`

const TableContainer = styled.div`
  background: linear-gradient(145deg, ${props => props.theme.colors.surface}, rgba(255, 255, 255, 0.98));
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.elegant}, inset 0 1px 0 rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(212, 175, 55, 0.3);
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2), 0 0 40px rgba(212, 175, 55, 0.1);
  }
`

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`

const Th = styled.th`
  padding: 18px 16px;
  text-align: left;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  white-space: nowrap;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid ${props => props.theme.colors.gold};

  &:first-child {
    padding-left: 24px;
  }

  &:last-child {
    padding-right: 24px;
  }
`

const Td = styled.td`
  padding: 16px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.text};
  font-size: 14px;

  &:first-child {
    padding-left: 24px;
  }

  &:last-child {
    padding-right: 24px;
  }

  tr:last-child & {
    border-bottom: none;
  }

  tr:hover & {
    background: ${props => props.theme.colors.overlayGold};
  }
`

const DateCell = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  font-weight: 500;

  svg {
    color: ${props => props.theme.colors.gold};
    flex-shrink: 0;
  }
`

const ExcursionName = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
  max-width: 250px;
`

const ParticipantsCell = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;

  svg {
    color: ${props => props.theme.colors.info};
    flex-shrink: 0;
  }
`

const PriceCell = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 700;
  color: ${props => props.theme.colors.success};
  font-size: 15px;
`

const StatusBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: ${props =>
    props.$status === 'active'
      ? `linear-gradient(135deg, ${props.theme.colors.success}, #3d9f40)`
      : `linear-gradient(135deg, ${props.theme.colors.error}, #d63031)`};
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  svg {
    font-size: 14px;
  }
`

const ExcursionsStatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 24px;
`

const ExcursionStatCard = styled.div`
  background: linear-gradient(145deg, ${props => props.theme.colors.surface}, rgba(245, 240, 230, 0.95));
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.elegant};
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.3s ease;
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

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    right: 0;
    width: 100px;
    height: 100px;
    background: radial-gradient(circle at bottom right, rgba(212, 175, 55, 0.08) 0%, transparent 70%);
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-5px) scale(1.02);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15), 0 0 30px rgba(212, 175, 55, 0.15);
    border-color: ${props => props.theme.colors.gold};
  }
`

const ExcursionStatName = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  color: ${props => props.theme.colors.secondary};
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 600;
`

const ExcursionStatDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const ExcursionStatItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  background: ${props => props.theme.colors.backgroundDark};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.overlayGold};
    transform: translateX(4px);
  }

  &.highlight {
    background: ${props => props.theme.colors.overlayGold};
    border: 1px solid rgba(212, 175, 55, 0.3);
  }
`

const ExcursionStatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  color: ${props => props.theme.colors.textSecondary};
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    color: ${props => props.theme.colors.gold};
    font-size: 16px;
  }
`

const ExcursionStatValue = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 700;
  font-size: 16px;
  color: ${props => props.theme.colors.text};

  &.gold {
    color: ${props => props.theme.colors.gold};
  }
`

export default ManagerDashboard
