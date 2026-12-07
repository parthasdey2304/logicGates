export type Bit = 0 | 1;

export type ClassicGateType =
  | 'AND'
  | 'OR'
  | 'NAND'
  | 'NOR'
  | 'XOR'
  | 'XNOR'
  | 'NOT'
  | 'BUFFER'
  | 'AND3'
  | 'OR3'
  | 'NAND3'
  | 'NOR3';

export type ClassicNodeType =
  | ClassicGateType
  | 'SWITCH'
  | 'BUTTON'
  | 'HIGH'
  | 'LOW'
  | 'CLOCK_1HZ'
  | 'LIGHT'
  | 'RGB_LED'
  | 'FLASHLIGHT'
  | 'SEVEN_SEG'
  | 'NODE'
  | 'TEXT';

export type Rotation = 0 | 90 | 180 | 270;

export type PinSide = 'left' | 'right' | 'top' | 'bottom';

export interface PinDef {
  id: string;
  label: string;
  kind: 'input' | 'output';
  /** Unrotated relative offset from top-left of node bounding box */
  x: number;
  y: number;
  side: PinSide;
}

export interface ClassicNode {
  id: string;
  type: ClassicNodeType;
  label: string;
  x: number;
  y: number;
  rotation: Rotation;
  /** Used for SWITCH, BUTTON, CLOCK_1HZ, HIGH, LOW */
  value: Bit;
  /** Used for TEXT nodes */
  text?: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface ClassicWire {
  id: string;
  fromNodeId: string;
  fromPin: string;
  toNodeId: string;
  toPin: string;
  /**
   * Interior orthogonal corner points between start pin and end pin.
   * Full polyline = [startPinWorld, ...interiorPoints, endPinWorld].
   */
  interiorPoints: Point[];
}

export interface ClassicCircuitState {
  title: string;
  nodes: ClassicNode[];
  wires: ClassicWire[];
}

export interface ClassicEvaluation {
  nodeOutputs: Record<string, Bit>;
  nodeInputs: Record<string, Record<string, Bit>>;
  wireValues: Record<string, Bit>;
}

export const GRID_SNAP = 10; // 2.0 coordinate units (5px per unit)
export const MAJOR_GRID = 40; // 8.0 coordinate units per major square
export const UNITS_PER_MAJOR = 8; // Ruler labels increment by 8.0

export function snapToGrid(val: number, step = GRID_SNAP): number {
  return Math.round(val / step) * step;
}

export interface GateSpec {
  type: ClassicGateType;
  label: string;
  prefix: string;
  inputs: 1 | 2 | 3;
  expression: string;
  description: string;
  eval: (ins: Bit[]) => Bit;
}

export const CLASSIC_GATE_SPECS: Record<ClassicGateType, GateSpec> = {
  AND: {
    type: 'AND',
    label: 'AND',
    prefix: 'And',
    inputs: 2,
    expression: 'A·B',
    description: 'Outputs HIGH (1) only when all inputs are HIGH.',
    eval: ([a = 0, b = 0]) => (a & b) as Bit,
  },
  OR: {
    type: 'OR',
    label: 'OR',
    prefix: 'Or',
    inputs: 2,
    expression: 'A+B',
    description: 'Outputs HIGH (1) when at least one input is HIGH.',
    eval: ([a = 0, b = 0]) => (a | b) as Bit,
  },
  NAND: {
    type: 'NAND',
    label: 'NAND',
    prefix: 'Nand',
    inputs: 2,
    expression: '¬(A·B)',
    description: 'Outputs LOW (0) only when all inputs are HIGH.',
    eval: ([a = 0, b = 0]) => ((a & b) === 1 ? 0 : 1),
  },
  NOR: {
    type: 'NOR',
    label: 'NOR',
    prefix: 'Nor',
    inputs: 2,
    expression: '¬(A+B)',
    description: 'Outputs HIGH (1) only when all inputs are LOW.',
    eval: ([a = 0, b = 0]) => ((a | b) === 1 ? 0 : 1),
  },
  XOR: {
    type: 'XOR',
    label: 'XOR',
    prefix: 'Xor',
    inputs: 2,
    expression: 'A⊕B',
    description: 'Outputs HIGH (1) when inputs differ.',
    eval: ([a = 0, b = 0]) => (a ^ b) as Bit,
  },
  XNOR: {
    type: 'XNOR',
    label: 'XNOR',
    prefix: 'Xnor',
    inputs: 2,
    expression: '¬(A⊕B)',
    description: 'Outputs HIGH (1) when inputs are equal.',
    eval: ([a = 0, b = 0]) => ((a ^ b) === 1 ? 0 : 1),
  },
  NOT: {
    type: 'NOT',
    label: 'NOT',
    prefix: 'Not',
    inputs: 1,
    expression: '¬A',
    description: 'Inverts the input signal (0↔1).',
    eval: ([a = 0]) => (a === 1 ? 0 : 1),
  },
  BUFFER: {
    type: 'BUFFER',
    label: 'BUFFER',
    prefix: 'Buf',
    inputs: 1,
    expression: 'A',
    description: 'Passes the input signal unchanged.',
    eval: ([a = 0]) => a,
  },
  AND3: {
    type: 'AND3',
    label: 'AND (3-In)',
    prefix: 'And',
    inputs: 3,
    expression: 'A·B·C',
    description: '3-input AND gate.',
    eval: ([a = 0, b = 0, c = 0]) => (a & b & c) as Bit,
  },
  OR3: {
    type: 'OR3',
    label: 'OR (3-In)',
    prefix: 'Or',
    inputs: 3,
    expression: 'A+B+C',
    description: '3-input OR gate.',
    eval: ([a = 0, b = 0, c = 0]) => (a | b | c) as Bit,
  },
  NAND3: {
    type: 'NAND3',
    label: 'NAND (3-In)',
    prefix: 'Nand',
    inputs: 3,
    expression: '¬(A·B·C)',
    description: '3-input NAND gate.',
    eval: ([a = 0, b = 0, c = 0]) => ((a & b & c) === 1 ? 0 : 1),
  },
  NOR3: {
    type: 'NOR3',
    label: 'NOR (3-In)',
    prefix: 'Nor',
    inputs: 3,
    expression: '¬(A+B+C)',
    description: '3-input NOR gate.',
    eval: ([a = 0, b = 0, c = 0]) => ((a | b | c) === 1 ? 0 : 1),
  },
};

export function isClassicGate(type: ClassicNodeType): type is ClassicGateType {
  return type in CLASSIC_GATE_SPECS;
}

export function getBaseNodeSize(type: ClassicNodeType): { width: number; height: number } {
  if (type === 'SWITCH' || type === 'BUTTON' || type === 'HIGH' || type === 'LOW') {
    return { width: 40, height: 50 };
  }
  if (type === 'CLOCK_1HZ') {
    return { width: 60, height: 40 };
  }
  if (type === 'LIGHT' || type === 'RGB_LED' || type === 'FLASHLIGHT') {
    return { width: 40, height: 60 };
  }
  if (type === 'SEVEN_SEG') {
    return { width: 80, height: 100 };
  }
  if (type === 'NODE') {
    return { width: 20, height: 20 };
  }
  if (type === 'TEXT') {
    return { width: 100, height: 30 };
  }
  if (type === 'AND3' || type === 'OR3' || type === 'NAND3' || type === 'NOR3') {
    return { width: 80, height: 60 };
  }
  return { width: 80, height: 40 };
}

export function getRotatedNodeSize(
  type: ClassicNodeType,
  rotation: Rotation
): { width: number; height: number } {
  const base = getBaseNodeSize(type);
  if (rotation === 90 || rotation === 270) {
    return { width: base.height, height: base.width };
  }
  return base;
}

export function getBasePins(type: ClassicNodeType): PinDef[] {
  if (type === 'TEXT') return [];

  if (type === 'SWITCH' || type === 'BUTTON' || type === 'HIGH' || type === 'LOW') {
    return [{ id: 'out', label: 'OUT', kind: 'output', x: 20, y: 50, side: 'bottom' }];
  }

  if (type === 'CLOCK_1HZ') {
    return [{ id: 'out', label: 'CLK', kind: 'output', x: 60, y: 20, side: 'right' }];
  }

  if (type === 'LIGHT' || type === 'RGB_LED' || type === 'FLASHLIGHT') {
    return [{ id: 'in0', label: 'IN', kind: 'input', x: 20, y: 60, side: 'bottom' }];
  }

  if (type === 'NODE') {
    return [
      { id: 'in0', label: 'IN', kind: 'input', x: 0, y: 10, side: 'left' },
      { id: 'out', label: 'OUT', kind: 'output', x: 20, y: 10, side: 'right' },
    ];
  }

  if (type === 'SEVEN_SEG') {
    const segs = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    return segs.map((s, idx) => ({
      id: `in${idx}`,
      label: s,
      kind: 'input' as const,
      x: 0,
      y: 20 + idx * 10,
      side: 'left' as const,
    }));
  }

  const spec = CLASSIC_GATE_SPECS[type];
  if (spec.inputs === 1) {
    return [
      { id: 'in0', label: 'A', kind: 'input', x: 0, y: 20, side: 'left' },
      { id: 'out', label: 'OUT', kind: 'output', x: 80, y: 20, side: 'right' },
    ];
  }
  if (spec.inputs === 2) {
    return [
      { id: 'in0', label: 'A', kind: 'input', x: 0, y: 10, side: 'left' },
      { id: 'in1', label: 'B', kind: 'input', x: 0, y: 30, side: 'left' },
      { id: 'out', label: 'OUT', kind: 'output', x: 80, y: 20, side: 'right' },
    ];
  }
  return [
    { id: 'in0', label: 'A', kind: 'input', x: 0, y: 10, side: 'left' },
    { id: 'in1', label: 'B', kind: 'input', x: 0, y: 30, side: 'left' },
    { id: 'in2', label: 'C', kind: 'input', x: 0, y: 50, side: 'left' },
    { id: 'out', label: 'OUT', kind: 'output', x: 80, y: 30, side: 'right' },
  ];
}

function rotateSide(side: PinSide, rotation: Rotation): PinSide {
  const order: PinSide[] = ['right', 'bottom', 'left', 'top'];
  const idx = order.indexOf(side);
  return order[(idx + rotation / 90) % 4];
}

export function getRotatedPins(type: ClassicNodeType, rotation: Rotation): PinDef[] {
  const base = getBaseNodeSize(type);
  const pins = getBasePins(type);
  if (rotation === 0) return pins;

  return pins.map((pin) => {
    let rx = pin.x;
    let ry = pin.y;
    if (rotation === 90) {
      rx = base.height - pin.y;
      ry = pin.x;
    } else if (rotation === 180) {
      rx = base.width - pin.x;
      ry = base.height - pin.y;
    } else if (rotation === 270) {
      rx = pin.y;
      ry = base.width - pin.x;
    }
    return {
      ...pin,
      x: rx,
      y: ry,
      side: rotateSide(pin.side, rotation),
    };
  });
}

export function getPinWorldPos(
  node: ClassicNode,
  pinId: string
): { x: number; y: number; side: PinSide } {
  const pins = getRotatedPins(node.type, node.rotation);
  const found = pins.find((p) => p.id === pinId) ?? pins[0];
  if (!found) return { x: node.x, y: node.y, side: 'right' };
  return {
    x: node.x + found.x,
    y: node.y + found.y,
    side: found.side,
  };
}

/**
 * Generates clean initial 90-degree orthogonal interior points between two pins.
 */
export function buildDefaultInteriorPoints(
  start: { x: number; y: number; side: PinSide },
  end: { x: number; y: number; side: PinSide }
): Point[] {
  const stub = 20;
  const startExitX =
    start.side === 'right' ? start.x + stub : start.side === 'left' ? start.x - stub : start.x;
  const startExitY =
    start.side === 'bottom' ? start.y + stub : start.side === 'top' ? start.y - stub : start.y;

  const endEntryX =
    end.side === 'right' ? end.x + stub : end.side === 'left' ? end.x - stub : end.x;
  const endEntryY =
    end.side === 'bottom' ? end.y + stub : end.side === 'top' ? end.y - stub : end.y;

  const startHoriz = start.side === 'left' || start.side === 'right';
  const endHoriz = end.side === 'left' || end.side === 'right';

  if (startHoriz && endHoriz) {
    const forward =
      (start.side === 'right' && end.x >= start.x + stub * 2) ||
      (start.side === 'left' && end.x <= start.x - stub * 2);
    if (forward) {
      const midX = snapToGrid((start.x + end.x) / 2);
      return [
        { x: midX, y: start.y },
        { x: midX, y: end.y },
      ];
    }
    const midY = snapToGrid((start.y + end.y) / 2 + (start.y === end.y ? 30 : 0));
    return [
      { x: startExitX, y: start.y },
      { x: startExitX, y: midY },
      { x: endEntryX, y: midY },
      { x: endEntryX, y: end.y },
    ];
  }

  if (!startHoriz && !endHoriz) {
    const midY = snapToGrid((startExitY + endEntryY) / 2);
    return [
      { x: start.x, y: midY },
      { x: end.x, y: midY },
    ];
  }

  // Perpendicular exits: e.g. SWITCH (bottom) -> GATE (left)
  if (!startHoriz && endHoriz) {
    const canSimpleL =
      (start.side === 'bottom' && end.y >= start.y + 10) ||
      (start.side === 'top' && end.y <= start.y - 10);
    const matchesX =
      (end.side === 'left' && end.x >= start.x + 10) ||
      (end.side === 'right' && end.x <= start.x - 10);
    if (canSimpleL && matchesX) {
      return [{ x: start.x, y: end.y }];
    }
    return [
      { x: start.x, y: startExitY },
      { x: endEntryX, y: startExitY },
      { x: endEntryX, y: end.y },
    ];
  }

  // startHoriz && !endHoriz
  const canSimpleL =
    (start.side === 'right' && end.x >= start.x + 10) ||
    (start.side === 'left' && end.x <= start.x - 10);
  const matchesY =
    (end.side === 'bottom' && end.y <= start.y - 10) ||
    (end.side === 'top' && end.y >= start.y + 10);
  if (canSimpleL && matchesY) {
    return [{ x: end.x, y: start.y }];
  }
  return [
    { x: startExitX, y: start.y },
    { x: startExitX, y: endEntryY },
    { x: end.x, y: endEntryY },
  ];
}

/**
 * Resolves the full orthogonal polyline for a wire based on current node positions.
 * Keeps user-dragged interior bends aligned with moved pins.
 */
export function getWirePolyline(wire: ClassicWire, nodes: ClassicNode[]): Point[] {
  const fromNode = nodes.find((n) => n.id === wire.fromNodeId);
  const toNode = nodes.find((n) => n.id === wire.toNodeId);
  if (!fromNode || !toNode) return [];

  const start = getPinWorldPos(fromNode, wire.fromPin);
  const end = getPinWorldPos(toNode, wire.toPin);

  if (wire.interiorPoints.length === 0) {
    return simplifyOrthogonal([
      { x: start.x, y: start.y },
      ...buildDefaultInteriorPoints(start, end),
      { x: end.x, y: end.y },
    ]);
  }

  const pts = wire.interiorPoints.map((p) => ({ ...p }));
  // Re-anchor first interior point to start pin axis, and last interior point to end pin axis
  const startHoriz = start.side === 'left' || start.side === 'right';
  const endHoriz = end.side === 'left' || end.side === 'right';

  if (pts.length === 1) {
    if (!startHoriz && endHoriz) {
      pts[0] = { x: start.x, y: end.y };
    } else if (startHoriz && !endHoriz) {
      pts[0] = { x: end.x, y: start.y };
    } else {
      return simplifyOrthogonal([
        { x: start.x, y: start.y },
        ...buildDefaultInteriorPoints(start, end),
        { x: end.x, y: end.y },
      ]);
    }
  } else {
    if (startHoriz) {
      pts[0].y = start.y;
    } else {
      pts[0].x = start.x;
    }
    const last = pts.length - 1;
    if (endHoriz) {
      pts[last].y = end.y;
    } else {
      pts[last].x = end.x;
    }
  }

  return enforceOrthogonal([
    { x: start.x, y: start.y },
    ...pts,
    { x: end.x, y: end.y },
  ]);
}

/**
 * Ensures consecutive points never create diagonal segments (inserts a corner if needed)
 * and removes redundant collinear points.
 */
export function enforceOrthogonal(raw: Point[]): Point[] {
  if (raw.length < 2) return raw;
  const ortho: Point[] = [{ ...raw[0] }];
  for (let i = 1; i < raw.length; i++) {
    const prev = ortho[ortho.length - 1];
    const curr = raw[i];
    if (Math.abs(prev.x - curr.x) > 0.5 && Math.abs(prev.y - curr.y) > 0.5) {
      ortho.push({ x: curr.x, y: prev.y });
    }
    ortho.push({ ...curr });
  }
  return simplifyOrthogonal(ortho);
}

export function simplifyOrthogonal(pts: Point[]): Point[] {
  if (pts.length <= 2) return pts;
  const dedup: Point[] = [{ ...pts[0] }];
  for (let i = 1; i < pts.length; i++) {
    const prev = dedup[dedup.length - 1];
    if (Math.abs(prev.x - pts[i].x) > 0.5 || Math.abs(prev.y - pts[i].y) > 0.5) {
      dedup.push({ ...pts[i] });
    }
  }
  if (dedup.length <= 2) return dedup;

  const out: Point[] = [dedup[0]];
  for (let i = 1; i < dedup.length - 1; i++) {
    const a = out[out.length - 1];
    const b = dedup[i];
    const c = dedup[i + 1];
    const sameX = Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - c.x) < 0.5;
    const sameY = Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - c.y) < 0.5;
    if (!sameX && !sameY) {
      out.push(b);
    }
  }
  out.push(dedup[dedup.length - 1]);
  return out;
}

