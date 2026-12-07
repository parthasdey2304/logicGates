import {
  getBaseNodeSize,
  getBasePins,
  isClassicGate,
  type Bit,
  type ClassicNode,
  type ClassicNodeType,
} from './classicEngine';
import type { ThemePalette } from './classicTheme';

/**
 * Renders the icon preview used inside the "Select element to add" drawer.
 */
export function ClassicElementIcon({
  type,
  stroke = '#222222',
}: {
  type: ClassicNodeType;
  stroke?: string;
}) {
  if (isClassicGate(type)) {
    const is3 = type.endsWith('3');
    const isNot = type === 'NOT' || type === 'NAND' || type === 'NOR' || type === 'XNOR' || type === 'NAND3' || type === 'NOR3';
    const isOr = type === 'OR' || type === 'NOR' || type === 'XOR' || type === 'XNOR' || type === 'OR3' || type === 'NOR3';
    const isXor = type === 'XOR' || type === 'XNOR';
    const isBufOrNot = type === 'NOT' || type === 'BUFFER';

    return (
      <svg width="44" height="28" viewBox="0 0 80 40" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {isBufOrNot ? (
          <>
            <path d="M22 6 L56 20 L22 34 Z" />
            <line x1="2" y1="20" x2="22" y2="20" />
            {isNot ? (
              <>
                <circle cx="61" cy="20" r="4.5" />
                <line x1="65.5" y1="20" x2="78" y2="20" />
              </>
            ) : (
              <line x1="56" y1="20" x2="78" y2="20" />
            )}
          </>
        ) : isOr ? (
          <>
            {isXor && <path d="M13 6 C20 13 20 27 13 34" />}
            <path d="M20 6 C27 13 27 27 20 34 H40 C51 34 59 27 64 20 C59 13 51 6 40 6 H20 Z" />
            {is3 ? (
              <>
                <line x1="2" y1="10" x2="23" y2="10" />
                <line x1="2" y1="20" x2="23" y2="20" />
                <line x1="2" y1="30" x2="23" y2="30" />
              </>
            ) : (
              <>
                <line x1="2" y1="12" x2="23" y2="12" />
                <line x1="2" y1="28" x2="23" y2="28" />
              </>
            )}
            {isNot ? (
              <>
                <circle cx="68.5" cy="20" r="4" />
                <line x1="72.5" y1="20" x2="79" y2="20" />
              </>
            ) : (
              <line x1="64" y1="20" x2="79" y2="20" />
            )}
          </>
        ) : (
          <>
            <path d="M22 6 H42 C53 6 60 12 60 20 C60 28 53 34 42 34 H22 Z" />
            {is3 ? (
              <>
                <line x1="2" y1="10" x2="22" y2="10" />
                <line x1="2" y1="20" x2="22" y2="20" />
                <line x1="2" y1="30" x2="22" y2="30" />
              </>
            ) : (
              <>
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="2" y1="28" x2="22" y2="28" />
              </>
            )}
            {isNot ? (
              <>
                <circle cx="65" cy="20" r="4.5" />
                <line x1="69.5" y1="20" x2="79" y2="20" />
              </>
            ) : (
              <line x1="60" y1="20" x2="79" y2="20" />
            )}
          </>
        )}
      </svg>
    );
  }

  if (type === 'SWITCH') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2">
        <rect x="8" y="4" width="20" height="24" rx="2.5" />
        <rect x="14" y="8.5" width="8" height="15" rx="1" fill="#DF2C14" fillOpacity="0.18" />
        <line x1="14" y1="16" x2="22" y2="16" strokeWidth="1.4" />
        <line x1="18" y1="28" x2="18" y2="34" />
      </svg>
    );
  }

  if (type === 'BUTTON') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2">
        <rect x="8" y="4" width="20" height="24" rx="2.5" />
        <circle cx="18" cy="16" r="6.2" fill="#DF2C14" stroke={stroke} strokeWidth="1.5" />
        <line x1="18" y1="28" x2="18" y2="34" />
      </svg>
    );
  }

  if (type === 'LIGHT') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 4C12.5 4 9 8 9 13C9 16.5 11.2 19 13.5 21.5V25H22.5V21.5C24.8 19 27 16.5 27 13C27 8 23.5 4 18 4Z" />
        <path d="M15.5 25V16L18 18.5L20.5 16V25" strokeWidth="1.3" />
        <line x1="14" y1="27.5" x2="22" y2="27.5" strokeWidth="1.6" />
        <line x1="18" y1="28" x2="18" y2="34" />
      </svg>
    );
  }

  if (type === 'RGB_LED') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2">
        <path d="M11 24V15C11 10.5 14 7.5 18 7.5C22 7.5 25 10.5 25 15V24H11Z" fill="#4edea3" fillOpacity="0.25" />
        <line x1="9" y1="24" x2="27" y2="24" />
        <line x1="18" y1="24" x2="18" y2="32" />
      </svg>
    );
  }

  if (type === 'FLASHLIGHT') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round">
        <rect x="13" y="13" width="10" height="16" rx="2" />
        <path d="M11 9H25L23 13H13L11 9Z" />
        <line x1="18" y1="3" x2="18" y2="6" />
        <line x1="10" y1="5" x2="12" y2="7" />
        <line x1="26" y1="5" x2="24" y2="7" />
      </svg>
    );
  }

  if (type === 'SEVEN_SEG') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2">
        <rect x="8" y="4" width="20" height="28" rx="3" />
        <path d="M13 10H23M13 18H23M13 26H23M13 10V18M23 10V18M13 18V26M23 18V26" stroke="#DF2C14" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'CLOCK_1HZ') {
    return (
      <svg width="32" height="24" viewBox="0 0 36 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="2,16 8,16 8,8 16,8 16,16 24,16 24,8 32,8" />
      </svg>
    );
  }

  if (type === 'HIGH' || type === 'LOW') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2">
        <rect x="6" y="6" width="24" height="24" rx="4" />
        <text x="18" y="23" textAnchor="middle" fill={type === 'HIGH' ? '#DF2C14' : stroke} stroke="none" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono">
          {type === 'HIGH' ? '1' : '0'}
        </text>
      </svg>
    );
  }

  if (type === 'NODE') {
    return (
      <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.4">
        <line x1="4" y1="18" x2="32" y2="18" />
        <circle cx="18" cy="18" r="5" fill={stroke} />
      </svg>
    );
  }

  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" stroke={stroke} strokeWidth="2.2">
      <text x="18" y="24" textAnchor="middle" fill={stroke} stroke="none" fontSize="20" fontWeight="700" fontFamily="serif">
        T
      </text>
    </svg>
  );
}

