/**
 * Головний компонент додатку
 */

import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { theme } from './styles/theme'
import { GlobalStyles } from './styles/GlobalStyles'
import { AuthProvider, useAuth } from './context/AuthContext'

// Сторінки
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import NewsPage from './pages/NewsPage'
import ExcursionsPage from './pages/ExcursionsPage'
import ReviewsPage from './pages/ReviewsPage'
import TicketsPage from './pages/TicketsPage'
import ChatPage from './pages/ChatPage'
import ManagerDashboard from './pages/ManagerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import ClearTokensPage from './pages/ClearTokensPage'
import AboutPage from './pages/AboutPage'
import ProfilePage from './pages/ProfilePage'
import WishlistPage from './pages/WishlistPage'

// Компоненти
import AIAssistant from './components/AIAssistant'

// Захищений маршрут
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <div>Завантаження...</div>
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />
  }

  return children
}

// Маршрути додатку
const AppRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/clear-tokens" element={<ClearTokensPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/excursions" element={<ExcursionsPage />} />

        <Route path="/reviews" element={<ReviewsPage />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['client', 'manager', 'admin']}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <WishlistPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tickets"
          element={
            <ProtectedRoute allowedRoles={['client', 'manager', 'admin']}>
              <TicketsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute allowedRoles={['client', 'manager', 'admin']}>
              <ChatPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manager"
          element={
            <ProtectedRoute allowedRoles={['manager', 'admin']}>
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* AI-асистент - доступний на всіх сторінках */}
      <AIAssistant />
    </>
  )
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <Router>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  )
}

export default App
