import React, { useState, useEffect, Children } from 'react';
import { motion } from 'framer-motion';

export const Card = ({ children, className = '' }) => (
  <div className={`sf-card p-6 sm:p-8 w-full shadow-2xl ${className}`}>
    {children}
  </div>
);

export default function CardSwap({
  children,
  cardDistance = 40, 
  verticalDistance = 40, 
  delay = 5000,
  pauseOnHover = false,
  className = '',
}) {
  const [order, setOrder] = useState([]);
  const [isHovered, setIsHovered] = useState(false);

  const items = Children.toArray(children);
  const count = items.length;

  // Initialize order array [0, 1, 2, ...]
  useEffect(() => {
    setOrder(Array.from({ length: count }, (_, i) => i));
  }, [count]);

  // Handle auto-swap
  useEffect(() => {
    if (count <= 1 || order.length === 0) return;
    if (pauseOnHover && isHovered) return;

    const timer = setInterval(() => {
      setOrder((prev) => {
        const next = [...prev];
        const first = next.shift(); // Move first to back
        next.push(first);
        return next;
      });
    }, delay);

    return () => clearInterval(timer);
  }, [count, delay, pauseOnHover, isHovered, order.length]);

  if (count === 0 || order.length === 0) return null;

  return (
    <div
      className={`relative flex items-center justify-center w-full h-full ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ perspective: 1000 }} // Gives a bit of depth
    >
      {items.map((child, i) => {
        const indexInStack = order.indexOf(i); // 0 is front, 1 is second, etc.
        const isFront = indexInStack === 0;
        
        // Calculate visuals based on position in stack
        const scale = 1 - indexInStack * 0.05; 
        const yOffset = -indexInStack * verticalDistance;
        const xOffset = indexInStack * cardDistance;
        const zIndex = count - indexInStack;
        // Fade out cards that are too far back
        const opacity = indexInStack < 3 ? 1 - (indexInStack * 0.15) : 0; 
        
        return (
          <motion.div
            key={i}
            className="absolute w-full flex justify-center"
            initial={false}
            animate={{
              scale,
              y: yOffset,
              x: xOffset,
              zIndex,
              opacity,
            }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 25,
            }}
            style={{
              pointerEvents: isFront ? 'auto' : 'none',
              transformOrigin: 'bottom left',
            }}
          >
            {child}
          </motion.div>
        );
      })}
    </div>
  );
}
