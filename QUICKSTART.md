# 🚀 Quick Start Guide - SilenceAI

## First Time Setup (5 minutes)

### Step 1: Install Backend Dependencies
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Step 2: Configure Environment (Optional)
```bash
copy .env.example .env
# Edit .env and add your OpenAI API key if you have one
# If not, the app will use template responses (works great!)
```

### Step 3: Install Frontend Dependencies
```bash
cd frontend
npm install
```

## Running the App

### Terminal 1 - Start Backend
```bash
cd backend
venv\Scripts\activate
python app.py
```
✅ Backend running on http://localhost:5000

### Terminal 2 - Start Frontend
```bash
cd frontend
npm run dev
```
✅ Frontend running on http://localhost:3000

### Open Browser
Navigate to http://localhost:3000

## Try These Test Messages

**For Breathing Exercise:**
- "I'm having a panic attack"
- "I can't breathe, too much stress"
- "Feeling overwhelmed, heart racing"

**For Silence Response:**
- "I'm so angry and frustrated"
- "Everything is terrible, I hate this"
- "Feeling hopeless and depressed"

**For Paused Response:**
- "I'm worried about tomorrow"
- "Feeling nervous and confused"
- "Having a hard time lately"

**For Normal Response:**
- "How are you?"
- "I'm okay today"
- "Just checking in"

## Troubleshooting

### Backend won't start?
- Make sure Python 3.8+ is installed: `python --version`
- Activate virtual environment: `venv\Scripts\activate`
- Install dependencies: `pip install -r requirements.txt`

### Frontend won't start?
- Make sure Node.js is installed: `node --version`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`
- Try a different port: Change port in vite.config.js

### API connection errors?
- Check backend is running on port 5000
- Check browser console for CORS errors
- Make sure proxy is configured in vite.config.js

## Without OpenAI API Key

The app works perfectly without an OpenAI API key! It will use pre-written gentle response templates that are contextually appropriate based on emotion detection.

## Customizing Responses

Edit `backend/response_generator.py` to customize:
- Gentle response messages
- Breathing messages
- Silence duration
- Pause timing

Enjoy using SilenceAI! 🌙
