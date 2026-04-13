/**
 * Основний макет додатку
 * Стиль: Baroque Luxury
 */

import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../context/AuthContext'
import {
  FiLogOut,
  FiUser,
  FiHome,
  FiFileText,
  FiMapPin,
  FiStar,
  FiCreditCard,
  FiMessageSquare,
  FiBarChart2,
  FiHeart,
  FiBell,
  FiMenu,
  FiX
} from 'react-icons/fi'

const Layout = ({ children }) => {
  const { user, logout, isAuthenticated, isManager, isAdmin, isClient } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <LayoutWrapper>
      <Header $scrolled={scrolled}>
        <HeaderContainer>
          <LogoSection>
            <Logo to="/">
              <LogoIcon>M</LogoIcon>
              <LogoText>
                <LogoMain>Художній музей</LogoMain>
                <LogoSub>сучасного мистецтва</LogoSub>
              </LogoText>
            </Logo>
          </LogoSection>

          <MobileMenuButton onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </MobileMenuButton>

          <Nav $open={mobileMenuOpen}>
            <NavLink to="/" $active={isActive('/')}>
              <FiHome />
              <span>Головна</span>
            </NavLink>
            <NavLink to="/news" $active={isActive('/news')}>
              <FiFileText />
              <span>Новини</span>
            </NavLink>
            <NavLink to="/excursions" $active={isActive('/excursions')}>
              <FiMapPin />
              <span>Екскурсії</span>
            </NavLink>

            {isAuthenticated && (
              <>
                <NavLink to="/reviews" $active={isActive('/reviews')}>
                  <FiStar />
                  <span>Відгуки</span>
                </NavLink>
                {isClient && (
                  <>
                    <NavLink to="/tickets" $active={isActive('/tickets')}>
                      <FiCreditCard />
                      <span>Квитки</span>
                    </NavLink>
                    <NavLink to="/wishlist" $active={isActive('/wishlist')}>
                      <FiHeart />
                      <span>Обране</span>
                    </NavLink>
                  </>
                )}
                <NavLink to="/chat" $active={isActive('/chat')}>
                  <FiMessageSquare />
                  <span>Чат</span>
                </NavLink>
              </>
            )}

            {isManager && (
              <NavLink to="/manager" $active={isActive('/manager')}>
                <FiBarChart2 />
                <span>Панель</span>
              </NavLink>
            )}

            {isAdmin && (
              <NavLink to="/admin" $active={isActive('/admin')} $admin>
                <FiBarChart2 />
                <span>Адмін</span>
              </NavLink>
            )}
          </Nav>

          <UserSection>
            {isAuthenticated ? (
              <>
                {isClient && (
                  <NotificationButton>
                    <FiBell />
                    <NotificationBadge>3</NotificationBadge>
                  </NotificationButton>
                )}
                <UserInfo to="/profile">
                  <UserAvatar>
                    {user?.username?.charAt(0).toUpperCase()}
                  </UserAvatar>
                  <UserDetails>
                    <UserName>{user?.username}</UserName>
                    <UserRole $role={user?.role}>
                      {user?.role === 'admin' ? 'Адмін' : user?.role === 'manager' ? 'Менеджер' : user?.role === 'client' ? 'Клієнт' : 'Гість'}
                    </UserRole>
                  </UserDetails>
                </UserInfo>
                <LogoutButton onClick={handleLogout}>
                  <FiLogOut />
                </LogoutButton>
              </>
            ) : (
              <AuthButtons>
                <LoginLink to="/login">Вхід</LoginLink>
                <RegisterLink to="/register">Реєстрація</RegisterLink>
              </AuthButtons>
            )}
          </UserSection>
        </HeaderContainer>
      </Header>

      <Main>{children}</Main>

      <Footer>
        <FooterContent>
          <FooterMain>
            <FooterBrand>
              <FooterLogo>
                <LogoIcon>M</LogoIcon>
                <span>Художній музей</span>
              </FooterLogo>
              <FooterDescription>
                Скарбниця українського народного мистецтва.
                Понад 5000 експонатів традиційної культури.
              </FooterDescription>
            </FooterBrand>

            <FooterLinks>
              <FooterColumn>
                <FooterTitle>Навігація</FooterTitle>
                <FooterLink to="/">Головна</FooterLink>
                <FooterLink to="/excursions">Екскурсії</FooterLink>
                <FooterLink to="/news">Новини</FooterLink>
                <FooterLink to="/about">Про музей</FooterLink>
              </FooterColumn>

              <FooterColumn>
                <FooterTitle>Контакти</FooterTitle>
                <FooterText>вул. Степана Бандери, 16</FooterText>
                <FooterText>Днiпро, 49000</FooterText>
                <FooterText>+38 (056) 745-24-17</FooterText>
                <FooterText>info@museum.ua</FooterText>
              </FooterColumn>

              <FooterColumn>
                <FooterTitle>Графік роботи</FooterTitle>
                <FooterText>Вт-Нд: 10:00 - 18:00</FooterText>
                <FooterText>Пн: Вихідний</FooterText>
                <FooterText>Каса до 17:30</FooterText>
              </FooterColumn>
            </FooterLinks>
          </FooterMain>

          <FooterDivider />

          <FooterBottom>
            <Copyright>2025 Художній музей сучасного мистецтва. Всі права захищені.</Copyright>
          </FooterBottom>
        </FooterContent>
      </Footer>
    </LayoutWrapper>
  )
}

