import React from 'react';
import { motion } from 'framer-motion';
import './Message.css';

const Message = ({ message }) => {
  const isUser = message.sender === 'user';

  return (
    <motion.div
      className={`message ${isUser ? 'user-message' : 'ai-message'}`}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="message-content">
        <p>{message.text}</p>
      </div>
      <span className="message-time">
        {new Date(message.timestamp).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit' 
        })}
      </span>
    </motion.div>
  );
};

export default Message;
