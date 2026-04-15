import React from "react";

interface CyberneticEyeIconProps {
  className?: string;
  size?: number;
}

export function CyberneticEyeIcon({ className = "", size = 28 }: CyberneticEyeIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        filter:
          "drop-shadow(0 0 4px rgba(0,200,255,0.9)) drop-shadow(0 0 10px rgba(0,160,255,0.6)) drop-shadow(0 0 20px rgba(59,130,246,0.4))",
      }}
    >
      {/* Outer eye shape */}
      <path
        d="M3 30 C20 5, 80 5, 97 30 C80 55, 20 55, 3 30 Z"
        stroke="url(#eyeGrad)"
        strokeWidth="3"
        fill="rgba(0,10,30,0.85)"
      />

      {/* Circuit lines left */}
      <line x1="18" y1="30" x2="10" y2="22" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="10" cy="22" r="1.5" fill="#00c8ff" opacity="0.9" />
      <line x1="18" y1="30" x2="8" y2="30" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="8" cy="30" r="1.5" fill="#00c8ff" opacity="0.9" />
      <line x1="18" y1="30" x2="10" y2="38" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="10" cy="38" r="1.5" fill="#00c8ff" opacity="0.9" />

      {/* Circuit lines right */}
      <line x1="82" y1="30" x2="90" y2="22" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="90" cy="22" r="1.5" fill="#00c8ff" opacity="0.9" />
      <line x1="82" y1="30" x2="92" y2="30" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="92" cy="30" r="1.5" fill="#00c8ff" opacity="0.9" />
      <line x1="82" y1="30" x2="90" y2="38" stroke="#00c8ff" strokeWidth="1.2" opacity="0.7" />
      <circle cx="90" cy="38" r="1.5" fill="#00c8ff" opacity="0.9" />

      {/* Gear body */}
      <g transform="translate(50,30)">
        {/* Gear teeth */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <rect
            key={i}
            x="-4"
            y="-16"
            width="8"
            height="6"
            rx="1"
            fill="url(#gearGrad)"
            transform={`rotate(${angle})`}
          />
        ))}
        {/* Gear ring */}
        <circle cx="0" cy="0" r="12" fill="url(#gearGrad)" />
        {/* Inner ring */}
        <circle cx="0" cy="0" r="6" fill="rgba(0,10,30,0.9)" />
        {/* Star burst */}
        <line x1="0" y1="-5" x2="0" y2="5" stroke="white" strokeWidth="1.5" opacity="0.95" />
        <line x1="-5" y1="0" x2="5" y2="0" stroke="white" strokeWidth="1.5" opacity="0.95" />
        <line x1="-3.5" y1="-3.5" x2="3.5" y2="3.5" stroke="white" strokeWidth="1" opacity="0.7" />
        <line x1="3.5" y1="-3.5" x2="-3.5" y2="3.5" stroke="white" strokeWidth="1" opacity="0.7" />
        {/* Center gleam */}
        <circle cx="0" cy="0" r="2" fill="white" opacity="0.95" />
      </g>

      {/* Gradients */}
      <defs>
        <linearGradient id="eyeGrad" x1="0" y1="0" x2="100" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00c8ff" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#00c8ff" />
        </linearGradient>
        <linearGradient id="gearGrad" x1="-1" y1="-1" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
    </svg>
  );
}
