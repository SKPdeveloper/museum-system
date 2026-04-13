/**
 * Адмiн-панель - вишуканий бароковий дизайн
 * Управлiння користувачами та детальнi звiти
 */

import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { adminAPI, newsAPI, excursionsAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import {
  FiUsers, FiDollarSign, FiTrendingUp, FiBarChart2,
  FiFileText, FiCalendar, FiStar, FiMessageSquare,
  FiEdit2, FiTrash2, FiShield, FiUserCheck, FiUserX,
  FiChevronRight, FiRefreshCw, FiDownload, FiFilter,
  FiEye, FiClock, FiAward
} from 'react-icons/fi'

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)
  const [users, setUsers] = useState([])
  const [financialReport, setFinancialReport] = useState(null)
  const [usersReport, setUsersReport] = useState(null)
  const [excursionsReport, setExcursionsReport] = useState(null)
  const [period, setPeriod] = useState('month')
  const [userFilter, setUserFilter] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  useEffect(() => {
    if (!isAdmin) {
      navigate('/')
      return
    }
    loadDashboard()
  }, [isAdmin])

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers()
    } else if (activeTab === 'financial') {
      loadFinancialReport()
    } else if (activeTab === 'users-report') {
      loadUsersReport()
    } else if (activeTab === 'excursions-report') {
      loadExcursionsReport()
    }
  }, [activeTab, period])

  const loadDashboard = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getDashboard()
      setDashboard(response.data)
    } catch (error) {
      console.error('Помилка завантаження:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    try {
      const response = await adminAPI.getUsers({
        search: userFilter,
        role: roleFilter
      })
      setUsers(response.data.users)
    } catch (error) {
      console.error('Помилка завантаження користувачiв:', error)
    }
  }

  const loadFinancialReport = async () => {
    try {
      const response = await adminAPI.getFinancialReport(period)
      setFinancialReport(response.data)
    } catch (error) {
      console.error('Помилка завантаження звiту:', error)
    }
  }

  const loadUsersReport = async () => {
    try {
      const response = await adminAPI.getUsersReport(period)
      setUsersReport(response.data)
    } catch (error) {
      console.error('Помилка завантаження звiту:', error)
    }
  }

  const loadExcursionsReport = async () => {
    try {
      const response = await adminAPI.getExcursionsReport(period)
      setExcursionsReport(response.data)
    } catch (error) {
      console.error('Помилка завантаження звiту:', error)
    }
  }

  const handleChangeRole = async (userId, newRole) => {
    if (!window.confirm(`Змiнити роль на "${newRole}"?`)) return
    try {
      await adminAPI.changeUserRole(userId, newRole)
      loadUsers()
    } catch (error) {
      alert(error.response?.data?.error || 'Помилка')
    }
  }

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Видалити користувача "${username}"? Цю дiю не можна скасувати.`)) return
    try {
      await adminAPI.deleteUser(userId)
      loadUsers()
    } catch (error) {
      alert(error.response?.data?.error || 'Помилка')
    }
  }

  const handleToggleBlock = async (userId, currentRole) => {
    const isBlocked = currentRole === 'guest'
    try {
      await adminAPI.toggleUserBlock(userId, !isBlocked)
      loadUsers()
    } catch (error) {
      alert(error.response?.data?.error || 'Помилка')
    }
  }

  const tabs = [
    { id: 'overview', label: 'Огляд', icon: FiBarChart2 },
    { id: 'users', label: 'Користувачi', icon: FiUsers },
    { id: 'financial', label: 'Фiнанси', icon: FiDollarSign },
    { id: 'users-report', label: 'Звiт: Користувачi', icon: FiUserCheck },
    { id: 'excursions-report', label: 'Звiт: Екскурсiї', icon: FiCalendar },
  ]

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('uk-UA', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' грн'
  }

  const getRoleBadge = (role) => {
    const styles = {
      admin: { bg: 'linear-gradient(135deg, #D4AF37, #B8960C)', color: '#1A1A1A' },
      manager: { bg: '#722F37', color: '#F5F0E6' },
      client: { bg: '#2C2C2C', color: '#F5F0E6' },
      guest: { bg: '#999', color: '#fff' }
    }
    const labels = { admin: 'Адмiн', manager: 'Менеджер', client: 'Клiєнт', guest: 'Заблоковано' }
    return { ...styles[role], label: labels[role] }
  }

  return (
    <Layout>
      <PageWrapper>
        <OrnamentTop />

        <Header>
          <HeaderContent>
            <HeaderLeft>
              <AdminBadge>
                <FiShield />
                <span>Адмiнiстратор</span>
              </AdminBadge>
              <Title>Панель керування</Title>
              <Subtitle>Вiтаємо, {user?.username}</Subtitle>
            </HeaderLeft>
            <HeaderRight>
              <RefreshButton onClick={loadDashboard}>
                <FiRefreshCw />
                Оновити
              </RefreshButton>
            </HeaderRight>
          </HeaderContent>
          <GoldDivider />
        </Header>

        <TabsContainer>
          <TabsList>
            {tabs.map(tab => (
              <TabButton
                key={tab.id}
                $active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon />
                <span>{tab.label}</span>
              </TabButton>
            ))}
          </TabsList>
        </TabsContainer>

        <Content>
          {activeTab === 'overview' && dashboard && (
            <OverviewSection>
              <StatsGrid>
                <StatCard $accent="gold">
                  <StatIcon $accent="gold"><FiUsers /></StatIcon>
                  <StatContent>
                    <StatValue>{dashboard.users.total}</StatValue>
                    <StatLabel>Користувачiв</StatLabel>
                    <StatChange $positive>+{dashboard.users.new_month} за мiсяць</StatChange>
                  </StatContent>
                  <StatDecor />
                </StatCard>

                <StatCard $accent="burgundy">
                  <StatIcon $accent="burgundy"><FiDollarSign /></StatIcon>
                  <StatContent>
                    <StatValue>{formatMoney(dashboard.finance.total_revenue)}</StatValue>
                    <StatLabel>Загальний дохiд</StatLabel>
                    <StatChange $positive>{formatMoney(dashboard.finance.month_revenue)} за мiсяць</StatChange>
                  </StatContent>
                  <StatDecor />
                </StatCard>

                <StatCard $accent="green">
                  <StatIcon $accent="green"><FiCalendar /></StatIcon>
                  <StatContent>
                    <StatValue>{dashboard.tickets.total}</StatValue>
                    <StatLabel>Проданих квиткiв</StatLabel>
                    <StatChange $positive>+{dashboard.tickets.month} за мiсяць</StatChange>
                  </StatContent>
                  <StatDecor />
                </StatCard>

                <StatCard $accent="blue">
                  <StatIcon $accent="blue"><FiStar /></StatIcon>
                  <StatContent>
                    <StatValue>{dashboard.content.avg_rating}</StatValue>
                    <StatLabel>Середня оцiнка</StatLabel>
                    <StatChange>{dashboard.content.reviews} вiдгукiв</StatChange>
                  </StatContent>
                  <StatDecor />
                </StatCard>
              </StatsGrid>

              <SecondaryStats>
                <SecondaryCard>
                  <SecondaryIcon><FiFileText /></SecondaryIcon>
                  <SecondaryInfo>
                    <SecondaryValue>{dashboard.content.excursions}</SecondaryValue>
                    <SecondaryLabel>Екскурсiй</SecondaryLabel>
                  </SecondaryInfo>
                </SecondaryCard>
                <SecondaryCard>
                  <SecondaryIcon><FiFileText /></SecondaryIcon>
                  <SecondaryInfo>
                    <SecondaryValue>{dashboard.content.news_total}</SecondaryValue>
                    <SecondaryLabel>Новин</SecondaryLabel>
                  </SecondaryInfo>
                </SecondaryCard>
                <SecondaryCard>
                  <SecondaryIcon><FiMessageSquare /></SecondaryIcon>
                  <SecondaryInfo>
                    <SecondaryValue>{dashboard.activity.active_chats}</SecondaryValue>
                    <SecondaryLabel>Активних чатiв</SecondaryLabel>
                  </SecondaryInfo>
                </SecondaryCard>
                <SecondaryCard>
                  <SecondaryIcon><FiTrendingUp /></SecondaryIcon>
                  <SecondaryInfo>
                    <SecondaryValue>+{dashboard.users.new_week}</SecondaryValue>
                    <SecondaryLabel>Нових за тиждень</SecondaryLabel>
                  </SecondaryInfo>
                </SecondaryCard>
              </SecondaryStats>
            </OverviewSection>
          )}

          {activeTab === 'users' && (
            <UsersSection>
              <SectionHeader>
                <SectionTitle>
                  <FiUsers />
                  Управлiння користувачами
                </SectionTitle>
                <Filters>
                  <FilterInput
                    type="text"
                    placeholder="Пошук..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
                  />
                  <FilterSelect
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value); setTimeout(loadUsers, 100) }}
                  >
                    <option value="">Всi ролi</option>
                    <option value="admin">Адмiни</option>
                    <option value="manager">Менеджери</option>
                    <option value="client">Клiєнти</option>
                    <option value="guest">Заблокованi</option>
                  </FilterSelect>
                </Filters>
              </SectionHeader>

              <UsersTable>
                <thead>
                  <tr>
                    <th>Користувач</th>
                    <th>Email</th>
                    <th>Роль</th>
                    <th>Квитки</th>
                    <th>Витрачено</th>
                    <th>Дата реєстрацiї</th>
                    <th>Дiї</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => {
                    const badge = getRoleBadge(u.role)
                    return (
                      <tr key={u.id}>
                        <td>
                          <UserCell>
                            <UserAvatar $role={u.role}>
                              {u.username[0].toUpperCase()}
                            </UserAvatar>
                            <span>{u.username}</span>
                          </UserCell>
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <RoleBadge style={{ background: badge.bg, color: badge.color }}>
                            {badge.label}
                          </RoleBadge>
                        </td>
                        <td>{u.tickets_count}</td>
                        <td>{formatMoney(u.total_spent)}</td>
                        <td>{new Date(u.created_at).toLocaleDateString('uk-UA')}</td>
                        <td>
                          <ActionButtons>
                            {u.role !== 'admin' && (
                              <>
                                <ActionButton
                                  title="Зробити менеджером"
                                  onClick={() => handleChangeRole(u.id, 'manager')}
                                  disabled={u.role === 'manager'}
                                >
                                  <FiUserCheck />
                                </ActionButton>
                                <ActionButton
                                  title={u.role === 'guest' ? 'Розблокувати' : 'Заблокувати'}
                                  onClick={() => handleToggleBlock(u.id, u.role)}
                                  $danger={u.role !== 'guest'}
                                >
                                  {u.role === 'guest' ? <FiUserCheck /> : <FiUserX />}
                                </ActionButton>
                                <ActionButton
                                  title="Видалити"
                                  onClick={() => handleDeleteUser(u.id, u.username)}
                                  $danger
                                >
                                  <FiTrash2 />
                                </ActionButton>
                              </>
                            )}
                          </ActionButtons>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </UsersTable>
            </UsersSection>
          )}

          {activeTab === 'financial' && (
            <ReportSection>
              <SectionHeader>
                <SectionTitle>
                  <FiDollarSign />
                  Фiнансовий звiт
                </SectionTitle>
                <PeriodSelector>
                  {['day', 'week', 'month', 'year', 'all'].map(p => (
                    <PeriodButton
                      key={p}
                      $active={period === p}
                      onClick={() => setPeriod(p)}
                    >
                      {p === 'day' && 'День'}
                      {p === 'week' && 'Тиждень'}
                      {p === 'month' && 'Мiсяць'}
                      {p === 'year' && 'Рiк'}
                      {p === 'all' && 'Весь час'}
                    </PeriodButton>
                  ))}
                </PeriodSelector>
              </SectionHeader>

              {financialReport && (
                <>
                  <FinancialSummary>
                    <SummaryCard $main>
                      <SummaryIcon><FiDollarSign /></SummaryIcon>
                      <SummaryContent>
                        <SummaryValue>{formatMoney(financialReport.summary.total_revenue)}</SummaryValue>
                        <SummaryLabel>Загальний дохiд</SummaryLabel>
                      </SummaryContent>
                    </SummaryCard>
                    <SummaryCard>
                      <SummaryContent>
                        <SummaryValue>{financialReport.summary.total_tickets}</SummaryValue>
                        <SummaryLabel>Продано квиткiв</SummaryLabel>
                      </SummaryContent>
                    </SummaryCard>
                    <SummaryCard>
                      <SummaryContent>
                        <SummaryValue>{formatMoney(financialReport.summary.avg_ticket_price)}</SummaryValue>
                        <SummaryLabel>Середнiй чек</SummaryLabel>
                      </SummaryContent>
                    </SummaryCard>
                    <SummaryCard>
                      <SummaryContent>
                        <SummaryValue>{financialReport.summary.cancellation_rate}%</SummaryValue>
                        <SummaryLabel>Вiдмiни</SummaryLabel>
                      </SummaryContent>
                    </SummaryCard>
                  </FinancialSummary>

                  <ReportGrid>
                    <ReportCard>
                      <ReportCardHeader>
                        <h3>Дохiд по екскурсiях</h3>
                      </ReportCardHeader>
                      <ReportTable>
                        <thead>
                          <tr>
                            <th>Екскурсiя</th>
                            <th>Дохiд</th>
                            <th>Квиткiв</th>
                            <th>Вiдвiдувачiв</th>
                          </tr>
                        </thead>
                        <tbody>
                          {financialReport.revenue_by_excursion.slice(0, 8).map(e => (
                            <tr key={e.excursion_id}>
                              <td>{e.title}</td>
                              <td><strong>{formatMoney(e.revenue)}</strong></td>
                              <td>{e.tickets_count}</td>
                              <td>{e.visitors}</td>
                            </tr>
                          ))}
                        </tbody>
                      </ReportTable>
                    </ReportCard>

                    <ReportCard>
                      <ReportCardHeader>
                        <h3>Топ покупцi</h3>
                      </ReportCardHeader>
                      <TopCustomersList>
                        {financialReport.top_customers.slice(0, 5).map((c, i) => (
                          <TopCustomer key={c.id}>
                            <TopRank>{i + 1}</TopRank>
                            <TopInfo>
                              <TopName>{c.username}</TopName>
                              <TopEmail>{c.email}</TopEmail>
                            </TopInfo>
                            <TopSpent>{formatMoney(c.total_spent)}</TopSpent>
                          </TopCustomer>
                        ))}
                      </TopCustomersList>
                    </ReportCard>
                  </ReportGrid>
                </>
              )}
            </ReportSection>
          )}

          {activeTab === 'users-report' && usersReport && (
            <ReportSection>
              <SectionHeader>
                <SectionTitle>
                  <FiUsers />
                  Звiт по користувачах
                </SectionTitle>
                <PeriodSelector>
                  {['week', 'month', 'year', 'all'].map(p => (
                    <PeriodButton
                      key={p}
                      $active={period === p}
                      onClick={() => setPeriod(p)}
                    >
                      {p === 'week' && 'Тиждень'}
                      {p === 'month' && 'Мiсяць'}
                      {p === 'year' && 'Рiк'}
                      {p === 'all' && 'Весь час'}
                    </PeriodButton>
                  ))}
                </PeriodSelector>
              </SectionHeader>

              <FinancialSummary>
                <SummaryCard $main>
                  <SummaryIcon><FiUsers /></SummaryIcon>
                  <SummaryContent>
                    <SummaryValue>{usersReport.summary.total_users}</SummaryValue>
                    <SummaryLabel>Всього користувачiв</SummaryLabel>
                  </SummaryContent>
                </SummaryCard>
                <SummaryCard>
                  <SummaryContent>
                    <SummaryValue>+{usersReport.summary.new_users}</SummaryValue>
                    <SummaryLabel>Нових</SummaryLabel>
                  </SummaryContent>
                </SummaryCard>
                <SummaryCard>
                  <SummaryContent>
                    <SummaryValue>{usersReport.summary.active_users}</SummaryValue>
                    <SummaryLabel>Активних</SummaryLabel>
                  </SummaryContent>
                </SummaryCard>
                <SummaryCard>
                  <SummaryContent>
                    <SummaryValue>{usersReport.summary.activity_rate}%</SummaryValue>
                    <SummaryLabel>Активнiсть</SummaryLabel>
                  </SummaryContent>
                </SummaryCard>
              </FinancialSummary>

              <RoleDistribution>
                <h3>Розподiл по ролях</h3>
                <RoleBars>
                  {Object.entries(usersReport.by_role).map(([role, count]) => {
                    const badge = getRoleBadge(role)
                    const percent = (count / usersReport.summary.total_users * 100).toFixed(0)
                    return (
                      <RoleBar key={role}>
                        <RoleBarLabel>{badge.label}</RoleBarLabel>
                        <RoleBarTrack>
                          <RoleBarFill style={{ width: `${percent}%`, background: badge.bg }} />
                        </RoleBarTrack>
                        <RoleBarValue>{count} ({percent}%)</RoleBarValue>
                      </RoleBar>
                    )
                  })}
                </RoleBars>
              </RoleDistribution>
            </ReportSection>
          )}

          {activeTab === 'excursions-report' && excursionsReport && (
            <ReportSection>
              <SectionHeader>
                <SectionTitle>
                  <FiCalendar />
                  Звiт по екскурсiях
                </SectionTitle>
                <PeriodSelector>
                  {['week', 'month', 'year', 'all'].map(p => (
                    <PeriodButton
                      key={p}
                      $active={period === p}
                      onClick={() => setPeriod(p)}
                    >
                      {p === 'week' && 'Тиждень'}
                      {p === 'month' && 'Мiсяць'}
                      {p === 'year' && 'Рiк'}
                      {p === 'all' && 'Весь час'}
                    </PeriodButton>
                  ))}
                </PeriodSelector>
              </SectionHeader>

              <TrendCard $positive={excursionsReport.trends.change_percent >= 0}>
                <TrendIcon>
                  <FiTrendingUp />
                </TrendIcon>
                <TrendContent>
                  <TrendValue>
                    {excursionsReport.trends.change_percent >= 0 ? '+' : ''}{excursionsReport.trends.change_percent}%
                  </TrendValue>
                  <TrendLabel>
                    порiвняно з попереднiм перiодом
                  </TrendLabel>
                </TrendContent>
                <TrendCompare>
                  <span>Зараз: {formatMoney(excursionsReport.trends.current_revenue)}</span>
                  <span>Ранiше: {formatMoney(excursionsReport.trends.previous_revenue)}</span>
                </TrendCompare>
              </TrendCard>

              <ExcursionsTable>
                <thead>
                  <tr>
                    <th>Екскурсiя</th>
                    <th>Категорiя</th>
                    <th>Цiна</th>
                    <th>Продано</th>
                    <th>Вiдвiдувачiв</th>
                    <th>Дохiд</th>
                    <th>Рейтинг</th>
                  </tr>
                </thead>
                <tbody>
                  {excursionsReport.excursions.map(e => (
                    <tr key={e.id}>
                      <td><strong>{e.title}</strong></td>
                      <td>
                        <CategoryBadge $category={e.category}>
                          {e.category || 'iнше'}
                        </CategoryBadge>
                      </td>
                      <td>{e.base_price} грн</td>
                      <td>{e.tickets_sold}</td>
                      <td>{e.total_visitors}</td>
                      <td><strong>{formatMoney(e.revenue)}</strong></td>
                      <td>
                        <RatingCell>
                          <FiStar />
                          {e.avg_rating} ({e.reviews_count})
                        </RatingCell>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </ExcursionsTable>
            </ReportSection>
          )}
        </Content>

        <OrnamentBottom />
      </PageWrapper>
    </Layout>
  )
}

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`

