/**
 * Сторiнка новин - Timeline дизайн
 * Iнтерактивна часова шкала в бароковому стилi
 */

import React, { useState, useEffect, useRef } from 'react'
import styled, { keyframes, css } from 'styled-components'
import Layout from '../components/Layout'
import { newsAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import {
  FiPlus, FiEdit2, FiTrash2, FiCalendar, FiClock,
  FiChevronDown, FiX, FiSave, FiImage
} from 'react-icons/fi'

const NewsPage = () => {
  const { isManager, isAdmin } = useAuth()
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingNews, setEditingNews] = useState(null)
  const [formData, setFormData] = useState({ title: '', content: '', image_url: '' })
  const timelineRef = useRef(null)

  useEffect(() => {
    loadNews()
  }, [])

  const loadNews = async () => {
    try {
      setLoading(true)
      const response = await newsAPI.getAll()
      const sortedNews = response.data.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
      )
      setNews(sortedNews)

      // Встановлюємо поточний рiк за замовчуванням
      if (sortedNews.length > 0) {
        const years = [...new Set(sortedNews.map(n => new Date(n.created_at).getFullYear()))]
        setSelectedYear(years[0])
      }
    } catch (error) {
      console.error('Помилка завантаження новин:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingNews(null)
    setFormData({ title: '', content: '', image_url: '' })
    setShowModal(true)
  }

  const handleEdit = (item) => {
    setEditingNews(item)
    setFormData({
      title: item.title,
      content: item.content,
      image_url: item.image_url || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цю новину?')) return
    try {
      await newsAPI.delete(id)
      loadNews()
    } catch (error) {
      alert('Помилка видалення')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingNews) {
        await newsAPI.update(editingNews.id, formData)
      } else {
        await newsAPI.create(formData)
      }
      setShowModal(false)
      loadNews()
    } catch (error) {
      alert('Помилка збереження')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('uk-UA', { month: 'short' }),
      year: date.getFullYear(),
      full: date.toLocaleDateString('uk-UA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    }
  }

  // Групуємо новини по роках
  const groupedNews = news.reduce((acc, item) => {
    const year = new Date(item.created_at).getFullYear()
    if (!acc[year]) acc[year] = []
    acc[year].push(item)
    return acc
  }, {})

  const years = Object.keys(groupedNews).sort((a, b) => b - a)

  const filteredNews = selectedYear ? groupedNews[selectedYear] || [] : news

  return (
    <Layout>
      <PageWrapper>
        <HeroSection>
          <HeroOverlay />
          <HeroContent>
            <HeroBadge>
              <FiCalendar />
              <span>Хронiка подiй</span>
            </HeroBadge>
            <HeroTitle>Новини музею</HeroTitle>
            <HeroSubtitle>
              Слiдкуйте за останнiми подiями, виставками та культурними заходами
            </HeroSubtitle>
          </HeroContent>
          <ScrollIndicator>
            <FiChevronDown />
          </ScrollIndicator>
        </HeroSection>

        <ContentSection>
          <TimelineHeader>
            <YearSelector>
              <YearButton
                $active={!selectedYear}
                onClick={() => setSelectedYear(null)}
              >
                Всi
              </YearButton>
              {years.map(year => (
                <YearButton
                  key={year}
                  $active={selectedYear === parseInt(year)}
                  onClick={() => setSelectedYear(parseInt(year))}
                >
                  {year}
                </YearButton>
              ))}
            </YearSelector>

            {(isManager || isAdmin) && (
              <AddButton onClick={handleCreate}>
                <FiPlus />
                Додати новину
              </AddButton>
            )}
          </TimelineHeader>

          <TimelineContainer ref={timelineRef}>
            <TimelineLine />

            {filteredNews.map((item, index) => {
              const date = formatDate(item.created_at)
              const isExpanded = expandedId === item.id
              const isLeft = index % 2 === 0

              return (
                <TimelineItem key={item.id} $left={isLeft} $index={index}>
                  <TimelineDot $active={isExpanded}>
                    <DotInner />
                  </TimelineDot>

                  <TimelineCard
                    $expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    <CardDate>
                      <DateDay>{date.day}</DateDay>
                      <DateMonth>{date.month}</DateMonth>
                      <DateYear>{date.year}</DateYear>
                    </CardDate>

                    <CardContent>
                      <CardHeader>
                        <CardTitle>{item.title}</CardTitle>
                        {(isManager || isAdmin) && (
                          <CardActions onClick={e => e.stopPropagation()}>
                            <ActionBtn onClick={() => handleEdit(item)}>
                              <FiEdit2 />
                            </ActionBtn>
                            <ActionBtn $danger onClick={() => handleDelete(item.id)}>
                              <FiTrash2 />
                            </ActionBtn>
                          </CardActions>
                        )}
                      </CardHeader>

                      <CardPreview $expanded={isExpanded}>
                        {item.content}
                      </CardPreview>

                      {item.image_url && isExpanded && (
                        <CardImage src={item.image_url} alt={item.title} />
                      )}

                      <CardFooter>
                        <TimeStamp>
                          <FiClock />
                          {date.full}
                        </TimeStamp>
                        <ExpandHint>
                          {isExpanded ? 'Згорнути' : 'Детальнiше'}
                        </ExpandHint>
                      </CardFooter>
                    </CardContent>

                    <CardDecor />
                  </TimelineCard>

                  <TimelineConnector $left={isLeft} />
                </TimelineItem>
              )
            })}

            {filteredNews.length === 0 && !loading && (
              <EmptyState>
                <EmptyIcon><FiCalendar /></EmptyIcon>
                <EmptyTitle>Новин поки немає</EmptyTitle>
                <EmptyText>Слiдкуйте за оновленнями</EmptyText>
              </EmptyState>
            )}
          </TimelineContainer>
        </ContentSection>

        {/* Modal */}
        {showModal && (
          <ModalOverlay onClick={() => setShowModal(false)}>
            <ModalContent onClick={e => e.stopPropagation()}>
              <ModalHeader>
                <ModalTitle>
                  {editingNews ? 'Редагувати новину' : 'Нова новина'}
                </ModalTitle>
                <CloseButton onClick={() => setShowModal(false)}>
                  <FiX />
                </CloseButton>
              </ModalHeader>

              <ModalForm onSubmit={handleSubmit}>
                <FormGroup>
                  <Label>Заголовок</Label>
                  <Input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder="Введiть заголовок новини"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Змiст</Label>
                  <Textarea
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    required
                    placeholder="Опишiть подiю..."
                    rows={6}
                  />
                </FormGroup>

                <FormGroup>
                  <Label>
                    <FiImage /> URL зображення (необов'язково)
                  </Label>
                  <Input
                    type="url"
                    value={formData.image_url}
                    onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://..."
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

                <ModalActions>
                  <CancelButton type="button" onClick={() => setShowModal(false)}>
                    Скасувати
                  </CancelButton>
                  <SubmitButton type="submit">
                    <FiSave />
                    {editingNews ? 'Зберегти' : 'Створити'}
                  </SubmitButton>
                </ModalActions>
              </ModalForm>
            </ModalContent>
          </ModalOverlay>
        )}
      </PageWrapper>
    </Layout>
  )
}

// Animations
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
`

const slideIn = keyframes`
  from { opacity: 0; transform: translateX(-20px); }
  to { opacity: 1; transform: translateX(0); }
`

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
`

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(8px); }
`

// Styled Components
const PageWrapper = styled.div`
  min-height: 100vh;
`

const HeroSection = styled.section`
  position: relative;
  height: 50vh;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: url('https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=1920&q=80') center/cover;
  overflow: hidden;
`

const HeroOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: ${props => props.theme.gradients.hero};
`

const HeroContent = styled.div`
  position: relative;
  text-align: center;
  color: ${props => props.theme.colors.cream};
  padding: 0 24px;
  animation: ${fadeIn} 0.8s ease-out;
`

const HeroBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: rgba(212, 175, 55, 0.15);
  border: 1px solid ${props => props.theme.colors.gold}50;
  border-radius: 30px;
  margin-bottom: 24px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  text-transform: uppercase;
  letter-spacing: 2px;

  svg {
    font-size: 16px;
  }
`

const HeroTitle = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: clamp(36px, 6vw, 64px);
  font-weight: 700;
  margin: 0 0 16px;
  text-shadow: 2px 2px 20px rgba(0,0,0,0.3);
`

const HeroSubtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  max-width: 600px;
  margin: 0 auto;
  opacity: 0.9;
  line-height: 1.6;
`

const ScrollIndicator = styled.div`
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  color: ${props => props.theme.colors.gold};
  font-size: 28px;
  animation: ${bounce} 2s infinite;
  opacity: 0.7;
`

const ContentSection = styled.section`
  max-width: 1200px;
  margin: 0 auto;
  padding: 60px 24px 100px;
`

const TimelineHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 60px;
`

const YearSelector = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`

const YearButton = styled.button`
  padding: 10px 20px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.display};
  font-size: 15px;
  font-weight: 600;
  transition: all 0.3s ease;

  ${props => props.$active ? `
    background: ${props.theme.gradients.gold};
    color: ${props.theme.colors.primaryDark};
    box-shadow: ${props.theme.shadows.gold};
  ` : `
    background: ${props.theme.colors.surface};
    color: ${props.theme.colors.textSecondary};
    border: 1px solid ${props.theme.colors.border};

    &:hover {
      border-color: ${props.theme.colors.gold};
      color: ${props.theme.colors.gold};
    }
  `}
`

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`

const TimelineContainer = styled.div`
  position: relative;
  padding: 20px 0;
`

const TimelineLine = styled.div`
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(
    180deg,
    ${props => props.theme.colors.gold} 0%,
    ${props => props.theme.colors.secondary} 50%,
    ${props => props.theme.colors.gold} 100%
  );
  transform: translateX(-50%);

  @media (max-width: 900px) {
    left: 30px;
  }
`

const TimelineItem = styled.div`
  position: relative;
  display: flex;
  justify-content: ${props => props.$left ? 'flex-start' : 'flex-end'};
  padding: ${props => props.$left ? '0 55% 0 0' : '0 0 0 55%'};
  margin-bottom: 60px;
  animation: ${fadeIn} 0.6s ease-out;
  animation-delay: ${props => props.$index * 0.1}s;
  animation-fill-mode: both;

  @media (max-width: 900px) {
    padding: 0 0 0 70px;
    justify-content: flex-start;
  }
`

const TimelineDot = styled.div`
  position: absolute;
  left: 50%;
  top: 30px;
  width: 24px;
  height: 24px;
  background: ${props => props.theme.colors.surface};
  border: 3px solid ${props => props.$active ? props.theme.colors.gold : props.theme.colors.secondary};
  border-radius: 50%;
  transform: translateX(-50%);
  z-index: 2;
  transition: all 0.3s ease;

  ${props => props.$active && css`
    animation: ${pulse} 1.5s infinite;
  `}

  @media (max-width: 900px) {
    left: 30px;
  }
`

const DotInner = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  background: ${props => props.theme.colors.gold};
  border-radius: 50%;
`

const TimelineConnector = styled.div`
  position: absolute;
  top: 40px;
  ${props => props.$left ? 'left: calc(50% + 12px);' : 'right: calc(50% + 12px);'}
  width: calc(5% - 12px);
  height: 2px;
  background: ${props => props.theme.colors.border};

  @media (max-width: 900px) {
    left: 42px;
    width: 28px;
  }
`

const TimelineCard = styled.div`
  position: relative;
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.$expanded ? props.theme.colors.borderGold : props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 0;
  width: 100%;
  cursor: pointer;
  transition: all 0.4s ease;
  overflow: hidden;
  display: flex;

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${props => props.theme.shadows.lg};
    border-color: ${props => props.theme.colors.gold};
  }

  @media (max-width: 600px) {
    flex-direction: column;
  }
`

const CardDecor = styled.div`
  position: absolute;
  top: -50px;
  right: -50px;
  width: 100px;
  height: 100px;
  background: radial-gradient(circle, ${props => props.theme.colors.gold}08, transparent 70%);
  pointer-events: none;
`

const CardDate = styled.div`
  flex-shrink: 0;
  width: 90px;
  padding: 24px 16px;
  background: ${props => props.theme.gradients.burgundy};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;

  @media (max-width: 600px) {
    width: 100%;
    flex-direction: row;
    gap: 12px;
    padding: 16px;
  }
`

const DateDay = styled.div`
  font-family: ${props => props.theme.fonts.display};
  font-size: 36px;
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
  line-height: 1;

  @media (max-width: 600px) {
    font-size: 28px;
  }
`

const DateMonth = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.cream};
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-top: 4px;
`

const DateYear = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: rgba(255,255,255,0.6);
  margin-top: 4px;
`

const CardContent = styled.div`
  flex: 1;
  padding: 24px;
  min-width: 0;
`

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
`

const CardTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
  line-height: 1.4;
`

const CardActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`

const ActionBtn = styled.button`
  width: 32px;
  height: 32px;
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.$danger ? props.theme.colors.error : props.theme.colors.textSecondary};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.$danger ? props.theme.colors.error : props.theme.colors.gold};
    color: ${props => props.$danger ? '#fff' : props.theme.colors.primaryDark};
  }
`

const CardPreview = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.textSecondary};
  line-height: 1.7;
  margin: 0 0 16px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: ${props => props.$expanded ? 'unset' : 3};
  -webkit-box-orient: vertical;
  white-space: pre-wrap;
`

const CardImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 16px;
`

const CardFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`

const TimeStamp = styled.div`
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

const ExpandHint = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  font-weight: 600;
  color: ${props => props.theme.colors.secondary};
`

const EmptyState = styled.div`
  text-align: center;
  padding: 80px 20px;
`

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: ${props => props.theme.colors.gold};
`

const EmptyTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0 0 8px;
`

const EmptyText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  color: ${props => props.theme.colors.textMuted};
`

// Modal
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  animation: ${fadeIn} 0.2s ease-out;
`

const ModalContent = styled.div`
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: ${slideIn} 0.3s ease-out;
`

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const ModalTitle = styled.h2`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  color: ${props => props.theme.colors.text};
  margin: 0;
`

const CloseButton = styled.button`
  width: 40px;
  height: 40px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.textSecondary};
  font-size: 20px;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.error};
    color: white;
  }
`

const ModalForm = styled.form`
  padding: 24px;
`

const FormGroup = styled.div`
  margin-bottom: 20px;
`

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  margin-bottom: 8px;

  svg {
    color: ${props => props.theme.colors.gold};
  }
`

const Input = styled.input`
  width: 100%;
  padding: 14px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 15px;
  background: ${props => props.theme.colors.backgroundDark};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    background: ${props => props.theme.colors.surface};
  }
`

const Textarea = styled.textarea`
  width: 100%;
  padding: 14px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  background: ${props => props.theme.colors.backgroundDark};
  resize: vertical;
  min-height: 120px;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    background: ${props => props.theme.colors.surface};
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

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 32px;
`

const CancelButton = styled.button`
  padding: 12px 24px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  color: ${props => props.theme.colors.textSecondary};
  background: transparent;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.error};
    color: ${props => props.theme.colors.error};
  }
`

const SubmitButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.gold};
  }
`

export default NewsPage
