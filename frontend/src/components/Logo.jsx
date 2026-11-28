import React from 'react';

export function Logo({ variant = 'primary', size = 32 }) {
  const isMono = variant === 'monochrome';
  const strokeColor = isMono ? 'currentColor' : '#292B27';
  const primaryFill = isMono ? 'currentColor' : '#C96F4A';
  const accentFill = isMono ? 'currentColor' : '#78866B';
  const sandFill = isMono ? 'currentColor' : '#E9DFD1';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontFamily: 'var(--font-heading)',
        fontWeight: 700,
        fontSize: '19px',
        color: strokeColor,
        letterSpacing: '-0.02em',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="32" height="32" rx="8" fill={sandFill} fillOpacity={isMono ? 0.12 : 1} stroke={strokeColor} strokeWidth="1.5" />
        <path
          d="M8 17L18 9L28 17V27C28 27.5523 27.5523 28 27 28H9C8.44772 28 8 27.5523 8 27V17Z"
          fill="#FFFFFF"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="11" y="18" width="6" height="7" rx="1" fill={primaryFill} />
        <rect x="19" y="18" width="6" height="4" rx="1" fill={accentFill} />
        <circle cx="22" cy="24.5" r="1.5" fill={primaryFill} />
      </svg>
      {variant !== 'compact' && <span>WallPalette</span>}
    </span>
  );
}
