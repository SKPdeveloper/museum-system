/**
 * Сторінка профілю користувача
 */

import React, { useState, useEffect } from 'react'
import styled from 'styled-components'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { profileAPI } from '../utils/api'
import { FiUser, FiMail, FiCalendar, FiMapPin, FiStar, FiCreditCard, FiEdit2, FiSave, FiX, FiLock } from 'react-icons/fi'

const ProfilePage = () => {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({})
  const [activity, setActivity] = useState({ tickets: [], reviews: [] })
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ username: '', email: '' })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const [profileRes, activityRes] = await Promise.all([
        profileAPI.get(),
        profileAPI.getActivity()
      ])

      setProfile(profileRes.data.user)
      setStats(profileRes.data.stats)
      setActivity(activityRes.data)
      setEditData({
        username: profileRes.data.user.username,
        email: profileRes.data.user.email
      })
    } catch (err) {
      setError('Помилка завантаження профілю')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setError(null)
      const res = await profileAPI.update(editData)
      setProfile(res.data.user)
      setIsEditing(false)
      setSuccess('Профіль оновлено')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка оновлення')
    }
  }

  const handleChangePassword = async () => {
    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('Паролі не співпадають')
      return
    }

    try {
      setError(null)
      await profileAPI.changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      })
      setIsChangingPassword(false)
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
      setSuccess('Пароль змінено')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка зміни пароля')
    }
  }

  if (loading) {
    return (
      <Layout>
        <Container>
          <LoadingText>Завантаження...</LoadingText>
        </Container>
      </Layout>
    )
  }

  return (
    <Layout>
      <Container>
        <PageHeader>
          <PageTitle>Мій профіль</PageTitle>
          <GoldLine />
        </PageHeader>

        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}

        <ProfileGrid>
          {/* Основна інформація */}
          <ProfileCard>
            <CardHeader>
              <Avatar>
                {profile?.username?.charAt(0).toUpperCase()}
              </Avatar>
              <UserInfo>
                <UserName>{profile?.username}</UserName>
                <UserRole $role={profile?.role}>
                  {profile?.role === 'client' ? 'Клієнт' : 'Менеджер'}
                </UserRole>
              </UserInfo>
              {!isEditing && (
                <EditButton onClick={() => setIsEditing(true)}>
                  <FiEdit2 />
                </EditButton>
              )}
            </CardHeader>

            {isEditing ? (
              <EditForm>
                <FormGroup>
                  <Label>Ім'я користувача</Label>
                  <Input
                    value={editData.username}
                    onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                    placeholder="Введіть ім'я"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={editData.email}
                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    placeholder="Введіть email"
                  />
                </FormGroup>
                <ButtonGroup>
                  <SaveButton onClick={handleSave}>
                    <FiSave /> Зберегти
                  </SaveButton>
                  <CancelButton onClick={() => {
                    setIsEditing(false)
                    setEditData({ username: profile.username, email: profile.email })
                  }}>
                    <FiX /> Скасувати
                  </CancelButton>
                </ButtonGroup>
              </EditForm>
            ) : (
              <InfoList>
                <InfoItem>
                  <InfoIcon><FiUser /></InfoIcon>
                  <InfoContent>
                    <InfoLabel>Ім'я</InfoLabel>
                    <InfoValue>{profile?.username}</InfoValue>
                  </InfoContent>
                </InfoItem>
                <InfoItem>
                  <InfoIcon><FiMail /></InfoIcon>
                  <InfoContent>
                    <InfoLabel>Email</InfoLabel>
                    <InfoValue>{profile?.email}</InfoValue>
                  </InfoContent>
                </InfoItem>
                <InfoItem>
                  <InfoIcon><FiCalendar /></InfoIcon>
                  <InfoContent>
                    <InfoLabel>Дата реєстрації</InfoLabel>
                    <InfoValue>
                      {profile?.created_at && new Date(profile.created_at).toLocaleDateString('uk-UA')}
                    </InfoValue>
                  </InfoContent>
                </InfoItem>
              </InfoList>
            )}

            <Divider />

            {/* Зміна пароля */}
            {isChangingPassword ? (
              <PasswordForm>
                <FormGroup>
                  <Label>Поточний пароль</Label>
                  <Input
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    placeholder="Введіть поточний пароль"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Новий пароль</Label>
                  <Input
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                    placeholder="Введіть новий пароль"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Підтвердіть пароль</Label>
                  <Input
                    type="password"
                    value={passwordData.confirm_password}
                    onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                    placeholder="Повторіть новий пароль"
                  />
                </FormGroup>
                <ButtonGroup>
                  <SaveButton onClick={handleChangePassword}>
                    <FiLock /> Змінити пароль
                  </SaveButton>
                  <CancelButton onClick={() => {
                    setIsChangingPassword(false)
                    setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
                  }}>
                    <FiX /> Скасувати
                  </CancelButton>
                </ButtonGroup>
              </PasswordForm>
            ) : (
              <PasswordButton onClick={() => setIsChangingPassword(true)}>
                <FiLock /> Змінити пароль
              </PasswordButton>
            )}
          </ProfileCard>

          {/* Статистика */}
          <StatsCard>
            <CardTitle>Статистика</CardTitle>
            <StatsGrid>
              <StatItem>
                <StatIcon><FiCreditCard /></StatIcon>
                <StatNumber>{stats.tickets_count || 0}</StatNumber>
                <StatLabel>Квитків</StatLabel>
              </StatItem>
              <StatItem>
                <StatIcon><FiMapPin /></StatIcon>
                <StatNumber>{stats.visited_excursions || 0}</StatNumber>
                <StatLabel>Екскурсій</StatLabel>
              </StatItem>
              <StatItem>
                <StatIcon><FiStar /></StatIcon>
                <StatNumber>{stats.reviews_count || 0}</StatNumber>
                <StatLabel>Відгуків</StatLabel>
              </StatItem>
            </StatsGrid>
          </StatsCard>

          {/* Остання активність */}
          <ActivityCard>
            <CardTitle>Остання активність</CardTitle>

            {activity.tickets.length > 0 && (
              <ActivitySection>
                <ActivityTitle>Останні квитки</ActivityTitle>
                {activity.tickets.slice(0, 3).map(ticket => (
                  <ActivityItem key={ticket.id}>
                    <ActivityIcon><FiCreditCard /></ActivityIcon>
                    <ActivityContent>
                      <ActivityName>{ticket.excursion_title}</ActivityName>
                      <ActivityDate>
                        {new Date(ticket.visit_date).toLocaleDateString('uk-UA')}
                      </ActivityDate>
                    </ActivityContent>
                    <ActivityStatus $status={ticket.status}>
                      {ticket.status === 'active' ? 'Активний' :
                       ticket.status === 'completed' ? 'Завершено' : 'Скасовано'}
                    </ActivityStatus>
                  </ActivityItem>
                ))}
              </ActivitySection>
            )}

            {activity.reviews.length > 0 && (
              <ActivitySection>
                <ActivityTitle>Останні відгуки</ActivityTitle>
                {activity.reviews.slice(0, 3).map(review => (
                  <ActivityItem key={review.id}>
                    <ActivityIcon><FiStar /></ActivityIcon>
                    <ActivityContent>
                      <ActivityName>
                        {review.content.length > 50
                          ? review.content.substring(0, 50) + '...'
                          : review.content}
                      </ActivityName>
                      <ActivityDate>
                        {new Date(review.created_at).toLocaleDateString('uk-UA')}
                      </ActivityDate>
                    </ActivityContent>
                    <RatingBadge>
                      {review.rating}/5
                    </RatingBadge>
                  </ActivityItem>
                ))}
              </ActivitySection>
            )}

            {activity.tickets.length === 0 && activity.reviews.length === 0 && (
              <EmptyState>Поки що немає активності</EmptyState>
            )}
          </ActivityCard>
        </ProfileGrid>
      </Container>
    </Layout>
  )
}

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
  margin: 20px auto 0;
  border-radius: 2px;