/**
 * Moves segment `segmentIndex` (between fullPts[segmentIndex] and fullPts[segmentIndex + 1])
 * orthogonally while keeping pin endpoints attached. Returns new interiorPoints.
 */
export function dragWireSegment(
  fullPts: Point[],
  segmentIndex: number,
  targetX: number,
  targetY: number
): Point[] {
  if (fullPts.length < 2 || segmentIndex < 0 || segmentIndex >= fullPts.length - 1) {
    return fullPts.slice(1, -1);
  }

  const pts = fullPts.map((p) => ({ ...p }));
  let i = segmentIndex;
  const a = pts[i];
  const b = pts[i + 1];
  const isHoriz = Math.abs(a.y - b.y) < 0.5;

  // If dragging the first segment attached to start pin, insert an anchor corner at start pin
  if (i === 0) {
    pts.splice(1, 0, { ...pts[0] });
    i = 1;
  }
  // If dragging the last segment attached to end pin, insert an anchor corner at end pin
  if (i + 1 === pts.length - 1) {
    pts.splice(pts.length - 1, 0, { ...pts[pts.length - 1] });
  }

  if (isHoriz) {
    const ny = snapToGrid(targetY);
    pts[i].y = ny;
    pts[i + 1].y = ny;
  } else {
    const nx = snapToGrid(targetX);
    pts[i].x = nx;
    pts[i + 1].x = nx;
  }

  return pts.slice(1, -1);
}

