import React from 'react';

export default function BrandLogo({ className = "w-9 h-9", ...props }) {
  return (
    <svg 
      viewBox="0 0 48 48" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      {/* Left Leaf */}
      <path 
        d="M24 42C24 42 6 30 6 16C6 8 13 4 19 4C24 4 24 14 24 14Z" 
        fill="url(#brand_grad_l)"
      />
      
      {/* Right Leaf */}
      <path 
        d="M24 42C24 42 42 30 42 16C42 8 35 4 29 4C24 4 24 14 24 14Z" 
        fill="url(#brand_grad_r)"
      />
      
      {/* Center Stem Line */}
      <path 
        d="M24 14V42" 
        stroke="rgba(255,255,255,0.4)" 
        strokeWidth="1.5" 
        strokeLinecap="round"
      />
      
      {/* Subtle organic drop / tech core in center */}
      <circle cx="24" cy="14" r="2.5" fill="#A7F3D0" />

      <defs>
        <linearGradient id="brand_grad_l" x1="6" y1="4" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4ADE80" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
        <linearGradient id="brand_grad_r" x1="42" y1="4" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" />
          <stop offset="1" stopColor="#064E3B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
