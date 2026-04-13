@echo off
chcp 65001 > nul
echo ========================================
echo   Запуск серверу музею
echo ========================================
echo.

REM Перевірка віртуального оточення
if not exist "venv\Scripts\activate.bat" (
    echo Створення віртуального оточення...
    python -m venv venv
)

REM Активація віртуального оточення
call venv\Scripts\activate.bat

REM Встановлення залежностей
echo Встановлення залежностей...
pip install -r requirements.txt

REM Перевірка файлу .env
if not exist ".env" (
    echo Створення файлу .env...
    copy .env.example .env
)

echo.
echo Сервер запускається на http://localhost:5000
echo.
echo Для заповнення БД тестовими даними запустіть: python seed_data.py
echo.

REM Запуск сервера
python app.py
