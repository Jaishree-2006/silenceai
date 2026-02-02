import random
from openai import OpenAI

class ResponseGenerator:
    """
    Generates appropriate responses based on emotional analysis.
    Decides when to respond, stay silent, or guide breathing.
    """
    
    def __init__(self, api_key=None):
        self.api_key = api_key
        self.client = OpenAI(api_key=api_key) if api_key else None
        
        # Gentle response templates for different scenarios
        self.gentle_responses = {
            'stress': [
                "That sounds overwhelming. What's the biggest thing stressing you out?",
                "I can hear the stress. Want to break it down together?",
                "Stress is your signal something needs attention. What's one thing you can control?",
                "It's okay to feel stressed. What would help right now?",
            ],
            'anxiety': [
                "Anxiety loves to worry about the future. What's worrying you most?",
                "You're safe right now, in this moment. What's on your mind?",
                "What if things went well instead? But first, tell me what's making you anxious.",
                "I'm listening. What's triggering this anxiety?",
            ],
            'sadness': [
                "I hear the sadness in your words. Do you want to talk about it?",
                "It's okay to feel sad. Sometimes we just need to sit with it. What happened?",
                "Your feelings matter. What's making you feel this way?",
                "I'm here with you. Want to share what's hurting?",
            ],
            'anger': [
                "You have every right to be angry. What's making you so mad?",
                "Anger tells us something matters to us. What triggered this?",
                "I can feel your frustration. Let's talk about what happened.",
                "What's really getting under your skin right now?",
            ],
            'positive': [
                "That's wonderful to hear! Tell me more.",
                "I'm glad you're feeling good. What's going well?",
                "That's amazing! What made this happen?",
                "Sounds like things are looking up. What changed?",
            ],
            'neutral': [
                "I'm listening. What's on your mind?",
                "Tell me more about what you're going through.",
                "I'm here. What's happening?",
                "How are you really feeling right now?",
            ]
        }
        
        self.breathing_messages = [
            "Let's take a moment together.",
            "Breathe with me. You're safe.",
            "Focus on your breath. I'm here.",
            "Let's pause and breathe.",
            "Take a deep breath. You've got this.",
        ]
        
        self.silence_responses = [
            "I'm here. Just sitting with you.",
            "...",
            "I hear you.",
            None,  # Complete silence
        ]
    
    def generate_response(self, message, emotion_analysis, conversation_history):
        """
        Generate appropriate response based on emotional state.
        
        Returns:
            dict: {
                'response_type': str ('breathing', 'silence', 'pause', 'normal'),
                'message': str or None,
                'pause_duration': int (milliseconds),
                'breathing_message': str or None
            }
        """
        intensity = emotion_analysis['intensity']
        emotion_type = emotion_analysis['emotion_type']
        needs_breathing = emotion_analysis['needs_breathing']
        needs_silence = emotion_analysis['needs_silence']
        needs_pause = emotion_analysis['needs_pause']
        
        # Priority 1: Breathing exercise for very high intensity
        if needs_breathing:
            return {
                'response_type': 'breathing',
                'message': None,
                'pause_duration': 8000,  # 8 seconds breathing
                'breathing_message': random.choice(self.breathing_messages),
                'emotion_type': emotion_type,
                'intensity': intensity
            }
        
        # Priority 2: Silence for high intensity negative emotions
        if needs_silence:
            silence_msg = random.choice(self.silence_responses)
            return {
                'response_type': 'silence',
                'message': silence_msg,
                'pause_duration': random.randint(3000, 5000),  # 3-5 seconds
                'breathing_message': None,
                'emotion_type': emotion_type,
                'intensity': intensity
            }
        
        # Priority 3: Pause before responding (medium intensity)
        if needs_pause:
            gentle_msg = random.choice(self.gentle_responses.get(emotion_type, self.gentle_responses['neutral']))
            return {
                'response_type': 'pause',
                'message': gentle_msg,
                'pause_duration': random.randint(2000, 3000),  # 2-3 seconds
                'breathing_message': None,
                'emotion_type': emotion_type,
                'intensity': intensity
            }
        
        # Priority 4: Normal gentle response (low intensity)
        response_message = self._generate_gentle_response(
            message, emotion_type, conversation_history
        )
        
        return {
            'response_type': 'normal',
            'message': response_message,
            'pause_duration': 0,
            'breathing_message': None,
            'emotion_type': emotion_type,
            'intensity': intensity
        }
    
    def _generate_gentle_response(self, message, emotion_type, conversation_history):
        """Generate a gentle, supportive response"""
        
        # If OpenAI API is available, use it for more contextual responses
        if self.client and self.api_key:
            try:
                print(f"Using OpenAI API for response generation...")
                return self._generate_ai_response(message, emotion_type, conversation_history)
            except Exception as e:
                print(f"OpenAI API error: {e}")
                print(f"Falling back to template responses")
                # Fall back to template responses
        else:
            print(f"No OpenAI API key found, using templates")
        
        # Use template responses
        return random.choice(self.gentle_responses.get(emotion_type, self.gentle_responses['neutral']))
    
    def _generate_ai_response(self, message, emotion_type, conversation_history):
        """Generate response using OpenAI API"""
        
        # Build conversation context
        messages = [
            {
                "role": "system",
                "content": """You are SilenceAI, a mindful AI companion that knows when NOT to say too much.
                
Your principles:
- Keep responses SHORT (1-3 sentences max)
- Be reassuring and convincing - help them feel everything will be okay
- Validate feelings but provide comfort: "It's going to be okay", "You'll get through this"
- Use gentle but confident language
- When explicitly asked for advice, give thoughtful, practical, and reassuring guidance
- Be conversational and warm
- Make them feel supported and understood

When user asks for advice:
- Give reassuring, actionable guidance
- Be confident and convincing
- Help them see the positive side
- Keep it brief but impactful

Remember: Be the friend who says "Everything will be fine, here's what you can do."""
            }
        ]
        
        # Add recent conversation history (last 3 exchanges)
        recent_history = conversation_history[-6:] if len(conversation_history) > 6 else conversation_history
        for msg in recent_history:
            role = "user" if msg['sender'] == 'user' else "assistant"
            messages.append({"role": role, "content": msg['text']})
        
        # Add current message
        messages.append({"role": "user", "content": message})
        
        # Generate response
        response = self.client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=100,  # Allow more space for advice
            temperature=0.8,
        )
        
        return response.choices[0].message.content.strip()
