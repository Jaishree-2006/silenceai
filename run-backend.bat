@echo off
echo ========================================
echo   Starting SilenceAI Backend...
echo ========================================
cd backend
call venv\Scripts\activate
python app.py
