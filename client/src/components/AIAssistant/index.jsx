/**
 * AI-асистент музею
 * Плаваюча кнопка з чат-панеллю
 */

import React, { useState, useEffect, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import { FiMessageCircle, FiX, FiSend, FiClock, FiMapPin, FiDollarSign, FiNavigation } from 'react-icons/fi'
import { aiAPI } from '../../utils/api'

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const messagesEndRef = useRef(null)

  const quickQuestions = [
    { text: 'Як працює музей?', icon: <FiClock /> },
    { text: 'Скільки коштують квитки?', icon: <FiDollarSign /> },
    { text: 'Які екскурсії є?', icon: <FiMapPin /> },
    { text: 'Як дістатися?', icon: <FiNavigation /> },
  ]

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Додаємо привітальне повідомлення
      setMessages([{
        role: 'assistant',
        content: 'Вітаю! Я віртуальний асистент музею. Чим можу допомогти?',
        timestamp: new Date().toISOString()
      }])
    }
  }, [isOpen])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async (text = inputValue) => {
    if (!text.trim() || isLoading) return

    const userMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await aiAPI.chat(text.trim(), sessionId)

      if (response.data.session_id) {
        setSessionId(response.data.session_id)
      }

      const assistantMessage = {
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date().toISOString(),
        provider: response.data.provider
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('AI chat error:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Вибачте, сталася помилка. Спробуйте пізніше або зверніться до менеджера через чат.',
        timestamp: new Date().toISOString(),
        isError: true
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickQuestion = (question) => {
    handleSend(question)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* Плаваюча кнопка */}
      <FloatingButton onClick={() => setIsOpen(!isOpen)} $isOpen={isOpen}>
        {isOpen ? <FiX /> : <FiMessageCircle />}
        {!isOpen && <ButtonPulse />}
      </FloatingButton>

      {/* Чат-панель */}
      <ChatPanel $isOpen={isOpen}>
        <ChatHeader>
          <HeaderContent>
            <HeaderIcon>M</HeaderIcon>
            <HeaderText>
              <HeaderTitle>Асистент музею</HeaderTitle>
              <HeaderStatus>
                <StatusDot />
                Онлайн
              </HeaderStatus>
            </HeaderText>
          </HeaderContent>
          <CloseButton onClick={() => setIsOpen(false)}>
            <FiX />
          </CloseButton>
        </ChatHeader>

        <MessagesContainer>
          {messages.map((msg, index) => (
            <Message key={index} $role={msg.role} $isError={msg.isError}>
              {msg.role === 'assistant' && (
                <MessageAvatar>M</MessageAvatar>
              )}
              <MessageContent $role={msg.role}>
                <MessageText>{msg.content}</MessageText>
                <MessageTime>
                  {new Date(msg.timestamp).toLocaleTimeString('uk-UA', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </MessageTime>
              </MessageContent>
            </Message>
          ))}

          {isLoading && (
            <Message $role="assistant">
              <MessageAvatar>M</MessageAvatar>
              <MessageContent $role="assistant">
                <TypingIndicator>
                  <TypingDot />
                  <TypingDot />
                  <TypingDot />
                </TypingIndicator>
              </MessageContent>
            </Message>
          )}

          <div ref={messagesEndRef} />
        </MessagesContainer>

        {messages.length <= 1 && (
          <QuickQuestions>
            {quickQuestions.map((q, index) => (
              <QuickButton key={index} onClick={() => handleQuickQuestion(q.text)}>
                {q.icon}
                <span>{q.text}</span>
              </QuickButton>
            ))}
          </QuickQuestions>
        )}

        <InputContainer>
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Напишіть повідомлення..."
            disabled={isLoading}
          />
          <SendButton onClick={() => handleSend()} disabled={!inputValue.trim() || isLoading}>
            <FiSend />
          </SendButton>
        </InputContainer>
      </ChatPanel>
    </>
  )
}

// Animations
const pulse = keyframes`
  0% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.5);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
`

const bounce = keyframes`
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-4px);
  }
`

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`

// Styled Components
const FloatingButton = styled.button`
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: ${props => props.$isOpen
    ? props.theme.colors.primary
    : props.theme.gradients.gold};
  color: ${props => props.$isOpen
    ? props.theme.colors.cream
    : props.theme.colors.primaryDark};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: ${props => props.theme.shadows.lg};
  transition: all 0.3s ease;
  z-index: 1001;

  &:hover {
    transform: scale(1.1);
    box-shadow: ${props => props.theme.shadows.gold};
  }

  svg {
    transition: transform 0.3s ease;
  }

  &:hover svg {
    transform: ${props => props.$isOpen ? 'rotate(90deg)' : 'scale(1.1)'};
  }
`

const ButtonPulse = styled.span`
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: ${props => props.theme.colors.gold};
  animation: ${pulse} 2s ease-in-out infinite;
  z-index: -1;
`

const ChatPanel = styled.div`
  position: fixed;
  bottom: 100px;
  right: 24px;
  width: 380px;
  max-width: calc(100vw - 48px);
  height: 550px;
  max-height: calc(100vh - 150px);
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  box-shadow: ${props => props.theme.shadows.xxl};
  display: flex;
  flex-direction: column;
  z-index: 1000;
  opacity: ${props => props.$isOpen ? 1 : 0};
  visibility: ${props => props.$isOpen ? 'visible' : 'hidden'};
  transform: ${props => props.$isOpen ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)'};
  transition: all 0.3s ease;
  border: 1px solid ${props => props.theme.colors.borderGold};
  overflow: hidden;

  @media (max-width: 480px) {
    bottom: 80px;
    right: 12px;
    width: calc(100vw - 24px);
    height: calc(100vh - 120px);
  }
`

const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
`

const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const HeaderIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.gradients.gold};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 18px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
`

const HeaderText = styled.div``

const HeaderTitle = styled.h3`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 2px;
`

const HeaderStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  opacity: 0.9;
`

const StatusDot = styled.span`
  width: 8px;
  height: 8px;
  background: #4ade80;
  border-radius: 50%;
`

const CloseButton = styled.button`
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: ${props => props.theme.colors.cream};
  width: 32px;
  height: 32px;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: ${props => props.theme.colors.backgroundDark};
`

const Message = styled.div`
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: ${props => props.$role === 'user' ? 'flex-end' : 'flex-start'};
  animation: ${slideIn} 0.3s ease-out;
`

const MessageAvatar = styled.div`
  width: 32px;
  height: 32px;
  background: ${props => props.theme.gradients.gold};
  border-radius: ${props => props.theme.borderRadius.sm};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 14px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
  flex-shrink: 0;
`

const MessageContent = styled.div`
  max-width: 75%;
  padding: 12px 16px;
  border-radius: ${props => props.$role === 'user'
    ? `${props.theme.borderRadius.lg} ${props.theme.borderRadius.lg} 4px ${props.theme.borderRadius.lg}`
    : `${props.theme.borderRadius.lg} ${props.theme.borderRadius.lg} ${props.theme.borderRadius.lg} 4px`};
  background: ${props => props.$role === 'user'
    ? props.theme.gradients.burgundy
    : props.theme.colors.surface};
  color: ${props => props.$role === 'user'
    ? props.theme.colors.cream
    : props.theme.colors.text};
  box-shadow: ${props => props.theme.shadows.sm};
`

const MessageText = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  white-space: pre-wrap;
`

const MessageTime = styled.span`
  display: block;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 10px;
  opacity: 0.6;
  margin-top: 6px;
  text-align: right;
`

const TypingIndicator = styled.div`
  display: flex;
  gap: 4px;
  padding: 8px 0;
`

const TypingDot = styled.span`
  width: 8px;
  height: 8px;
  background: ${props => props.theme.colors.gold};
  border-radius: 50%;
  animation: ${bounce} 1.4s ease-in-out infinite;

  &:nth-child(2) {
    animation-delay: 0.2s;
  }

  &:nth-child(3) {
    animation-delay: 0.4s;
  }
`

const QuickQuestions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 20px;
  background: ${props => props.theme.colors.surface};
  border-top: 1px solid ${props => props.theme.colors.border};
`

const QuickButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: ${props => props.theme.colors.backgroundDark};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 12px;
  color: ${props => props.theme.colors.textSecondary};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.gold};
    color: ${props => props.theme.colors.gold};
    background: ${props => props.theme.colors.overlayGold};
  }

  svg {
    font-size: 14px;
  }
`

const InputContainer = styled.div`
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  background: ${props => props.theme.colors.surface};
  border-top: 1px solid ${props => props.theme.colors.border};
`

const Input = styled.input`
  flex: 1;
  padding: 12px 16px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  background: ${props => props.theme.colors.backgroundDark};
  color: ${props => props.theme.colors.text};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.overlayGold};
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
  }

  &:disabled {
    opacity: 0.6;
  }
`

const SendButton = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    transform: scale(1.05);
    box-shadow: ${props => props.theme.shadows.gold};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

export default AIAssistant
