import React, { useId } from 'react'

/**
 * Unified Nexio HUB Brand Logo Mark + Wordmark.
 * Folded 3D ribbon-N squircle icon with top-right 4-point sparkle,
 * violet-dotted "Nexio", and Crown "HUB" badge.
 */
export function NexioMark({ size = 32, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const bgTL = `nexioBgGlowTL-${uid}`
  const bgBR = `nexioBgGlowBR-${uid}`
  const borderId = `nexioSquircleBorder-${uid}`
  const leftId = `nexioLegLeft-${uid}`
  const midId = `nexioMidDiag-${uid}`
  const rightId = `nexioLegRight-${uid}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={bgTL} cx="15%" cy="15%" r="65%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#070814" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={bgBR} cx="85%" cy="85%" r="60%">
          <stop offset="0%" stopColor="#4c0519" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#070814" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={borderId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#9333ea" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ec4899" stopOpacity="0.75" />
        </linearGradient>

        {/* Ribbon Gradients */}
        <linearGradient id={leftId} x1="14" y1="46" x2="29" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4338ca" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id={midId} x1="22" y1="20" x2="41" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9333ea" />
          <stop offset="55%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#d946ef" />
        </linearGradient>
        <linearGradient id={rightId} x1="37" y1="45" x2="53" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d946ef" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
      </defs>

      {/* Deep Obsidian Squircle Base + Ambient Glows */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#070814" />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgTL})`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgBR})`} />
      <rect x="2.6" y="2.6" width="58.8" height="58.8" rx="15.4" stroke={`url(#${borderId})`} strokeWidth="1.2" />

      {/* 1. Left Ribbon Leg (flat bottom-left base rising to rounded peak) */}
      <path
        d="M13 45.5C12.2 45.5 11.7 44.7 12.1 44L20.5 26C22.3 22.1 25.1 20.5 27.6 20.5C29.8 20.5 31.2 21.8 31.8 23.6L25.5 34.5L21 44C20.5 45 19.6 45.5 18.5 45.5H13Z"
        fill={`url(#${leftId})`}
      />

      {/* 2. Right Ascending Ribbon Arm (flat top-right tip, tucked behind fold) */}
      <path
        d="M36.8 42.5C38.4 45.6 42.8 45.8 44.8 42.2L53.8 23.5C54.2 22.7 53.6 21.8 52.7 21.8H46.8C45.7 21.8 44.7 22.4 44.2 23.4L36.2 38.8L36.8 42.5Z"
        fill={`url(#${rightId})`}
      />

      {/* 3. Center Folded Diagonal Ribbon (connects top arch smoothly to bottom valley) */}
      <path
        d="M20.5 26C22.4 22 25.2 20.5 27.8 20.5C30.2 20.5 32.1 22 33.4 24.8L41.8 41.2C42.9 43.4 41.4 45.5 39.2 45.5C37.4 45.5 36.1 44.5 35.1 42.6L26.2 26.2C25.3 24.6 23.2 24.4 21.6 25.8L20.5 26Z"
        fill={`url(#${midId})`}
      />

      {/* Top-left subtle fold shadow */}
      <path
        d="M21.2 26.2C22.7 24.5 25 24.6 26.2 26.5L27.8 29.4L24.2 32.2L21.2 26.2Z"
        fill="#311068"
        opacity="0.35"
      />

      {/* Bottom-right subtle ribbon fold shadow */}
      <path
        d="M36.2 38.8L39.8 44.2C41 44.9 42.6 44.3 43.4 42.9L38.6 34.4L36.2 38.8Z"
        fill="#9d174d"
        opacity="0.35"
      />

      {/* Crisp 4-Point Sparkle Star */}
      <path
        d="M49.5 7.8Q49.8 12.2 54.2 12.5Q49.8 12.8 49.5 17.2Q49.2 12.8 44.8 12.5Q49.2 12.2 49.5 7.8Z"
        fill="#ffffff"
      />
    </svg>
  )
}

export default function NexioLogo({
  size = 32,
  showText = true,
  showHub = true,
  variant = 'dark',
  className = '',
}) {
  const isLightText = variant === 'light'
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <NexioMark
        size={size}
        className="shrink-0 drop-shadow-[0_2px_10px_rgba(168,85,247,0.32)] transition-transform duration-200"
      />
      {showText && (
        <span className="inline-flex items-center gap-2">
          {/* "Nexio" with purple gradient dot on "i" */}
          <span
            className={`font-extrabold tracking-tight leading-none inline-flex items-baseline ${
              isLightText ? 'text-white text-[19px]' : 'text-[#0b0f1e] text-[19px]'
            }`}
          >
            <span>Nex</span>
            <span className="relative inline-block">
              <span>&#305;</span>
              <span
                aria-hidden="true"
                className="absolute left-1/2 -translate-x-1/2 -top-[0.06em] w-[0.23em] h-[0.23em] rounded-full bg-gradient-to-br from-[#6366f1] to-[#a855f7]"
              />
            </span>
            <span>o</span>
          </span>

          {showHub && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold tracking-wide text-white leading-none shadow-[0_2px_8px_rgba(99,102,241,0.35)]"
              style={{
                background: 'linear-gradient(135deg, #2563eb 0%, #6d28d9 55%, #a855f7 100%)',
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 18h18v2H3v-2zm0-2L1 6l6 4 5-6 5 6 6-4-2 10H3z" />
              </svg>
              <span>HUB</span>
            </span>
          )}
        </span>
      )}
    </span>
  )
}