// Styled Components
const PageWrapper = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 24px;
  position: relative;
  min-height: 100vh;
  background: linear-gradient(180deg,
    rgba(245, 240, 230, 0.02) 0%,
    rgba(212, 175, 55, 0.03) 50%,
    rgba(245, 240, 230, 0.02) 100%
  );
`

const OrnamentTop = styled.div`
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 40px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40'%3E%3Cpath d='M100 35 L90 25 Q80 35 70 25 Q60 15 50 25 L40 35 M100 35 L110 25 Q120 35 130 25 Q140 15 150 25 L160 35' stroke='%23D4AF37' stroke-width='1.5' fill='none' opacity='0.6'/%3E%3C/svg%3E") no-repeat center;
`

const OrnamentBottom = styled(OrnamentTop)`
  top: auto;
  bottom: 0;
  transform: translateX(-50%) rotate(180deg);
`

const Header = styled.header`
  margin-bottom: 32px;
  animation: ${fadeIn} 0.5s ease-out;
`

const HeaderContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
`

const HeaderLeft = styled.div``

const HeaderRight = styled.div``

const AdminBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: 20px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 16px;

  svg {
    font-size: 14px;
  }
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 42px;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 0;
    width: 60px;
    height: 3px;
    background: ${props => props.theme.gradients.gold};
    border-radius: 2px;
  }
