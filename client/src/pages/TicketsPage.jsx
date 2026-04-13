/**
 * Сторінка квитків користувача
 * Стиль: Baroque Luxury
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { ticketsAPI } from '../utils/api'
import { FiCalendar, FiUsers, FiClock, FiXCircle, FiCheckCircle, FiCreditCard, FiArrowRight, FiStar, FiDownload } from 'react-icons/fi'

const TicketsPage = () => {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadTickets()
  }, [])

  const loadTickets = async () => {
    try {
      setLoading(true)
      const response = await ticketsAPI.getUserTickets()
      setTickets(response.data)
    } catch (error) {
      console.error('Помилка завантаження квитків:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете скасувати цей квиток?')) return
    try {
      await ticketsAPI.cancel(id)
      loadTickets()
    } catch (error) {
      alert(error.response?.data?.error || 'Помилка скасування')
    }
  }

  const getStatus = (ticket) => {
    const visitDate = new Date(ticket.visit_date)
    const now = new Date()

    if (ticket.status === 'cancelled') {
      return { key: 'cancelled', label: 'Скасований', icon: <FiXCircle /> }
    }
    if (visitDate < now) {
      return { key: 'completed', label: 'Завершено', icon: <FiCheckCircle /> }
    }
    return { key: 'active', label: 'Активний', icon: <FiCheckCircle /> }
  }

  const filteredTickets = tickets.filter(ticket => {
    if (filter === 'all') return true
    return getStatus(ticket).key === filter
  })

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => getStatus(t).key === 'active').length,
    completed: tickets.filter(t => getStatus(t).key === 'completed').length,
  }

  return (
    <Layout>
      <Container>
        <PageHeader>
          <PageTitle>Мої квитки</PageTitle>
          <GoldLine />
          <PageSubtitle>Керуйте своїми бронюваннями</PageSubtitle>
        </PageHeader>

        {/* Stats */}
        <StatsRow>
          <StatCard>
            <StatIcon><FiCreditCard /></StatIcon>
            <StatContent>
              <StatNumber>{stats.total}</StatNumber>
              <StatLabel>Всього квитків</StatLabel>
            </StatContent>
          </StatCard>
          <StatCard>
            <StatIcon $color="success"><FiCheckCircle /></StatIcon>
            <StatContent>
              <StatNumber>{stats.active}</StatNumber>
              <StatLabel>Активних</StatLabel>
            </StatContent>
          </StatCard>
          <StatCard>
            <StatIcon $color="info"><FiStar /></StatIcon>
            <StatContent>
              <StatNumber>{stats.completed}</StatNumber>
              <StatLabel>Завершено</StatLabel>
            </StatContent>
          </StatCard>
        </StatsRow>

        {/* Filters */}
        <FilterRow>
          <FilterButton $active={filter === 'all'} onClick={() => setFilter('all')}>
            Всі
          </FilterButton>
          <FilterButton $active={filter === 'active'} onClick={() => setFilter('active')}>
            Активні
          </FilterButton>
          <FilterButton $active={filter === 'completed'} onClick={() => setFilter('completed')}>
            Завершені
          </FilterButton>
          <FilterButton $active={filter === 'cancelled'} onClick={() => setFilter('cancelled')}>
            Скасовані
          </FilterButton>
        </FilterRow>

        {loading ? (
          <LoadingContainer>
            <Spinner />
            <LoadingText>Завантаження...</LoadingText>
          </LoadingContainer>
        ) : filteredTickets.length === 0 ? (
          <EmptyState>
            <EmptyIcon><FiCreditCard /></EmptyIcon>
            <EmptyTitle>
              {filter === 'all' ? 'У вас поки немає квитків' : 'Немає квитків з таким статусом'}
            </EmptyTitle>
            <EmptyText>Придбайте квиток на екскурсію</EmptyText>
            <ExploreButton as={Link} to="/excursions">
              Переглянути екскурсії
              <FiArrowRight />
            </ExploreButton>
          </EmptyState>
        ) : (
          <TicketsGrid>
            {filteredTickets.map((ticket, index) => {
              const status = getStatus(ticket)
              const canCancel = status.key === 'active'

              return (
                <TicketCard key={ticket.id} $delay={index * 0.1} $status={status.key}>
                  <TicketPerforationTop />

                  <TicketHeader>
                    <TicketNumber>#{ticket.id.toString().padStart(6, '0')}</TicketNumber>
                    <StatusBadge $status={status.key}>
                      {status.icon}
                      {status.label}
                    </StatusBadge>
                  </TicketHeader>

                  <TicketTitle>{ticket.excursion_title}</TicketTitle>

                  <TicketDetails>
                    <DetailRow>
                      <DetailIcon><FiCalendar /></DetailIcon>
                      <DetailContent>
                        <DetailLabel>Дата відвідування</DetailLabel>
                        <DetailValue>
                          {new Date(ticket.visit_date).toLocaleDateString('uk-UA', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </DetailValue>
                      </DetailContent>
                    </DetailRow>

                    <DetailRow>
                      <DetailIcon><FiUsers /></DetailIcon>
                      <DetailContent>
                        <DetailLabel>Кількість осіб</DetailLabel>
                        <DetailValue>{ticket.people_count}</DetailValue>
                      </DetailContent>
                    </DetailRow>

                    <DetailRow>
                      <DetailIcon><FiClock /></DetailIcon>
                      <DetailContent>
                        <DetailLabel>Дата покупки</DetailLabel>
                        <DetailValue>
                          {new Date(ticket.created_at).toLocaleDateString('uk-UA')}
                        </DetailValue>
                      </DetailContent>
                    </DetailRow>
                  </TicketDetails>

                  <TicketPrice>
                    <span>Сплачено:</span>
                    <strong>{ticket.total_price} грн</strong>
                  </TicketPrice>

                  <TicketPerforationBottom />

                  <TicketActions>
                    {status.key === 'completed' && (
                      <ActionButton as={Link} to="/reviews" $type="review">
                        <FiStar /> Залишити відгук
                      </ActionButton>
                    )}
                    {canCancel && (
                      <ActionButton $type="cancel" onClick={() => handleCancel(ticket.id)}>
                        <FiXCircle /> Скасувати
                      </ActionButton>
                    )}
                    <ActionButton $type="download">
                      <FiDownload /> PDF
                    </ActionButton>
                  </TicketActions>

                  {/* QR Code Placeholder */}
                  <QRSection>
                    <QRPlaceholder>
                      <span>QR</span>
                    </QRPlaceholder>
                    <QRText>Покажіть на вході</QRText>
                  </QRSection>
                </TicketCard>
              )
            })}
          </TicketsGrid>
        )}
      </Container>
    </Layout>
  )
}

