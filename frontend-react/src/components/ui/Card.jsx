import React from 'react';

const staggerClass = ['', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4', 'stagger-5', 'stagger-6', 'stagger-7', 'stagger-8'];

export default function Card({
  children,
  className = '',
  padding = true,
  interactive = false,
  soft = false,
  reveal = false,
  revealDelay = 0,
}) {
  const base = interactive ? 'sf-card-interactive' : soft ? 'sf-card sf-surface-soft' : 'sf-card';
  const revealCls = reveal ? `animate-fade-up ${staggerClass[revealDelay] || ''}` : '';
  return (
    <div className={`${base} ${revealCls} ${padding ? 'p-4 sm:p-6 md:p-8' : ''} ${className}`}>
      {children}
    </div>
  );
}
