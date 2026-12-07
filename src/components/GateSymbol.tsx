import type { GateType } from '../engine/circuit';

interface GateSymbolProps {
  type: GateType;
  active?: boolean;
  size?: 'sm' | 'lg';
}

/**
 * Renders distinctive IEEE/ANSI logic gate SVG symbols.
 * Shared across palette tiles and interactive canvas nodes.
 */
export function GateSymbol({ type, active = false, size = 'lg' }: GateSymbolProps) {
  const strokeColor = active ? '#8aebff' : '#94a3b8';
  const fillColor = active ? '#0d2238' : '#0d1c2e';

  if (size === 'sm') {
    return (
      <svg
        className="w-7 h-5 shrink-0"
        fill="none"
        stroke={active ? '#8aebff' : '#22d3ee'}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        viewBox="0 0 36 24"
        aria-hidden="true"
      >
        {type === 'AND' && (
          <>
            <path d="M6 4H16C22.6274 4 28 7.58172 28 12C28 16.4183 22.6274 20 16 20H6V4Z" />
            <line x1="0" y1="8" x2="6" y2="8" />
            <line x1="0" y1="16" x2="6" y2="16" />
            <line x1="28" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'OR' && (
          <>
            <path d="M5 4C8 8 8 16 5 20H14C21 20 26 16 29 12C26 8 21 4 14 4H5Z" />
            <line x1="0" y1="8" x2="6.5" y2="8" />
            <line x1="0" y1="16" x2="6.5" y2="16" />
            <line x1="29" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'NOT' && (
          <>
            <path d="M6 4L24 12L6 20V4Z" />
            <circle cx="27" cy="12" r="2.5" />
            <line x1="0" y1="12" x2="6" y2="12" />
            <line x1="29.5" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'NAND' && (
          <>
            <path d="M6 4H15C21 4 25 7.5 25 12C25 16.5 21 20 15 20H6V4Z" />
            <circle cx="28" cy="12" r="2.5" />
            <line x1="0" y1="8" x2="6" y2="8" />
            <line x1="0" y1="16" x2="6" y2="16" />
            <line x1="30.5" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'NOR' && (
          <>
            <path d="M5 4C8 8 8 16 5 20H13C19 20 23.5 16 26 12C23.5 8 19 4 13 4H5Z" />
            <circle cx="29" cy="12" r="2.5" />
            <line x1="0" y1="8" x2="6.5" y2="8" />
            <line x1="0" y1="16" x2="6.5" y2="16" />
            <line x1="31.5" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'XOR' && (
          <>
            <path d="M3 4C6 8 6 16 3 20" />
            <path d="M7 4C10 8 10 16 7 20H15C21.5 20 26.5 16 29 12C26.5 8 21.5 4 15 4H7Z" />
            <line x1="0" y1="8" x2="5" y2="8" />
            <line x1="0" y1="16" x2="5" y2="16" />
            <line x1="29" y1="12" x2="36" y2="12" />
          </>
        )}
        {type === 'XNOR' && (
          <>
            <path d="M3 4C6 8 6 16 3 20" />
            <path d="M7 4C10 8 10 16 7 20H14C20 20 24 16 26.5 12C24 8 20 4 14 4H7Z" />
            <circle cx="29.5" cy="12" r="2.5" />
            <line x1="0" y1="8" x2="5" y2="8" />
            <line x1="0" y1="16" x2="5" y2="16" />
            <line x1="32" y1="12" x2="36" y2="12" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg
      className={`w-20 h-14 transition-all duration-150 ${active ? 'signal-glow-cyan' : ''}`}
      fill="none"
      stroke={strokeColor}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 80 56"
      aria-hidden="true"
    >
      {type === 'AND' && (
        <>
          <path d="M16 8H38C52 8 62 17 62 28C62 39 52 48 38 48H16V8Z" fill={fillColor} />
          <line x1="0" y1="18" x2="16" y2="18" />
          <line x1="0" y1="38" x2="16" y2="38" />
          <line x1="62" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'OR' && (
        <>
          <path d="M14 8C21 16 21 40 14 48H33C48 48 59 38 65 28C59 18 48 8 33 8H14Z" fill={fillColor} />
          <line x1="0" y1="18" x2="17.5" y2="18" />
          <line x1="0" y1="38" x2="17.5" y2="38" />
          <line x1="65" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'NOT' && (
        <>
          <path d="M16 9L56 28L16 47V9Z" fill={fillColor} />
          <circle cx="62" cy="28" r="5" fill={fillColor} />
          <line x1="0" y1="28" x2="16" y2="28" />
          <line x1="67" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'NAND' && (
        <>
          <path d="M16 8H35C48 8 56 17 56 28C56 39 48 48 35 48H16V8Z" fill={fillColor} />
          <circle cx="62" cy="28" r="5" fill={fillColor} />
          <line x1="0" y1="18" x2="16" y2="18" />
          <line x1="0" y1="38" x2="16" y2="38" />
          <line x1="67" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'NOR' && (
        <>
          <path d="M14 8C21 16 21 40 14 48H31C44 48 53 38 58 28C53 18 44 8 31 8H14Z" fill={fillColor} />
          <circle cx="64" cy="28" r="5" fill={fillColor} />
          <line x1="0" y1="18" x2="17.5" y2="18" />
          <line x1="0" y1="38" x2="17.5" y2="38" />
          <line x1="69" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'XOR' && (
        <>
          <path d="M9 8C16 16 16 40 9 48" />
          <path d="M17 8C24 16 24 40 17 48H34C48 48 59 38 65 28C59 18 48 8 34 8H17Z" fill={fillColor} />
          <line x1="0" y1="18" x2="13" y2="18" />
          <line x1="0" y1="38" x2="13" y2="38" />
          <line x1="65" y1="28" x2="80" y2="28" />
        </>
      )}
      {type === 'XNOR' && (
        <>
          <path d="M9 8C16 16 16 40 9 48" />
          <path d="M17 8C24 16 24 40 17 48H31C44 48 53 38 58 28C53 18 44 8 31 8H17Z" fill={fillColor} />
          <circle cx="64" cy="28" r="5" fill={fillColor} />
          <line x1="0" y1="18" x2="13" y2="18" />
          <line x1="0" y1="38" x2="13" y2="38" />
          <line x1="69" y1="28" x2="80" y2="28" />
        </>
      )}
    </svg>
  );
}