// Animations
const fadeInUp = keyframes`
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
const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
`

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: 50px;
`

const PageTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 42px;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 0;
`

const GoldLine = styled.div`
  width: 80px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 20px auto;
  border-radius: 2px;
`

const PageSubtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
`

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`

const StatCard = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
`

const StatIcon = styled.div`
  width: 50px;
  height: 50px;
  background: ${props => {
    if (props.$color === 'success') return props.theme.colors.successLight
    if (props.$color === 'info') return props.theme.colors.infoLight
    return props.theme.colors.overlayGold
  }};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => {
    if (props.$color === 'success') return props.theme.colors.success
    if (props.$color === 'info') return props.theme.colors.info
    return props.theme.colors.gold
  }};
  font-size: 22px;
`

const StatContent = styled.div``

const StatNumber = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
`

const FilterRow = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
`

const FilterButton = styled.button`
  padding: 10px 20px;
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  background: ${props => props.$active
    ? props.theme.gradients.gold
    : props.theme.colors.backgroundDark};
  color: ${props => props.$active
    ? props.theme.colors.primaryDark
    : props.theme.colors.textSecondary};
  border: 1px solid ${props => props.$active
    ? props.theme.colors.gold
    : props.theme.colors.border};

  &:hover {
    background: ${props => props.$active
      ? props.theme.gradients.gold
      : props.theme.colors.overlayGold};
    border-color: ${props => props.theme.colors.gold};
  }