interface ClassicNodeShapeProps {
  node: ClassicNode;
  outVal: Bit;
  inVals: Record<string, Bit>;
  selected: boolean;
  palette: ThemePalette;
}

/**
 * Renders the exact transparent-interior Android schematic drawing for each node,
 * rotated seamlessly around its bounding box center.
 */
export function ClassicNodeShape({
  node,
  outVal,
  inVals,
  selected,
  palette,
}: ClassicNodeShapeProps) {
  const base = getBaseNodeSize(node.type);
  const stroke = selected ? palette.selectedTeal : palette.stroke;
  const cx = base.width / 2;
  const cy = base.height / 2;

  // For rotated nodes inside rotated container, SVG uses base dimensions and CSS transform rotates cleanly
  const renderGateSvg = () => {
    const is3 = node.type.endsWith('3');
    const h = base.height; // 40 or 60
    const midY = h / 2;
    const isNot =
      node.type === 'NOT' ||
      node.type === 'NAND' ||
      node.type === 'NOR' ||
      node.type === 'XNOR' ||
      node.type === 'NAND3' ||
      node.type === 'NOR3';
    const isOr =
      node.type === 'OR' ||
      node.type === 'NOR' ||
      node.type === 'XOR' ||
      node.type === 'XNOR' ||
      node.type === 'OR3' ||
      node.type === 'NOR3';
    const isXor = node.type === 'XOR' || node.type === 'XNOR';
    const isBufOrNot = node.type === 'NOT' || node.type === 'BUFFER';

    const inputOffsets = is3 ? [10, 30, 50] : isBufOrNot ? [20] : [10, 30];

    return (
      <svg
        width={base.width}
        height={base.height}
        viewBox={`0 0 ${base.width} ${base.height}`}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="overflow-visible pointer-events-none"
      >
        {isBufOrNot && (
          <>
            <path d="M22 6 L56 20 L22 34 Z" fill="transparent" />
            <line x1="0" y1="20" x2="22" y2="20" />
            {isNot ? (
              <>
                <circle cx="60" cy="20" r="3.6" fill={palette.canvasBg} />
                <line x1="63.6" y1="20" x2="80" y2="20" />
              </>
            ) : (
              <line x1="56" y1="20" x2="80" y2="20" />
            )}
          </>
        )}

        {!isBufOrNot && isOr && (
          <>
            {isXor && (
              <path d={`M14 5 C21 ${h * 0.35} 21 ${h * 0.65} 14 ${h - 5}`} />
            )}
            <path
              d={`M20 5 C27 ${h * 0.35} 27 ${h * 0.65} 20 ${h - 5} H37 C48 ${h - 5} 56 ${h * 0.72} 62 ${midY} C56 ${h * 0.28} 48 5 37 5 H20 Z`}
              fill="transparent"
            />
            {inputOffsets.map((iy) => (
              <line key={iy} x1="0" y1={iy} x2={23.5} y2={iy} />
            ))}
            {isNot ? (
              <>
                <circle cx="66" cy={midY} r="3.6" fill={palette.canvasBg} />
                <line x1="69.6" y1={midY} x2="80" y2={midY} />
              </>
            ) : (
              <line x1="62" y1={midY} x2="80" y2={midY} />
            )}
          </>
        )}

        {!isBufOrNot && !isOr && (
          <>
            <path
              d={`M22 5 H40 C51 5 59 ${h * 0.26} 59 ${midY} C59 ${h * 0.74} 51 ${h - 5} 40 ${h - 5} H22 Z`}
              fill="transparent"
            />
            {inputOffsets.map((iy) => (
              <line key={iy} x1="0" y1={iy} x2="22" y2={iy} />
            ))}
            {isNot ? (
              <>
                <circle cx="63" cy={midY} r="3.6" fill={palette.canvasBg} />
                <line x1="66.6" y1={midY} x2="80" y2={midY} />
              </>
            ) : (
              <line x1="59" y1={midY} x2="80" y2={midY} />
            )}
          </>
        )}
      </svg>
    );
  };

  const renderShape = () => {
    if (isClassicGate(node.type)) {
      return renderGateSvg();
    }

    if (node.type === 'SWITCH') {
      const isOn = outVal === 1;
      return (
        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" className="overflow-visible pointer-events-none">
          <rect
            x="6"
            y="3"
            width="28"
            height="33"
            rx="3"
            fill={palette.surfaceCard}
            stroke={stroke}
            strokeWidth="1.75"
          />
          <rect
            x="14.5"
            y="8.5"
            width="11"
            height="22"
            rx="1.2"
            fill={isOn ? '#DF2C14' : palette.canvasBg}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <line
            x1="15"
            y1={isOn ? 16 : 23}
            x2="25"
            y2={isOn ? 16 : 23}
            stroke={isOn ? '#FFFFFF' : stroke}
            strokeWidth="1.4"
          />
          <line x1="20" y1="36" x2="20" y2="50" stroke={isOn ? palette.wireOn : stroke} strokeWidth="1.85" />
        </svg>
      );
    }

    if (node.type === 'BUTTON') {
      const isOn = outVal === 1;
      return (
        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" className="overflow-visible pointer-events-none">
          <rect
            x="6"
            y="3"
            width="28"
            height="33"
            rx="3"
            fill={palette.surfaceCard}
            stroke={stroke}
            strokeWidth="1.75"
          />
          <circle
            cx="20"
            cy="19.5"
            r="8.5"
            fill={isOn ? '#FF3B1F' : '#D32F2F'}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <circle cx="20" cy="19.5" r="5.5" fill={isOn ? '#FF8A65' : '#E53935'} />
          <line x1="20" y1="36" x2="20" y2="50" stroke={isOn ? palette.wireOn : stroke} strokeWidth="1.85" />
        </svg>
      );
    }

    if (node.type === 'HIGH' || node.type === 'LOW') {
      const isHigh = node.type === 'HIGH';
      return (
        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" className="overflow-visible pointer-events-none">
          <rect
            x="5"
            y="3"
            width="30"
            height="34"
            rx="4"
            fill={palette.surfaceCard}
            stroke={stroke}
            strokeWidth="2"
          />
          <text
            x="20"
            y="26"
            textAnchor="middle"
            fill={isHigh ? palette.wireOn : stroke}
            fontSize="16"
            fontWeight="700"
            fontFamily="JetBrains Mono"
          >
            {isHigh ? '1' : '0'}
          </text>
          <line x1="20" y1="37" x2="20" y2="50" stroke={isHigh ? palette.wireOn : stroke} strokeWidth="2" />
        </svg>
      );
    }

    if (node.type === 'CLOCK_1HZ') {
      const isOn = outVal === 1;
      return (
        <svg width="60" height="40" viewBox="0 0 60 40" fill="none" className="overflow-visible pointer-events-none">
          <rect
            x="2"
            y="4"
            width="44"
            height="32"
            rx="4"
            fill={palette.surfaceCard}
            stroke={stroke}
            strokeWidth="2"
          />
          <polyline
            points="8,24 13,24 13,14 21,14 21,24 29,24 29,14 37,14"
            stroke={isOn ? palette.wireOn : stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="46" y1="20" x2="60" y2="20" stroke={isOn ? palette.wireOn : stroke} strokeWidth="2" />
        </svg>
      );
    }

    if (node.type === 'LIGHT') {
      const lit = inVals.in0 === 1;
      return (
        <svg width="40" height="60" viewBox="0 0 40 60" fill="none" className="overflow-visible pointer-events-none">
          <path
            d="M20 6 C12.8 6 9 11 9 16.8 C9 21.4 11.8 24.4 14.5 28.2 V33 H25.5 V28.2 C28.2 24.4 31 21.4 31 16.8 C31 11 27.2 6 20 6 Z"
            fill={lit ? '#FFEE38' : 'transparent'}
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 33 V20.5 L18.3 22.5 L20 20 L21.7 22.5 L23.5 20.5 V33"
            stroke={stroke}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="14.5" y="33" width="11" height="6.5" rx="1" fill="#C7C7C7" stroke={stroke} strokeWidth="1.4" />
          <line x1="15" y1="35.3" x2="25" y2="35.3" stroke={stroke} strokeWidth="1" />
          <line x1="15" y1="37.5" x2="25" y2="37.5" stroke={stroke} strokeWidth="1" />
          <path d="M16.8 39.5 L18 42 H22 L23.2 39.5" fill="#757575" stroke={stroke} strokeWidth="1.2" />
          <line x1="20" y1="42" x2="20" y2="60" stroke={lit ? palette.wireOn : stroke} strokeWidth="1.85" />
        </svg>
      );
    }

    if (node.type === 'RGB_LED') {
      const lit = inVals.in0 === 1;
      return (
        <svg width="40" height="60" viewBox="0 0 40 60" fill="none" className="overflow-visible pointer-events-none">
          <path
            d="M11 34V19C11 12.5 15 8 20 8C25 8 29 12.5 29 19V34H11Z"
            fill={lit ? '#4edea3' : 'transparent'}
            stroke={stroke}
            strokeWidth="2"
          />
          <line x1="8" y1="34" x2="32" y2="34" stroke={stroke} strokeWidth="2" />
          <line x1="20" y1="34" x2="20" y2="60" stroke={lit ? palette.wireOn : stroke} strokeWidth="2" />
        </svg>
      );
    }

    if (node.type === 'FLASHLIGHT') {
      const lit = inVals.in0 === 1;
      return (
        <svg width="40" height="60" viewBox="0 0 40 60" fill="none" className="overflow-visible pointer-events-none">
          {lit && (
            <>
              <line x1="20" y1="2" x2="20" y2="7" stroke="#FDD835" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="10" y1="5" x2="13" y2="9" stroke="#FDD835" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="30" y1="5" x2="27" y2="9" stroke="#FDD835" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}
          <path
            d="M11 13H29L26 20H14L11 13Z"
            fill={lit ? '#FFF59D' : 'transparent'}
            stroke={stroke}
            strokeWidth="2"
          />
          <rect x="14" y="20" width="12" height="22" rx="2" fill={palette.surfaceCard} stroke={stroke} strokeWidth="2" />
          <line x1="20" y1="42" x2="20" y2="60" stroke={lit ? palette.wireOn : stroke} strokeWidth="2" />
        </svg>
      );
    }

    if (node.type === 'SEVEN_SEG') {
      const segActive = (idx: number) => inVals[`in${idx}`] === 1;
      const onCol = '#FF2A1F';
      const offCol = 'rgba(130, 130, 130, 0.25)';
      const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

      return (
        <svg width="80" height="100" viewBox="0 0 80 100" fill="none" className="overflow-visible pointer-events-none">
          <rect
            x="14"
            y="4"
            width="64"
            height="92"
            rx="4"
            fill={palette.surfaceCard}
            stroke={stroke}
            strokeWidth="2"
          />
          {labels.map((lbl, idx) => {
            const py = 20 + idx * 10;
            return (
              <g key={lbl}>
                <line
                  x1="0"
                  y1={py}
                  x2="14"
                  y2={py}
                  stroke={segActive(idx) ? palette.wireOn : stroke}
                  strokeWidth="1.8"
                />
                <text x="18" y={py + 3} fill={palette.rulerText} fontSize="7" fontFamily="JetBrains Mono">
                  {lbl}
                </text>
              </g>
            );
          })}
          {/* 7 LED segments */}
          <line x1="34" y1="18" x2="62" y2="18" stroke={segActive(0) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="64" y1="20" x2="64" y2="46" stroke={segActive(1) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="64" y1="52" x2="64" y2="78" stroke={segActive(2) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="34" y1="80" x2="62" y2="80" stroke={segActive(3) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="32" y1="52" x2="32" y2="78" stroke={segActive(4) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="32" y1="20" x2="32" y2="46" stroke={segActive(5) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
          <line x1="34" y1="49" x2="62" y2="49" stroke={segActive(6) ? onCol : offCol} strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    }

    if (node.type === 'NODE') {
      const high = outVal === 1;
      return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="overflow-visible pointer-events-none">
          <line x1="0" y1="10" x2="20" y2="10" stroke={high ? palette.wireOn : stroke} strokeWidth="2.2" />
          <circle cx="10" cy="10" r="4.5" fill={high ? palette.wireOn : stroke} />
        </svg>
      );
    }

    // TEXT node
    return (
      <div
        className={`px-2 py-1 rounded text-xs font-mono whitespace-nowrap pointer-events-none ${
          selected ? 'border border-dashed border-[#00897B]' : ''
        }`}
        style={{ color: selected ? palette.selectedTeal : palette.stroke }}
      >
        {node.text || node.label || 'Text'}
      </div>
    );
  };

  // Pin dots rendered in unrotated coordinates so they rotate cleanly with the CSS wrapper
  const pins = getBasePins(node.type);
  const w = base.width;
  const h = base.height;

  return (
    <div
      style={{
        width: `${w}px`,
        height: `${h}px`,
        transform:
          node.rotation === 0
            ? undefined
            : `translate(${(node.rotation === 90 || node.rotation === 270 ? (h - w) / 2 : 0)}px, ${(node.rotation === 90 || node.rotation === 270 ? (w - h) / 2 : 0)}px) rotate(${node.rotation}deg)`,
        transformOrigin: `${cx}px ${cy}px`,
      }}
      className="relative"
    >
      {renderShape()}
      {pins.map((pin) => {
        const active =
          pin.kind === 'output'
            ? outVal === 1
            : (inVals[pin.id] ?? 0) === 1;
        return (
          <span
            key={pin.id}
            style={{
              left: `${pin.x - 3}px`,
              top: `${pin.y - 3}px`,
              backgroundColor: selected
                ? palette.selectedTeal
                : active
                  ? palette.wireOn
                  : palette.stroke,
            }}
            className="absolute w-[6px] h-[6px] rounded-full pointer-events-none"
          />
        );
      })}
    </div>
  );
}
