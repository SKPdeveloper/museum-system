@echo off
chcp 65001 > nul
echo ========================================
echo   Запуск повного додатку музею
echo ========================================
echo.
echo Запускаємо сервер та клієнт...
echo.

start cmd /k "cd server && start.bat"
timeout /t 3 /nobreak > nul
start cmd /k "cd client && start.bat"

echo.
echo ✅ Додаток запущено!
echo.
echo Сервер: http://localhost:5000
echo Клієнт: http://localhost:3000
echo.
pause
