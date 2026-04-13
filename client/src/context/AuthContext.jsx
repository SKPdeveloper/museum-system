/**
 * Контекст аутентифікації
 */

import React, { createContext, useState, useContext, useEffect } from 'react'
import { authAPI } from '../utils/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth має використовуватися всередині AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Перевірка сесії при завантаженні
    authAPI.getCurrentUser()
      .then(response => {
        setUser(response.data)
      })
      .catch((error) => {
        console.log('Користувач не авторизований')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (username, password) => {
    try {
      const response = await authAPI.login({ username, password })
      const { user } = response.data

      setUser(user)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Помилка входу'
      }
    }
  }

  const register = async (username, email, password, role = 'client') => {
    try {
      const response = await authAPI.register({ username, email, password, role })
      const { user } = response.data

      setUser(user)

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Помилка реєстрації'
      }
    }
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Помилка виходу:', error)
    } finally {
      setUser(null)
    }
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isClient: user?.role === 'client',
    isManager: user?.role === 'manager' || user?.role === 'admin',
    isAdmin: user?.role === 'admin',
    isGuest: !user || user?.role === 'guest',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