// Styled Components
const LayoutWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`

const Header = styled.header`
  background: ${props => props.$scrolled
    ? 'rgba(253, 251, 247, 0.98)'
    : 'rgba(253, 251, 247, 0.95)'};
  backdrop-filter: blur(20px);
  border-bottom: 1px solid ${props => props.$scrolled
    ? props.theme.colors.borderGold
    : props.theme.colors.border};
  padding: ${props => props.$scrolled ? '12px 0' : '16px 0'};
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: ${props => props.$scrolled ? props.theme.shadows.md : 'none'};
`

const HeaderContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
`

const LogoSection = styled.div`
  flex-shrink: 0;
`

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
`

const LogoIcon = styled.div`
  width: 48px;
  height: 48px;
  background: ${props => props.theme.gradients.burgundy};
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 24px;
  font-weight: 700;
  color: ${props => props.theme.colors.gold};
  box-shadow: ${props => props.theme.shadows.md};
`

const LogoText = styled.div`
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    display: none;
  }
`

const LogoMain = styled.span`
  font-family: ${props => props.theme.fonts.display};
  font-size: 18px;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
  letter-spacing: 0.05em;
  text-transform: uppercase;
`

const LogoSub = styled.span`
  font-family: ${props => props.theme.fonts.heading};
  font-size: 12px;
  color: ${props => props.theme.colors.secondary};
  font-style: italic;
`

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  padding: 8px;
  color: ${props => props.theme.colors.primary};
  font-size: 24px;

  @media (max-width: 968px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: center;

  @media (max-width: 968px) {
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    background: ${props => props.theme.colors.surface};
    flex-direction: column;
    padding: 20px;
    gap: 8px;
    border-bottom: 1px solid ${props => props.theme.colors.border};
    box-shadow: ${props => props.theme.shadows.lg};
    transform: ${props => props.$open ? 'translateY(0)' : 'translateY(-100%)'};
    opacity: ${props => props.$open ? 1 : 0};
    visibility: ${props => props.$open ? 'visible' : 'hidden'};
    transition: all 0.3s ease;
    z-index: 999;
  }
`

const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 500;
  color: ${props => props.$active ? props.theme.colors.secondary : props.theme.colors.text};
  background: ${props => props.$active ? props.theme.colors.overlayGold : 'transparent'};
  border: 1px solid ${props => props.$active ? props.theme.colors.gold : 'transparent'};
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.secondary};
    background: ${props => props.theme.colors.overlayGold};
  }

  svg {
    font-size: 16px;
    color: ${props => props.$active ? props.theme.colors.gold : 'inherit'};
  }

  @media (max-width: 968px) {
    width: 100%;
    justify-content: center;
    padding: 14px 20px;
  }