/**
 * Evaluates the classic circuit using fixed-point propagation.
 */
export function evaluateClassicCircuit(
  nodes: ClassicNode[],
  wires: ClassicWire[],
  switchOverrides?: Record<string, Bit>
): ClassicEvaluation {
  const nodeOutputs: Record<string, Bit> = {};
  const nodeInputs: Record<string, Record<string, Bit>> = {};
  const wireValues: Record<string, Bit> = {};

  for (const node of nodes) {
    nodeInputs[node.id] = {};
    for (const pin of getBasePins(node.type)) {
      if (pin.kind === 'input') {
        nodeInputs[node.id][pin.id] = 0;
      }
    }
    if (node.type === 'HIGH') nodeOutputs[node.id] = 1;
    else if (node.type === 'LOW') nodeOutputs[node.id] = 0;
    else if (node.type === 'SWITCH' || node.type === 'BUTTON' || node.type === 'CLOCK_1HZ') {
      nodeOutputs[node.id] = switchOverrides?.[node.id] ?? node.value;
    } else {
      nodeOutputs[node.id] = 0;
    }
  }

  const maxPasses = Math.max(nodes.length * 2 + 2, 16);
  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;

    for (const node of nodes) {
      for (const k of Object.keys(nodeInputs[node.id])) {
        nodeInputs[node.id][k] = 0;
      }
    }

    for (const wire of wires) {
      const val = nodeOutputs[wire.fromNodeId] ?? 0;
      wireValues[wire.id] = val;
      if (nodeInputs[wire.toNodeId]) {
        nodeInputs[wire.toNodeId][wire.toPin] = val;
      }
    }

    for (const node of nodes) {
      let nextVal: Bit = 0;
      if (node.type === 'HIGH') nextVal = 1;
      else if (node.type === 'LOW' || node.type === 'TEXT') nextVal = 0;
      else if (node.type === 'SWITCH' || node.type === 'BUTTON' || node.type === 'CLOCK_1HZ') {
        nextVal = switchOverrides?.[node.id] ?? node.value;
      } else if (
        node.type === 'LIGHT' ||
        node.type === 'RGB_LED' ||
        node.type === 'FLASHLIGHT' ||
        node.type === 'NODE'
      ) {
        nextVal = nodeInputs[node.id].in0 ?? 0;
      } else if (node.type === 'SEVEN_SEG') {
        nextVal = Object.values(nodeInputs[node.id]).some((v) => v === 1) ? 1 : 0;
      } else if (isClassicGate(node.type)) {
        const spec = CLASSIC_GATE_SPECS[node.type];
        const ins: Bit[] = [
          nodeInputs[node.id].in0 ?? 0,
          nodeInputs[node.id].in1 ?? 0,
          nodeInputs[node.id].in2 ?? 0,
        ];
        nextVal = spec.eval(ins);
      }

      if (nodeOutputs[node.id] !== nextVal) {
        nodeOutputs[node.id] = nextVal;
        changed = true;
      }
    }

    if (!changed) break;
  }

  for (const wire of wires) {
    wireValues[wire.id] = nodeOutputs[wire.fromNodeId] ?? 0;
  }

  return { nodeOutputs, nodeInputs, wireValues };
}

