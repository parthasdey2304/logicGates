import {
  ArrowLeft,
  BoxSelect,
  ChevronDown,
  ClipboardPaste,
  Copy,
  FileText,
  Hand,
  Info,
  Menu,
  MousePointer,
  Redo2,
  RotateCw,
  Save,
  Scan,
  Scissors,
  Settings,
  Share2,
  Sparkles,
  Table2,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClassicCanvas, type ClassicToolMode } from '../classic/ClassicCanvas';
import {
  computeClassicTruthTable,
  evaluateClassicCircuit,
  getNextClassicLabel,
  getRotatedNodeSize,
  snapToGrid,
  type ClassicCircuitState,
  type ClassicNode,
  type ClassicNodeType,
  type Point,
  type Rotation,
} from '../classic/classicEngine';
import { THEME_PALETTES, type ClassicTheme } from '../classic/classicTheme';
import { CLASSIC_PRESETS, cloneClassicCircuit } from '../classic/classicPresets';
import { ClassicTruthTable } from '../classic/ClassicTruthTable';
import { ElementDrawer } from '../classic/ElementDrawer';

function makeClassicId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface ClassicSimulatorProps {
  onNavigateNew: () => void;
}

export function ClassicSimulator({ onNavigateNew }: ClassicSimulatorProps) {
  const [theme, setTheme] = useState<ClassicTheme>('light-orange');
  const palette = THEME_PALETTES[theme];

  const [activePresetId, setActivePresetId] = useState<string>(CLASSIC_PRESETS[0].id);
  const [circuit, setCircuit] = useState<ClassicCircuitState>(() =>
    cloneClassicCircuit(CLASSIC_PRESETS[0].circuit)
  );
  const [history, setHistory] = useState<ClassicCircuitState[]>([]);
  const [future, setFuture] = useState<ClassicCircuitState[]>([]);

  const [mode, setMode] = useState<ClassicToolMode>('single');
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [truthTableOpen, setTruthTableOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [labelModalNodeId, setLabelModalNodeId] = useState<string | null>(null);
  const [labelDraft, setLabelDraft] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<ClassicNode[]>([]);
  const [statusMessage, setStatusMessage] = useState('Single selection mode activated.');

  const [zoom, setZoom] = useState(1.25);
  const [pan, setPan] = useState<Point>({ x: 80, y: 60 });

  const canvasHostRef = useRef<HTMLDivElement>(null);
  const preDragRef = useRef<ClassicCircuitState | null>(null);
  const spawnCounterRef = useRef(0);

  // Tick 1 Hz clocks every 500ms if any CLOCK_1HZ nodes exist
  const hasClock = circuit.nodes.some((n) => n.type === 'CLOCK_1HZ');
  useEffect(() => {
    if (!hasClock) return;
    const timer = window.setInterval(() => {
      setCircuit((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.type === 'CLOCK_1HZ' ? { ...n, value: n.value === 1 ? 0 : 1 } : n
        ),
      }));
    }, 500);
    return () => window.clearInterval(timer);
  }, [hasClock]);

  const evaluation = useMemo(
    () => evaluateClassicCircuit(circuit.nodes, circuit.wires),
    [circuit.nodes, circuit.wires]
  );

  const truthTable = useMemo(
    () => computeClassicTruthTable(circuit.nodes, circuit.wires),
    [circuit.nodes, circuit.wires]
  );

  const selectedNode = useMemo(
    () =>
      selectedIds.length === 1
        ? circuit.nodes.find((n) => n.id === selectedIds[0]) ?? null
        : null,
    [circuit.nodes, selectedIds]
  );

  const commit = useCallback((updater: (prev: ClassicCircuitState) => ClassicCircuitState) => {
    setCircuit((prev) => {
      const next = updater(prev);
      setHistory((h) => [...h.slice(-39), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const fitToScreen = useCallback((targetNodes: ClassicNode[]) => {
    const el = canvasHostRef.current;
    if (!el || targetNodes.length === 0) {
      setZoom(1.2);
      setPan({ x: 80, y: 60 });
      return;
    }
    const r = el.getBoundingClientRect();
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const n of targetNodes) {
      const sz = getRotatedNodeSize(n.type, n.rotation);
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + sz.width);
      maxY = Math.max(maxY, n.y + sz.height);
    }
    const cw = Math.max(180, maxX - minX);
    const ch = Math.max(140, maxY - minY);
    const padX = r.width < 640 ? 90 : 140;
    const padY = r.height < 420 ? 90 : 130;
    const nextZoom = Math.min(1.4, Math.max(0.55, Number(Math.min((r.width - padX) / cw, (r.height - padY) / ch).toFixed(2))));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setZoom(nextZoom);
    setPan({
      x: Math.round(r.width / 2 - cx * nextZoom),
      y: Math.round(r.height / 2 - cy * nextZoom),
    });
  }, []);

  const initialFitDoneRef = useRef(false);
  useEffect(() => {
    if (initialFitDoneRef.current) return;
    initialFitDoneRef.current = true;
    requestAnimationFrame(() => fitToScreen(circuit.nodes));
  }, [fitToScreen, circuit.nodes]);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setCircuit((curr) => {
        setFuture((f) => [curr, ...f]);
        return prev;
      });
      setSelectedIds([]);
      setSelectedWireId(null);
      setStatusMessage('Undo applied.');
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
      setSelectedIds([]);
      setSelectedWireId(null);
      setStatusMessage('Redo applied.');
      return f.slice(1);
    });
  }, []);

  const handleAddElement = (type: ClassicNodeType) => {
    const el = canvasHostRef.current;
    const r = el?.getBoundingClientRect();
    const sz = getRotatedNodeSize(type, 0);
    const step = (spawnCounterRef.current % 6) * 20;
    spawnCounterRef.current += 1;

    const wx = r ? (r.width / 2 - pan.x) / zoom : 240;
    const wy = r ? (r.height / 2 - pan.y) / zoom : 180;
    const x = snapToGrid(wx - sz.width / 2 + step);
    const y = snapToGrid(wy - sz.height / 2 + step);

    const id = makeClassicId(type.toLowerCase());
    commit((prev) => {
      const label = getNextClassicLabel(prev.nodes, type);
      const newNode: ClassicNode = {
        id,
        type,
        label,
        x,
        y,
        rotation: 0,
        value: type === 'HIGH' ? 1 : 0,
        text: type === 'TEXT' ? 'Label Text' : undefined,
      };
      return { ...prev, nodes: [...prev.nodes, newNode] };
    });

    setSelectedIds([id]);
    setSelectedWireId(null);
    setDrawerOpen(false);
    setMode('single');
    setStatusMessage(`Added ${type}.`);
    if (type === 'TEXT') {
      setLabelModalNodeId(id);
      setLabelDraft('Label Text');
    }
  };

  const handleMoveNodes = (updates: Record<string, Point>, commitMove: boolean) => {
    setCircuit((prev) => {
      if (!preDragRef.current) preDragRef.current = prev;
      const next: ClassicCircuitState = {
        ...prev,
        nodes: prev.nodes.map((n) => (updates[n.id] ? { ...n, ...updates[n.id] } : n)),
      };
      if (commitMove && preDragRef.current) {
        const snap = preDragRef.current;
        preDragRef.current = null;
        setHistory((h) => [...h.slice(-39), snap]);
        setFuture([]);
      }
      return next;
    });
  };

  const handleUpdateWirePath = (wireId: string, interiorPoints: Point[], commitWire: boolean) => {
    setCircuit((prev) => {
      if (!preDragRef.current) preDragRef.current = prev;
      const next: ClassicCircuitState = {
        ...prev,
        wires: prev.wires.map((w) => (w.id === wireId ? { ...w, interiorPoints } : w)),
      };
      if (commitWire && preDragRef.current) {
        const snap = preDragRef.current;
        preDragRef.current = null;
        setHistory((h) => [...h.slice(-39), snap]);
        setFuture([]);
      }
      return next;
    });
  };

  const handleConnectPins = (
    fromNodeId: string,
    fromPin: string,
    toNodeId: string,
    toPin: string,
    interiorPoints: Point[]
  ) => {
    commit((prev) => {
      const filtered = prev.wires.filter(
        (w) => !(w.toNodeId === toNodeId && w.toPin === toPin)
      );
      return {
        ...prev,
        wires: [
          ...filtered,
          {
            id: makeClassicId('w'),
            fromNodeId,
            fromPin,
            toNodeId,
            toPin,
            interiorPoints,
          },
        ],
      };
    });
  };

  const handleToggleInput = (nodeId: string, forcedVal?: 0 | 1) => {
    setCircuit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === nodeId
          ? { ...n, value: forcedVal !== undefined ? forcedVal : n.value === 1 ? 0 : 1 }
          : n
      ),
    }));
  };

  const handleRotateSelected = () => {
    if (selectedIds.length === 0) {
      setStatusMessage('Select an element first to rotate.');
      return;
    }
    commit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        selectedIds.includes(n.id)
          ? { ...n, rotation: (((n.rotation + 90) % 360) as Rotation) }
          : n
      ),
    }));
    setStatusMessage('Rotated selected component 90°.');
  };

  const handleDeleteSelected = useCallback(() => {
    if (selectedWireId) {
      commit((prev) => ({
        ...prev,
        wires: prev.wires.filter((w) => w.id !== selectedWireId),
      }));
      setSelectedWireId(null);
      setStatusMessage('Wire removed.');
      return;
    }
    if (selectedIds.length === 0) {
      setStatusMessage('Select an element or wire to delete.');
      return;
    }
    const idSet = new Set(selectedIds);
    commit((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => !idSet.has(n.id)),
      wires: prev.wires.filter((w) => !idSet.has(w.fromNodeId) && !idSet.has(w.toNodeId)),
    }));
    setSelectedIds([]);
    setStatusMessage('Deleted selected element(s).');
  }, [selectedIds, selectedWireId, commit]);

  const handleCopySelected = () => {
    const items = circuit.nodes.filter((n) => selectedIds.includes(n.id));
    if (items.length === 0) {
      setStatusMessage('Select element(s) to copy.');
      return;
    }
    setClipboard(items.map((n) => ({ ...n })));
    setStatusMessage(`Copied ${items.length} element(s).`);
  };

  const handleCutSelected = () => {
    const items = circuit.nodes.filter((n) => selectedIds.includes(n.id));
    if (items.length === 0) {
      setStatusMessage('Select element(s) to cut.');
      return;
    }
    setClipboard(items.map((n) => ({ ...n })));
    handleDeleteSelected();
    setStatusMessage(`Cut ${items.length} element(s).`);
  };

  const handlePaste = () => {
    if (clipboard.length === 0) {
      setStatusMessage('Clipboard is empty.');
      return;
    }
    const newIds: string[] = [];
    commit((prev) => {
      const added = clipboard.map((item) => {
        const id = makeClassicId(item.type.toLowerCase());
        newIds.push(id);
        return {
          ...item,
          id,
          label: getNextClassicLabel([...prev.nodes, ...clipboard], item.type),
          x: item.x + 40,
          y: item.y + 40,
        };
      });
      return { ...prev, nodes: [...prev.nodes, ...added] };
    });
    setSelectedIds(newIds);
    setStatusMessage(`Pasted ${newIds.length} element(s).`);
  };

  const openLabelEditor = (nodeId?: string) => {
    const targetId = nodeId ?? selectedNode?.id;
    if (!targetId) {
      setStatusMessage('Select an element to edit its label or text.');
      return;
    }
    const target = circuit.nodes.find((n) => n.id === targetId);
    if (!target) return;
    setLabelModalNodeId(target.id);
    setLabelDraft(target.type === 'TEXT' ? target.text ?? target.label : target.label);
  };

  const saveLabelModal = () => {
    if (!labelModalNodeId) return;
    commit((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === labelModalNodeId
          ? n.type === 'TEXT'
            ? { ...n, text: labelDraft }
            : { ...n, label: labelDraft }
          : n
      ),
    }));
    setLabelModalNodeId(null);
    setStatusMessage('Label updated.');
  };

  const handleSaveJson = () => {
    const blob = new Blob([JSON.stringify(circuit, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${circuit.title.toLowerCase().replace(/\s+/g, '-') || 'circuit'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Saved circuit schematic JSON.');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDeleteSelected();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, handleDeleteSelected]);

  const setToolMode = (nextMode: ClassicToolMode, msg: string) => {
    setMode(nextMode);
    setStatusMessage(msg);
  };

  const toolbarItems: {
    id: string;
    label: string;
    active?: boolean;
    icon: React.ReactNode;
  }[] = [
    { id: 'scroll-back', label: 'Scroll ba..', icon: <Scan className="w-4 h-4" /> },
    { id: 'single', label: 'Single', active: mode === 'single', icon: <MousePointer className="w-4 h-4" /> },
    { id: 'multi', label: 'Multi', active: mode === 'multi', icon: <BoxSelect className="w-4 h-4" /> },
    { id: 'touch', label: 'Touch', active: mode === 'touch', icon: <Hand className="w-4 h-4" /> },
    { id: 'connect', label: 'Connect', active: mode === 'connect', icon: <Share2 className="w-4 h-4" /> },
    { id: 'rotate', label: 'Rotate', icon: <RotateCw className="w-4 h-4" /> },
    { id: 'label', label: 'Label', icon: <Type className="w-4 h-4" /> },
    { id: 'setup', label: 'Truth Tbl', active: truthTableOpen, icon: <Settings className="w-4 h-4" /> },
    { id: 'info', label: 'Info', icon: <Info className="w-4 h-4" /> },
    { id: 'cut', label: 'Cut', icon: <Scissors className="w-4 h-4" /> },
    { id: 'copy', label: 'Copy', icon: <Copy className="w-4 h-4" /> },
    { id: 'paste', label: 'Paste', icon: <ClipboardPaste className="w-4 h-4" /> },
    { id: 'delete', label: 'Delete', icon: <Trash2 className="w-4 h-4" /> },
  ];

  const handleToolbarAction = (id: string) => {
    switch (id) {
      case 'scroll-back':
        fitToScreen(circuit.nodes);
        setStatusMessage('Centered view on circuit.');
        break;
      case 'single':
        setToolMode('single', 'Single selection mode activated.');
        break;
      case 'multi':
        setToolMode('multi', 'Multi selection mode activated.');
        break;
      case 'touch':
        setToolMode('touch', 'Interact mode activated. Tap switches or buttons.');
        break;
      case 'connect':
        setToolMode('connect', 'Connect nodes mode activated.');
        break;
      case 'rotate':
        handleRotateSelected();
        break;
      case 'label':
        openLabelEditor();
        break;
      case 'setup':
        setTruthTableOpen((v) => !v);
        break;
      case 'info':
        setTruthTableOpen(true);
        setStatusMessage('Opened Element Properties & Truth Table.');
        break;
      case 'cut':
        handleCutSelected();
        break;
      case 'copy':
        handleCopySelected();
        break;
      case 'paste':
        handlePaste();
        break;
      case 'delete':
        handleDeleteSelected();
        break;
    }
  };

  return (
    <div
      style={{ backgroundColor: palette.canvasBg, color: palette.headerText }}
      className="h-dvh w-screen flex flex-col overflow-hidden"
    >
      {/* 1. Top App Bar (Android Style) */}
      <header
        style={{
          backgroundColor: palette.headerBg,
          borderColor: palette.borderSubtle,
          color: palette.headerText,
        }}
        className="h-12 shrink-0 px-3 flex items-center justify-between border-b z-40 relative"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onNavigateNew}
            className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
            title="Switch to Modern /new Workbench"
            aria-label="Back or switch to modern UI"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={circuit.title}
            onChange={(e) => setCircuit((p) => ({ ...p, title: e.target.value }))}
            aria-label="Project title"
            className="bg-transparent font-medium text-base sm:text-lg outline-none border-b border-transparent focus:border-[#E25331] truncate max-w-[160px] sm:max-w-[260px]"
          />
        </div>

        <div className="flex items-center gap-1 sm:gap-2 relative">
          {/* Quick Presets on Laptop (custom dropdown with single inline chevron) */}
          <div className="hidden md:inline-flex relative items-center">
            <button
              type="button"
              aria-label="Circuit Preset"
              aria-expanded={presetMenuOpen}
              onClick={() => {
                setPresetMenuOpen((v) => !v);
                setMenuOpen(false);
              }}
              style={{
                backgroundColor: palette.surfaceCard,
                borderColor: palette.borderSubtle,
                color: palette.headerText,
              }}
              className="h-8 px-3 rounded border text-xs font-medium inline-flex items-center justify-center gap-1.5 leading-none whitespace-nowrap cursor-pointer hover:bg-black/5"
            >
              <span className="leading-none">
                {CLASSIC_PRESETS.find((p) => p.id === activePresetId)?.name ?? 'Presets'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" style={{ color: palette.rulerText }} />
            </button>

            {presetMenuOpen && (
              <div
                style={{
                  backgroundColor: palette.surfaceCard,
                  borderColor: palette.borderSubtle,
                  color: palette.headerText,
                }}
                className="absolute right-0 top-9 w-44 rounded-lg border shadow-xl p-1 z-50 text-xs"
              >
                {CLASSIC_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActivePresetId(p.id);
                      const next = cloneClassicCircuit(p.circuit);
                      commit(() => next);
                      setSelectedIds([]);
                      setSelectedWireId(null);
                      setPresetMenuOpen(false);
                      requestAnimationFrame(() => fitToScreen(next.nodes));
                      setStatusMessage(`Loaded ${p.name}.`);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded hover:bg-black/10 cursor-pointer ${
                      activePresetId === p.id ? 'font-bold' : ''
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onNavigateNew}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border hover:bg-black/5 cursor-pointer"
            style={{ borderColor: palette.borderSubtle }}
            title="Open Stitch Workbench at /new"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: palette.accent }} />
            <span>/new UI</span>
          </button>

          <button
            type="button"
            onClick={() => setTruthTableOpen((v) => !v)}
            className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
            title="Toggle Truth Table Panel"
            aria-label="Toggle Truth Table Panel"
          >
            <Table2 className="w-5 h-5" style={{ color: truthTableOpen ? palette.accent : undefined }} />
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="p-1.5 rounded hover:bg-black/10 disabled:opacity-35 cursor-pointer"
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <Undo2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            className="p-1.5 rounded hover:bg-black/10 disabled:opacity-35 cursor-pointer"
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <Redo2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleSaveJson}
            className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
            title="Save Schematic JSON"
            aria-label="Save Schematic"
          >
            <Save className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1.5 rounded hover:bg-black/10 cursor-pointer"
            title="Menu (Presets & Themes)"
            aria-label="Open Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Menu Popover */}
          {menuOpen && (
            <div
              style={{
                backgroundColor: palette.surfaceCard,
                borderColor: palette.borderSubtle,
                color: palette.headerText,
              }}
              className="absolute right-0 top-11 w-60 rounded-lg border shadow-xl p-2 z-50 space-y-2 text-xs"
            >
              <div className="font-semibold px-2 py-1" style={{ color: palette.rulerText }}>
                Presets
              </div>
              {CLASSIC_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePresetId(p.id);
                    const next = cloneClassicCircuit(p.circuit);
                    commit(() => next);
                    setSelectedIds([]);
                    setSelectedWireId(null);
                    setMenuOpen(false);
                    requestAnimationFrame(() => fitToScreen(next.nodes));
                    setStatusMessage(`Loaded ${p.name}.`);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-black/10 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{p.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  commit(() => ({ title: 'New Project', nodes: [], wires: [] }));
                  setSelectedIds([]);
                  setSelectedWireId(null);
                  setMenuOpen(false);
                  setStatusMessage('Cleared canvas.');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-black/10 text-[#DF2C14] cursor-pointer"
              >
                New Blank Circuit
              </button>

              <div className="border-t pt-2" style={{ borderColor: palette.borderSubtle }}>
                <div className="font-semibold px-2 py-1" style={{ color: palette.rulerText }}>
                  Android App Theme
                </div>
                {(
                  [
                    ['light-orange', 'Light Cream (Orange)'],
                    ['dark-orange', 'Dark Matte (Orange)'],
                    ['light-green', 'Light White (Green)'],
                  ] as [ClassicTheme, string][]
                ).map(([tId, tLabel]) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => {
                      setTheme(tId);
                      setMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded hover:bg-black/10 cursor-pointer ${
                      theme === tId ? 'font-bold' : ''
                    }`}
                  >
                    {theme === tId ? '✓ ' : '  '}
                    {tLabel}
                  </button>
                ))}
              </div>

              <div className="border-t pt-2" style={{ borderColor: palette.borderSubtle }}>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigateNew();
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-black/10 flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                  <span>Switch to Modern /new UI</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* 2. Mode Toolbar (Generous vertical padding, tight horizontal padding) */}
      {!toolbarCollapsed && (
        <div
          style={{
            backgroundColor: palette.toolbarBg,
            borderColor: palette.borderSubtle,
            color: palette.toolbarText,
          }}
          className="shrink-0 border-b px-1.5 py-1.5 overflow-x-auto z-20"
        >
          <div className="flex items-center gap-0.5 min-w-max">
            {toolbarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToolbarAction(item.id)}
                style={{
                  backgroundColor: item.active ? palette.accent : 'transparent',
                  color: item.active ? palette.accentText : palette.toolbarText,
                }}
                className="flex flex-col items-center justify-center px-1 py-1.5 min-w-[42px] h-12 rounded hover:bg-black/5 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                {item.icon}
                <span className="text-[10px] mt-1 leading-none tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Accent Latency / Collapse Bar */}
      <div
        style={{ backgroundColor: palette.accent, color: palette.accentText }}
        className="h-7 shrink-0 px-3 flex items-center justify-between text-[11px] font-medium z-20"
      >
        <span className="font-mono tracking-tight">ELEMENTS LATENCY: 16.0ms</span>
        <button
          type="button"
          onClick={() => setToolbarCollapsed((v) => !v)}
          className="px-3 py-0.5 rounded border border-white/80 text-[10px] font-semibold tracking-wider hover:bg-white/15 cursor-pointer"
        >
          {toolbarCollapsed ? 'EXPAND' : 'COLLAPSE'}
        </button>
        <span className="font-mono tracking-tight">1 : 1 REALTIME</span>
      </div>

      {/* 4. Main Canvas + Truth Table Split */}
      <div className="flex-1 flex relative overflow-hidden min-h-0">
        <div ref={canvasHostRef} className="flex-1 flex relative overflow-hidden">
          <ClassicCanvas
            nodes={circuit.nodes}
            wires={circuit.wires}
            evaluation={evaluation}
            mode={mode}
            selectedIds={selectedIds}
            selectedWireId={selectedWireId}
            zoom={zoom}
            pan={pan}
            palette={palette}
            onZoomChange={setZoom}
            onPanChange={setPan}
            onSelectNodes={setSelectedIds}
            onSelectWire={setSelectedWireId}
            onMoveNodes={handleMoveNodes}
            onToggleInput={handleToggleInput}
            onConnectPins={handleConnectPins}
            onUpdateWirePath={handleUpdateWirePath}
            onDoubleClickNode={(id) => openLabelEditor(id)}
            onStatusMessage={setStatusMessage}
            onOpenDrawer={() => setDrawerOpen(true)}
          />

          {/* "Select element to add" Bottom Sheet Drawer */}
          <ElementDrawer
            open={drawerOpen}
            palette={palette}
            onClose={() => setDrawerOpen(false)}
            onAddElement={handleAddElement}
          />
        </div>

        {/* Truth Table Dock (Sharp side panel on Laptop, overlay on smaller screens) */}
        {truthTableOpen && (
          <aside className="fixed inset-y-0 right-0 top-[48px] w-72 sm:w-80 lg:static lg:top-auto z-30 shadow-2xl lg:shadow-none shrink-0">
            <ClassicTruthTable
              truthTable={truthTable}
              selectedNode={selectedNode}
              evaluation={evaluation}
              palette={palette}
              onApplyRow={(inputs) => {
                const ids = truthTable.inputNodes.map((n) => n.id);
                setCircuit((prev) => ({
                  ...prev,
                  nodes: prev.nodes.map((n) => {
                    const idx = ids.indexOf(n.id);
                    return idx === -1 ? n : { ...n, value: inputs[idx] };
                  }),
                }));
              }}
              onUpdateNodeLabel={(id, label) =>
                setCircuit((prev) => ({
                  ...prev,
                  nodes: prev.nodes.map((n) => (n.id === id ? { ...n, label } : n)),
                }))
              }
              onUpdateNodeText={(id, text) =>
                setCircuit((prev) => ({
                  ...prev,
                  nodes: prev.nodes.map((n) => (n.id === id ? { ...n, text } : n)),
                }))
              }
              onClose={() => setTruthTableOpen(false)}
            />
          </aside>
        )}
      </div>

      {/* 5. Bottom Status Banner */}
      <footer
        style={{ backgroundColor: palette.accent, color: palette.accentText }}
        className="h-6 shrink-0 px-3 flex items-center justify-center text-xs font-normal tracking-wide z-20"
      >
        <span className="truncate">{statusMessage}</span>
      </footer>

      {/* Label / Text Edit Modal */}
      {labelModalNodeId && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setLabelModalNodeId(null)}
        >
          <div
            style={{
              backgroundColor: palette.surfaceCard,
              borderColor: palette.borderSubtle,
              color: palette.headerText,
            }}
            className="w-full max-w-xs rounded-lg border shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{ backgroundColor: palette.accent, color: palette.accentText }}
              className="px-4 py-2.5 text-sm font-semibold"
            >
              Edit Label / Text
            </div>
            <div className="p-4 space-y-3">
              <input
                autoFocus
                type="text"
                value={labelDraft}
                onChange={(e) => setLabelDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveLabelModal();
                }}
                style={{
                  backgroundColor: palette.canvasBg,
                  borderColor: palette.borderSubtle,
                  color: palette.headerText,
                }}
                className="w-full px-3 py-2 rounded border font-mono text-sm outline-none focus:border-[#E25331]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLabelModalNodeId(null)}
                  className="px-3 py-1.5 rounded text-xs font-medium hover:bg-black/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveLabelModal}
                  style={{ backgroundColor: palette.accent, color: palette.accentText }}
                  className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClassicSimulator;
