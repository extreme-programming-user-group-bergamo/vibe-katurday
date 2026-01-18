@echo off
REM GranaPay - Database Setup Script (Windows)

echo.
echo === GranaPay Database Setup ===
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    echo.
    echo Please start Docker Desktop and try again.
    echo.
    echo Steps:
    echo   1. Open Docker Desktop application
    echo   2. Wait for Docker to start (green icon^)
    echo   3. Run this script again
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

REM Navigate to docker directory
cd /d "%~dp0docker"

REM Start PostgreSQL container
echo Starting PostgreSQL with PostGIS...
docker-compose up -d

REM Wait for database
echo Waiting for database to be ready...
timeout /t 5 /nobreak >nul

REM Check database health (simplified for Windows)
echo Checking database connection...
docker exec granapay-db pg_isready -U granapay >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Database is ready!
) else (
    echo [WARNING] Database may still be starting up
    echo Please wait a few seconds and check manually
)

REM Verify PostGIS
echo.
echo Verifying PostGIS extension...
docker exec granapay-db psql -U granapay -c "SELECT PostGIS_Version();"

REM Navigate to backend
cd /d "%~dp0backend"

REM Check if .env exists
if not exist .env (
    echo.
    echo Creating .env file from template...
    copy .env.example .env
    echo [OK] Created .env file
    echo [WARNING] Please edit backend\.env and set a strong JWT_SECRET
)

REM Run migrations
echo.
echo Running database migrations...
call npm run db:migrate

echo.
echo === Database setup complete! ===
echo.
echo Database Details:
echo   Host: localhost
echo   Port: 5432
echo   Database: granapay
echo   User: granapay
echo   Password: localdev123
echo.
echo Next Steps:
echo   1. Start backend: cd backend ^&^& npm run dev
echo   2. Start frontend: cd frontend ^&^& npm start
echo.
echo URLs:
echo   Frontend: http://localhost:4200
echo   Backend:  http://localhost:3000
echo   Health:   http://localhost:3000/health
echo.
pause
