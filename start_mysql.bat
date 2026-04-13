@echo off
chcp 65001 >nul
echo ============================================================
echo ЗАПУСК MySQL СЕРВЕРА
echo ============================================================
echo.

REM Перевірка прав адміністратора
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ПОМИЛКА] Потрібні права адміністратора!
    echo.
    echo Клікніть правою кнопкою миші на цей файл і виберіть
    echo "Запустити від імені адміністратора"
    echo.
    pause
    exit /b 1
)

echo [1/2] Шукаємо службу MySQL...
sc query type= service state= all | findstr /C:"MySQL" >nul 2>&1
if %errorLevel% neq 0 (
    echo [ПОМИЛКА] Служба MySQL не знайдена!
    echo.
    echo Можливо MySQL не встановлено.
    echo Завантажте MySQL з: https://dev.mysql.com/downloads/installer/
    echo.
    pause
    exit /b 1
)

echo [2/2] Запускаємо службу MySQL...

REM Спроба запустити різні варіанти назв служб
net start MySQL 2>nul
if %errorLevel% equ 0 goto success

net start MySQL80 2>nul
if %errorLevel% equ 0 goto success

net start MySQL81 2>nul
if %errorLevel% equ 0 goto success

net start MySQL57 2>nul
if %errorLevel% equ 0 goto success

echo [ПОМИЛКА] Не вдалося запустити MySQL службу
echo Спробуйте запустити вручну через:
echo - MySQL Workbench
echo - Служби Windows (services.msc)
echo.
pause
exit /b 1

:success
echo.
echo ============================================================
echo [УСПІХ] MySQL сервер запущено!
echo ============================================================
echo.
echo Тепер можна запустити перевірку підключення:
echo   cd server
echo   python check_mysql.py
echo.
pause
