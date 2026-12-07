import { Lightbulb, Maximize2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  getNodeHasOutput,
  getNodeInputPins,
  getNodeSize,
  getPinOffset,
  getPinWorldPosition,
  isGateType,
  type Bit,
  type CircuitNode,
  type CircuitWire,
  type InputPinId,
  type NodeEvaluation,
  type NodeType,
  type PinId,
} from '../engine/circuit';
import { GateSymbol } from './GateSymbol';

export interface PendingPin {
  nodeId: string;
  pin: PinId;
  kind: 'input' | 'output';
}

interface CircuitCanvasProps {
  nodes: CircuitNode[];
  wires: CircuitWire[];
  evaluation: NodeEvaluation;
  selectedNodeId: string | null;
  selectedWireId: string | null;
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: { x: number; y: number }) => void;
  onFitView: () => void;
  onSelectNode: (nodeId: string | null) => void;
  onSelectWire: (wireId: string | null) => void;
  onToggleSwitch: (nodeId: string) => void;
  onMoveNode: (nodeId: string, x: number, y: number, commit: boolean) => void;
  onConnectPins: (
    fromNodeId: string,
    fromPin: 'out',
    toNodeId: string,
    toPin: InputPinId
  ) => void;
  onDeleteWire: (wireId: string) => void;
  onDropNewNode: (type: NodeType, worldX: number, worldY: number) => void;
}

const GRID_SIZE = 20;

function snap(v: number): number {
  return Math.round(v / GRID_SIZE) * GRID_SIZE;
}

function buildBezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(48, Math.abs(x2 - x1) * 0.55);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

