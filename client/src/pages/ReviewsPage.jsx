/**
 * Сторінка відгуків - бароковий дизайн
 */

import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { reviewsAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { FiStar, FiUser, FiCalendar, FiTrash2, FiMessageSquare, FiAward, FiCheckCircle } from 'react-icons/fi'

const ReviewsPage = () => {
  const { isClient, isManager, user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    rating: 5,
    content: '',
  })

  useEffect(() => {
    loadReviews()
  }, [])

  const loadReviews = async () => {
    try {
      setLoading(true)
      const response = await reviewsAPI.getAll()
      setReviews(response.data)
    } catch (error) {
      console.error('Помилка завантаження відгуків:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await reviewsAPI.create(formData)
      setFormData({ rating: 5, content: '' })
      setShowForm(false)
      loadReviews()
    } catch (error) {
      console.error('Помилка створення відгуку:', error)
      alert(error.response?.data?.error || 'Не вдалося створити відгук')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей відгук?')) {
      return
    }
    try {
      await reviewsAPI.delete(id)
      loadReviews()
    } catch (error) {
      console.error('Помилка видалення відгуку:', error)
      alert('Не вдалося видалити відгук')
    }
  }

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <StarIcon key={index} $filled={index < rating}>
        <FiStar />
      </StarIcon>
    ))
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0

  return (
    <Layout>
      <HeroSection>
        <HeroBackground />
        <HeroOverlay />
        <HeroPattern />
        <HeroContent>
          <HeroIcon>
            <FiMessageSquare />
          </HeroIcon>
          <HeroTitle>Відгуки наших відвідувачів</HeroTitle>
          <GoldLine />
          <HeroSubtitle>Дізнайтесь, що говорять про нас гості музею</HeroSubtitle>
        </HeroContent>
      </HeroSection>

      <Container>
        {/* Статистика */}
        <StatsSection>
          <StatCard>
            <StatIconWrapper>
              <FiAward />
            </StatIconWrapper>
            <StatValue>{avgRating}</StatValue>
            <StatLabel>Середня оцінка</StatLabel>
            <StatStars>{renderStars(Math.round(avgRating))}</StatStars>
          </StatCard>
          <StatCard>
            <StatIconWrapper>
              <FiMessageSquare />
            </StatIconWrapper>
            <StatValue>{reviews.length}</StatValue>
            <StatLabel>Всього відгуків</StatLabel>
          </StatCard>
          <StatCard>
            <StatIconWrapper>
              <FiUser />
            </StatIconWrapper>
            <StatValue>{new Set(reviews.map(r => r.user_id)).size}</StatValue>
            <StatLabel>Відвідувачів</StatLabel>
          </StatCard>
        </StatsSection>

        {/* Кнопка додавання відгуку */}
        {isClient && (
          <AddReviewSection>
            <AddButton onClick={() => setShowForm(!showForm)}>
              <FiMessageSquare />
              {showForm ? 'Скасувати' : 'Залишити відгук'}
            </AddButton>
          </AddReviewSection>
        )}

        {/* Форма додавання відгуку */}
        {isClient && showForm && (
          <ReviewFormCard>
            <FormDecoration />
            <ReviewForm onSubmit={handleSubmit}>
              <FormTitle>
                <FiStar /> Ваш відгук
              </FormTitle>

              <FormGroup>
                <Label>Оцінка</Label>
                <RatingSelector>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <RatingButton
                      key={value}
                      type="button"
                      $active={formData.rating === value}
                      onClick={() => setFormData({ ...formData, rating: value })}
                    >
                      <FiStar /> {value}
                    </RatingButton>
                  ))}
                </RatingSelector>
              </FormGroup>

              <FormGroup>
                <Label>Ваш коментар</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  rows={5}
                  placeholder="Поділіться враженнями від відвідування..."
                />
              </FormGroup>

              <SubmitButton type="submit">
                <FiMessageSquare /> Опублікувати відгук
              </SubmitButton>
            </ReviewForm>
          </ReviewFormCard>
        )}

        {/* Список відгуків */}
        {loading ? (
          <LoadingContainer>
            <Spinner />
            <LoadingText>Завантаження відгуків...</LoadingText>
          </LoadingContainer>
        ) : reviews.length === 0 ? (
          <EmptyState>
            <EmptyIcon><FiMessageSquare /></EmptyIcon>
            <EmptyTitle>Поки що немає відгуків</EmptyTitle>
            <EmptyText>Станьте першим, хто залишить відгук про наш музей!</EmptyText>
          </EmptyState>
        ) : (
          <ReviewsGrid>
            {reviews.map((review, index) => (
              <ReviewCard key={review.id} $index={index}>
                <CardHeader>
                  <UserInfo>
                    <UserAvatar>
                      {(review.username || 'A').charAt(0).toUpperCase()}
                    </UserAvatar>
                    <UserDetails>
                      <UserName>{review.username || 'Анонімний користувач'}</UserName>
                      <ReviewDate>
                        <FiCalendar />
                        {new Date(review.created_at).toLocaleDateString('uk-UA', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </ReviewDate>
                    </UserDetails>
                  </UserInfo>
                  {isManager && (
                    <DeleteButton onClick={() => handleDelete(review.id)}>
                      <FiTrash2 />
                    </DeleteButton>
                  )}
                </CardHeader>

                <Rating>{renderStars(review.rating)}</Rating>
                <ReviewContent>{review.content}</ReviewContent>

                {review.is_verified && (
                  <VerifiedBadge>
                    <FiCheckCircle /> Перевірений відгук
                  </VerifiedBadge>
                )}
              </ReviewCard>
            ))}
          </ReviewsGrid>
        )}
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

const slideDown = keyframes`
  from {
    opacity: 0;
    max-height: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    max-height: 1000px;
    transform: translateY(0);
  }
`

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`

// Styled Components
const HeroSection = styled.div`
  position: relative;
  padding: 120px 20px;
  text-align: center;
  overflow: hidden;
  margin: -32px -24px 0;

  @media (max-width: 768px) {
    padding: 80px 20px;
  }
`

const HeroBackground = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1920&q=80');
  background-size: cover;
  background-position: center;
  z-index: 0;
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
  z-index: 1;
`

const HeroPattern = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(circle at 20% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%);
  z-index: 1;
  pointer-events: none;
`

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  max-width: 800px;
  margin: 0 auto;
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
  animation: ${pulse} 2s ease-in-out infinite;
`

const HeroTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 48px;
  font-weight: 600;
  color: white;
  margin: 0 0 20px 0;
  letter-spacing: 2px;

  @media (max-width: 768px) {
    font-size: 32px;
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
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  font-style: italic;
`

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 20px;
`

const StatsSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
  margin-bottom: 60px;
`

const StatCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 40px;
  border-radius: ${props => props.theme.borderRadius.lg};
  text-align: center;
  box-shadow: ${props => props.theme.shadows.md};
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.3s ease;
  animation: ${fadeIn} 0.6s ease-out;

  &:hover {
    transform: translateY(-5px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};
  }
`

const StatIconWrapper = styled.div`
  width: 64px;
  height: 64px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 28px;
  color: ${props => props.theme.colors.gold};
`

const StatValue = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 48px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
  margin-bottom: 8px;
`

const StatLabel = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  color: ${props => props.theme.colors.textSecondary};
  font-weight: 500;
`

const StatStars = styled.div`
  display: flex;
  justify-content: center;
  gap: 4px;
  margin-top: 12px;
`

const AddReviewSection = styled.div`
  margin-bottom: 40px;
  text-align: center;
`

const AddButton = styled.button`
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  padding: 16px 36px;
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 16px;
  font-weight: 600;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.gold};

  svg {
    font-size: 20px;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(212, 175, 55, 0.4);
  }
`

const ReviewFormCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 40px;
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.elegant};
  border: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 60px;
  animation: ${slideDown} 0.5s ease-out;
  position: relative;
  overflow: hidden;
`

const FormDecoration = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: ${props => props.theme.gradients.gold};
`

const ReviewForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 28px;
`

const FormTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 26px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const Label = styled.label`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  font-size: 15px;
`

const RatingSelector = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`

const RatingButton = styled.button`
  background: ${props => props.$active
    ? props.theme.gradients.gold
    : props.theme.colors.surface};
  color: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.text};
  padding: 12px 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  border: 2px solid ${props => props.$active ? 'transparent' : props.theme.colors.border};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;

  svg {
    fill: ${props => props.$active ? props.theme.colors.primaryDark : 'none'};
  }

  &:hover {
    transform: translateY(-2px);
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 4px 12px rgba(212, 175, 55, 0.2);
  }
`

const Textarea = styled.textarea`
  width: 100%;
  padding: 16px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  resize: vertical;
  transition: all 0.3s ease;
  background: white;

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

const SubmitButton = styled.button`
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  padding: 16px 32px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 16px;
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(114, 47, 55, 0.3);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(114, 47, 55, 0.4);
  }

  svg {
    font-size: 18px;
  }
`

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 20px;
`

const Spinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid ${props => props.theme.colors.border};
  border-top-color: ${props => props.theme.colors.gold};
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`

const LoadingText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  color: ${props => props.theme.colors.textSecondary};
`

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
`

const EmptyIcon = styled.div`
  width: 100px;
  height: 100px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  font-size: 40px;
  color: ${props => props.theme.colors.gold};
`

const EmptyTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0 0 10px 0;
`

const EmptyText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 16px;
  color: ${props => props.theme.colors.textSecondary};
  margin: 0;
`

const ReviewsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 30px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const ReviewCard = styled.div`
  background: ${props => props.theme.colors.surface};
  padding: 28px;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.md};
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.3s ease;
  animation: ${fadeIn} 0.6s ease-out both;
  animation-delay: ${props => props.$index * 0.1}s;

  &:hover {
    transform: translateY(-5px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};
  }