`

const LoadingText = styled.p`
  text-align: center;
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
`

const ErrorMessage = styled.div`
  background: ${props => props.theme.colors.errorLight};
  color: ${props => props.theme.colors.error};
  padding: 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 20px;
  text-align: center;
`

const SuccessMessage = styled.div`
  background: ${props => props.theme.colors.successLight};
  color: ${props => props.theme.colors.success};
  padding: 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 20px;
  text-align: center;
`

const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`

const ProfileCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 30px;
  border: 1px solid ${props => props.theme.colors.border};
  grid-column: 1;
`

const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
`

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  background: ${props => props.theme.gradients.gold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 32px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
`

const UserInfo = styled.div`
  flex: 1;
`

const UserName = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0 0 4px;
`

const UserRole = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.$role === 'manager'
    ? props.theme.colors.secondary
    : props.theme.colors.gold};
  text-transform: uppercase;
  letter-spacing: 1px;
`

const EditButton = styled.button`
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  padding: 10px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 18px;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.overlayGold};
    color: ${props => props.theme.colors.gold};
  }
`

const InfoList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`

const InfoIcon = styled.div`
  width: 44px;
  height: 44px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
  font-size: 18px;
`

const InfoContent = styled.div``

const InfoLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 2px;
`

const InfoValue = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  color: ${props => props.theme.colors.text};
`

