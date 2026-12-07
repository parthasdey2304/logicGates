import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  PanelLeft,
  PanelRight,
  Redo2,
  RotateCcw,
  Sliders,
  Table2,
  Trash,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircuitCanvas } from '../components/CircuitCanvas';
import { ComponentPalette } from '../components/ComponentPalette';
import { TruthTablePanel } from '../components/TruthTablePanel';
import {
  computeTruthTable,
  evaluateCircuit,
  getNextBulbLabel,
  getNextSwitchLabel,
  getNodeSize,
  type Bit,
  type CircuitNode,
  type CircuitState,
  type InputPinId,
  type NodeType,
} from '../engine/circuit';
import { CIRCUIT_PRESETS, cloneCircuit } from '../engine/presets';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface NewWorkbenchProps {
  onNavigateClassic?: () => void;
}

export function NewWorkbench({ onNavigateClassic }: NewWorkbenchProps) {
  const [activePresetId, setActivePresetId] = useState<string>(CIRCUIT_PRESETS[0].id);
  const [circuit, setCircuit] = useState<CircuitState>(() =>
    cloneCircuit(CIRCUIT_PRESETS[0].circuit)
  );
  const [history, setHistory] = useState<CircuitState[]>([]);
  const [future, setFuture] = useState<CircuitState[]>([]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    CIRCUIT_PRESETS[0].circuit.nodes[0]?.id ?? null
  );
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 40, y: 40 });

  // Responsive drawer / bottom-sheet states
  const [tabletLeftOpen, setTabletLeftOpen] = useState(false);
  const [tabletRightOpen, setTabletRightOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(true);
  const [mobileTab, setMobileTab] = useState<'components' | 'truthTable' | 'inspector'>('components');

  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const spawnOffsetRef = useRef(0);
  const hasManualViewportRef = useRef(false);
  const latestNodesRef = useRef(circuit.nodes);

  useEffect(() => {
    latestNodesRef.current = circuit.nodes;
  }, [circuit.nodes]);

  const evaluation = useMemo(
    () => evaluateCircuit(circuit.nodes, circuit.wires),
    [circuit.nodes, circuit.wires]
  );

  const truthTable = useMemo(
    () => computeTruthTable(circuit.nodes, circuit.wires),
    [circuit.nodes, circuit.wires]
  );

  const selectedNode = useMemo(
    () => circuit.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [circuit.nodes, selectedNodeId]
  );

  const selectedWire = useMemo(
    () => circuit.wires.find((w) => w.id === selectedWireId) ?? null,
    [circuit.wires, selectedWireId]
  );

  const commitCircuit = useCallback((updater: (prev: CircuitState) => CircuitState) => {
    setCircuit((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-39), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const fitCircuitToView = useCallback((targetNodes: CircuitNode[]) => {
    const el = canvasAreaRef.current;
    if (!el || targetNodes.length === 0) {
      setZoom(1);
      setPan({ x: 40, y: 40 });
      return;
    }

    const rect = el.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const node of targetNodes) {
      const { width, height } = getNodeSize(node.type);
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + width);
      maxY = Math.max(maxY, node.y + height);
    }

    const contentW = Math.max(180, maxX - minX);
    const contentH = Math.max(140, maxY - minY);
    const padX = rect.width < 640 ? 40 : 80;
    const padY = rect.height < 400 ? 48 : 80;

    const scaleX = (rect.width - padX) / contentW;
    const scaleY = (rect.height - padY) / contentH;
    const nextZoom = Math.min(1.15, Math.max(0.45, Number(Math.min(scaleX, scaleY).toFixed(2))));

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(nextZoom);
    setPan({
      x: Math.round(rect.width / 2 - centerX * nextZoom),
      y: Math.round(rect.height / 2 - centerY * nextZoom),
    });
  }, []);

  // Auto-fit on initial mount and responsive container resizes (unless user manually panned/zoomed)
  useEffect(() => {
    const el = canvasAreaRef.current;
    if (!el) return;

    const id = requestAnimationFrame(() => {
      fitCircuitToView(latestNodesRef.current);
    });

    const observer = new ResizeObserver(() => {
      if (!hasManualViewportRef.current) {
        fitCircuitToView(latestNodesRef.current);
      }
    });
    observer.observe(el);

    return () => {
      cancelAnimationFrame(id);
      observer.disconnect();
    };
  }, [fitCircuitToView]);

  const handleSelectPreset = (presetId: string) => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next = cloneCircuit(preset.circuit);
    hasManualViewportRef.current = false;
    setActivePresetId(presetId);
    commitCircuit(() => next);
    setSelectedNodeId(next.nodes[0]?.id ?? null);
    setSelectedWireId(null);
    requestAnimationFrame(() => fitCircuitToView(next.nodes));
  };

  const handleResetPreset = () => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === activePresetId) ?? CIRCUIT_PRESETS[0];
    const next = cloneCircuit(preset.circuit);
    hasManualViewportRef.current = false;
    commitCircuit(() => next);
    setSelectedNodeId(next.nodes[0]?.id ?? null);
    setSelectedWireId(null);
    requestAnimationFrame(() => fitCircuitToView(next.nodes));
  };

  const handleClearCanvas = () => {
    commitCircuit(() => ({ nodes: [], wires: [] }));
    setSelectedNodeId(null);
    setSelectedWireId(null);
  };

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setCircuit((curr) => {
        setFuture((f) => [curr, ...f]);
        return previous;
      });
      setSelectedNodeId(null);
      setSelectedWireId(null);
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setCircuit((curr) => {
        setHistory((h) => [...h, curr]);
        return next;
      });
      setSelectedNodeId(null);
      setSelectedWireId(null);
      return f.slice(1);
    });
  }, []);

  const handleAddNode = (type: NodeType, worldX?: number, worldY?: number) => {
    const el = canvasAreaRef.current;
    let x = worldX;
    let y = worldY;

    if (x === undefined || y === undefined) {
      const rect = el?.getBoundingClientRect();
      const { width, height } = getNodeSize(type);
      const offset = (spawnOffsetRef.current % 5) * 20;
      spawnOffsetRef.current += 1;
      const centerWorldX = rect ? (rect.width / 2 - pan.x) / zoom : 320;
      const centerWorldY = rect ? (rect.height / 2 - pan.y) / zoom : 200;
      x = Math.round((centerWorldX - width / 2 + offset) / 20) * 20;
      y = Math.round((centerWorldY - height / 2 + offset) / 20) * 20;
    }

    const newNodeId = makeId(type.toLowerCase());
    commitCircuit((prev) => {
      const label =
        type === 'SWITCH'
          ? getNextSwitchLabel(prev.nodes)
          : type === 'BULB'
            ? getNextBulbLabel(prev.nodes)
            : type;
      const newNode: CircuitNode = {
        id: newNodeId,
        type,
        label,
        x,
        y,
        value: type === 'SWITCH' ? 0 : 0,
      };
      return {
        ...prev,
        nodes: [...prev.nodes, newNode],
      };
    });

    setSelectedNodeId(newNodeId);
    setSelectedWireId(null);
    setTabletLeftOpen(false);
  };

  const handleToggleSwitch = (nodeId: string) => {
    commitCircuit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === nodeId && n.type === 'SWITCH'
          ? { ...n, value: n.value === 1 ? 0 : 1 }
          : n
      ),
    }));
  };

  const preDragRef = useRef<CircuitState | null>(null);

  const handleMoveNode = (nodeId: string, x: number, y: number, commit: boolean) => {
    setCircuit((prev) => {
      if (!preDragRef.current) {
        preDragRef.current = prev;
      }
      const updated: CircuitState = {
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n)),
      };
      if (commit && preDragRef.current) {
        const snapshot = preDragRef.current;
        preDragRef.current = null;
        setHistory((h) => [...h.slice(-39), snapshot]);
        setFuture([]);
      }
      return updated;
    });
  };

  const handleConnectPins = (
    fromNodeId: string,
    fromPin: 'out',
    toNodeId: string,
    toPin: InputPinId
  ) => {
    if (fromNodeId === toNodeId) return;
    commitCircuit((prev) => {
      // Single driver per input pin: replace any existing wire on (toNodeId, toPin)
      const filtered = prev.wires.filter(
        (w) => !(w.toNodeId === toNodeId && w.toPin === toPin)
      );
      return {
        ...prev,
        wires: [
          ...filtered,
          {
            id: makeId('w'),
            fromNodeId,
            fromPin,
            toNodeId,
            toPin,
          },
        ],
      };
    });
  };

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      commitCircuit((prev) => ({
        nodes: prev.nodes.filter((n) => n.id !== nodeId),
        wires: prev.wires.filter(
          (w) => w.fromNodeId !== nodeId && w.toNodeId !== nodeId
        ),
      }));
      setSelectedNodeId((curr) => (curr === nodeId ? null : curr));
    },
    [commitCircuit]
  );

  const handleDeleteWire = useCallback(
    (wireId: string) => {
      commitCircuit((prev) => ({
        ...prev,
        wires: prev.wires.filter((w) => w.id !== wireId),
      }));
      setSelectedWireId((curr) => (curr === wireId ? null : curr));
    },
    [commitCircuit]
  );

  const handleRenameNode = (nodeId: string, label: string) => {
    setCircuit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === nodeId ? { ...n, label } : n)),
    }));
  };

  const handleApplyInputRow = (inputs: Bit[]) => {
    const switchIds = truthTable.inputNodes.map((n) => n.id);
    commitCircuit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => {
        const idx = switchIds.indexOf(n.id);
        if (idx === -1) return n;
        return { ...n, value: inputs[idx] };
      }),
    }));
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId) {
          e.preventDefault();
          handleDeleteNode(selectedNodeId);
        } else if (selectedWireId) {
          e.preventDefault();
          handleDeleteWire(selectedWireId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNodeId, selectedWireId, handleDeleteNode, handleDeleteWire, handleUndo, handleRedo]);

  return (
    <div className="h-dvh w-screen flex flex-col overflow-hidden bg-[#010f20] text-[#d5e3fc]">
      {/* Top Header Bar (48px) */}
      <header className="h-12 shrink-0 w-full bg-[#122032] border-b border-[#3c494c] px-2.5 sm:px-4 flex items-center justify-between gap-2 z-30">
        {/* Left: Drawer Trigger (Tablet) + Brand */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setTabletLeftOpen((v) => !v);
              setTabletRightOpen(false);
            }}
            className="hidden md:flex lg:hidden p-1.5 rounded-lg text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] cursor-pointer"
            aria-label="Toggle Components Drawer"
            title="Components"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="w-7 h-7 shrink-0 rounded-lg bg-[#1d2b3d] border border-[#3c494c] flex items-center justify-center text-[#8aebff]">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm sm:text-base tracking-tight text-[#d5e3fc] truncate">
            <span className="hidden sm:inline">Logic Circuit Simulator Pro</span>
            <span className="sm:hidden">Logic Circuit</span>
          </span>
        </div>

        {/* Center: Desktop Preset Tabs */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 h-full" aria-label="Circuit Presets">
          {CIRCUIT_PRESETS.map((preset) => {
            const active = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`h-full flex items-center font-mono text-xs px-1.5 transition-all cursor-pointer ${
                  active
                    ? 'text-[#8aebff] font-semibold border-b-2 border-[#8aebff]'
                    : 'text-[#bbc9cd] hover:text-[#d5e3fc] border-b-2 border-transparent'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions & Live Status */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Compact Preset Dropdown (< lg) */}
          <select
            aria-label="Select Circuit Preset"
            value={activePresetId}
            onChange={(e) => handleSelectPreset(e.target.value)}
            className="lg:hidden h-7 max-w-[126px] sm:max-w-[160px] rounded-lg bg-[#0d1c2e] border border-[#3c494c] px-2 font-mono text-[11px] text-[#d5e3fc] focus:border-[#22d3ee] outline-none cursor-pointer"
          >
            {CIRCUIT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5 sm:border-r sm:border-[#3c494c] sm:pr-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-1.5 rounded-lg text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              className="hidden sm:inline-flex p-1.5 rounded-lg text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Controls (md+) */}
          <div className="hidden md:flex items-center gap-1 bg-[#0d1c2e] border border-[#3c494c] rounded-lg px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))}
              className="p-1 rounded text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-[#d5e3fc] px-1 min-w-[40px] text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.1).toFixed(2))))}
              className="p-1 rounded text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Reset & Clear */}
          <button
            type="button"
            onClick={handleResetPreset}
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[#3c494c] text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] font-mono text-xs cursor-pointer"
            title="Reset current preset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleClearCanvas}
            className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[#3c494c] text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#ffb4ab] font-mono text-xs cursor-pointer"
            title="Clear canvas"
            aria-label="Clear canvas"
          >
            <Trash className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Clear</span>
          </button>

          {onNavigateClassic && (
            <button
              type="button"
              onClick={onNavigateClassic}
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg border border-[#3c494c] text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#8aebff] font-mono text-xs cursor-pointer"
              title="Switch to Classic Android App UI"
            >
              <span>Classic</span>
            </button>
          )}

          {/* Live Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00a572]/20 border border-[#4edea3]/40 text-[#4edea3] font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-[#4edea3] animate-pulse" />
            <span className="hidden sm:inline">Live</span>
          </div>

          {/* Tablet Inspector Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              setTabletRightOpen((v) => !v);
              setTabletLeftOpen(false);
            }}
            className="hidden md:flex lg:hidden p-1.5 rounded-lg text-[#bbc9cd] hover:bg-[#1d2b3d] hover:text-[#d5e3fc] cursor-pointer"
            aria-label="Toggle Truth Table & Inspector"
            title="Truth Table & Inspector"
          >
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Workbench */}
      <div className="flex-1 flex flex-col md:flex-row relative overflow-hidden">
        {/* Desktop Left Sidebar (lg+) */}
        <aside className="hidden lg:flex w-60 bg-[#122032] border-r border-[#3c494c] flex-col h-full shrink-0 z-20">
          <ComponentPalette onAddNode={(type) => handleAddNode(type)} />
        </aside>

        {/* Tablet Slide-Over Left Drawer (md to lg) */}
        {tabletLeftOpen && (
          <div className="hidden md:flex lg:hidden fixed inset-0 top-12 z-40">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
              onClick={() => setTabletLeftOpen(false)}
            />
            <aside className="relative w-64 bg-[#122032] border-r border-[#3c494c] h-full z-10 shadow-2xl">
              <button
                type="button"
                onClick={() => setTabletLeftOpen(false)}
                className="absolute top-3 right-3 p-1 rounded hover:bg-[#1d2b3d] text-[#bbc9cd]"
                aria-label="Close components drawer"
              >
                <X className="w-4 h-4" />
              </button>
              <ComponentPalette onAddNode={(type) => handleAddNode(type)} />
            </aside>
          </div>
        )}

        {/* Center Dot-Grid Canvas */}
        <div ref={canvasAreaRef} className="flex-1 flex relative overflow-hidden min-h-0">
          <CircuitCanvas
            nodes={circuit.nodes}
            wires={circuit.wires}
            evaluation={evaluation}
            selectedNodeId={selectedNodeId}
            selectedWireId={selectedWireId}
            zoom={zoom}
            pan={pan}
            onZoomChange={(nextZoom) => {
              hasManualViewportRef.current = true;
              setZoom(nextZoom);
            }}
            onPanChange={(nextPan) => {
              hasManualViewportRef.current = true;
              setPan(nextPan);
            }}
            onFitView={() => {
              hasManualViewportRef.current = false;
              fitCircuitToView(circuit.nodes);
            }}
            onSelectNode={setSelectedNodeId}
            onSelectWire={setSelectedWireId}
            onToggleSwitch={handleToggleSwitch}
            onMoveNode={handleMoveNode}
            onConnectPins={handleConnectPins}
            onDeleteWire={handleDeleteWire}
            onDropNewNode={(type, x, y) => handleAddNode(type, x, y)}
          />
        </div>

        {/* Desktop Right Truth Table & Inspector Dock (lg+) */}
        <aside className="hidden lg:flex w-[300px] bg-[#122032] border-l border-[#3c494c] flex-col h-full shrink-0 z-20 overflow-hidden">
          <TruthTablePanel
            truthTable={truthTable}
            selectedNode={selectedNode}
            selectedWire={selectedWire}
            wires={circuit.wires}
            evaluation={evaluation}
            onRenameNode={handleRenameNode}
            onDeleteNode={handleDeleteNode}
            onDeleteWire={handleDeleteWire}
            onApplyInputRow={handleApplyInputRow}
          />
        </aside>

        {/* Tablet Slide-Over Right Drawer (md to lg) */}
        {tabletRightOpen && (
          <div className="hidden md:flex lg:hidden fixed inset-0 top-12 z-40 justify-end">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
              onClick={() => setTabletRightOpen(false)}
            />
            <aside className="relative w-80 bg-[#122032] border-l border-[#3c494c] h-full z-10 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between px-3 pt-2.5 pb-1 border-b border-[#3c494c]">
                <span className="font-mono text-xs text-[#bbc9cd]">Truth Table &amp; Inspector</span>
                <button
                  type="button"
                  onClick={() => setTabletRightOpen(false)}
                  className="p-1 rounded hover:bg-[#1d2b3d] text-[#bbc9cd]"
                  aria-label="Close inspector drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <TruthTablePanel
                  truthTable={truthTable}
                  selectedNode={selectedNode}
                  selectedWire={selectedWire}
                  wires={circuit.wires}
                  evaluation={evaluation}
                  onRenameNode={handleRenameNode}
                  onDeleteNode={handleDeleteNode}
                  onDeleteWire={handleDeleteWire}
                  onApplyInputRow={handleApplyInputRow}
                />
              </div>
            </aside>
          </div>
        )}

        {/* Mobile Docked Bottom Sheet (< md) */}
        <section
          aria-label="Mobile Workbench Controls"
          className="md:hidden shrink-0 w-full bg-[#122032] border-t border-[#3c494c] rounded-t-xl z-30 flex flex-col"
        >
          {/* Sheet Header Tabs + Collapse Handle */}
          <div className="flex items-center justify-between px-3 border-b border-[#3c494c]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileTab('components');
                  setMobileSheetOpen(true);
                }}
                className={`flex items-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  mobileTab === 'components' && mobileSheetOpen
                    ? 'text-[#8aebff] border-[#22d3ee]'
                    : 'text-[#bbc9cd] border-transparent'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Components</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileTab('truthTable');
                  setMobileSheetOpen(true);
                }}
                className={`flex items-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  mobileTab === 'truthTable' && mobileSheetOpen
                    ? 'text-[#8aebff] border-[#22d3ee]'
                    : 'text-[#bbc9cd] border-transparent'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Truth Table</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileTab('inspector');
                  setMobileSheetOpen(true);
                }}
                className={`flex items-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                  mobileTab === 'inspector' && mobileSheetOpen
                    ? 'text-[#8aebff] border-[#22d3ee]'
                    : 'text-[#bbc9cd] border-transparent'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Inspect</span>
                {(selectedNode || selectedWire) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileSheetOpen((v) => !v)}
              className="p-1.5 rounded-lg text-[#bbc9cd] hover:bg-[#1d2b3d]"
              aria-label={mobileSheetOpen ? 'Collapse bottom panel' : 'Expand bottom panel'}
            >
              {mobileSheetOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>

          {mobileSheetOpen && (
            <div className="max-h-[245px] overflow-y-auto">
              {mobileTab === 'components' && (
                <ComponentPalette
                  variant="sheet"
                  onAddNode={(type) => handleAddNode(type)}
                />
              )}
              {mobileTab === 'truthTable' && (
                <TruthTablePanel
                  truthTable={truthTable}
                  selectedNode={selectedNode}
                  selectedWire={selectedWire}
                  wires={circuit.wires}
                  evaluation={evaluation}
                  onRenameNode={handleRenameNode}
                  onDeleteNode={handleDeleteNode}
                  onDeleteWire={handleDeleteWire}
                  onApplyInputRow={handleApplyInputRow}
                  section="truthTable"
                />
              )}
              {mobileTab === 'inspector' && (
                <TruthTablePanel
                  truthTable={truthTable}
                  selectedNode={selectedNode}
                  selectedWire={selectedWire}
                  wires={circuit.wires}
                  evaluation={evaluation}
                  onRenameNode={handleRenameNode}
                  onDeleteNode={handleDeleteNode}
                  onDeleteWire={handleDeleteWire}
                  onApplyInputRow={handleApplyInputRow}
                  section="inspector"
                />
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default NewWorkbench;
