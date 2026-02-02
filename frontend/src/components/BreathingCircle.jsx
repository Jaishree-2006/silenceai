import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './BreathingCircle.css';

const BreathingCircle = ({ message, onClose }) => {
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState('inhale'); // inhale or exhale
  const [isComplete, setIsComplete] = useState(false);
  const totalCycles = 4;

  useEffect(() => {
    if (cycle >= totalCycles) {
      setIsComplete(true);
      return;
    }

    const phaseTimer = setInterval(() => {
      setPhase(prev => {
        if (prev === 'inhale') {
          return 'exhale';
        } else {
          setCycle(c => c + 1);
          return 'inhale';
        }
      });
    }, 4000); // 4 seconds per phase

    return () => clearInterval(phaseTimer);
  }, [cycle]);

  const handleRepeat = () => {
    setCycle(0);
    setPhase('inhale');
    setIsComplete(false);
  };

  return (
    <motion.div
      className="breathing-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="breathing-container">
        {!isComplete ? (
          <>
            <motion.div
              className="breathing-circle"
              animate={{
                scale: phase === 'inhale' ? [1, 1.4] : [1.4, 1],
              }}
              transition={{
                duration: 4,
                ease: "easeInOut"
              }}
            >
              <motion.div
                className="breathing-circle-inner"
                animate={{
                  scale: phase === 'inhale' ? [1, 0.8] : [0.8, 1],
                  opacity: phase === 'inhale' ? [0.6, 1] : [1, 0.6],
                }}
                transition={{
                  duration: 4,
                  ease: "easeInOut"
                }}
              />
            </motion.div>
            
            <motion.div
              className="breathing-text"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.p
                className="breathe-label"
                key={phase}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {phase === 'inhale' ? 'Inhale...' : 'Exhale...'}
              </motion.p>
              <p className="breathing-counter">
                Cycle {cycle + 1} of {totalCycles}
              </p>
              {message && (
                <motion.p
                  className="breathing-message"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {message}
                </motion.p>
              )}
            </motion.div>
          </>
        ) : (
          <motion.div
            className="breathing-complete"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2>Well done! 🌟</h2>
            <p>Do you want to do one more round?</p>
            <div className="breathing-buttons">
              <button className="btn-breathing" onClick={handleRepeat}>
                Yes, one more time
              </button>
              <button className="btn-breathing btn-secondary" onClick={onClose}>
                That's enough
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default BreathingCircle;
