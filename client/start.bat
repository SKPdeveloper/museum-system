@echo off
chcp 65001 > nul
echo ========================================
echo   Запуск клієнта музею
echo ========================================
echo.

REM Перевірка node_modules
if not exist "node_modules" (
    echo Встановлення залежностей...
    call npm install
)

echo.
echo Клієнт запускається на http://localhost:3000
echo.

REM Запуск dev сервера
call npm run dev
