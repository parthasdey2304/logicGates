import { X } from 'lucide-react';
import type { ClassicNodeType } from './classicEngine';
import { ClassicElementIcon } from './ClassicNodeRenderer';
import type { ThemePalette } from './classicTheme';

interface DrawerCategory {
  title: string;
  items: { type: ClassicNodeType; label: string }[];
}

const DRAWER_CATEGORIES: DrawerCategory[] = [
  {
    title: 'Gates',
    items: [
      { type: 'AND', label: 'AND' },
      { type: 'OR', label: 'OR' },
      { type: 'NAND', label: 'NAND' },
      { type: 'NOR', label: 'NOR' },
      { type: 'XOR', label: 'XOR' },
      { type: 'BUFFER', label: 'BUFFER' },
      { type: 'XNOR', label: 'XNOR' },
      { type: 'NOT', label: 'NOT' },
    ],
  },
  {
    title: 'Inputs',
    items: [
      { type: 'SWITCH', label: 'SWITCH' },
      { type: 'BUTTON', label: 'BUTTON' },
    ],
  },
  {
    title: 'Outputs',
    items: [
      { type: 'LIGHT', label: 'LIGHT' },
      { type: 'RGB_LED', label: 'RGB LED' },
      { type: 'FLASHLIGHT', label: 'FLASHLIGHT' },
    ],
  },
  {
    title: 'Connection',
    items: [{ type: 'NODE', label: 'NODE' }],
  },
  {
    title: '3-Input gates',
    items: [
      { type: 'AND3', label: 'AND' },
      { type: 'OR3', label: 'OR' },
      { type: 'NAND3', label: 'NAND' },
      { type: 'NOR3', label: 'NOR' },
    ],
  },
  {
    title: 'Generator',
    items: [{ type: 'CLOCK_1HZ', label: '1 HZ' }],
  },
  {
    title: 'Constant',
    items: [
      { type: 'HIGH', label: 'HIGH' },
      { type: 'LOW', label: 'LOW' },
    ],
  },
  {
    title: 'Displays',
    items: [{ type: 'SEVEN_SEG', label: '7-SEGM.' }],
  },
  {
    title: 'Others',
    items: [{ type: 'TEXT', label: 'TEXT' }],
  },
];

interface ElementDrawerProps {
  open: boolean;
  palette: ThemePalette;
  onClose: () => void;
  onAddElement: (type: ClassicNodeType) => void;
}

export function ElementDrawer({
  open,
  palette,
  onClose,
  onAddElement,
}: ElementDrawerProps) {
  if (!open) return null;

  return (
    <div className="absolute inset-x-0 bottom-0 z-40 shadow-2xl">
      {/* Accent Header Bar ("Select element to add") */}
      <div
        style={{ backgroundColor: palette.accent, color: palette.accentText }}
        className="h-9 px-4 flex items-center justify-between"
      >
        <span className="w-6" />
        <span className="text-xs sm:text-sm font-medium tracking-wide">
          Select element to add
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded hover:bg-black/15 cursor-pointer"
          aria-label="Close element drawer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Categorized Columns */}
      <div
        style={{
          backgroundColor: palette.canvasBg,
          borderColor: palette.borderSubtle,
          color: palette.headerText,
        }}
        className="border-t p-3 sm:p-4 overflow-x-auto"
      >
        <div className="flex items-start gap-6 min-w-max">
          {DRAWER_CATEGORIES.map((cat) => (
            <div key={cat.title} className="flex flex-col items-center gap-2">
              <span
                style={{ color: palette.rulerText }}
                className="text-[11px] font-semibold tracking-tight"
              >
                {cat.title}
              </span>
              <div
                className={`grid gap-2 ${
                  cat.items.length >= 4
                    ? 'grid-cols-2'
                    : cat.items.length === 3
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
                }`}
              >
                {cat.items.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => onAddElement(item.type)}
                    className="flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-black/5 active:scale-95 transition-all cursor-pointer min-w-[64px]"
                  >
                    <ClassicElementIcon type={item.type} stroke={palette.stroke} />
                    <span className="text-[10px] font-medium tracking-wide">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
