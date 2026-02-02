import React from 'react';
import { motion } from 'framer-motion';
import './SilenceIndicator.css';

const SilenceIndicator = () => {
  return (
    <motion.div
      className="silence-indicator"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div
        className="silence-icon"
        animate={{
          opacity: [0.3, 1, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        ...
      </motion.div>
      <p className="silence-text">Taking a moment of silence</p>
    </motion.div>
  );
};

export default SilenceIndicator;