`

const Subtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  color: ${props => props.theme.colors.textMuted};
  margin: 0;
`

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.borderGold};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.gold};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.overlayGold};
  }
`

const GoldDivider = styled.div`
  height: 2px;
  background: ${props => props.theme.gradients.gold};
  border-radius: 1px;
`

const TabsContainer = styled.div`
  margin-bottom: 32px;
  overflow-x: auto;
`

const TabsList = styled.div`
  display: flex;
  gap: 8px;
  background: ${props => props.theme.colors.surface};
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
`

const TabButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.3s ease;

  ${props => props.$active ? `
    background: ${props.theme.gradients.gold};
    color: ${props.theme.colors.primaryDark};
  ` : `
    background: transparent;
    color: ${props.theme.colors.textSecondary};

    &:hover {
      background: ${props.theme.colors.backgroundDark};
      color: ${props.theme.colors.text};
    }
  `}

  svg {
    font-size: 16px;
  }
`

const Content = styled.main`
  animation: ${fadeIn} 0.5s ease-out 0.1s both;
`

// Overview Section
const OverviewSection = styled.div``

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`

const StatCard = styled.div`
  position: relative;
  background: linear-gradient(145deg, ${props => props.theme.colors.surface}, rgba(255, 255, 255, 0.98));
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  display: flex;
  gap: 20px;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: ${props => props.theme.gradients.gold};
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg}, 0 0 30px rgba(212, 175, 55, 0.1);
    border-color: ${props => props.theme.colors.borderGold};

    &::before {
      opacity: 1;
    }
  }
