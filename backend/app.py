from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from emotion_detector import EmotionDetector
from response_generator import ResponseGenerator

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize AI components
emotion_detector = EmotionDetector()
response_generator = ResponseGenerator(api_key=os.getenv('OPENAI_API_KEY'))

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        message = data.get('message', '')
        conversation_history = data.get('conversation_history', [])
        
        if not message:
            return jsonify({'error': 'Message is required'}), 400
        
        # Analyze emotional intensity
        emotion_analysis = emotion_detector.analyze(message)
        
        # Determine response type based on emotional state
        response = response_generator.generate_response(
            message=message,
            emotion_analysis=emotion_analysis,
            conversation_history=conversation_history
        )
        
        return jsonify(response)
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({
            'response_type': 'normal',
            'message': "I'm here. Take your time.",
            'pause_duration': 0
        })

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'service': 'SilenceAI'})

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=True, port=port)
