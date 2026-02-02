import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import BreathingCircle from './components/BreathingCircle';
import WelcomeScreen from './components/WelcomeScreen';
import './App.css';

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [showBreathing, setShowBreathing] = useState(false);
  const [breathingMessage, setBreathingMessage] = useState('');

  useEffect(() => {
    // Show welcome screen for 3 seconds
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleBreathingRequest = (message) => {
    setBreathingMessage(message);
    setShowBreathing(true);
  };

  const handleBreathingClose = () => {
    setShowBreathing(false);
    setBreathingMessage('');
  };

  return (
    <div className="app">
      {showWelcome && <WelcomeScreen />}
      {showBreathing && (
        <BreathingCircle 
          message={breathingMessage} 
          onClose={handleBreathingClose}
        />
      )}
      {!showWelcome && (
        <ChatInterface 
          onBreathingRequest={handleBreathingRequest}
          isBreathing={showBreathing}
        />
      )}
    </div>
  );
}

export default App;