`

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
`

const UserInfo = styled.div`
  display: flex;
  gap: 15px;
`

const UserAvatar = styled.div`
  width: 50px;
  height: 50px;
  background: ${props => props.theme.gradients.gold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primaryDark};
  font-family: ${props => props.theme.fonts.display};
  font-size: 20px;
  font-weight: 600;
  flex-shrink: 0;
`

const UserDetails = styled.div`
  flex: 1;
`

const UserName = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-weight: 600;
  font-size: 17px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 4px;
`

const ReviewDate = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
  display: flex;
  align-items: center;
  gap: 6px;

  svg {
    font-size: 12px;
    color: ${props => props.theme.colors.gold};
  }
`

const DeleteButton = styled.button`
  background: transparent;
  color: ${props => props.theme.colors.textMuted};
  border: none;
  padding: 8px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 18px;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(198, 40, 40, 0.1);
    color: ${props => props.theme.colors.error};
  }
`

const Rating = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
`

const StarIcon = styled.div`
  font-size: 18px;
  color: ${props => props.$filled ? props.theme.colors.gold : props.theme.colors.border};

  svg {
    fill: ${props => props.$filled ? props.theme.colors.gold : 'none'};
    stroke: ${props => props.$filled ? props.theme.colors.gold : props.theme.colors.border};
  }
`

const ReviewContent = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.8;
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const VerifiedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding: 6px 12px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};

  svg {
    font-size: 14px;
  }
`

export default ReviewsPage
