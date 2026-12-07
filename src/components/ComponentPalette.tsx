import { GripVertical, Lightbulb, Cpu, ToggleRight } from 'lucide-react';
import { useState } from 'react';
import { GATE_LIST, GATE_META, type NodeType } from '../engine/circuit';
import { GateSymbol } from './GateSymbol';

interface ComponentPaletteProps {
  onAddNode: (type: NodeType) => void;
  variant?: 'sidebar' | 'sheet';
}

export function ComponentPalette({ onAddNode, variant = 'sidebar' }: ComponentPaletteProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'io' | 'gates'>('all');

  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('application/logic-node-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  if (variant === 'sheet') {
    return (
      <div className="p-3 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            draggable
            onDragStart={(e) => handleDragStart(e, 'SWITCH')}
            onClick={() => onAddNode('SWITCH')}
            className="flex items-center justify-between gap-2 rounded-lg bg-[#0d1c2e] border border-[#3c494c] px-2.5 py-2 hover:border-[#22d3ee] hover:bg-[#1d2b3d] active:scale-[0.98] transition-all text-left cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <ToggleRight className="w-4 h-4 text-[#4edea3] shrink-0" />
              <span className="font-mono text-xs text-[#d5e3fc] truncate">Input Switch</span>
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1d2b3d] text-[#bbc9cd]">IN</span>
          </button>

          <button
            type="button"
            draggable
            onDragStart={(e) => handleDragStart(e, 'BULB')}
            onClick={() => onAddNode('BULB')}
            className="flex items-center justify-between gap-2 rounded-lg bg-[#0d1c2e] border border-[#3c494c] px-2.5 py-2 hover:border-[#22d3ee] hover:bg-[#1d2b3d] active:scale-[0.98] transition-all text-left cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Lightbulb className="w-4 h-4 text-[#ffb147] shrink-0" />
              <span className="font-mono text-xs text-[#d5e3fc] truncate">Output Bulb</span>
            </span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1d2b3d] text-[#bbc9cd]">OUT</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#bbc9cd]">Logic Gates</span>
            <span className="font-mono text-[11px] text-[#859397]">Tap or drag</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {GATE_LIST.map((gate) => (
              <button
                key={gate}
                type="button"
                draggable
                onDragStart={(e) => handleDragStart(e, gate)}
                onClick={() => onAddNode(gate)}
                className="flex flex-col items-center justify-center gap-1 rounded-lg bg-[#0d1c2e] border border-[#3c494c] py-2 px-1 hover:border-[#22d3ee] hover:bg-[#1d2b3d] active:scale-[0.97] transition-all cursor-pointer"
                title={`Add ${GATE_META[gate].name}`}
              >
                <GateSymbol type={gate} size="sm" />
                <span className="font-mono text-[11px] font-semibold text-[#d5e3fc]">{gate}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-3 gap-2">
      <div className="flex items-center justify-between px-1 pb-2 border-b border-[#3c494c]">
        <div>
          <h2 className="text-sm font-semibold text-[#d5e3fc]">Components</h2>
          <p className="text-xs text-[#bbc9cd]">Drag or click to add</p>
        </div>
        <GripVertical className="w-4 h-4 text-[#859397]" />
      </div>

      {/* Category Filter */}
      <div className="flex flex-col gap-1 py-1">
        <button
          type="button"
          onClick={() => setActiveCategory((c) => (c === 'io' ? 'all' : 'io'))}
          className={`flex items-center gap-2.5 py-1.5 pl-2 pr-2 rounded-r-lg font-mono text-xs transition-all text-left cursor-pointer ${
            activeCategory === 'io' || activeCategory === 'all'
              ? 'text-[#8aebff] border-l-2 border-[#8aebff] font-semibold bg-[#1d2b3d]/50'
              : 'text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc]'
          }`}
        >
          <ToggleRight className="w-4 h-4 shrink-0" />
          <span>Inputs &amp; Outputs</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory((c) => (c === 'gates' ? 'all' : 'gates'))}
          className={`flex items-center gap-2.5 py-1.5 pl-2 pr-2 rounded-r-lg font-mono text-xs transition-all text-left cursor-pointer ${
            activeCategory === 'gates'
              ? 'text-[#8aebff] border-l-2 border-[#8aebff] font-semibold bg-[#1d2b3d]/50'
              : 'text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc]'
          }`}
        >
          <Cpu className="w-4 h-4 shrink-0" />
          <span>Logic Gates (7)</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mt-1">
        {(activeCategory === 'all' || activeCategory === 'io') && (
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] text-[#bbc9cd] uppercase tracking-wider px-1">
              Inputs &amp; Outputs
            </div>

            <button
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, 'SWITCH')}
              onClick={() => onAddNode('SWITCH')}
              className="w-full group flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0d1c2e] border border-[#3c494c] hover:border-[#22d3ee] hover:bg-[#1d2b3d] cursor-grab active:cursor-grabbing transition-all text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-[#1d2b3d] flex items-center justify-center text-[#4edea3]">
                  <ToggleRight className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-[#d5e3fc]">Toggle Switch</div>
                  <div className="font-mono text-[11px] text-[#859397]">0 / 1 Variable</div>
                </div>
              </div>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1d2b3d] text-[#bbc9cd]">
                IN
              </span>
            </button>

            <button
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, 'BULB')}
              onClick={() => onAddNode('BULB')}
              className="w-full group flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0d1c2e] border border-[#3c494c] hover:border-[#22d3ee] hover:bg-[#1d2b3d] cursor-grab active:cursor-grabbing transition-all text-left"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded bg-[#1d2b3d] flex items-center justify-center text-[#ffb147]">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-[#d5e3fc]">Light Bulb LED</div>
                  <div className="font-mono text-[11px] text-[#859397]">Output Probe</div>
                </div>
              </div>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#1d2b3d] text-[#bbc9cd]">
                OUT
              </span>
            </button>
          </div>
        )}

        {(activeCategory === 'all' || activeCategory === 'gates') && (
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] text-[#bbc9cd] uppercase tracking-wider px-1">
              Logic Gates
            </div>

            {GATE_LIST.map((gate) => {
              const meta = GATE_META[gate];
              return (
                <button
                  key={gate}
                  type="button"
                  draggable
                  onDragStart={(e) => handleDragStart(e, gate)}
                  onClick={() => onAddNode(gate)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0d1c2e] border border-[#3c494c] hover:border-[#22d3ee] hover:bg-[#1d2b3d] cursor-grab active:cursor-grabbing transition-all text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <GateSymbol type={gate} size="sm" />
                    <span className="text-xs font-medium text-[#d5e3fc]">{meta.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#859397]">{meta.expression}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
