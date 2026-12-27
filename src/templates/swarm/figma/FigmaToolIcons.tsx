export type ToolKind = 'arrow' | 'crosshair' | 'ibeam' | 'pen' | 'duplicate' | 'ew' | 'ns'

export const SWARM_PALETTE = [
  '#F24E1E',
  '#A259FF',
  '#1ABCFE',
  '#0ACF83',
  '#FF7262',
  '#FFC700',
  '#9747FF',
  '#E8467C',
  '#14AE5C',
  '#0D99FF',
  '#FF8A00',
  '#00B5CE',
] as const

export function FigmaToolSvg({ tool, color = 'currentColor' }: { tool: ToolKind; color?: string }) {
  if (tool === 'crosshair') {
    return (
      <svg width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
        <path d="M9.5 1.5V17.5M1.5 9.5H17.5" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M9.5 2V17M2 9.5H17" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (tool === 'ibeam') {
    return (
      <svg width="14" height="20" viewBox="0 0 14 20" fill="none" aria-hidden="true">
        <path d="M4 2H10M4 18H10M7 2V18" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M4 2H10M4 18H10M7 2V18" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (tool === 'pen') {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M2 2L14 6.5L10.2 10.2L6.5 14L2 2Z"
          fill="#ffffff"
          stroke={color}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="8" r="1.4" fill={color} />
      </svg>
    )
  }
  if (tool === 'duplicate') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.5 5.5L18.5 12L13.1 13.7L11 19.1L6.5 5.5Z"
          fill="#ffffff"
          stroke="#121417"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M2 2L14 8.5L8.6 10.2L6.5 15.6L2 2Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (tool === 'ew') {
    return (
      <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
        <path
          d="M2 7H20M6 3L2 7L6 11M16 3L20 7L16 11"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 7H20M6 3L2 7L6 11M16 3L20 7L16 11"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (tool === 'ns') {
    return (
      <svg width="14" height="22" viewBox="0 0 14 22" fill="none" aria-hidden="true">
        <path
          d="M7 2V20M3 6L7 2L11 6M3 16L7 20L11 16"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 2V20M3 6L7 2L11 6M3 16L7 20L11 16"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <svg width="17" height="19" viewBox="0 0 18 20" fill="none" aria-hidden="true">
      <path
        d="M1.5 1.5L15.5 9.2L9.1 11.1L6.6 17.8L1.5 1.5Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
