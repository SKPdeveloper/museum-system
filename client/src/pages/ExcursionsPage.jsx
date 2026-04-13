/**
 * Сторінка екскурсій
 * Стиль: Baroque Luxury
 */

import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { excursionsAPI, ticketsAPI, wishlistAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { FiPlus, FiEdit2, FiTrash2, FiClock, FiUsers, FiShoppingCart, FiX, FiHeart, FiCheck } from 'react-icons/fi'
import DatePickerUa from '../components/DatePickerUa'

const ExcursionsPage = () => {
  const { isManager, isClient, isAuthenticated } = useAuth()
  const [excursions, setExcursions] = useState([])
  const [wishlistIds, setWishlistIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showTicketModal, setShowTicketModal] = useState(false)
  const [editingExcursion, setEditingExcursion] = useState(null)
  const [selectedExcursion, setSelectedExcursion] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    price: '',
    max_people: '',
    category: '',
    image_url: '',
  })
  const [ticketData, setTicketData] = useState({
    excursion_date: '',
    participants_count: 1,
  })
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    loadExcursions()
    if (isClient) {
      loadWishlist()
    }

    const handleScroll = () => {
      setScrollY(window.scrollY)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isClient])

  const loadExcursions = async () => {
    try {
      setLoading(true)
      const response = await excursionsAPI.getAll()
      setExcursions(response.data)
    } catch (error) {
      console.error('Помилка завантаження екскурсій:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadWishlist = async () => {
    try {
      const response = await wishlistAPI.getAll()
      const ids = new Set(response.data.items.map(item => item.excursion_id))
      setWishlistIds(ids)
    } catch (error) {
      console.error('Помилка завантаження обраного:', error)
    }
  }

  const toggleWishlist = async (excursionId) => {
    if (!isClient) return

    try {
      if (wishlistIds.has(excursionId)) {
        await wishlistAPI.remove(excursionId)
        setWishlistIds(prev => {
          const newSet = new Set(prev)
          newSet.delete(excursionId)
          return newSet
        })
      } else {
        await wishlistAPI.add(excursionId)
        setWishlistIds(prev => new Set([...prev, excursionId]))
      }
    } catch (error) {
      console.error('Помилка оновлення обраного:', error)
    }
  }

  const handleOpenModal = (excursion = null) => {
    if (excursion) {
      setEditingExcursion(excursion)
      setFormData({
        title: excursion.title,
        description: excursion.description,
        duration: excursion.duration,
        price: excursion.price,
        max_people: excursion.max_people,
        category: excursion.category || '',
        image_url: excursion.image_url || '',
      })
    } else {
      setEditingExcursion(null)
      setFormData({
        title: '',
        description: '',
        duration: '',
        price: '',
        max_people: '',
        category: '',
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingExcursion(null)
  }

  const handleOpenTicketModal = (excursion) => {
    setSelectedExcursion(excursion)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    setTicketData({
      excursion_date: tomorrow.toISOString().split('T')[0],
      participants_count: 1,
    })
    setShowTicketModal(true)
  }

  const handleCloseTicketModal = () => {
    setShowTicketModal(false)
    setSelectedExcursion(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingExcursion) {
        await excursionsAPI.update(editingExcursion.id, formData)
      } else {
        await excursionsAPI.create(formData)
      }
      handleCloseModal()
      loadExcursions()
    } catch (error) {
      console.error('Помилка збереження:', error)
      alert('Помилка збереження екскурсії')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цю екскурсію?')) return
    try {
      await excursionsAPI.delete(id)
      loadExcursions()
    } catch (error) {
      console.error('Помилка видалення:', error)
    }
  }

  const handleBuyTicket = async (e) => {
    e.preventDefault()
    try {
      await ticketsAPI.create({
        excursion_id: selectedExcursion.id,
        visit_date: ticketData.excursion_date,
        people_count: parseInt(ticketData.participants_count),
      })
      alert('Квиток успішно куплено!')
      handleCloseTicketModal()
    } catch (error) {
      alert(error.response?.data?.error || 'Помилка купівлі квитка')
    }
  }

  const totalPrice = selectedExcursion
    ? selectedExcursion.price * ticketData.participants_count
    : 0

  const categories = [
    { value: 'art', label: 'Мистецтво' },
    { value: 'history', label: 'Історія' },
    { value: 'family', label: 'Сімейна' },
    { value: 'masterclass', label: 'Майстер-клас' },
  ]

  return (
    <Layout>
      <PageContainer>
        {/* Hero Section */}
        <HeroSection>
          <HeroBackground style={{ transform: `translateY(${scrollY * 0.4}px)` }} />
          <HeroOverlay />
          <HeroContent>
            <HeroLabel>Відвідування</HeroLabel>
            <HeroTitle>Екскурсії музею</HeroTitle>
            <GoldLine />
            <HeroSubtitle>Відкрийте для себе світ мистецтва разом з нами</HeroSubtitle>
          </HeroContent>
        </HeroSection>

        {/* Content */}
        <ContentSection>
          <Container>
            {isManager && (
              <HeaderActions>
                <AddButton onClick={() => handleOpenModal()}>
                  <FiPlus /> Додати екскурсію
                </AddButton>
              </HeaderActions>
            )}

            {loading ? (
              <LoadingContainer>
                <Spinner />
                <LoadingText>Завантаження...</LoadingText>
              </LoadingContainer>
            ) : excursions.length === 0 ? (
              <EmptyState>
                <EmptyIcon>M</EmptyIcon>
                <EmptyTitle>Екскурсій поки немає</EmptyTitle>
                <EmptyText>Слідкуйте за оновленнями</EmptyText>
              </EmptyState>
            ) : (
              <ExcursionsGrid>
                {excursions.map((excursion, index) => (
                  <ExcursionCard key={excursion.id} $delay={index * 0.1}>
                    <CardImage
                      src={excursion.image_url || `https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80`}
                      alt={excursion.title}
                    />

                    {isClient && (
                      <WishlistButton
                        $active={wishlistIds.has(excursion.id)}
                        onClick={() => toggleWishlist(excursion.id)}
                      >
                        <FiHeart />
                      </WishlistButton>
                    )}

                    <CardContent>
                      <CardCategory>
                        {categories.find(c => c.value === excursion.category)?.label || 'Екскурсія'}
                      </CardCategory>
                      <CardTitle>{excursion.title}</CardTitle>
                      <CardDescription>
                        {excursion.description.length > 120
                          ? excursion.description.substring(0, 120) + '...'
                          : excursion.description}
                      </CardDescription>

                      <CardDetails>
                        <DetailItem>
                          <FiClock />
                          <span>{excursion.duration} хв</span>
                        </DetailItem>
                        <DetailItem>
                          <FiUsers />
                          <span>до {excursion.max_people} осіб</span>
                        </DetailItem>
                      </CardDetails>

                      <CardFooter>
                        <CardPrice>{excursion.price} грн</CardPrice>

                        {isClient && (
                          <BuyButton onClick={() => handleOpenTicketModal(excursion)}>
                            <FiShoppingCart /> Купити
                          </BuyButton>
                        )}

                        {!isAuthenticated && (
                          <LoginHint>Увійдіть для покупки</LoginHint>
                        )}
                      </CardFooter>

                      {isManager && (
                        <ManagerActions>
                          <ActionButton $type="edit" onClick={() => handleOpenModal(excursion)}>
                            <FiEdit2 /> Редагувати
                          </ActionButton>
                          <ActionButton $type="delete" onClick={() => handleDelete(excursion.id)}>
                            <FiTrash2 /> Видалити
                          </ActionButton>
                        </ManagerActions>
                      )}
                    </CardContent>

                    <CardCorner />
                  </ExcursionCard>
                ))}
              </ExcursionsGrid>
            )}
          </Container>
        </ContentSection>

        {/* Modal: Create/Edit */}
        {showModal && (
          <Modal>
            <ModalOverlay onClick={handleCloseModal} />
            <ModalContent>
              <ModalHeader>
                <ModalTitle>
                  {editingExcursion ? 'Редагувати екскурсію' : 'Нова екскурсія'}
                </ModalTitle>
                <CloseButton onClick={handleCloseModal}>
                  <FiX />
                </CloseButton>
              </ModalHeader>
              <Form onSubmit={handleSubmit}>
                <FormGroup>
                  <Label>Назва</Label>
                  <Input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder="Введіть назву"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Опис</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows="4"
                    placeholder="Детальний опис екскурсії"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Категорія</Label>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="">Оберіть категорію</option>
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </Select>
                </FormGroup>
                <FormRow>
                  <FormGroup>
                    <Label>Тривалість (хв)</Label>
                    <Input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      required
                      min="1"
                      placeholder="60"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Ціна (грн)</Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                      min="0"
                      placeholder="100"
                    />
                  </FormGroup>
                  <FormGroup>
                    <Label>Макс. учасників</Label>
                    <Input
                      type="number"
                      value={formData.max_people}
                      onChange={(e) => setFormData({ ...formData, max_people: e.target.value })}
                      required
                      min="1"
                      placeholder="20"
                    />
                  </FormGroup>
                </FormRow>
                <FormGroup>
                  <Label>URL зображення</Label>
                  <Input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                  {formData.image_url && (
                    <ImagePreview>
                      <img
                        src={formData.image_url}
                        alt="Превью"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </ImagePreview>
                  )}
                </FormGroup>
                <FormActions>
                  <CancelButton type="button" onClick={handleCloseModal}>
                    Скасувати
                  </CancelButton>
                  <SubmitButton type="submit">
                    {editingExcursion ? 'Зберегти' : 'Створити'}
                  </SubmitButton>
                </FormActions>
              </Form>
            </ModalContent>
          </Modal>
        )}

        {/* Modal: Buy Ticket */}
        {showTicketModal && selectedExcursion && (
          <Modal>
            <ModalOverlay onClick={handleCloseTicketModal} />
            <ModalContent>
              <ModalHeader>
                <ModalTitle>Купівля квитка</ModalTitle>
                <CloseButton onClick={handleCloseTicketModal}>
                  <FiX />
                </CloseButton>
              </ModalHeader>
              <TicketInfo>
                <TicketExcursion>
                  <TicketIcon>M</TicketIcon>
                  <div>
                    <h3>{selectedExcursion.title}</h3>
                    <p>Ціна за особу: {selectedExcursion.price} грн</p>
                  </div>
                </TicketExcursion>
              </TicketInfo>
              <Form onSubmit={handleBuyTicket}>
                <FormGroup>
                  <Label>Дата відвідування</Label>
                  <DatePickerUa
                    selected={ticketData.excursion_date ? new Date(ticketData.excursion_date) : null}
                    onChange={(date) => {
                      const formatted = date ? date.toISOString().split('T')[0] : ''
                      setTicketData({ ...ticketData, excursion_date: formatted })
                    }}
                    minDate={new Date()}
                    placeholderText="Оберіть дату"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Кількість осіб</Label>
                  <Input
                    type="number"
                    value={ticketData.participants_count}
                    onChange={(e) => setTicketData({ ...ticketData, participants_count: e.target.value })}
                    required
                    min="1"
                    max={selectedExcursion.max_people}
                  />
                </FormGroup>
                <TotalPrice>
                  <span>До сплати:</span>
                  <strong>{totalPrice} грн</strong>
                </TotalPrice>
                <FormActions>
                  <CancelButton type="button" onClick={handleCloseTicketModal}>
                    Скасувати
                  </CancelButton>
                  <SubmitButton type="submit">
                    <FiCheck /> Підтвердити
                  </SubmitButton>
                </FormActions>
              </Form>
            </ModalContent>
          </Modal>
        )}
      </PageContainer>
    </Layout>
  )
}

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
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
const PageContainer = styled.div`
  margin: -40px 0 0;
`

const HeroSection = styled.div`
  position: relative;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  @media (max-width: 768px) {
    height: 300px;
  }
`

const HeroBackground = styled.div`
  position: absolute;
  top: -20%;
  left: 0;
  right: 0;
  bottom: -20%;
  background-image: url('https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=1920&q=80');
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
  background: ${props => props.theme.gradients.hero};
`

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  text-align: center;
  color: ${props => props.theme.colors.cream};
  padding: 0 24px;
`

const HeroLabel = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: ${props => props.theme.colors.gold};
`

const HeroTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 56px;
  font-weight: 700;
  margin: 16px 0;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);

  @media (max-width: 768px) {
    font-size: 36px;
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
  opacity: 0.9;
`

const ContentSection = styled.section`
  padding: 60px 0 100px;
  background: ${props => props.theme.colors.background};
`

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
`

const HeaderActions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 40px;
`

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  }

  svg {
    font-size: 18px;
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
  padding: 100px 20px;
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
  font-family: ${props => props.theme.fonts.display};
  font-size: 40px;
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
`

const EmptyTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 28px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 12px;
`

const EmptyText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.textSecondary};
`

const ExcursionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 30px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`

const ExcursionCard = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.lg};
  overflow: hidden;
  border: 1px solid ${props => props.theme.colors.border};
  position: relative;
  animation: ${fadeInUp} 0.6s ease-out;
  animation-delay: ${props => props.$delay || 0}s;
  animation-fill-mode: both;
  transition: all 0.4s ease;

  &:hover {
    transform: translateY(-8px);
    box-shadow: ${props => props.theme.shadows.elegant};
    border-color: ${props => props.theme.colors.gold};

    img {
      transform: scale(1.05);
    }
  }
`

const CardImage = styled.img`
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: transform 0.5s ease;
`

const WishlistButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  width: 44px;
  height: 44px;
  background: ${props => props.$active
    ? props.theme.colors.secondary
    : 'rgba(255, 255, 255, 0.9)'};
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.$active
    ? props.theme.colors.cream
    : props.theme.colors.secondary};
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  z-index: 10;

  &:hover {
    transform: scale(1.1);
    background: ${props => props.$active
      ? props.theme.colors.secondaryDark
      : props.theme.colors.secondary};
    color: ${props => props.theme.colors.cream};
  }

  svg {
    fill: ${props => props.$active ? 'currentColor' : 'none'};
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

const CardDetails = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding: 16px;
  background: ${props => props.theme.colors.backgroundDark};
  border-radius: ${props => props.theme.borderRadius.md};
`

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textSecondary};

  svg {
    color: ${props => props.theme.colors.gold};
    font-size: 16px;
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
  font-size: 26px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
`

const BuyButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }

  svg {
    font-size: 16px;
  }
`

const LoginHint = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
  font-style: italic;
`

const ManagerActions = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid ${props => props.theme.colors.border};
`

const ActionButton = styled.button`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;

  ${props => props.$type === 'edit' && `
    background: ${props.theme.colors.overlayGold};
    color: ${props.theme.colors.gold};

    &:hover {
      background: ${props.theme.colors.gold};
      color: ${props.theme.colors.primaryDark};
    }
  `}

  ${props => props.$type === 'delete' && `
    background: ${props.theme.colors.errorLight};
    color: ${props.theme.colors.error};

    &:hover {
      background: ${props.theme.colors.error};
      color: white;
    }
  `}
`

// Modal Styles
const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`

const ModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(26, 26, 26, 0.7);
  backdrop-filter: blur(4px);
`

const ModalContent = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xxl};
  width: 100%;
  max-width: 550px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  z-index: 1;
  animation: ${fadeInUp} 0.3s ease-out;
`

const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
`

const ModalTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const CloseButton = styled.button`
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  width: 40px;
  height: 40px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.border};
    color: ${props => props.theme.colors.text};
  }
`

const Form = styled.form`
  padding: 24px;
`

const FormGroup = styled.div`
  margin-bottom: 20px;
`

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`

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
  padding: 14px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
  }
