import React from 'react';

const variants = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  error: 'badge-danger',
  info: 'badge-info',
  neutral: 'badge-neutral',
};

export default function Badge({ variant = 'neutral', children, className = '' }) {
  return (
    <span className={`${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}