`

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100px 20px;
  gap: 20px;
`

const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 3px solid ${props => props.theme.colors.border};
  border-top-color: ${props => props.theme.colors.gold};
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`

const LoadingText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.textSecondary};
`

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  border: 1px solid ${props => props.theme.colors.border};
`

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  font-size: 32px;
  color: ${props => props.theme.colors.gold};
`

const EmptyTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`

const EmptyText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 30px;
`

const ExploreButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.gold};
  }
`

const TicketsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 30px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`

const TicketCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  overflow: hidden;
  animation: ${fadeInUp} 0.5s ease-out;
  animation-delay: ${props => props.$delay || 0}s;
  animation-fill-mode: both;
  opacity: ${props => props.$status === 'cancelled' ? 0.6 : 1};
  transition: all 0.3s ease;

  &:hover {
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};
  }
`

const TicketPerforationTop = styled.div`
  height: 4px;
  background: repeating-linear-gradient(
    90deg,
    transparent,
    transparent 8px,
    ${props => props.theme.colors.backgroundDark} 8px,
    ${props => props.theme.colors.backgroundDark} 16px
  );
`

const TicketPerforationBottom = styled(TicketPerforationTop)`
  margin-top: 20px;
`

const TicketHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 0;
`

const TicketNumber = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.textMuted};
  letter-spacing: 1px;
`

const StatusBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;

  ${props => {
    switch (props.$status) {
      case 'active':
        return `
          background: ${props.theme.colors.successLight};
          color: ${props.theme.colors.success};
        `
      case 'completed':
        return `
          background: ${props.theme.colors.infoLight};
          color: ${props.theme.colors.info};
        `
      case 'cancelled':
        return `
          background: ${props.theme.colors.errorLight};
          color: ${props.theme.colors.error};
        `
      default:
        return ''
    }
  }}
`

const TicketTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 22px;
  color: ${props => props.theme.colors.text};
  padding: 16px 24px 0;
  margin: 0;
`

const TicketDetails = styled.div`
  padding: 20px 24px;
`

const DetailRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid ${props => props.theme.colors.borderLight};

  &:last-child {
    border-bottom: none;
  }
`

const DetailIcon = styled.div`
  width: 36px;
  height: 36px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
  font-size: 16px;
  flex-shrink: 0;
`

const DetailContent = styled.div`
  flex: 1;
`

const DetailLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 2px;
`

const DetailValue = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.text};
  text-transform: capitalize;
`

const TicketPrice = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: ${props => props.theme.colors.backgroundDark};

  span {
    font-family: ${props => props.theme.fonts.ui};
    font-size: 14px;
    color: ${props => props.theme.colors.textSecondary};
  }

  strong {
    font-family: ${props => props.theme.fonts.display};
    font-size: 24px;
    color: ${props => props.theme.colors.secondary};
  }
`

const TicketActions = styled.div`
  display: flex;
  gap: 12px;
  padding: 16px 24px;
`

const ActionButton = styled.button`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;

  ${props => {
    switch (props.$type) {
      case 'review':
        return `
          background: ${props.theme.colors.overlayGold};
          color: ${props.theme.colors.gold};
          &:hover {
            background: ${props.theme.colors.gold};
            color: ${props.theme.colors.primaryDark};
          }
        `
      case 'cancel':
        return `
          background: ${props.theme.colors.errorLight};
          color: ${props.theme.colors.error};
          &:hover {
            background: ${props.theme.colors.error};
            color: white;
          }
        `
      case 'download':
        return `
          background: ${props.theme.colors.backgroundDark};
          color: ${props.theme.colors.textSecondary};
          &:hover {
            background: ${props.theme.colors.border};
          }
        `
      default:
        return ''
    }
  }}
`

const QRSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  background: ${props => props.theme.colors.primaryDark};
`

const QRPlaceholder = styled.div`
  width: 60px;
  height: 60px;
  background: white;
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 700;
  color: ${props => props.theme.colors.textMuted};
`

const QRText = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.cream};
  opacity: 0.9;
`

export default TicketsPage
