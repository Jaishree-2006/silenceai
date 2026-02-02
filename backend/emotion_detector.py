import re
from textblob import TextBlob

class EmotionDetector:
    """
    Detects emotional intensity and type from text input.
    Determines if user needs breathing, silence, pause, or normal response.
    """
    
    def __init__(self):
        # Keywords indicating high emotional intensity
        self.high_intensity_keywords = [
            'stressed', 'anxious', 'overwhelmed', 'panic', 'exhausted',
            'can\'t', 'hate', 'angry', 'frustrated', 'terrible',
            'awful', 'worst', 'crying', 'breaking', 'scared', 'fear',
            'depressed', 'hopeless', 'alone', 'dying', 'kill', 'worthless',
            'useless', 'failure', 'empty', 'numb'
        ]
        
        self.medium_intensity_keywords = [
            'worried', 'nervous', 'upset', 'sad', 'tired',
            'difficult', 'hard', 'struggling', 'confused', 'lost',
            'not good', 'bad', 'down', 'low', 'unmotivated',
            'stuck', 'behind', 'failing', 'not achieving', 'disappointing',
            'disappointed', 'unhappy', 'dissatisfied'
        ]
        
        # Breathing indicators (very high stress)
        self.breathing_triggers = [
            'can\'t breathe', 'panic', 'heart racing', 'overwhelming',
            'too much', 'breaking down', 'lose it', 'freak out'
        ]
    
    def analyze(self, text):
        """
        Analyze text and return emotional metrics.
        
        Returns:
            dict: {
                'intensity': float (0-1),
                'sentiment': float (-1 to 1),
                'emotion_type': str,
                'needs_breathing': bool,
                'needs_silence': bool,
                'needs_pause': bool
            }
        """
        text_lower = text.lower()
        
        # Calculate sentiment using TextBlob
        blob = TextBlob(text)
        sentiment = blob.sentiment.polarity
        
        # Calculate intensity
        intensity = self._calculate_intensity(text_lower)
        
        # Determine emotion type
        emotion_type = self._determine_emotion(text_lower, sentiment)
        
        # Determine response needs
        needs_breathing = self._needs_breathing(text_lower, intensity)
        needs_silence = self._needs_silence(intensity, sentiment)
        needs_pause = self._needs_pause(intensity)
        
        return {
            'intensity': intensity,
            'sentiment': sentiment,
            'emotion_type': emotion_type,
            'needs_breathing': needs_breathing,
            'needs_silence': needs_silence,
            'needs_pause': needs_pause
        }
    
    def _calculate_intensity(self, text):
        """Calculate emotional intensity (0-1 scale)"""
        intensity = 0.0
        
        # Check high intensity keywords
        for keyword in self.high_intensity_keywords:
            if keyword in text:
                intensity += 0.15
        
        # Check medium intensity keywords
        for keyword in self.medium_intensity_keywords:
            if keyword in text:
                intensity += 0.08
        
        # Exclamation marks indicate intensity
        exclamation_count = text.count('!')
        intensity += min(exclamation_count * 0.1, 0.2)
        
        # ALL CAPS words indicate intensity
        words = text.split()
        caps_words = [w for w in words if w.isupper() and len(w) > 2]
        intensity += min(len(caps_words) * 0.1, 0.2)
        
        # Multiple repeated letters (e.g., "sooo", "nooo")
        if re.search(r'(.)\1{2,}', text):
            intensity += 0.1
        
        return min(intensity, 1.0)
    
    def _determine_emotion(self, text, sentiment):
        """Determine primary emotion type"""
        if any(word in text for word in ['angry', 'hate', 'furious', 'mad', 'rage']):
            return 'anger'
        elif any(word in text for word in ['anxious', 'panic', 'scared', 'fear', 'worried', 'nervous']):
            return 'anxiety'
        elif any(word in text for word in ['sad', 'depressed', 'lonely', 'alone', 'crying', 'empty', 'worthless', 'failure', 'not achieving', 'disappointed', 'unhappy']):
            return 'sadness'
        elif any(word in text for word in ['stressed', 'overwhelmed', 'exhausted', 'tired']):
            return 'stress'
        elif sentiment > 0.2:
            return 'positive'
        elif sentiment < -0.2:
            return 'sadness'
        else:
            return 'neutral'
    
    def _needs_breathing(self, text, intensity):
        """Check if user needs breathing exercise"""
        # Very high intensity or specific breathing triggers
        if intensity > 0.7:
            return True
        
        for trigger in self.breathing_triggers:
            if trigger in text:
                return True
        
        return False
    
    def _needs_silence(self, intensity, sentiment):
        """Check if silence is appropriate response"""
        # High intensity negative emotions benefit from silence
        if intensity > 0.5 and sentiment < -0.3:
            return True
        return False
    
    def _needs_pause(self, intensity):
        """Check if response should be delayed"""
        # Medium to high intensity benefits from pause
        return 0.3 < intensity <= 0.6