export function CircuitCanvas({
  nodes,
  wires,
  evaluation,
  selectedNodeId,
  selectedWireId,
  zoom,
  pan,
  onZoomChange,
  onPanChange,
  onFitView,
  onSelectNode,
  onSelectWire,
  onToggleSwitch,
  onMoveNode,
  onConnectPins,
  onDeleteWire,
  onDropNewNode,
}: CircuitCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [pointerWorld, setPointerWorld] = useState<{ x: number; y: number }>({ x: 320, y: 200 });
  const [cursorWorld, setCursorWorld] = useState<{ x: number; y: number }>({ x: 320, y: 200 });

  // Active drag state stored in refs for smooth 60fps pointer tracking
  const dragRef = useRef<
    | {
        mode: 'node';
        nodeId: string;
        startClientX: number;
        startClientY: number;
        origX: number;
        origY: number;
        moved: boolean;
      }
    | {
        mode: 'pan';
        startClientX: number;
        startClientY: number;
        origPanX: number;
        origPanY: number;
      }
    | null
  >(null);

  const clientToWorld = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingPin(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const world = clientToWorld(e.clientX, e.clientY);
      setCursorWorld({ x: Math.round(world.x), y: Math.round(world.y) });
      setPointerWorld(world);

      const drag = dragRef.current;
      if (!drag) return;

      if (drag.mode === 'node') {
        const dx = (e.clientX - drag.startClientX) / zoom;
        const dy = (e.clientY - drag.startClientY) / zoom;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          drag.moved = true;
        }
        onMoveNode(drag.nodeId, snap(drag.origX + dx), snap(drag.origY + dy), false);
      } else if (drag.mode === 'pan') {
        const dx = e.clientX - drag.startClientX;
        const dy = e.clientY - drag.startClientY;
        onPanChange({ x: drag.origPanX + dx, y: drag.origPanY + dy });
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (drag?.mode === 'node' && drag.moved) {
        const dx = (e.clientX - drag.startClientX) / zoom;
        const dy = (e.clientY - drag.startClientY) / zoom;
        onMoveNode(drag.nodeId, snap(drag.origX + dx), snap(drag.origY + dy), true);
      }
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  });

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    onSelectNode(null);
    onSelectWire(null);
    if (pendingPin) {
      setPendingPin(null);
      return;
    }
    dragRef.current = {
      mode: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: CircuitNode) => {
    e.stopPropagation();
    onSelectNode(node.id);
    onSelectWire(null);
    dragRef.current = {
      mode: 'node',
      nodeId: node.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: node.x,
      origY: node.y,
      moved: false,
    };
  };

  const handlePinClick = (e: React.PointerEvent | React.MouseEvent, nodeId: string, pin: PinId) => {
    e.stopPropagation();
    const kind: 'input' | 'output' = pin === 'out' ? 'output' : 'input';

    if (!pendingPin) {
      setPendingPin({ nodeId, pin, kind });
      return;
    }

    if (pendingPin.nodeId === nodeId && pendingPin.pin === pin) {
      setPendingPin(null);
      return;
    }

    if (pendingPin.nodeId === nodeId || pendingPin.kind === kind) {
      setPendingPin({ nodeId, pin, kind });
      return;
    }

    if (pendingPin.kind === 'output' && kind === 'input') {
      onConnectPins(pendingPin.nodeId, 'out', nodeId, pin as InputPinId);
    } else if (pendingPin.kind === 'input' && kind === 'output') {
      onConnectPins(nodeId, 'out', pendingPin.nodeId, pendingPin.pin as InputPinId);
    }
    setPendingPin(null);
  };

  const handlePinPointerUp = (e: React.PointerEvent, nodeId: string, pin: PinId) => {
    if (!pendingPin) return;
    const kind: 'input' | 'output' = pin === 'out' ? 'output' : 'input';
    if (pendingPin.nodeId !== nodeId && pendingPin.kind !== kind) {
      e.stopPropagation();
      if (pendingPin.kind === 'output' && kind === 'input') {
        onConnectPins(pendingPin.nodeId, 'out', nodeId, pin as InputPinId);
      } else {
        onConnectPins(nodeId, 'out', pendingPin.nodeId, pendingPin.pin as InputPinId);
      }
      setPendingPin(null);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    const nextZoom = Math.min(1.8, Math.max(0.45, Number((zoom + delta).toFixed(2))));
    onZoomChange(nextZoom);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const rawType = e.dataTransfer.getData('application/logic-node-type') as NodeType | '';
    if (!rawType) return;
    const world = clientToWorld(e.clientX, e.clientY);
    const { width, height } = getNodeSize(rawType);
    onDropNewNode(rawType, snap(world.x - width / 2), snap(world.y - height / 2));
  };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Pending wire preview coordinates
  let pendingLine: { x1: number; y1: number; x2: number; y2: number } | null = null;
  if (pendingPin) {
    const srcNode = nodeMap.get(pendingPin.nodeId);
    if (srcNode) {
      const pos = getPinWorldPosition(srcNode, pendingPin.pin);
      pendingLine =
        pendingPin.kind === 'output'
          ? { x1: pos.x, y1: pos.y, x2: pointerWorld.x, y2: pointerWorld.y }
          : { x1: pointerWorld.x, y1: pointerWorld.y, x2: pos.x, y2: pos.y };
    }
  }

  return (
    <main
      ref={containerRef}
      onPointerDown={handleCanvasPointerDown}
      onWheel={handleWheel}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={handleDrop}
      className="flex-1 relative dot-grid-canvas overflow-hidden select-none touch-none"
      style={{
        backgroundPosition: `${pan.x}px ${pan.y}px`,
        backgroundSize: `${GRID_SIZE * zoom}px ${GRID_SIZE * zoom}px`,
      }}
      aria-label="Circuit Schematic Canvas"
    >
      {/* Transformed World Stage */}
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {/* SVG Wires Layer */}
        <svg
          className="overflow-visible absolute top-0 left-0 pointer-events-none"
          width="1"
          height="1"
        >
          {wires.map((wire) => {
            const fromNode = nodeMap.get(wire.fromNodeId);
            const toNode = nodeMap.get(wire.toNodeId);
            if (!fromNode || !toNode) return null;

            const start = getPinWorldPosition(fromNode, wire.fromPin);
            const end = getPinWorldPosition(toNode, wire.toPin);
            const path = buildBezierPath(start.x, start.y, end.x, end.y);
            const isHigh: Bit = evaluation.wireValues[wire.id] ?? 0;
            const isSelected = wire.id === selectedWireId;
            const isSwitchWire = fromNode.type === 'SWITCH';

            const stroke = isSelected
              ? '#ffb147'
              : isHigh === 1
                ? isSwitchWire
                  ? '#4edea3'
                  : '#22d3ee'
                : '#475569';

            const glowClass =
              isHigh === 1
                ? isSwitchWire
                  ? 'signal-glow-emerald'
                  : 'signal-glow-cyan'
                : '';

            return (
              <g key={wire.id} className="pointer-events-auto cursor-pointer">
                {/* Wide invisible hit target */}
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={16}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelectWire(wire.id);
                    onSelectNode(null);
                  }}
                />
                <path
                  d={path}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isSelected ? 4 : isHigh === 1 ? 3.25 : 2.5}
                  strokeLinecap="round"
                  className={`transition-colors duration-150 ${glowClass}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelectWire(wire.id);
                    onSelectNode(null);
                  }}
                />
              </g>
            );
          })}

          {pendingLine && (
            <path
              d={buildBezierPath(pendingLine.x1, pendingLine.y1, pendingLine.x2, pendingLine.y2)}
              fill="none"
              stroke="#22d3ee"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              strokeLinecap="round"
              className="signal-glow-cyan"
            />
          )}
        </svg>

        {/* Nodes Layer */}
        {nodes.map((node) => {
          const { width, height } = getNodeSize(node.type);
          const isSelected = node.id === selectedNodeId;
          const outVal: Bit = evaluation.nodeOutputs[node.id] ?? 0;
          const inputPins = getNodeInputPins(node.type);
          const hasOutput = getNodeHasOutput(node.type);
          const nodeInputs = evaluation.nodeInputs[node.id] ?? { in0: 0, in1: 0 };

          return (
            <div
              key={node.id}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${width}px`,
                height: `${height}px`,
              }}
              className={`absolute rounded-xl bg-[#122032] border transition-colors duration-150 cursor-grab active:cursor-grabbing ${
                isSelected
                  ? 'border-[#22d3ee] ring-2 ring-[#22d3ee]/30 shadow-lg'
                  : node.type === 'SWITCH' && outVal === 1
                    ? 'border-[#4edea3]/60 hover:border-[#22d3ee]'
                    : node.type === 'BULB' && outVal === 1
                      ? 'border-[#ffb147]/70 hover:border-[#22d3ee]'
                      : 'border-[#3c494c] hover:border-[#8aebff]/70'
              }`}
            >
              {/* SWITCH CONTENT */}
              {node.type === 'SWITCH' && (
                <div className="h-full w-full p-2.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-semibold text-[#d5e3fc] truncate">
                      {node.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                        outVal === 1
                          ? 'bg-[#00a572]/25 text-[#4edea3]'
                          : 'bg-[#1d2b3d] text-[#bbc9cd]'
                      }`}
                    >
                      {outVal === 1 ? 'HIGH (1)' : 'LOW (0)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#859397]">Switch</span>
                    <button
                      type="button"
                      aria-label={`Toggle switch ${node.label}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSwitch(node.id);
                      }}
                      className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-all duration-150 cursor-pointer ${
                        outVal === 1
                          ? 'bg-[#00a572] justify-end'
                          : 'bg-[#1d2b3d] border border-[#3c494c] justify-start'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                          outVal === 1
                            ? 'bg-[#00311f] text-[#4edea3]'
                            : 'bg-[#859397] text-[#010f20]'
                        }`}
                      >
                        {outVal}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* BULB CONTENT */}
              {node.type === 'BULB' && (
                <div className="h-full w-full p-2.5 flex flex-col items-center justify-between">
                  <div className="flex items-center justify-between w-full gap-1">
                    <span className="font-mono text-xs font-semibold text-[#d5e3fc] truncate">
                      {node.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                        outVal === 1
                          ? 'bg-[#ffb147]/25 text-[#ffd6a7]'
                          : 'bg-[#1d2b3d] text-[#bbc9cd]'
                      }`}
                    >
                      {outVal}
                    </span>
                  </div>
                  <div
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      outVal === 1
                        ? 'bg-[#ffb147] border-[#ffd6a7] text-[#472a00] led-glow-amber'
                        : 'bg-[#1d2b3d] border-[#3c494c] text-[#859397]'
                    }`}
                  >
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[10px] text-[#859397]">LED Probe</span>
                </div>
              )}

              {/* GATE CONTENT */}
              {isGateType(node.type) && (
                <div className="h-full w-full flex flex-col items-center justify-center p-2">
                  <span
                    className={`font-mono text-[11px] font-semibold mb-1 ${
                      outVal === 1 ? 'text-[#8aebff]' : 'text-[#bbc9cd]'
                    }`}
                  >
                    {node.type}
                  </span>
                  <GateSymbol type={node.type} active={outVal === 1} size="lg" />
                </div>
              )}

              {/* INPUT PINS */}
              {inputPins.map((pin) => {
                const offset = getPinOffset(node.type, pin);
                const pinVal = nodeInputs[pin] ?? 0;
                const isPendingTarget =
                  pendingPin && pendingPin.kind === 'output' && pendingPin.nodeId !== node.id;
                const isPendingSelf =
                  pendingPin?.nodeId === node.id && pendingPin.pin === pin;

                return (
                  <button
                    key={pin}
                    type="button"
                    aria-label={`${node.label} ${pin} input pin`}
                    onPointerDown={(e) => handlePinClick(e, node.id, pin)}
                    onPointerUp={(e) => handlePinPointerUp(e, node.id, pin)}
                    style={{
                      left: `${offset.x - 8}px`,
                      top: `${offset.y - 8}px`,
                    }}
                    className={`absolute w-4 h-4 rounded-full flex items-center justify-center cursor-crosshair transition-transform ${
                      isPendingTarget ? 'scale-125' : 'hover:scale-125'
                    }`}
                    title="Click to connect wire"
                  >
                    <span
                      className={`w-3 h-3 rounded-full border-2 border-[#010f20] transition-all ${
                        isPendingSelf
                          ? 'bg-[#ffb147] ring-2 ring-[#ffb147]/60'
                          : isPendingTarget
                            ? 'bg-[#22d3ee] ring-2 ring-[#22d3ee]/60 animate-pulse'
                            : pinVal === 1
                              ? 'bg-[#4edea3]'
                              : 'bg-[#859397]'
                      }`}
                    />
                  </button>
                );
              })}

              {/* OUTPUT PIN */}
              {hasOutput && (() => {
                const offset = getPinOffset(node.type, 'out');
                const isPendingTarget =
                  pendingPin && pendingPin.kind === 'input' && pendingPin.nodeId !== node.id;
                const isPendingSelf =
                  pendingPin?.nodeId === node.id && pendingPin.pin === 'out';

                return (
                  <button
                    type="button"
                    aria-label={`${node.label} output pin`}
                    onPointerDown={(e) => handlePinClick(e, node.id, 'out')}
                    onPointerUp={(e) => handlePinPointerUp(e, node.id, 'out')}
                    style={{
                      left: `${offset.x - 8}px`,
                      top: `${offset.y - 8}px`,
                    }}
                    className={`absolute w-4 h-4 rounded-full flex items-center justify-center cursor-crosshair transition-transform ${
                      isPendingTarget ? 'scale-125' : 'hover:scale-125'
                    }`}
                    title="Click to start wire"
                  >
                    <span
                      className={`w-3 h-3 rounded-full border-2 border-[#010f20] transition-all ${
                        isPendingSelf
                          ? 'bg-[#ffb147] ring-2 ring-[#ffb147]/60'
                          : isPendingTarget
                            ? 'bg-[#22d3ee] ring-2 ring-[#22d3ee]/60 animate-pulse'
                            : outVal === 1
                              ? node.type === 'SWITCH'
                                ? 'bg-[#4edea3]'
                                : 'bg-[#22d3ee]'
                              : 'bg-[#859397]'
                      }`}
                    />
                  </button>
                );
              })()}
            </div>
          );
        })}
      </div>

      {/* Pending Wiring Banner */}
      {pendingPin && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#122032]/95 backdrop-blur border border-[#22d3ee] shadow-lg"
        >
          <span className="w-2 h-2 rounded-full bg-[#22d3ee] animate-pulse" />
          <span className="font-mono text-xs text-[#d5e3fc] whitespace-nowrap">
            {pendingPin.kind === 'output'
              ? 'Click an input pin to connect'
              : 'Click an output pin to connect'}
          </span>
          <button
            type="button"
            onClick={() => setPendingPin(null)}
            className="p-0.5 rounded-full hover:bg-[#1d2b3d] text-[#bbc9cd] cursor-pointer"
            title="Cancel wiring (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Selected Wire Quick Action */}
      {selectedWireId && !pendingPin && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#122032]/95 backdrop-blur border border-[#ffb147]/70 shadow-lg"
        >
          <span className="font-mono text-xs text-[#ffd6a7]">Wire selected</span>
          <button
            type="button"
            onClick={() => onDeleteWire(selectedWireId)}
            className="font-mono text-xs px-2 py-0.5 rounded bg-[#93000a]/60 text-[#ffb4ab] hover:bg-[#93000a] cursor-pointer"
          >
            Disconnect
          </button>
        </div>
      )}

      {/* Floating Canvas Coordinate / Zoom / Fit Pill */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-3 left-3 z-10 flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#122032]/90 backdrop-blur border border-[#3c494c] font-mono text-[11px] text-[#bbc9cd] tabular-nums shadow-md"
      >
        <span className="hidden sm:inline">
          X: {cursorWorld.x} &nbsp;Y: {cursorWorld.y}
        </span>
        <span className="hidden sm:inline text-[#3c494c]">|</span>
        <span className="hidden md:inline">Grid: {GRID_SIZE}px</span>
        <span className="hidden md:inline text-[#3c494c]">|</span>
        <span className="text-[#8aebff]">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={onFitView}
          className="ml-0.5 p-1 rounded-full hover:bg-[#1d2b3d] text-[#bbc9cd] hover:text-[#d5e3fc] cursor-pointer"
          title="Fit circuit to view"
          aria-label="Fit circuit to view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </main>
  );
}
