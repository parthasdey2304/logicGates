import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildDefaultInteriorPoints,
  dragWireSegment,
  getPinWorldPos,
  getRotatedNodeSize,
  getRotatedPins,
  getSmartLabelPlacement,
  getWirePolyline,
  MAJOR_GRID,
  snapToGrid,
  UNITS_PER_MAJOR,
  type ClassicEvaluation,
  type ClassicNode,
  type ClassicWire,
  type PinDef,
  type Point,
} from './classicEngine';
import { ClassicNodeShape } from './ClassicNodeRenderer';
import type { ThemePalette } from './classicTheme';

export type ClassicToolMode = 'single' | 'multi' | 'touch' | 'connect';

interface PendingWireStart {
  nodeId: string;
  pin: PinDef;
}

interface ClassicCanvasProps {
  nodes: ClassicNode[];
  wires: ClassicWire[];
  evaluation: ClassicEvaluation;
  mode: ClassicToolMode;
  selectedIds: string[];
  selectedWireId: string | null;
  zoom: number;
  pan: Point;
  palette: ThemePalette;
  onZoomChange: (zoom: number) => void;
  onPanChange: (pan: Point) => void;
  onSelectNodes: (ids: string[]) => void;
  onSelectWire: (wireId: string | null) => void;
  onMoveNodes: (updates: Record<string, Point>, commit: boolean) => void;
  onToggleInput: (nodeId: string, forcedVal?: 0 | 1) => void;
  onConnectPins: (
    fromNodeId: string,
    fromPin: string,
    toNodeId: string,
    toPin: string,
    interiorPoints: Point[]
  ) => void;
  onUpdateWirePath: (wireId: string, interiorPoints: Point[], commit: boolean) => void;
  onDoubleClickNode: (nodeId: string) => void;
  onStatusMessage: (msg: string) => void;
  onOpenDrawer: () => void;
}

