import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import Message from './Message';
import TypingIndicator from './TypingIndicator';
import SilenceIndicator from './SilenceIndicator';
import './ChatInterface.css';

const ChatInterface = ({ onBreathingRequest, isBreathing }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSilence, setShowSilence] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [emojiParticles, setEmojiParticles] = useState([]);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const emotionEmojis = {
    stress: '😰',
    anxiety: '😨',
    sadness: '😢',
    anger: '😠',
    positive: '😊',
    neutral: '😌',
    panic: '😱'
  };

  const triggerEmojiBurst = (emotion) => {
    const emoji = emotionEmojis[emotion];
    const particles = [];
    
    for (let i = 0; i < 30; i++) {
      // Random horizontal position at bottom
      const left = Math.random() * 100;
      // Random upward direction and velocity
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI / 3; // Upward bias
      const velocity = 150 + Math.random() * 200;
      const x = Math.cos(angle) * velocity;
      const y = Math.sin(angle) * velocity;
      
      particles.push({
        id: Date.now() + i,
        emoji: emoji,
        left: left,
        x: x,
        y: y,
        delay: Math.random() * 0.2
      });
    }
    setEmojiParticles(particles);
    setTimeout(() => setEmojiParticles([]), 1500);
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.emotion) {
        setCurrentEmotion(lastMessage.emotion);
      }
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isBreathing) return;

    const userMessage = {
      id: Date.now(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Quick emotion detection on user input
    const text = input.toLowerCase();
    let detectedEmotion = currentEmotion;
    
    if (text.includes('panic') || text.includes('can\'t breathe')) {
      detectedEmotion = 'panic';
    } else if (text.includes('angry') || text.includes('hate') || text.includes('furious') || text.includes('mad') || text.includes('rage')) {
      detectedEmotion = 'anger';
    } else if (text.includes('sad') || text.includes('down') || text.includes('depressed') || text.includes('not achieving') || text.includes('not accomplishing') || text.includes('feeling bad') || text.includes('not feeling well') || text.includes('disappointed') || text.includes('devastated') || text.includes('hurt')) {
      detectedEmotion = 'sadness';
    } else if (text.includes('anxious') || text.includes('worried') || text.includes('nervous') || text.includes('scared')) {
      detectedEmotion = 'anxiety';
    } else if (text.includes('stressed') || text.includes('overwhelmed') || text.includes('exhausted')) {
      detectedEmotion = 'stress';
    } else if (text.includes('happy') || text.includes('good') || text.includes('great') || text.includes('amazing')) {
      detectedEmotion = 'positive';
    }
    
    if (detectedEmotion !== currentEmotion && detectedEmotion !== 'neutral') {
      setCurrentEmotion(detectedEmotion);
      triggerEmojiBurst(detectedEmotion);
    }
    
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/chat', {
        message: input,
        conversation_history: messages
      });

      const { response_type, message, pause_duration, breathing_message, emotion_type, intensity } = response.data;
      
      // Determine emotion based on response
      let detectedEmotion = emotion_type || 'neutral';
      if (intensity > 0.7) detectedEmotion = 'panic';
      setCurrentEmotion(detectedEmotion);

      if (response_type === 'breathing') {
        // Show breathing circle
        onBreathingRequest(breathing_message || 'Take a moment. Breathe.');
      } else if (response_type === 'silence') {
        // Show silence indicator
        setShowSilence(true);
        setTimeout(() => {
          setShowSilence(false);
          if (message) {
            const aiMessage = {
              id: Date.now(),
              text: message,
              sender: 'ai',
              timestamp: new Date()
            };
            setMessages(prev => [...prev, aiMessage]);
          }
        }, pause_duration || 3000);
      } else if (response_type === 'pause') {
        // Delayed response
        setTimeout(() => {
          const aiMessage = {
            id: Date.now(),
            text: message,
            sender: 'ai',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, aiMessage]);
        }, pause_duration || 2000);
      } else {
        // Normal response
        const aiMessage = {
          id: Date.now(),
          text: message,
          sender: 'ai',
          timestamp: new Date(),
          emotion: detectedEmotion
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now(),
        text: 'I\'m here. Take your time.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <motion.div
          className="header-pulse"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <h2>SilenceAI</h2>
        <p className="header-status">
          {isBreathing ? 'Breathing with you...' : 'Listening mindfully'}
        </p>
      </div>

      <div className="messages-container" ref={messagesContainerRef}>
        <AnimatePresence>
          {messages.length === 0 ? (
            <motion.div
              className="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="empty-icon">🌙</div>
              <h3>How are you feeling?</h3>
              <p>Share your thoughts. I'll know when to listen, pause, or guide you to breathe.</p>
            </motion.div>
          ) : (
            messages.map((message) => (
              <Message key={message.id} message={message} />
            ))
          )}
        </AnimatePresence>

        {showSilence && <SilenceIndicator />}
        {isLoading && !showSilence && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {emojiParticles.map((particle) => (
          <motion.div
            key={particle.id}
            className="emoji-particle"
            style={{ 
              position: 'fixed', 
              left: `${particle.left}%`, 
              bottom: '0px',
              pointerEvents: 'none',
              zIndex: 999
            }}
            initial={{ y: 0, opacity: 0, scale: 0 }}
            animate={{ 
              x: particle.x, 
              y: particle.y, 
              opacity: [0, 1, 1, 0],
              scale: [0, 1, 1, 0],
              rotate: [0, 360]
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ 
              duration: 1.5,
              delay: particle.delay,
              ease: "easeOut"
            }}
          >
            {particle.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="input-container">
        <motion.div
          className="input-wrapper"
          whileFocus={{ scale: 1.02 }}
          transition={{ duration: 0.2 }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type how you're feeling..."
            className="chat-input"
            rows="1"
            disabled={isBreathing}
          />
          <motion.button
            onClick={handleSend}
            className="send-button"
            disabled={!input.trim() || isBreathing}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </motion.button>
        </motion.div>
        <p className="input-hint">
          Share your emotions freely. I'll respond thoughtfully—or not at all.
        </p>
      </div>
    </div>
  );
};

export default ChatInterface;
