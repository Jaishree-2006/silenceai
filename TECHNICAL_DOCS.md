# 📊 SilenceAI - Technical Documentation

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌──────────────────────────────────────────────┐  │
│  │  WelcomeScreen → ChatInterface               │  │
│  │       ↓              ↓                        │  │
│  │  BreathingCircle  Messages                   │  │
│  │       ↓              ↓                        │  │
│  │  SilenceIndicator TypingIndicator           │  │
│  └──────────────────────────────────────────────┘  │
│                      ↕ HTTP                         │
│                   Axios API                         │
└─────────────────────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────┐
│                 Backend (Flask)                      │
│  ┌──────────────────────────────────────────────┐  │
│  │          app.py (Main Server)                │  │
│  │                  ↓                            │  │
│  │        EmotionDetector                       │  │
│  │                  ↓                            │  │
│  │       ResponseGenerator                      │  │
│  │                  ↓                            │  │
│  │         OpenAI API (Optional)                │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Frontend Components

#### 1. App.jsx (Root Component)
**Purpose**: Main application coordinator
**State Management**:
- `showWelcome`: Controls welcome screen display
- `showBreathing`: Controls breathing overlay
- `breathingMessage`: Message for breathing exercise

**Key Functions**:
- `handleBreathingRequest()`: Triggers breathing overlay with message
- Timer management for welcome and breathing screens

#### 2. WelcomeScreen.jsx
**Purpose**: Initial loading screen with branding
**Features**:
- Animated logo circle with pulsing effect
- Gradient text title
- Fade in/out transitions
- 3-second display duration

**Animations**:
```javascript
- Fade in: 0.8s
- Logo pulse: 3s infinite
- Tagline delay: 0.8s
```

#### 3. ChatInterface.jsx
**Purpose**: Main chat UI and message handling
**State Management**:
- `messages[]`: Conversation history
- `input`: Current user input
- `isLoading`: Response loading state
- `showSilence`: Silence indicator visibility

**API Integration**:
- POST to `/api/chat` with message and history
- Handles 4 response types: breathing, silence, pause, normal
- Error handling with fallback messages

**Key Functions**:
- `handleSend()`: Process and send user message
- `scrollToBottom()`: Auto-scroll to latest message
- `handleKeyPress()`: Enter to send functionality

#### 4. BreathingCircle.jsx
**Purpose**: Guided breathing overlay
**Animations**:
- Circle scale: [1 → 1.4 → 1] (4s infinite)
- Inner circle: [1 → 0.8 → 1] (4s infinite)
- Ripple effects: Expanding circles
- Text fade: Synchronized with breathing

**Display Duration**: 8 seconds default

#### 5. Message.jsx
**Purpose**: Individual chat message bubble
**Props**:
- `message.text`: Message content
- `message.sender`: 'user' or 'ai'
- `message.timestamp`: Message time

**Styling**:
- User messages: Right-aligned, light glass
- AI messages: Left-aligned, darker glass
- Timestamp: Below each message

#### 6. TypingIndicator.jsx
**Purpose**: Shows AI is "thinking"
**Animation**: 3 dots bouncing in sequence
**Timing**: 0.6s cycle with 0.2s delays

#### 7. SilenceIndicator.jsx
**Purpose**: Indicates intentional silence period
**Display**: "..." with pulsing opacity
**Message**: "Taking a moment of silence"

---

## Backend Architecture

### Core Components

#### 1. app.py (Flask Server)
**Endpoints**:

##### POST /api/chat
```python
Request:
{
    "message": str,
    "conversation_history": [
        {"sender": "user", "text": str, "timestamp": datetime},
        {"sender": "ai", "text": str, "timestamp": datetime}
    ]
}

Response:
{
    "response_type": str,  # breathing|silence|pause|normal
    "message": str or None,
    "pause_duration": int,  # milliseconds
    "breathing_message": str or None
}
```

##### GET /api/health
```python
Response:
{
    "status": "healthy",
    "service": "SilenceAI"
}
```

**Error Handling**:
- Catches all exceptions
- Returns gentle fallback message
- Logs errors to console

#### 2. emotion_detector.py
**Class**: `EmotionDetector`

**Purpose**: Analyze emotional content of text

**Methods**:

##### `analyze(text)`
Main analysis function
```python
Returns:
{
    'intensity': float (0-1),
    'sentiment': float (-1 to 1),
    'emotion_type': str,
    'needs_breathing': bool,
    'needs_silence': bool,
    'needs_pause': bool
}
```

##### `_calculate_intensity(text)`
Calculates emotional intensity score

**Factors**:
- High intensity keywords: +0.15 each
- Medium intensity keywords: +0.08 each
- Exclamation marks: +0.1 each (max +0.2)
- ALL CAPS words: +0.1 each (max +0.2)
- Repeated letters: +0.1