export function ClassicCanvas({
  nodes,
  wires,
  evaluation,
  mode,
  selectedIds,
  selectedWireId,
  zoom,
  pan,
  palette,
  onZoomChange,
  onPanChange,
  onSelectNodes,
  onSelectWire,
  onMoveNodes,
  onToggleInput,
  onConnectPins,
  onUpdateWirePath,
  onDoubleClickNode,
  onStatusMessage,
  onOpenDrawer,
}: ClassicCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [pendingStart, setPendingStart] = useState<PendingWireStart | null>(null);
  const [pointerWorld, setPointerWorld] = useState<Point>({ x: 0, y: 0 });
  const [hoveredSeg, setHoveredSeg] = useState<{ wireId: string; segIdx: number } | null>(null);
  const [marquee, setMarquee] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(
    null
  );

  const dragRef = useRef<
    | {
        kind: 'nodes';
        startClientX: number;
        startClientY: number;
        origPositions: Record<string, Point>;
        moved: boolean;
      }
    | {
        kind: 'pan';
        startClientX: number;
        startClientY: number;
        origPan: Point;
      }
    | {
        kind: 'wireSeg';
        wireId: string;
        segIdx: number;
        origFullPts: Point[];
        moved: boolean;
      }
    | {
        kind: 'marquee';
        startWorld: Point;
      }
    | null
  >(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const r = el.getBoundingClientRect();
      setSize({ width: r.width, height: r.height });
    };
    updateSize();
    const obs = new ResizeObserver(updateSize);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const activePendingStart = mode === 'touch' ? null : pendingStart;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPendingStart(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const clientToWorld = (clientX: number, clientY: number): Point => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const wirePolylines = useMemo(() => {
    const map: Record<string, Point[]> = {};
    for (const w of wires) {
      map[w.id] = getWirePolyline(w, nodes);
    }
    return map;
  }, [wires, nodes]);

  // Compute junction dots where multiple wires share an output branch or junction point
  const junctionDots = useMemo(() => {
    const counts = new Map<string, { x: number; y: number; high: boolean; count: number }>();
    for (const w of wires) {
      const pts = wirePolylines[w.id];
      if (!pts || pts.length < 2) continue;
      const high = (evaluation.wireValues[w.id] ?? 0) === 1;
      for (const p of [pts[0], pts[pts.length - 1]]) {
        const key = `${Math.round(p.x)},${Math.round(p.y)}`;
        const entry = counts.get(key);
        if (entry) {
          entry.count += 1;
          entry.high = entry.high || high;
        } else {
          counts.set(key, { x: p.x, y: p.y, high, count: 1 });
        }
      }
    }
    const dots: { x: number; y: number; high: boolean }[] = [];
    counts.forEach((v) => {
      if (v.count >= 2) {
        dots.push({ x: v.x, y: v.y, high: v.high });
      }
    });
    return dots;
  }, [wires, wirePolylines, evaluation.wireValues]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const world = clientToWorld(e.clientX, e.clientY);
      setPointerWorld(world);
      const drag = dragRef.current;
      if (!drag) return;

      if (drag.kind === 'pan') {
        onPanChange({
          x: drag.origPan.x + (e.clientX - drag.startClientX),
          y: drag.origPan.y + (e.clientY - drag.startClientY),
        });
      } else if (drag.kind === 'nodes') {
        const dx = (e.clientX - drag.startClientX) / zoom;
        const dy = (e.clientY - drag.startClientY) / zoom;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true;
        const updates: Record<string, Point> = {};
        for (const [id, orig] of Object.entries(drag.origPositions)) {
          updates[id] = {
            x: snapToGrid(orig.x + dx),
            y: snapToGrid(orig.y + dy),
          };
        }
        onMoveNodes(updates, false);
      } else if (drag.kind === 'wireSeg') {
        drag.moved = true;
        const nextInterior = dragWireSegment(drag.origFullPts, drag.segIdx, world.x, world.y);
        onUpdateWirePath(drag.wireId, nextInterior, false);
      } else if (drag.kind === 'marquee') {
        setMarquee({
          x1: Math.min(drag.startWorld.x, world.x),
          y1: Math.min(drag.startWorld.y, world.y),
          x2: Math.max(drag.startWorld.x, world.x),
          y2: Math.max(drag.startWorld.y, world.y),
        });
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      if (drag.kind === 'nodes' && drag.moved) {
        const dx = (e.clientX - drag.startClientX) / zoom;
        const dy = (e.clientY - drag.startClientY) / zoom;
        const updates: Record<string, Point> = {};
        for (const [id, orig] of Object.entries(drag.origPositions)) {
          updates[id] = {
            x: snapToGrid(orig.x + dx),
            y: snapToGrid(orig.y + dy),
          };
        }
        onMoveNodes(updates, true);
      } else if (drag.kind === 'wireSeg' && drag.moved) {
        const world = clientToWorld(e.clientX, e.clientY);
        const nextInterior = dragWireSegment(drag.origFullPts, drag.segIdx, world.x, world.y);
        onUpdateWirePath(drag.wireId, nextInterior, true);
      } else if (drag.kind === 'marquee' && marquee) {
        const hits = nodes
          .filter((n) => {
            const { width, height } = getRotatedNodeSize(n.type, n.rotation);
            return (
              n.x + width >= marquee.x1 &&
              n.x <= marquee.x2 &&
              n.y + height >= marquee.y1 &&
              n.y <= marquee.y2
            );
          })
          .map((n) => n.id);
        onSelectNodes(hits);
        setMarquee(null);
      }

      dragRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  });

  const handleBackgroundPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (pendingStart) {
      setPendingStart(null);
      return;
    }
    onSelectWire(null);
    if (mode === 'multi') {
      const world = clientToWorld(e.clientX, e.clientY);
      setMarquee({ x1: world.x, y1: world.y, x2: world.x, y2: world.y });
      dragRef.current = { kind: 'marquee', startWorld: world };
      return;
    }
    onSelectNodes([]);
    dragRef.current = {
      kind: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPan: { ...pan },
    };
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: ClassicNode) => {
    e.stopPropagation();

    if (mode === 'touch') {
      if (node.type === 'SWITCH') {
        onToggleInput(node.id);
      } else if (node.type === 'BUTTON') {
        onToggleInput(node.id, 1);
        const reset = () => {
          onToggleInput(node.id, 0);
          window.removeEventListener('pointerup', reset);
        };
        window.addEventListener('pointerup', reset);
      }
      onSelectNodes([node.id]);
      onSelectWire(null);
      return;
    }

    if (mode === 'connect') {
      // Allow dragging nodes even in connect mode if clicking body, or select
      onSelectNodes([node.id]);
      onSelectWire(null);
      return;
    }

    let nextSelected = selectedIds;
    if (mode === 'multi') {
      if (selectedIds.includes(node.id)) {
        nextSelected = selectedIds;
      } else {
        nextSelected = [...selectedIds, node.id];
        onSelectNodes(nextSelected);
      }
    } else {
      nextSelected = [node.id];
      onSelectNodes(nextSelected);
    }
    onSelectWire(null);

    const origPositions: Record<string, Point> = {};
    for (const id of nextSelected) {
      const n = nodes.find((item) => item.id === id);
      if (n) origPositions[id] = { x: n.x, y: n.y };
    }
    dragRef.current = {
      kind: 'nodes',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPositions,
      moved: false,
    };
  };

  const handlePinPointerDown = (e: React.PointerEvent, node: ClassicNode, pin: PinDef) => {
    e.stopPropagation();
    if (mode === 'touch') return;

    if (!activePendingStart) {
      setPendingStart({ nodeId: node.id, pin });
      onStatusMessage(
        pin.kind === 'output'
          ? 'Tap a target input pin to connect orthogonal wire.'
          : 'Tap a source output pin to connect orthogonal wire.'
      );
      return;
    }

    if (activePendingStart.nodeId === node.id && activePendingStart.pin.id === pin.id) {
      setPendingStart(null);
      return;
    }

    if (activePendingStart.nodeId === node.id || activePendingStart.pin.kind === pin.kind) {
      setPendingStart({ nodeId: node.id, pin });
      return;
    }

    const fromNodeId = activePendingStart.pin.kind === 'output' ? activePendingStart.nodeId : node.id;
    const fromPinId = activePendingStart.pin.kind === 'output' ? activePendingStart.pin.id : pin.id;
    const toNodeId = activePendingStart.pin.kind === 'input' ? activePendingStart.nodeId : node.id;
    const toPinId = activePendingStart.pin.kind === 'input' ? activePendingStart.pin.id : pin.id;

    const fromNode = nodes.find((n) => n.id === fromNodeId)!;
    const toNode = nodes.find((n) => n.id === toNodeId)!;
    const startPos = getPinWorldPos(fromNode, fromPinId);
    const endPos = getPinWorldPos(toNode, toPinId);

    onConnectPins(
      fromNodeId,
      fromPinId,
      toNodeId,
      toPinId,
      buildDefaultInteriorPoints(startPos, endPos)
    );
    setPendingStart(null);
    onStatusMessage('Wire connected. Hold & drag any wire segment to reshape.');
  };

  // Compute numeric coordinate ruler ticks for left edge & bottom edge (in multiples of 8.0)
  const majorPx = MAJOR_GRID * zoom;
  const xTicks: { screenX: number; label: string }[] = [];
  const yTicks: { screenY: number; label: string }[] = [];

  if (majorPx >= 18) {
    const startIdxX = Math.floor(-pan.x / majorPx);
    const endIdxX = Math.ceil((size.width - pan.x) / majorPx);
    for (let i = startIdxX; i <= endIdxX; i++) {
      const sx = pan.x + i * majorPx;
      if (sx >= 32 && sx <= size.width - 12) {
        xTicks.push({
          screenX: sx,
          label: `${(i * UNITS_PER_MAJOR).toFixed(1)}`,
        });
      }
    }

    const startIdxY = Math.floor(-pan.y / majorPx);
    const endIdxY = Math.ceil((size.height - pan.y) / majorPx);
    for (let i = startIdxY; i <= endIdxY; i++) {
      const sy = pan.y + i * majorPx;
      if (sy >= 12 && sy <= size.height - 24) {
        const val = i * UNITS_PER_MAJOR;
        yTicks.push({
          screenY: sy,
          label: val === 0 ? '-.0' : `${val.toFixed(1)}`,
        });
      }
    }
  }

  // Contextual Touch quick-interact card when a Switch or Button is selected in Single mode
  const singleSelectedInteractive =
    mode === 'single' && selectedIds.length === 1
      ? nodes.find(
          (n) => n.id === selectedIds[0] && (n.type === 'SWITCH' || n.type === 'BUTTON')
        ) ?? null
      : null;

  // Pending wire preview polyline
  let previewPoints: Point[] = [];
  if (activePendingStart) {
    const srcNode = nodes.find((n) => n.id === activePendingStart.nodeId);
    if (srcNode) {
      const start = getPinWorldPos(srcNode, activePendingStart.pin.id);
      const snappedPtr = { x: snapToGrid(pointerWorld.x), y: snapToGrid(pointerWorld.y) };
      const bend = buildDefaultInteriorPoints(start, {
        x: snappedPtr.x,
        y: snappedPtr.y,
        side: start.side === 'left' ? 'right' : 'left',
      });
      previewPoints = [{ x: start.x, y: start.y }, ...bend, snappedPtr];
    }
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handleBackgroundPointerDown}
      onWheel={(e) => {
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        const nextZoom = Math.min(2.2, Math.max(0.45, Number((zoom + delta).toFixed(2))));
        onZoomChange(nextZoom);
      }}
      className="flex-1 relative overflow-hidden select-none touch-none"
      style={{
        backgroundColor: palette.canvasBg,
        backgroundImage: `
          linear-gradient(to right, ${palette.gridMajor} 1px, transparent 1px),
          linear-gradient(to bottom, ${palette.gridMajor} 1px, transparent 1px),
          linear-gradient(to right, ${palette.gridMinor} 1px, transparent 1px),
          linear-gradient(to bottom, ${palette.gridMinor} 1px, transparent 1px)
        `,
        backgroundSize: `
          ${MAJOR_GRID * zoom}px ${MAJOR_GRID * zoom}px,
          ${MAJOR_GRID * zoom}px ${MAJOR_GRID * zoom}px,
          ${(MAJOR_GRID / 2) * zoom}px ${(MAJOR_GRID / 2) * zoom}px,
          ${(MAJOR_GRID / 2) * zoom}px ${(MAJOR_GRID / 2) * zoom}px
        `,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
    >
      {/* Left Numeric Coordinate Ruler */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 z-10 overflow-hidden">
        {yTicks.map((t, idx) => (
          <span
            key={idx}
            style={{ top: `${t.screenY - 7}px`, color: palette.rulerText }}
            className="absolute left-1 font-mono text-[10px] leading-none tabular-nums"
          >
            {t.label}
          </span>
        ))}
      </div>

      {/* Bottom Numeric Coordinate Ruler */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 z-10 overflow-hidden">
        {xTicks.map((t, idx) => (
          <span
            key={idx}
            style={{ left: `${t.screenX - 10}px`, color: palette.rulerText }}
            className="absolute bottom-1 font-mono text-[10px] leading-none tabular-nums"
          >
            {t.label}
          </span>
        ))}
      </div>

      {/* World Stage */}
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        {/* Orthogonal Square Wires Layer */}
        <svg className="overflow-visible absolute top-0 left-0 pointer-events-none" width="1" height="1">
          {wires.map((wire) => {
            const pts = wirePolylines[wire.id];
            if (!pts || pts.length < 2) return null;

            const isHigh = (evaluation.wireValues[wire.id] ?? 0) === 1;
            const isSelected = wire.id === selectedWireId;
            const stroke = isSelected
              ? palette.selectedTeal
              : isHigh
                ? palette.wireOn
                : palette.wireOff;

            const ptsAttr = pts.map((p) => `${p.x},${p.y}`).join(' ');

            return (
              <g key={wire.id}>
                <polyline
                  points={ptsAttr}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isSelected ? 3.2 : 2.3}
                  strokeLinejoin="miter"
                  strokeLinecap="square"
                />

                {/* Individual draggable segments ("hold each part of the square") */}
                {pts.slice(0, -1).map((a, segIdx) => {
                  const b = pts[segIdx + 1];
                  const isHoriz = Math.abs(a.y - b.y) < 0.5;
                  const len = Math.hypot(b.x - a.x, b.y - a.y);
                  if (len < 2) return null;
                  const isHovered =
                    hoveredSeg?.wireId === wire.id && hoveredSeg.segIdx === segIdx;
                  const midX = (a.x + b.x) / 2;
                  const midY = (a.y + b.y) / 2;

                  return (
                    <g key={segIdx} className="pointer-events-auto">
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={isHovered ? palette.selectedTeal : 'transparent'}
                        strokeOpacity={isHovered ? 0.35 : 0}
                        strokeWidth={12}
                        style={{ cursor: isHoriz ? 'ns-resize' : 'ew-resize' }}
                        onPointerEnter={() => setHoveredSeg({ wireId: wire.id, segIdx })}
                        onPointerLeave={() => setHoveredSeg(null)}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onSelectWire(wire.id);
                          onSelectNodes([]);
                          if (mode === 'touch') return;
                          dragRef.current = {
                            kind: 'wireSeg',
                            wireId: wire.id,
                            segIdx,
                            origFullPts: pts.map((p) => ({ ...p })),
                            moved: false,
                          };
                          onStatusMessage(
                            isHoriz
                              ? 'Drag wire segment up or down.'
                              : 'Drag wire segment left or right.'
                          );
                        }}
                      />
                      {(isHovered || isSelected) && len >= 16 && (
                        <rect
                          x={midX - 4}
                          y={midY - 4}
                          width={8}
                          height={8}
                          rx={1.5}
                          fill={palette.surfaceCard}
                          stroke={palette.selectedTeal}
                          strokeWidth={1.5}
                          className="pointer-events-none"
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Wire Junction Dots */}
          {junctionDots.map((d, i) => (
            <circle
              key={i}
              cx={d.x}
              cy={d.y}
              r={3.8}
              fill={d.high ? palette.wireOn : palette.wireOff}
            />
          ))}

          {/* Pending Orthogonal Wire Preview */}
          {previewPoints.length >= 2 && (
            <polyline
              points={previewPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={palette.selectedTeal}
              strokeWidth={2.2}
              strokeDasharray="5 4"
            />
          )}

          {/* Multi-select Marquee */}
          {marquee && (
            <rect
              x={marquee.x1}
              y={marquee.y1}
              width={marquee.x2 - marquee.x1}
              height={marquee.y2 - marquee.y1}
              fill={palette.selectedTeal}
              fillOpacity={0.1}
              stroke={palette.selectedTeal}
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
        </svg>

        {/* Nodes Layer */}
        {nodes.map((node) => {
          const { width, height } = getRotatedNodeSize(node.type, node.rotation);
          const isSelected = selectedIds.includes(node.id);
          const outVal = evaluation.nodeOutputs[node.id] ?? 0;
          const inVals = evaluation.nodeInputs[node.id] ?? {};
          const pins = getRotatedPins(node.type, node.rotation);

          return (
            <div
              key={node.id}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${width}px`,
                height: `${height}px`,
              }}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onDoubleClickNode(node.id);
              }}
              className={`absolute ${
                mode === 'touch' && (node.type === 'SWITCH' || node.type === 'BUTTON')
                  ? 'cursor-pointer'
                  : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              {/* Selection Highlight Box (Teal, subtle like Android Single mode) */}
              {isSelected && node.type !== 'TEXT' && (
                <div
                  style={{ borderColor: palette.selectedTeal }}
                  className="absolute -inset-1 rounded border border-dashed pointer-events-none"
                />
              )}

              <ClassicNodeShape
                node={node}
                outVal={outVal}
                inVals={inVals}
                selected={isSelected}
                palette={palette}
              />

              {/* Collision-free Smart Instance Label */}
              {node.type !== 'TEXT' && node.type !== 'NODE' && (() => {
                const placement = getSmartLabelPlacement(node, nodes, wirePolylines);
                return (
                  <div
                    style={{
                      left: `${placement.offsetX}px`,
                      top: `${placement.offsetY}px`,
                      color: isSelected ? palette.selectedTeal : palette.labelText,
                    }}
                    className="absolute text-[10px] font-sans font-medium leading-none whitespace-nowrap pointer-events-none"
                  >
                    {node.label}
                  </div>
                );
              })()}

              {/* Interactive Pin Hit Targets */}
              {pins.map((pin) => {
                const isPendingSelf =
                  activePendingStart?.nodeId === node.id && activePendingStart.pin.id === pin.id;
                const isPendingTarget =
                  activePendingStart &&
                  activePendingStart.nodeId !== node.id &&
                  activePendingStart.pin.kind !== pin.kind;

                return (
                  <button
                    key={pin.id}
                    type="button"
                    aria-label={`${node.label} ${pin.label} pin`}
                    onPointerDown={(e) => handlePinPointerDown(e, node, pin)}
                    style={{
                      left: `${pin.x - 8}px`,
                      top: `${pin.y - 8}px`,
                    }}
                    className={`absolute w-4 h-4 rounded-full flex items-center justify-center ${
                      mode === 'connect' || isPendingTarget || isPendingSelf
                        ? 'cursor-crosshair'
                        : 'cursor-pointer'
                    }`}
                    title={`${node.label} (${pin.label})`}
                  >
                    {(mode === 'connect' || isPendingTarget || isPendingSelf) && (
                      <span
                        style={{
                          borderColor: isPendingSelf ? '#DF2C14' : palette.selectedTeal,
                        }}
                        className={`w-3.5 h-3.5 rounded-full border-2 ${
                          isPendingTarget ? 'animate-pulse bg-[#00897B]/20' : ''
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Contextual "Touch" Quick-Interact Floating Card (like Video 5) */}
      {singleSelectedInteractive && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onToggleInput(singleSelectedInteractive.id)}
          style={{
            backgroundColor: palette.surfaceCard,
            borderColor: palette.borderSubtle,
            color: palette.headerText,
          }}
          className="absolute top-3 left-11 z-20 flex flex-col items-center gap-1 px-3 py-2 rounded-lg border shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer"
          title={`Toggle ${singleSelectedInteractive.label}`}
        >
          <span
            className="w-6 h-6 rounded-full border flex items-center justify-center text-xs font-mono font-bold"
            style={{
              backgroundColor:
                singleSelectedInteractive.value === 1 ? '#DF2C14' : 'transparent',
              borderColor: palette.stroke,
              color: singleSelectedInteractive.value === 1 ? '#FFFFFF' : palette.stroke,
            }}
          >
            {singleSelectedInteractive.value}
          </span>
          <span className="text-[11px] font-medium">Touch</span>
        </button>
      )}

      {/* Floating Action Button (FAB) — Bottom-Right Plug Icon */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onOpenDrawer}
        style={{ backgroundColor: palette.accent, color: palette.accentText }}
        className="absolute bottom-7 right-4 z-20 w-13 h-13 rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        aria-label="Select element to add"
        title="Select element to add"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12H9" />
          <path d="M9 7H13C15.8 7 18 9.2 18 12C18 14.8 15.8 17 13 17H9V7Z" />
          <path d="M18 12H21" />
        </svg>
      </button>
    </div>
  );
}