`

const StatDecor = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  width: 100px;
  height: 100px;
  background: radial-gradient(circle at top right, ${props => props.theme.colors.gold}10, transparent 70%);
`

const StatIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;

  ${props => props.$accent === 'gold' && `
    background: linear-gradient(135deg, ${props.theme.colors.gold}20, ${props.theme.colors.gold}05);
    color: ${props.theme.colors.gold};
  `}

  ${props => props.$accent === 'burgundy' && `
    background: ${props.theme.colors.secondary}15;
    color: ${props.theme.colors.secondary};
  `}

  ${props => props.$accent === 'green' && `
    background: ${props.theme.colors.success}15;
    color: ${props.theme.colors.success};
  `}

  ${props => props.$accent === 'blue' && `
    background: ${props.theme.colors.info}15;
    color: ${props.theme.colors.info};
  `}
`

const StatContent = styled.div`
  flex: 1;
`

const StatValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
  line-height: 1;
  margin-bottom: 4px;
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 8px;
`

const StatChange = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.$positive ? props.theme.colors.success : props.theme.colors.textMuted};
`

const SecondaryStats = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`

const SecondaryCard = styled.div`
  background: ${props => props.theme.colors.backgroundDark};
  padding: 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  gap: 16px;
`

const SecondaryIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
`

const SecondaryInfo = styled.div``

const SecondaryValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};
`

const SecondaryLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
`

// Users Section
const UsersSection = styled.div``

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`

const SectionTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0;

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const Filters = styled.div`
  display: flex;
  gap: 12px;
`

const FilterInput = styled.input`
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  background: ${props => props.theme.colors.surface};
  min-width: 200px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
  }
`

const FilterSelect = styled.select`
  padding: 10px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  background: ${props => props.theme.colors.surface};
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
  }
`

const UsersTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};

  th, td {
    padding: 16px 20px;
    text-align: left;
    font-family: ${props => props.theme.fonts.ui};
    font-size: 14px;
  }

  th {
    background: ${props => props.theme.colors.backgroundDark};
    color: ${props => props.theme.colors.textSecondary};
    font-weight: 600;
    text-transform: uppercase;
    font-size: 11px;
    letter-spacing: 0.5px;
  }

  tbody tr {
    border-top: 1px solid ${props => props.theme.colors.border};
    transition: background 0.2s ease;

    &:hover {
      background: ${props => props.theme.colors.overlayGold};
    }
  }
`

const UserCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;

  ${props => props.$role === 'admin' && `
    background: ${props.theme.gradients.gold};
    color: ${props.theme.colors.primaryDark};
  `}

  ${props => props.$role === 'manager' && `
    background: ${props.theme.colors.secondary};
    color: ${props.theme.colors.cream};
  `}

  ${props => (props.$role === 'client' || props.$role === 'guest') && `
    background: ${props.theme.colors.primary};
    color: ${props.theme.colors.cream};
  `}
`

