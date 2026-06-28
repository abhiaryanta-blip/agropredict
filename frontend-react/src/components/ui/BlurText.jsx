import React from 'react';
import { motion } from 'framer-motion';

const BlurText = ({
  text = '',
  delay = 200,
  animateBy = 'words',
  direction = 'top',
  onAnimationComplete,
  className = '',
  ...props
}) => {
  const isWords = animateBy === 'words';
  const elements = isWords ? text.split(' ') : text.split('');
  const yOffset = direction === 'top' ? -20 : direction === 'bottom' ? 20 : 0;

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay / 1000,
        staggerChildren: 0.08,
      },
    },
  };

  const item = {
    hidden: { 
      opacity: 0, 
      y: yOffset,
      filter: 'blur(8px)',
    },
    visible: { 
      opacity: 1, 
      y: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        damping: 12,
        stiffness: 100,
      }
    },
  };

  return (
    <motion.div
      className={`inline-flex flex-wrap ${className}`}
      variants={container}
      initial="hidden"
      animate="visible"
      onAnimationComplete={onAnimationComplete}
      {...props}
    >
      {elements.map((el, i) => (
        <motion.span 
          key={i} 
          variants={item}
          className="inline-block"
          style={{ marginRight: isWords ? '0.25em' : '0' }}
        >
          {el === ' ' ? '\u00A0' : el}
        </motion.span>
      ))}
    </motion.div>
  );
};

export default BlurText;