export interface ClassicTruthTableRow {
  inputs: Bit[];
  gateOutputs: Bit[];
  outputs: Bit[];
  isCurrent: boolean;
}

export interface ClassicTruthTableData {
  inputNodes: ClassicNode[];
  gateNodes: ClassicNode[];
  outputNodes: ClassicNode[];
  rows: ClassicTruthTableRow[];
  truncated: boolean;
  maxInputs: number;
}

const MAX_TT_INPUTS = 5;

export function computeClassicTruthTable(
  nodes: ClassicNode[],
  wires: ClassicWire[]
): ClassicTruthTableData {
  const inputNodes = nodes.filter((n) => n.type === 'SWITCH' || n.type === 'BUTTON');
  const gateNodes = nodes.filter((n) => isClassicGate(n.type));
  const outputNodes = nodes.filter(
    (n) => n.type === 'LIGHT' || n.type === 'RGB_LED' || n.type === 'FLASHLIGHT'
  );

  if (inputNodes.length === 0 || (gateNodes.length === 0 && outputNodes.length === 0)) {
    return {
      inputNodes,
      gateNodes,
      outputNodes,
      rows: [],
      truncated: false,
      maxInputs: MAX_TT_INPUTS,
    };
  }

  if (inputNodes.length > MAX_TT_INPUTS) {
    return {
      inputNodes,
      gateNodes,
      outputNodes,
      rows: [],
      truncated: true,
      maxInputs: MAX_TT_INPUTS,
    };
  }

  const totalRows = 1 << inputNodes.length;
  const rows: ClassicTruthTableRow[] = [];

  for (let mask = 0; mask < totalRows; mask++) {
    const overrides: Record<string, Bit> = {};
    const inputs: Bit[] = [];
    let isCurrent = true;

    for (let i = 0; i < inputNodes.length; i++) {
      const bitIndex = inputNodes.length - 1 - i;
      const bit = (((mask >> bitIndex) & 1) as Bit);
      const sw = inputNodes[i];
      overrides[sw.id] = bit;
      inputs.push(bit);
      if (sw.value !== bit) {
        isCurrent = false;
      }
    }

    const ev = evaluateClassicCircuit(nodes, wires, overrides);
    const gateOutputs = gateNodes.map((g) => ev.nodeOutputs[g.id] ?? 0);
    const outputs = outputNodes.map((out) => ev.nodeOutputs[out.id] ?? 0);
    rows.push({ inputs, gateOutputs, outputs, isCurrent });
  }

  return {
    inputNodes,
    gateNodes,
    outputNodes,
    rows,
    truncated: false,
    maxInputs: MAX_TT_INPUTS,
  };
}