const RoleBadge = styled.span`
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
`

const ActionButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.$danger ? props.theme.colors.error : props.theme.colors.textSecondary};
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: ${props => props.$danger ? props.theme.colors.error : props.theme.colors.gold};
    color: ${props => props.$danger ? '#fff' : props.theme.colors.primaryDark};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`

// Report Section
const ReportSection = styled.div``

const PeriodSelector = styled.div`
  display: flex;
  gap: 8px;
  background: ${props => props.theme.colors.surface};
  padding: 4px;
  border-radius: ${props => props.theme.borderRadius.md};
  border: 1px solid ${props => props.theme.colors.border};
`

const PeriodButton = styled.button`
  padding: 8px 16px;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s ease;

  ${props => props.$active ? `
    background: ${props.theme.colors.gold};
    color: ${props.theme.colors.primaryDark};
  ` : `
    background: transparent;
    color: ${props.theme.colors.textSecondary};

    &:hover {
      color: ${props.theme.colors.text};
    }
  `}
`

const FinancialSummary = styled.div`
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 32px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
`

const SummaryCard = styled.div`
  background: ${props => props.$main ? props.theme.gradients.burgundy : props.theme.colors.surface};
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.$main ? 'transparent' : props.theme.colors.border};
  display: flex;
  align-items: center;
  gap: 16px;