const Divider = styled.div`
  height: 1px;
  background: ${props => props.theme.colors.border};
  margin: 30px 0;
`

const EditForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const PasswordForm = styled(EditForm)``

const FormGroup = styled.div``

const Label = styled.label`
  display: block;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;
`

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
  }
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
`

const SaveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: ${props => props.theme.shadows.gold};
  }
`

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.border};
  }
`

const PasswordButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.overlayGold};
    color: ${props => props.theme.colors.gold};
  }
`

const StatsCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 30px;
  border: 1px solid ${props => props.theme.colors.border};
`

const CardTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 24px;
`

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
`

const StatItem = styled.div`
  text-align: center;
  padding: 20px;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: ${props => props.theme.borderRadius.md};
`

const StatIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.gradients.gold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
  color: ${props => props.theme.colors.primaryDark};
  font-size: 18px;
`

const StatNumber = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 28px;
  font-weight: 700;
  color: ${props => props.theme.colors.secondary};
  margin-bottom: 4px;
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const ActivityCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 30px;
  border: 1px solid ${props => props.theme.colors.border};
  grid-column: span 2;

  @media (max-width: 968px) {
    grid-column: span 1;
  }
`

const ActivitySection = styled.div`
  margin-bottom: 30px;

  &:last-child {
    margin-bottom: 0;
  }
`

const ActivityTitle = styled.h4`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 16px;
`

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`

const ActivityIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.gold};
`

const ActivityContent = styled.div`
  flex: 1;
`

const ActivityName = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`

const ActivityDate = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
`

const ActivityStatus = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: ${props => props.theme.borderRadius.full};
  background: ${props => {
    switch (props.$status) {
      case 'active': return props.theme.colors.successLight
      case 'completed': return props.theme.colors.infoLight
      default: return props.theme.colors.errorLight
    }
  }};
  color: ${props => {
    switch (props.$status) {
      case 'active': return props.theme.colors.success
      case 'completed': return props.theme.colors.info
      default: return props.theme.colors.error
    }
  }};
`

const RatingBadge = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: ${props => props.theme.borderRadius.full};
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
`

const EmptyState = styled.p`
  text-align: center;
  color: ${props => props.theme.colors.textMuted};
  font-style: italic;
  padding: 40px;
`

export default ProfilePage
