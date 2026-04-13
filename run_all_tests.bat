@echo off
echo ============================================================
echo   AUTOMATED TESTING SYSTEM
echo ============================================================
echo.

REM Check if server is running
echo [1/5] Checking server...
curl -s http://localhost:5000/api/news >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Server is not running!
    echo Start server: cd server ^&^& python app.py
    pause
    exit /b 1
)
echo [OK] Server is running

echo.
echo [2/5] Running backend tests...
cd server
python test_all_endpoints.py
if %errorlevel% neq 0 (
    echo [ERROR] Backend tests failed!
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Backend tests passed

echo.
echo [3/5] Checking frontend...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Frontend is not running
    echo To run: cd client ^&^& npm run dev
) else (
    echo [OK] Frontend is running
)

echo.
echo [4/5] Generating report...
python generate_test_report.py
if %errorlevel% neq 0 (
    echo [WARNING] Could not generate report
)

echo.
echo [5/5] Testing completed!
echo ============================================================
echo   Report saved to test_report.html
echo ============================================================
echo.
echo Open report? (Y/N)
set /p OPEN_REPORT=
if /i "%OPEN_REPORT%"=="Y" start test_report.html

pause