**Keywords**:
```python
High: stressed, anxious, overwhelmed, panic, exhausted,
      can't, hate, angry, frustrated, terrible, awful,
      worst, crying, breaking, scared, fear, depressed,
      hopeless, alone

Medium: worried, nervous, upset, sad, tired, difficult,
        hard, struggling, confused, lost
```

##### `_determine_emotion(text, sentiment)`
Identifies primary emotion

**Emotion Types**:
- `anger`: angry, hate, furious, mad
- `anxiety`: anxious, panic, scared, fear, worried
- `sadness`: sad, depressed, lonely, crying
- `stress`: stressed, overwhelmed, exhausted
- `positive`: sentiment > 0.3
- `negative`: sentiment < -0.3
- `neutral`: default

##### `_needs_breathing(text, intensity)`
Determines if breathing exercise needed

**Triggers**:
- Intensity > 0.7
- Specific phrases: "can't breathe", "panic", "heart racing", "overwhelming", "too much", "breaking down"

##### `_needs_silence(intensity, sentiment)`
Determines if silence appropriate

**Criteria**:
- Intensity > 0.5 AND sentiment < -0.3
- High intensity + negative emotion = silence

##### `_needs_pause(intensity)`
Determines if delayed response needed

**Criteria**:
- 0.3 < intensity <= 0.6
- Medium emotional intensity

#### 3. response_generator.py
**Class**: `ResponseGenerator`

**Purpose**: Generate appropriate responses based on emotion

**Initialization**:
```python
def __init__(self, api_key=None):
    self.client = OpenAI(api_key) if api_key else None
```

**Methods**:

##### `generate_response(message, emotion_analysis, history)`
Main response generation

**Decision Tree**:
```
IF needs_breathing:
    → Return breathing exercise (8s)
ELSE IF needs_silence:
    → Return silence period (3-5s)
ELSE IF needs_pause:
    → Return delayed response (2-3s)
ELSE:
    → Return normal response (0s)
```

##### `_generate_gentle_response(message, emotion_type, history)`
Creates gentle, supportive message

**With OpenAI API**:
- Uses GPT-3.5-turbo
- Max 50 tokens (forces brevity)
- Temperature 0.7
- System prompt enforces principles

**Without API**:
- Uses template responses
- Randomly selects appropriate message
- Contextually relevant to emotion type

**Template Responses**:
```python
'stress': [
    "I'm here. No need to rush.",
    "Take all the time you need.",
    "It's okay to feel this way.",
    "I hear you."
]

'anxiety': [
    "You're safe here.",
    "One moment at a time.",
    "I'm listening.",
    "Breathe. I'm here."
]

'sadness': [
    "I'm here with you.",
    "Your feelings are valid.",
    "Take your time.",
    "I hear you."
]

'anger': [
    "I understand.",
    "It's okay to feel angry.",
    "I'm here to listen.",
    "Take a moment."
]
```

##### `_generate_ai_response(message, emotion_type, history)`
Uses OpenAI API for contextual responses

**System Prompt Principles**:
- Keep responses SHORT (1-2 sentences max)
- Be supportive, not advisory
- Validate feelings without fixing
- Use gentle, calming language
- Never give unsolicited advice
- Match user's emotional energy

**Context Management**:
- Includes last 6 messages (3 exchanges)
- Maintains conversation flow
- Provides emotional context to AI

---

## Data Flow

### 1. User Types Message
```
User Input → ChatInterface.jsx
    ↓
    Message added to local state
    ↓
    API call to /api/chat
```

### 2. Backend Processing
```
Flask receives POST /api/chat
    ↓
EmotionDetector.analyze(message)
    ↓
Calculate: intensity, sentiment, emotion_type
    ↓
Determine: needs_breathing, needs_silence, needs_pause
    ↓
ResponseGenerator.generate_response()
    ↓
Choose response type and generate message
    ↓
Return JSON response
```

### 3. Frontend Response Handling
```
Receive API response
    ↓
Check response_type:
    │
    ├─ "breathing" → Show BreathingCircle overlay (8s)
    │
    ├─ "silence" → Show SilenceIndicator → Delayed message
    │
    ├─ "pause" → Wait → Show message
    │
    └─ "normal" → Immediate message display
```

---

## Timing Configuration

### Frontend Timings
```javascript
Welcome Screen: 3000ms (3s)
Breathing Duration: 8000ms (8s)
Scroll Animation: smooth
Hover Effects: 200ms
Button Tap: 95ms scale
Message Slide: 400ms
```

### Backend Timings
```python
Breathing: 8000ms
Silence: random(3000, 5000)ms
Pause: random(2000, 3000)ms
Normal: 0ms
```

---

## State Management

### Frontend State (React)
```javascript
App Level:
- showWelcome: boolean
- showBreathing: boolean
- breathingMessage: string

ChatInterface Level:
- messages: Message[]
- input: string
- isLoading: boolean
- showSilence: boolean
```

