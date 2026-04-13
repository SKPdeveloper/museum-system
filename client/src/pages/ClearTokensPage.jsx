/**
 * Сторінка для очищення токенів (для налагодження)
 */

import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'

const ClearTokensPage = () => {
  const navigate = useNavigate()

  useEffect(() => {
    // Очищаємо все з localStorage
    localStorage.clear()

    // Показуємо повідомлення
    alert('Токени очищено! Будь ласка, увійдіть знову.')

    // Перенаправляємо на логін
    setTimeout(() => {
      navigate('/login')
    }, 500)
  }, [navigate])

  return (
    <Container>
      <Message>Очищення токенів...</Message>
    </Container>
  )
}

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #076465, #56a4a7);
`

const Message = styled.h1`
  color: white;
  font-size: 32px;
  font-family: 'Playfair Display', serif;
`

export default ClearTokensPage
