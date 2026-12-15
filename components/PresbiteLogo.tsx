'use client';

import React, { useId } from 'react';

interface PresbiteLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function PresbiteLogo({ size = 'md', showWordmark = true }: PresbiteLogoProps) {
  const iconSize = size === 'sm' ? 30 : size === 'lg' ? 76 : 38;
  const clipId = useId();

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="16" y="10" width="88" height="96" rx="28" />
          </clipPath>
        </defs>

        {/* Back tips of orbital swoosh */}
        <path
          d="M16 40C9 49 7 58 11 67L18 65C15 57 16 49 18 42Z"
          fill="#F5B82E"
        />
        <path
          d="M104 42C111 50 112 58 108 66L101 64C104 57 104 50 102 44Z"
          fill="#F5B82E"
        />

        {/* Navy rounded-square badge */}
        <rect
          x="16"
          y="10"
          width="88"
          height="96"
          rx="28"
          fill="#0A294B"
          stroke="#E5E7EB"
          strokeWidth="2.5"
        />

        {/* Interior artwork clipped to badge */}
        <g clipPath={`url(#${clipId})`}>
          {/* Bottom-right white curve accent */}
          <path
            d="M65 107C72 95 82 86 95 79C100 76 103 70 105 63V107H65Z"
            fill="#FFFFFF"
          />

          {/* White stylized fork/spatula P */}
          <path
            d="M36 107L39 41C39.6 28 45 23 55 23H71C76.5 23 79 26 79 32V46C79 56 72 62 61 63C54 63.6 51 67 50.5 74L48.5 107H36Z"
            fill="#FFFFFF"
          />

          {/* Two navy fork-tine cutouts */}
          <rect
            x="53"
            y="29"
            width="5"
            height="15"
            rx="2.5"
            transform="rotate(8 55.5 36.5)"
            fill="#0A294B"
          />
          <rect
            x="63"
            y="29"
            width="5"
            height="15"
            rx="2.5"
            transform="rotate(8 65.5 36.5)"
            fill="#0A294B"
          />

          {/* Top-right golden circle with navy heart */}
          <circle cx="88" cy="29" r="11.5" fill="#F5B82E" />
          <path
            d="M88 33.4C88 33.4 83.2 30.2 83.2 27.3C83.2 25.8 84.4 24.7 85.8 24.7C86.8 24.7 87.6 25.3 88 26.1C88.4 25.3 89.2 24.7 90.2 24.7C91.6 24.7 92.8 25.8 92.8 27.3C92.8 30.2 88 33.4 88 33.4Z"
            fill="#0A294B"
          />
        </g>

        {/* Subtle inner rim */}
        <rect
          x="16"
          y="10"
          width="88"
          height="96"
          rx="28"
          stroke="#FFFFFF"
          strokeOpacity="0.85"
          strokeWidth="1.5"
        />

        {/* Foreground golden orbital swoosh */}
        <path
          d="M15 41C5 56 8 78 30 92C53 106 89 101 106 81C114 71 114 55 105 42C111 54 109 67 99 76C82 91 51 94 31 81C13 70 10 54 15 41Z"
          fill="#F5B82E"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-semibold tracking-tight text-[#111827] dark:text-[#FAF8F5] ${
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl tracking-wide' : 'text-base'
          }`}
        >
          PRESBITE
        </span>
      )}
    </div>
  );
}