### Backend State (Stateless)
- No persistent state
- Each request processed independently
- Conversation history sent from frontend

---

## API Integration

### OpenAI Integration (Optional)
```python
Model: gpt-3.5-turbo
Max Tokens: 50
Temperature: 0.7
Context: Last 6 messages
System Prompt: Enforces mindful principles
```

**Fallback**: Template responses if API unavailable

### Sentiment Analysis
```python
Library: TextBlob
Method: blob.sentiment.polarity
Range: -1 (negative) to 1 (positive)
```

---

## Styling Architecture

### Design System
```css
Colors:
- Primary Gradient: #667eea → #764ba2
- Glass Background: rgba(255,255,255,0.1)
- Glass Border: rgba(255,255,255,0.2)
- Text Primary: white
- Text Secondary: rgba(255,255,255,0.7)

Effects:
- Backdrop Blur: 10-20px
- Box Shadow: 0 8px 32px rgba(0,0,0,0.1)
- Border Radius: 15-20px
- Transitions: 0.3s ease

Typography:
- Font: Inter
- Weights: 300 (light), 400, 500, 600, 700
- Sizes: 0.75rem - 4rem
```

### Animation Library
**Framer Motion** for all animations:
- Page transitions
- Component entrance/exit
- Breathing circle pulse
- Button interactions
- Message slides

---

## Performance Considerations

### Frontend Optimization
- Lazy loading components
- Debounced input handling
- Efficient re-renders with React keys
- Smooth CSS animations with transform
- Optimized bundle with Vite

### Backend Optimization
- Stateless design for scalability
- Efficient regex patterns
- Cached keyword lookups
- Minimal dependencies
- Fast sentiment analysis

---

## Security Considerations

### Frontend
- Input sanitization
- API key in backend only
- CORS configuration
- No sensitive data in localStorage

### Backend
- Environment variables for secrets
- CORS restrictions
- Input validation
- Error message sanitization
- Rate limiting (can be added)

---

## Testing Scenarios

### Emotion Detection Tests
```python
High Intensity:
"I'm having a panic attack" → Breathing
"Can't breathe, overwhelmed" → Breathing

Medium-High Negative:
"I'm so angry and frustrated" → Silence
"Everything is terrible" → Silence

Medium Intensity:
"Feeling worried about tomorrow" → Pause
"I'm confused and tired" → Pause

Low Intensity:
"How are you?" → Normal
"I'm okay today" → Normal
```

### UI Tests
- Welcome screen appears and fades
- Messages render correctly
- Breathing circle animates smoothly
- Silence indicator shows and hides
- Typing indicator appears while loading
- Scroll to bottom on new messages

---

## Deployment Notes

### Frontend Deployment
```bash
npm run build
# Outputs to dist/
# Serve static files
```

### Backend Deployment
```bash
gunicorn app:app
# Or
python app.py
```

### Environment Variables
```
OPENAI_API_KEY (optional)
FLASK_ENV (production)
PORT (5000)
```

---

## Future Enhancements

### Technical
- WebSocket for real-time updates
- User authentication
- Conversation persistence (database)
- Advanced NLP models
- Voice input/output
- Offline mode with service workers

### Features
- Multiple breathing patterns
- Custom response templates
- User preference learning (ML)
- Journal integration
- Analytics dashboard
- Mobile app (React Native)

### UI/UX
- Dark/light theme toggle
- Custom gradient picker
- Accessibility improvements
- Keyboard shortcuts
- Sound effects (optional)
- Haptic feedback (mobile)

---

## Troubleshooting Guide

### Common Issues

#### Backend won't start
```
Error: ModuleNotFoundError
Solution: pip install -r requirements.txt

Error: Port already in use
Solution: Change PORT in .env or kill process
```

#### Frontend won't connect to backend
```
Error: Network Error
Check: Backend running on port 5000
Check: CORS enabled in app.py
Check: Proxy config in vite.config.js
```

#### OpenAI API errors
```
Error: Invalid API key
Solution: Check .env file, verify key

Error: Rate limit
Solution: App works without API (templates)
```

---

## Development Workflow

### Adding New Emotion Types
1. Add keywords to `emotion_detector.py`
2. Update `_determine_emotion()` logic
3. Add response templates in `response_generator.py`
4. Test with sample messages

### Customizing UI
1. Edit component CSS files
2. Modify animation timings in JSX
3. Update colors in index.css
4. Test responsiveness

### Changing Response Behavior
1. Adjust thresholds in `emotion_detector.py`
2. Modify timing in `response_generator.py`
3. Update frontend handling in `ChatInterface.jsx`
4. Test all response types

---

This technical documentation provides a complete overview of the SilenceAI architecture, data flow, and implementation details.
