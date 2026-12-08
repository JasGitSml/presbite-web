'use client';

import React from 'react';

interface PresbiteLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function PresbiteLogo({ size = 'md', showWordmark = true }: PresbiteLogoProps) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 68 : 36;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#13233A" />
        {/* Golden swoosh ring */}
        <path
          d="M14 34C14 23.5 22.5 15 33 15C43.5 15 51 23 51 33C51 43 42.5 50 32.5 50C25.5 50 20 46.5 17 41.5"
          stroke="#F5B82E"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Bite accent dot */}
        <circle cx="48" cy="19" r="3.5" fill="#F5B82E" />
        {/* Stylized P + Fork */}
        <path
          d="M25 46V24C25 22.3431 26.3431 21 28 21H34.5C39.1944 21 43 24.8056 43 29.5C43 34.1944 39.1944 38 34.5 38H29"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Fork tines */}
        <path
          d="M31 27V32M34 27V32M37 27V32"
          stroke="#F5B82E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-extrabold tracking-tight text-slate-900 dark:text-white ${
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl tracking-wide' : 'text-base'
          }`}
        >
          PRESBITE
        </span>
      )}
    </div>
  );
}