`

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
`

const NotificationButton = styled.button`
  position: relative;
  background: none;
  padding: 10px;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 20px;
  border-radius: ${props => props.theme.borderRadius.full};
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.theme.colors.overlayGold};
    color: ${props => props.theme.colors.gold};
  }
`

const NotificationBadge = styled.span`
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  background: ${props => props.theme.colors.secondary};
  color: white;
  font-size: 10px;
  font-weight: 700;
  border-radius: ${props => props.theme.borderRadius.full};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
`

const UserInfo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px 6px 6px;
  background: ${props => props.theme.colors.surfaceElevated};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.full};
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${props => props.theme.colors.gold};
    box-shadow: ${props => props.theme.shadows.gold};
  }

  @media (max-width: 768px) {
    padding: 4px;

    & > div:last-child {
      display: none;
    }
  }
`

const UserAvatar = styled.div`
  width: 36px;
  height: 36px;
  background: ${props => props.theme.gradients.gold};
  border-radius: ${props => props.theme.borderRadius.full};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${props => props.theme.fonts.display};
  font-size: 16px;
  font-weight: 700;
  color: ${props => props.theme.colors.primaryDark};
`

const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
`

const UserName = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
`

const UserRole = styled.span`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 11px;
  font-weight: 500;
  color: ${props => props.$role === 'admin'
    ? props.theme.colors.gold
    : props.$role === 'manager'
    ? props.theme.colors.secondary
    : props.theme.colors.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const LogoutButton = styled.button`
  background: ${props => props.theme.colors.error};
  color: white;
  padding: 10px;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;

  &:hover {
    background: #b71c1c;
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`

const AuthButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const LoginLink = styled(Link)`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  padding: 10px 20px;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  transition: all 0.3s ease;

  &:hover {
    border-color: ${props => props.theme.colors.gold};
    color: ${props => props.theme.colors.gold};
  }
`

const RegisterLink = styled(Link)`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.textOnDark};
  padding: 10px 20px;
  background: ${props => props.theme.gradients.burgundy};
  border-radius: ${props => props.theme.borderRadius.md};
  border: 1px solid transparent;
  transition: all 0.3s ease;
  box-shadow: ${props => props.theme.shadows.sm};

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.md};
  }
`

const Main = styled.main`
  flex: 1;
`

// Footer
const Footer = styled.footer`
  background: ${props => props.theme.colors.primaryDark};
  color: ${props => props.theme.colors.textOnDark};
  margin-top: auto;
`

const FooterContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 60px 24px 30px;
`

const FooterMain = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 60px;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`

const FooterBrand = styled.div``

const FooterLogo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;

  ${LogoIcon} {
    width: 40px;
    height: 40px;
    font-size: 20px;
  }

  span {
    font-family: ${props => props.theme.fonts.display};
    font-size: 18px;
    font-weight: 600;
    color: ${props => props.theme.colors.cream};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
`

const FooterDescription = styled.p`
  font-family: ${props => props.theme.fonts.body};
  font-size: 15px;
  line-height: 1.7;
  color: ${props => props.theme.colors.textMuted};
  max-width: 300px;
`

const FooterLinks = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`

const FooterColumn = styled.div``

const FooterTitle = styled.h4`
  font-family: ${props => props.theme.fonts.display};
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.theme.colors.gold};
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 20px;
`

const FooterLink = styled(Link)`
  display: block;
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 12px;
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.gold};
    padding-left: 8px;
  }
`

const FooterText = styled.p`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 14px;
  color: ${props => props.theme.colors.textMuted};
  margin-bottom: 8px;
`

const FooterDivider = styled.div`
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    ${props => props.theme.colors.gold}40 50%,
    transparent 100%
  );
  margin: 40px 0 20px;
`

const FooterBottom = styled.div`
  text-align: center;
`

const Copyright = styled.p`
  font-family: ${props => props.theme.fonts.ui};
  font-size: 13px;
  color: ${props => props.theme.colors.textMuted};
`

export default Layout
