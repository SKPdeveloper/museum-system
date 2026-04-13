/**
 * Компонент вибору дати з українською локалізацією
 */

import React from 'react'
import DatePicker, { registerLocale } from 'react-datepicker'
import { uk } from 'date-fns/locale'
import styled from 'styled-components'
import 'react-datepicker/dist/react-datepicker.css'

// Реєстрація української локалі
registerLocale('uk', uk)

const DatePickerWrapper = styled.div`
  .react-datepicker-wrapper {
    width: 100%;
  }

  .react-datepicker__input-container {
    width: 100%;
  }

  .react-datepicker__input-container input {
    width: 100%;
    padding: 12px 16px;
    border: 2px solid #ddd;
    border-radius: 8px;
    font-size: 16px;
    transition: border-color 0.3s ease;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: #1a5f4a;
    }
  }

  .react-datepicker {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    border: 2px solid #1a5f4a;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }

  .react-datepicker__header {
    background: linear-gradient(135deg, #1a5f4a 0%, #2d8a6e 100%);
    border-bottom: none;
    border-top-left-radius: 10px;
    border-top-right-radius: 10px;
    padding-top: 12px;
  }

  .react-datepicker__current-month {
    color: white;
    font-weight: 600;
    font-size: 16px;
    text-transform: capitalize;
  }

  .react-datepicker__day-name {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 500;
    text-transform: capitalize;
  }

  .react-datepicker__navigation {
    top: 12px;
  }

  .react-datepicker__navigation-icon::before {
    border-color: white;
  }

  .react-datepicker__day {
    border-radius: 8px;
    transition: all 0.2s ease;

    &:hover {
      background-color: #e8f5f0;
    }
  }

  .react-datepicker__day--selected {
    background: linear-gradient(135deg, #1a5f4a 0%, #2d8a6e 100%);
    color: white;
    font-weight: 600;

    &:hover {
      background: linear-gradient(135deg, #155241 0%, #257a5f 100%);
    }
  }

  .react-datepicker__day--keyboard-selected {
    background-color: #e8f5f0;
    color: #1a5f4a;
  }

  .react-datepicker__day--today {
    font-weight: bold;
    color: #1a5f4a;
  }

  .react-datepicker__day--disabled {
    color: #ccc;
    cursor: not-allowed;

    &:hover {
      background-color: transparent;
    }
  }

  .react-datepicker__triangle {
    display: none;
  }
`

const DatePickerUa = ({
  selected,
  onChange,
  minDate,
  maxDate,
  placeholderText = 'Оберіть дату',
  dateFormat = 'dd.MM.yyyy',
  ...props
}) => {
  return (
    <DatePickerWrapper>
      <DatePicker
        selected={selected}
        onChange={onChange}
        locale="uk"
        dateFormat={dateFormat}
        minDate={minDate}
        maxDate={maxDate}
        placeholderText={placeholderText}
        autoComplete="off"
        {...props}
      />
    </DatePickerWrapper>
  )
}

export default DatePickerUa