`

const Textarea = styled.textarea`
  width: 100%;
  padding: 14px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  resize: vertical;
  min-height: 100px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
  }
`

const ImagePreview = styled.div`
  margin-top: 12px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid ${props => props.theme.colors.border};

  img {
    width: 100%;
    max-height: 200px;
    object-fit: cover;
    display: block;
  }
`

const Select = styled.select`
  width: 100%;
  padding: 14px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  background: ${props => props.theme.colors.surface};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
  }
`

const FormActions = styled.div`
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  margin-top: 24px;
`

const CancelButton = styled.button`
  padding: 14px 24px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  border: 1px solid ${props => props.theme.colors.border};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.border};
  }
`

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  font-weight: 600;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border: none;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  }
`

const TicketInfo = styled.div`
  padding: 24px;
  background: ${props => props.theme.colors.backgroundDark};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const TicketExcursion = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;

  h3 {
    font-family: ${props => props.theme.fonts.heading};
    font-size: 18px;
    color: ${props => props.theme.colors.text};
    margin: 0 0 4px;
  }

  p {
    font-family: ${props => props.theme.fonts.ui};
    font-size: 14px;
    color: ${props => props.theme.colors.gold};
    margin: 0;
  }
`

const TicketIcon = styled.div`
  width: 50px;
  height: 50px;
  background: ${props => props.theme.gradients.gold};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 20px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
`

const TotalPrice = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: ${props => props.theme.gradients.burgundy};
  border-radius: ${props => props.theme.borderRadius.md};
  color: ${props => props.theme.colors.cream};
  margin-top: 20px;

  span {
    font-family: ${props => props.theme.fonts.ui};
    font-size: 16px;
  }

  strong {
    font-family: ${props => props.theme.fonts.display};
    font-size: 28px;
  }
`

export default ExcursionsPage