export function getNextClassicLabel(nodes: ClassicNode[], type: ClassicNodeType): string {
  const prefixMap: Record<string, string> = {
    SWITCH: 'Switch',
    BUTTON: 'Button',
    LIGHT: 'Light',
    RGB_LED: 'RGB',
    FLASHLIGHT: 'Flashlight',
    SEVEN_SEG: '7-Seg',
    CLOCK_1HZ: '1Hz',
    HIGH: 'High',
    LOW: 'Low',
    NODE: 'Node',
    TEXT: 'Text',
  };
  const prefix = isClassicGate(type)
    ? CLASSIC_GATE_SPECS[type].prefix
    : (prefixMap[type] ?? type);

  let idx = 1;
  const existing = new Set(nodes.map((n) => n.label));
  while (existing.has(`${prefix} ${idx}`)) idx++;
  return `${prefix} ${idx}`;
}

function segmentIntersectsRect(
  a: Point,
  b: Point,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad = 2
): boolean {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  return maxX >= rx - pad && minX <= rx + rw + pad && maxY >= ry - pad && minY <= ry + rh + pad;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export interface LabelPlacement {
  side: 'bottom' | 'bottom-right' | 'top' | 'right' | 'left';
  offsetX: number;
  offsetY: number;
}

/**
 * Picks a collision-free label position around `node` so variable/gate names
 * never get crossed by wires or touch neighboring components.
 */
export function getSmartLabelPlacement(
  node: ClassicNode,
  allNodes: ClassicNode[],
  wirePolylines: Record<string, Point[]>
): LabelPlacement {
  const { width: w, height: h } = getRotatedNodeSize(node.type, node.rotation);
  const lw = Math.max(26, node.label.length * 6.1 + 6);
  const lh = 13;

  const pins = getRotatedPins(node.type, node.rotation);
  const hasBottomPin = pins.some((p) => p.side === 'bottom');
  const hasTopPin = pins.some((p) => p.side === 'top');
  const hasRightPin = pins.some((p) => p.side === 'right');
  const hasLeftPin = pins.some((p) => p.side === 'left');

  const candidates: LabelPlacement[] = [];

  if (hasBottomPin) {
    // Match Android app: place label beside the bottom pin stub first, then top/right/left
    candidates.push({ side: 'bottom-right', offsetX: w / 2 + 6, offsetY: h - 12 });
    if (!hasTopPin) candidates.push({ side: 'top', offsetX: (w - lw) / 2, offsetY: -lh - 2 });
    candidates.push({ side: 'right', offsetX: w + 5, offsetY: hasRightPin ? 2 : (h - lh) / 2 });
    candidates.push({ side: 'left', offsetX: -lw - 5, offsetY: hasLeftPin ? 2 : (h - lh) / 2 });
    candidates.push({ side: 'bottom', offsetX: (w - lw) / 2, offsetY: h + 2 });
  } else {
    candidates.push({ side: 'bottom', offsetX: (w - lw) / 2, offsetY: h + 2 });
    candidates.push({ side: 'top', offsetX: (w - lw) / 2, offsetY: -lh - 2 });
    candidates.push({ side: 'right', offsetX: w + 5, offsetY: hasRightPin ? 2 : (h - lh) / 2 });
    candidates.push({ side: 'left', offsetX: -lw - 5, offsetY: hasLeftPin ? -2 : (h - lh) / 2 });
  }

  let best = candidates[0];
  let bestScore = Infinity;

  for (const cand of candidates) {
    const rx = node.x + cand.offsetX;
    const ry = node.y + cand.offsetY;
    let hits = 0;

    for (const pts of Object.values(wirePolylines)) {
      for (let i = 0; i < pts.length - 1; i++) {
        if (segmentIntersectsRect(pts[i], pts[i + 1], rx, ry, lw, lh, 3)) {
          hits += 1;
        }
      }
    }

    for (const other of allNodes) {
      if (other.id === node.id) continue;
      const osz = getRotatedNodeSize(other.type, other.rotation);
      if (rectsOverlap(rx, ry, lw, lh, other.x, other.y, osz.width, osz.height)) {
        hits += 2;
      }
    }

    if (hits === 0) return cand;
    if (hits < bestScore) {
      bestScore = hits;
      best = cand;
    }
  }

  return best;
}