`

const SummaryIcon = styled.div`
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
  font-size: 24px;
`

const SummaryContent = styled.div``

const SummaryValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.text};

  ${SummaryCard}[data-main] & {
    color: ${props => props.theme.colors.cream};
  }
`

const SummaryLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};

  ${SummaryCard}[data-main] & {
    color: rgba(255,255,255,0.8);
  }
`

const ReportGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`

const ReportCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};
  overflow: hidden;
`

const ReportCardHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  h3 {
    font-family: ${props => props.theme.fonts.heading};
    font-size: 18px;
    color: ${props => props.theme.colors.text};
    margin: 0;
  }
`

const ReportTable = styled.table`
  width: 100%;
  border-collapse: collapse;

  th, td {
    padding: 14px 20px;
    text-align: left;
    font-family: ${props => props.theme.fonts.ui};
    font-size: 13px;
  }

  th {
    color: ${props => props.theme.colors.textMuted};
    font-weight: 600;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  tbody tr {
    border-top: 1px solid ${props => props.theme.colors.border};
  }
`

const TopCustomersList = styled.div`
  padding: 16px;
`

const TopCustomer = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 8px;
  border-bottom: 1px solid ${props => props.theme.colors.border};

  &:last-child {
    border-bottom: none;
  }
`

const TopRank = styled.div`
  width: 28px;
  height: 28px;
  background: ${props => props.theme.colors.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
`

const TopInfo = styled.div`
  flex: 1;
`

const TopName = styled.div`
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`

const TopEmail = styled.div`
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
`

const TopSpent = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
`

const RoleDistribution = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 24px;
  border-radius: ${props => props.theme.borderRadius.lg};
  border: 1px solid ${props => props.theme.colors.border};

  h3 {
    font-family: ${props => props.theme.fonts.heading};
    font-size: 18px;
    color: ${props => props.theme.colors.text};
    margin: 0 0 20px;
  }
`

const RoleBars = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const RoleBar = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`

const RoleBarLabel = styled.div`
  width: 100px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`

const RoleBarTrack = styled.div`
  flex: 1;
  height: 24px;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: 12px;
  overflow: hidden;
`

const RoleBarFill = styled.div`
  height: 100%;
  border-radius: 12px;
  transition: width 0.5s ease;
`

const RoleBarValue = styled.div`
  width: 80px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
  text-align: right;
`

const TrendCard = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  margin-bottom: 24px;
  background: ${props => props.$positive
    ? `linear-gradient(135deg, ${props.theme.colors.success}10, ${props.theme.colors.success}05)`
    : `linear-gradient(135deg, ${props.theme.colors.error}10, ${props.theme.colors.error}05)`
  };
  border: 1px solid ${props => props.$positive
    ? `${props.theme.colors.success}30`
    : `${props.theme.colors.error}30`
  };
  border-radius: ${props => props.theme.borderRadius.lg};
`

const TrendIcon = styled.div`
  width: 56px;
  height: 56px;
  background: ${props => props.theme.colors.success}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: ${props => props.theme.colors.success};
`

const TrendContent = styled.div`
  flex: 1;
`

const TrendValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.success};
`

const TrendLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
`

const TrendCompare = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textSecondary};
`

const ExcursionsTable = styled(UsersTable)`
  td strong {
    color: ${props => props.theme.colors.gold};
  }
`

const CategoryBadge = styled.span`
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  background: ${props => props.theme.colors.gold}15;
  color: ${props => props.theme.colors.gold};
`

const RatingCell = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${props => props.theme.colors.gold};

  svg {
    font-size: 14px;
  }
`

export default AdminDashboard
