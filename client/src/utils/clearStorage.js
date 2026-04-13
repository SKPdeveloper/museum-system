/**
 * Утиліта для очищення невалідних токенів
 */

export const clearInvalidTokens = () => {
  const token = localStorage.getItem('token')

  // Якщо токен існує, перевіряємо його формат
  if (token) {
    try {
      // JWT токен має три частини, розділені крапками
      const parts = token.split('.')
      if (parts.length !== 3) {
        console.warn('Невалідний формат токену, очищення...')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        return false
      }

      // Перевіряємо, чи можна декодувати payload
      const payload = JSON.parse(atob(parts[1]))

      // Перевіряємо чи не прострочений токен
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        console.warn('Токен прострочений, очищення...')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        return false
      }

      return true
    } catch (error) {
      console.error('Помилка перевірки токену:', error)
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      return false
    }
  }

  return false
}

export const forceLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = '/login'
}
