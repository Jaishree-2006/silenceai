@echo off
echo ========================================
echo   SilenceAI - Setup Script
echo ========================================
echo.

echo Step 1: Setting up Backend...
cd backend

echo Creating virtual environment...
python -m venv venv

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo Step 2: Creating .env file...
if not exist .env (
    copy .env.example .env
    echo .env file created! Edit it to add your OpenAI API key (optional)
) else (
    echo .env file already exists
)

cd ..

echo.
echo Step 3: Setting up Frontend...
cd frontend

echo Installing Node dependencies...
call npm install

cd ..

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo To run the application:
echo   1. Open Terminal 1 and run: run-backend.bat
echo   2. Open Terminal 2 and run: run-frontend.bat
echo   3. Open browser at http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
