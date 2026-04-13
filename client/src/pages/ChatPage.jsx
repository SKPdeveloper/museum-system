/**
 * Сторінка чату з менеджером - бароковий дизайн
 */

import React, { useState, useEffect, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import Layout from '../components/Layout'
import { chatAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { FiSend, FiUser, FiMessageSquare, FiTrash2, FiUsers } from 'react-icons/fi'

const ChatPage = () => {
  const { user, isManager, isClient } = useAuth()
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [availableUsers, setAvailableUsers] = useState([])
  const messagesEndRef = useRef(null)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isManager) {
      loadClients()
    } else if (isClient) {
      loadManagers()
    }
  }, [isManager, isClient])

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation)
      const interval = setInterval(() => {
        loadMessages(selectedConversation, true)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [selectedConversation])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadClients = async () => {
    try {
      const response = await chatAPI.getClients()
      setAvailableUsers(response.data)
    } catch (error) {
      console.error('Помилка завантаження клієнтів:', error)
    }
  }

  const loadManagers = async () => {
    try {
      const response = await chatAPI.getManagers()
      setAvailableUsers(response.data)
    } catch (error) {
      console.error('Помилка завантаження менеджерів:', error)
    }
  }

  const loadMessages = async (userId, showNotification = false) => {
    try {
      const response = await chatAPI.getMessages(userId)
      const newMessages = response.data

      if (showNotification && messages.length > 0 && newMessages.length > messages.length) {
        const latestMessage = newMessages[newMessages.length - 1]
        if (latestMessage.sender_id !== user.id) {
          const sender = availableUsers.find(u => u.id === latestMessage.sender_id)
          if (sender && selectedConversation === userId) {
            showToast(`${sender.username}: ${latestMessage.content.substring(0, 50)}...`)
          }
        }
      }

      setMessages(newMessages)
    } catch (error) {
      console.error('Помилка завантаження повідомлень:', error)
    }
  }

  const showToast = (message) => {
    const toast = document.createElement('div')
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #722F37, #5A252C);
      color: white;
      padding: 15px 20px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(114, 47, 55, 0.4);
      z-index: 10000;
      max-width: 300px;
      font-family: 'Source Sans 3', sans-serif;
      border-left: 4px solid #D4AF37;
      animation: slideIn 0.3s ease;
    `
    toast.textContent = message
    document.body.appendChild(toast)

    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease'
      setTimeout(() => toast.remove(), 300)
    }, 3000)
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation) return

    try {
      await chatAPI.sendMessage({
        receiver_id: selectedConversation,
        content: newMessage,
      })
      setNewMessage('')
      loadMessages(selectedConversation)
    } catch (error) {
      console.error('Помилка відправки повідомлення:', error)
    }
  }

  const handleDeleteConversation = async (userId) => {
    if (!window.confirm('Видалити всю переписку з цим користувачем?')) return

    try {
      await chatAPI.deleteConversation(userId)
      setSelectedConversation(null)
      setMessages([])
      if (isManager) {
        loadClients()
      }
    } catch (error) {
      console.error('Помилка видалення переписки:', error)
      alert('Не вдалося видалити переписку')
    }
  }

  const selectedUser = availableUsers.find(u => u.id === selectedConversation)

  return (
    <Layout>
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }
      `}</style>
      <PageWrapper>
        <ParallaxBackground style={{ transform: `translateY(${scrollY * 0.3}px)` }}>
          <BackgroundImage />
          <Overlay />
          <GoldPattern />
        </ParallaxBackground>

        <Container>
          <Header>
            <HeaderIcon><FiMessageSquare /></HeaderIcon>
            <Title>Чат</Title>
            <GoldLine />
            <Subtitle>Зв'яжіться з нашою командою</Subtitle>
          </Header>

          <ChatContainer>
            <Sidebar>
              <SidebarHeader>
                <FiUsers size={20} />
                {isManager ? 'Клієнти' : 'Менеджери'}
              </SidebarHeader>
              <UserList>
                {availableUsers.length === 0 ? (
                  <EmptyUsers>
                    <FiUser size={32} />
                    <span>Немає доступних користувачів</span>
                  </EmptyUsers>
                ) : (
                  availableUsers.map((availableUser) => (
                    <UserItem
                      key={availableUser.id}
                      $active={selectedConversation === availableUser.id}
                    >
                      <UserAvatar
                        $active={selectedConversation === availableUser.id}
                        onClick={() => setSelectedConversation(availableUser.id)}
                      >
                        {availableUser.username[0].toUpperCase()}
                      </UserAvatar>
                      <UserInfo onClick={() => setSelectedConversation(availableUser.id)}>
                        <UserName>{availableUser.username}</UserName>
                        <UserRole>{availableUser.role === 'manager' ? 'Менеджер' : 'Клієнт'}</UserRole>
                      </UserInfo>
                      {isManager && (
                        <DeleteButton onClick={() => handleDeleteConversation(availableUser.id)}>
                          <FiTrash2 />
                        </DeleteButton>
                      )}
                    </UserItem>
                  ))
                )}
              </UserList>
            </Sidebar>

            <ChatArea>
              {selectedConversation ? (
                <>
                  <ChatHeader>
                    <ChatUserAvatar>
                      {selectedUser?.username[0].toUpperCase()}
                    </ChatUserAvatar>
                    <ChatUserInfo>
                      <ChatUserName>{selectedUser?.username}</ChatUserName>
                      <ChatUserRole>
                        {selectedUser?.role === 'manager' ? 'Менеджер музею' : 'Клієнт'}
                      </ChatUserRole>
                    </ChatUserInfo>
                  </ChatHeader>

                  <MessagesContainer>
                    {messages.length === 0 ? (
                      <EmptyState>
                        <EmptyIcon><FiMessageSquare /></EmptyIcon>
                        <EmptyText>Почніть розмову</EmptyText>
                        <EmptyHint>Напишіть перше повідомлення</EmptyHint>
                      </EmptyState>
                    ) : (
                      messages.map((message) => (
                        <MessageBubble
                          key={message.id}
                          $isMine={message.sender_id === user.id}
                        >
                          <MessageContent $isMine={message.sender_id === user.id}>
                            {message.content}
                          </MessageContent>
                          <MessageTime $isMine={message.sender_id === user.id}>
                            {new Date(message.created_at).toLocaleTimeString('uk-UA', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </MessageTime>
                        </MessageBubble>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </MessagesContainer>

                  <InputContainer onSubmit={handleSendMessage}>
                    <MessageInput
                      type="text"
                      placeholder="Введіть повідомлення..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <SendButton type="submit">
                      <FiSend size={20} />
                    </SendButton>
                  </InputContainer>
                </>
              ) : (
                <SelectConversation>
                  <SelectIcon><FiMessageSquare /></SelectIcon>
                  <SelectText>Оберіть розмову</SelectText>
                  <SelectHint>Виберіть користувача зі списку ліворуч</SelectHint>
                </SelectConversation>
              )}
            </ChatArea>
          </ChatContainer>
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
  background-image: url('https://images.unsplash.com/photo-1577705998148-6da4f3963bc8?w=1920&q=80');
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
    rgba(26, 26, 26, 0.92) 0%,
    rgba(114, 47, 55, 0.88) 50%,
    rgba(44, 44, 44, 0.92) 100%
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
`

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;
  color: white;
  animation: ${fadeIn} 0.6s ease-out;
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
  margin: 0 auto 20px;
  font-size: 28px;
  color: ${props => props.theme.colors.gold};
`

const Title = styled.h1`
  font-family: ${props => props.theme.fonts.display};
  font-size: 48px;
  margin-bottom: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
`

const GoldLine = styled.div`
  width: 80px;
  height: 3px;
  background: ${props => props.theme.gradients.gold};
  margin: 0 auto 16px;
  border-radius: 2px;
`

const Subtitle = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 18px;
  opacity: 0.9;
  font-style: italic;
`

const ChatContainer = styled.div`
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 0;
  background: ${props => props.theme.colors.surface};
  border-radius: ${props => props.theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(212, 175, 55, 0.2);
  height: 650px;
  animation: ${fadeIn} 0.6s ease-out 0.2s both;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    height: auto;
  }
`

const Sidebar = styled.div`
  background: ${props => props.theme.colors.backgroundDark};
  border-right: 1px solid ${props => props.theme.colors.border};
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.gold};
    border-radius: 10px;
  }
`

const SidebarHeader = styled.div`
  padding: 20px;
  background: ${props => props.theme.gradients.burgundy};
  color: ${props => props.theme.colors.cream};
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 2px solid ${props => props.theme.colors.gold};
`

const UserList = styled.div`
  padding: 12px;
`

const EmptyUsers = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: ${props => props.theme.colors.textMuted};
  gap: 12px;
  text-align: center;
  font-family: ${props => props.theme.fonts.body};
  font-size: 14px;
`

const UserItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.3s ease;
  background: ${props => props.$active ? props.theme.colors.overlayGold : 'transparent'};
  border: 1px solid ${props => props.$active ? props.theme.colors.gold : 'transparent'};
  margin-bottom: 8px;
  position: relative;

  &:hover {
    background: ${props => props.$active ? props.theme.colors.overlayGold : 'rgba(212, 175, 55, 0.05)'};
  }
`

const UserAvatar = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: ${props => props.$active ? props.theme.gradients.gold : props.theme.colors.primary};
  color: ${props => props.$active ? props.theme.colors.primaryDark : props.theme.colors.cream};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-weight: 600;
  font-size: 18px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.3s;
`

const UserInfo = styled.div`
  flex: 1;
  cursor: pointer;
`

const DeleteButton = styled.button`
  background: rgba(198, 40, 40, 0.1);
  color: ${props => props.theme.colors.error};
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background: ${props => props.theme.colors.error};
    color: white;
  }
`

const UserName = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-weight: 600;
  font-size: 14px;
  color: ${props => props.theme.colors.text};
  margin-bottom: 2px;
`

const UserRole = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 12px;
  color: ${props => props.theme.colors.textMuted};
`

const ChatArea = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: ${props => props.theme.colors.surface};
`

const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 24px;
  background: ${props => props.theme.colors.surface};
  border-bottom: 1px solid ${props => props.theme.colors.border};
`

const ChatUserAvatar = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-weight: 600;
  font-size: 20px;
`

const ChatUserInfo = styled.div``

const ChatUserName = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-weight: 600;
  font-size: 17px;
  color: ${props => props.theme.colors.text};
`

const ChatUserRole = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 13px;
  color: ${props => props.theme.colors.gold};
`

const MessagesContainer = styled.div`
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: ${props => props.theme.colors.background};

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.gold};
    border-radius: 10px;
  }
`

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
`

const EmptyIcon = styled.div`
  width: 80px;
  height: 80px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: ${props => props.theme.colors.gold};
`

const EmptyText = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 20px;
  color: ${props => props.theme.colors.text};
`

const EmptyHint = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
`

const MessageBubble = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${props => props.$isMine ? 'flex-end' : 'flex-start'};
  gap: 4px;
`

const MessageContent = styled.div`
  padding: 14px 18px;
  border-radius: ${props => props.$isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px'};
  background: ${props => props.$isMine
    ? props.theme.gradients.burgundy
    : props.theme.colors.surface};
  color: ${props => props.$isMine ? props.theme.colors.cream : props.theme.colors.text};
  max-width: 70%;
  word-wrap: break-word;
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.5;
  box-shadow: ${props => props.$isMine
    ? '0 2px 10px rgba(114, 47, 55, 0.2)'
    : props.theme.shadows.sm};
  border: ${props => props.$isMine ? 'none' : `1px solid ${props.theme.colors.border}`};
`

const MessageTime = styled.div`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 11px;
  color: ${props => props.theme.colors.textMuted};
  padding: 0 8px;
`

const InputContainer = styled.form`
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  background: ${props => props.theme.colors.surface};
  border-top: 1px solid ${props => props.theme.colors.border};
`

const MessageInput = styled.input`
  flex: 1;
  padding: 14px 20px;
  border: 2px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.full};
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
  background: white;

  &:focus {
    border-color: ${props => props.theme.colors.gold};
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.15);
  }

  &::placeholder {
    color: ${props => props.theme.colors.textMuted};
    font-style: italic;
  }
`

const SendButton = styled.button`
  padding: 14px 24px;
  background: ${props => props.theme.gradients.gold};
  color: ${props => props.theme.colors.primaryDark};
  border: none;
  border-radius: ${props => props.theme.borderRadius.full};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${props => props.theme.shadows.gold};

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 6px 20px rgba(212, 175, 55, 0.4);
  }
`

const SelectConversation = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  background: ${props => props.theme.colors.background};
`

const SelectIcon = styled.div`
  width: 100px;
  height: 100px;
  background: ${props => props.theme.colors.overlayGold};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: ${props => props.theme.colors.gold};
`

const SelectText = styled.div`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 24px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`

const SelectHint = styled.div`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  color: ${props => props.theme.colors.textMuted};
`

export default ChatPage
