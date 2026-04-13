/**
 * Сторінка обраного (Wishlist)
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import Layout from '../components/Layout'
import { wishlistAPI } from '../utils/api'
import { FiHeart, FiClock, FiUsers, FiTrash2, FiArrowRight, FiMapPin } from 'react-icons/fi'

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadWishlist()
  }, [])

  const loadWishlist = async () => {
    try {
      setLoading(true)
      const res = await wishlistAPI.getAll()
      setWishlist(res.data.items)
    } catch (error) {
      console.error('Помилка завантаження обраного:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async (excursionId) => {
    try {
      await wishlistAPI.remove(excursionId)
      setWishlist(prev => prev.filter(item => item.excursion_id !== excursionId))
    } catch (error) {
      console.error('Помилка видалення:', error)
    }
  }

  return (
    <Layout>
      <Container>
        <PageHeader>
          <PageTitle>
            <FiHeart />
            Обране
          </PageTitle>
          <GoldLine />
          <PageSubtitle>
            Ваші збережені екскурсії
          </PageSubtitle>
        </PageHeader>

        {loading ? (
          <LoadingText>Завантаження...</LoadingText>
        ) : wishlist.length === 0 ? (
          <EmptyState>
            <EmptyIcon><FiHeart /></EmptyIcon>
            <EmptyTitle>Список порожній</EmptyTitle>
            <EmptyText>
              Додавайте екскурсії до обраного, щоб не загубити їх
            </EmptyText>
            <ExploreButton as={Link} to="/excursions">
              Переглянути екскурсії
              <FiArrowRight />
            </ExploreButton>
          </EmptyState>
        ) : (
          <WishlistGrid>
            {wishlist.map(item => (
              <WishlistCard key={item.id}>
                <CardImage
                  src={item.excursion.image_url || 'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80'}
                  alt={item.excursion.title}
                />
                <RemoveButton onClick={() => handleRemove(item.excursion_id)}>
                  <FiTrash2 />
                </RemoveButton>
                <CardContent>
                  <CardCategory>
                    {item.excursion.category || 'Екскурсія'}
                  </CardCategory>
                  <CardTitle>{item.excursion.title}</CardTitle>
                  <CardDescription>
                    {item.excursion.description.length > 100
                      ? item.excursion.description.substring(0, 100) + '...'
                      : item.excursion.description}
                  </CardDescription>
                  <CardInfo>
                    <InfoItem>
                      <FiClock />
                      <span>{item.excursion.duration} хв</span>
                    </InfoItem>
                    <InfoItem>
                      <FiUsers />
                      <span>до {item.excursion.max_people} осіб</span>
                    </InfoItem>
                  </CardInfo>
                  <CardFooter>
                    <CardPrice>{item.excursion.price} грн</CardPrice>
                    <BookButton as={Link} to="/excursions">
                      Забронювати
                      <FiArrowRight />
                    </BookButton>
                  </CardFooter>
                </CardContent>
                <AddedDate>
                  Додано {new Date(item.created_at).toLocaleDateString('uk-UA')}
                </AddedDate>
              </WishlistCard>
            ))}
          </WishlistGrid>
        )}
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
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;

  svg {
    color: ${props => props.theme.colors.secondary};
  }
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

const LoadingText = styled.p`
  text-align: center;
  font-size: 18px;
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

const WishlistGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 30px;
`

const WishlistCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};

    img {
      transform: scale(1.05);
    }
  }
`

const CardImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.5s ease;
`

const RemoveButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.error};
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);

  &:hover {
    background: ${props => props.theme.colors.error};
    color: white;
    transform: scale(1.1);
  }
`

const CardContent = styled.div`
  padding: 24px;
`

const CardCategory = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: ${props => props.theme.colors.gold};
  background: ${props => props.theme.colors.overlayGold};
  padding: 4px 10px;
  border-radius: ${props => props.theme.borderRadius.full};
`

const CardTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 22px;
  color: ${props => props.theme.colors.text};
  margin: 12px 0;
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

const BookButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: ${props => props.theme.shadows.md};

    svg {
      transform: translateX(4px);
    }
  }

  svg {
    transition: transform 0.3s ease;
  }
`

const AddedDate = styled.div`
  padding: 12px 24px;
  background: ${props => props.theme.colors.backgroundDark};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
  text-align: center;
`

export default WishlistPage
