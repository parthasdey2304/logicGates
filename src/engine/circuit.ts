export type Bit = 0 | 1;

export type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';
export type NodeType = 'SWITCH' | 'BULB' | GateType;

export type InputPinId = 'in0' | 'in1';
export type OutputPinId = 'out';
export type PinId = InputPinId | OutputPinId;

export interface CircuitNode {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  /** Used when type === 'SWITCH' */
  value: Bit;
}

export interface CircuitWire {
  id: string;
  fromNodeId: string;
  fromPin: OutputPinId;
  toNodeId: string;
  toPin: InputPinId;
}

export interface CircuitState {
  nodes: CircuitNode[];
  wires: CircuitWire[];
}

export interface NodeEvaluation {
  nodeOutputs: Record<string, Bit>;
  nodeInputs: Record<string, Record<InputPinId, Bit>>;
  wireValues: Record<string, Bit>;
}

export interface GateMeta {
  type: GateType;
  name: string;
  expression: string;
  inputs: 1 | 2;
  description: string;
  eval: (a: Bit, b: Bit) => Bit;
}

export const GATE_LIST: GateType[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

export const GATE_META: Record<GateType, GateMeta> = {
  AND: {
    type: 'AND',
    name: 'AND Gate',
    expression: 'A·B',
    inputs: 2,
    description: 'Outputs 1 only when both inputs are 1.',
    eval: (a, b) => (a & b) as Bit,
  },
  OR: {
    type: 'OR',
    name: 'OR Gate',
    expression: 'A+B',
    inputs: 2,
    description: 'Outputs 1 when at least one input is 1.',
    eval: (a, b) => (a | b) as Bit,
  },
  NOT: {
    type: 'NOT',
    name: 'NOT Gate',
    expression: '¬A',
    inputs: 1,
    description: 'Inverts the input signal (0→1, 1→0).',
    eval: (a) => (a === 1 ? 0 : 1),
  },
  NAND: {
    type: 'NAND',
    name: 'NAND Gate',
    expression: '¬(A·B)',
    inputs: 2,
    description: 'Outputs 0 only when both inputs are 1.',
    eval: (a, b) => ((a & b) === 1 ? 0 : 1),
  },
  NOR: {
    type: 'NOR',
    name: 'NOR Gate',
    expression: '¬(A+B)',
    inputs: 2,
    description: 'Outputs 1 only when both inputs are 0.',
    eval: (a, b) => ((a | b) === 1 ? 0 : 1),
  },
  XOR: {
    type: 'XOR',
    name: 'XOR Gate',
    expression: 'A⊕B',
    inputs: 2,
    description: 'Outputs 1 when the two inputs differ.',
    eval: (a, b) => (a ^ b) as Bit,
  },
  XNOR: {
    type: 'XNOR',
    name: 'XNOR Gate',
    expression: '¬(A⊕B)',
    inputs: 2,
    description: 'Outputs 1 when the two inputs match.',
    eval: (a, b) => ((a ^ b) === 1 ? 0 : 1),
  },
};

export function isGateType(type: NodeType): type is GateType {
  return type !== 'SWITCH' && type !== 'BULB';
}

export function getNodeSize(type: NodeType): { width: number; height: number } {
  if (type === 'SWITCH') return { width: 132, height: 76 };
  if (type === 'BULB') return { width: 124, height: 108 };
  return { width: 140, height: 108 };
}

export function getNodeInputPins(type: NodeType): InputPinId[] {
  if (type === 'SWITCH') return [];
  if (type === 'BULB' || type === 'NOT') return ['in0'];
  return ['in0', 'in1'];
}

export function getNodeHasOutput(type: NodeType): boolean {
  return type !== 'BULB';
}

/** Returns pin position relative to node top-left corner */
export function getPinOffset(type: NodeType, pin: PinId): { x: number; y: number } {
  const { width, height } = getNodeSize(type);
  if (pin === 'out') {
    return { x: width, y: height / 2 };
  }
  const inputPins = getNodeInputPins(type);
  if (inputPins.length === 1) {
    return { x: 0, y: height / 2 };
  }
  return pin === 'in0' ? { x: 0, y: 32 } : { x: 0, y: 76 };
}

export function getPinWorldPosition(node: CircuitNode, pin: PinId): { x: number; y: number } {
  const offset = getPinOffset(node.type, pin);
  return {
    x: node.x + offset.x,
    y: node.y + offset.y,
  };
}

/**
 * Evaluates the circuit using fixed-point signal propagation so arbitrary
 * combinational depths converge cleanly and cycles do not hang.
 */
export function evaluateCircuit(
  nodes: CircuitNode[],
  wires: CircuitWire[],
  switchOverrides?: Record<string, Bit>
): NodeEvaluation {
  const nodeOutputs: Record<string, Bit> = {};
  const nodeInputs: Record<string, Record<InputPinId, Bit>> = {};
  const wireValues: Record<string, Bit> = {};

  for (const node of nodes) {
    nodeInputs[node.id] = { in0: 0, in1: 0 };
    if (node.type === 'SWITCH') {
      nodeOutputs[node.id] = switchOverrides?.[node.id] ?? node.value;
    } else {
      nodeOutputs[node.id] = 0;
    }
  }

  // Index wires by destination (nodeId + pin) for fast lookup
  const maxPasses = Math.max(nodes.length * 2 + 2, 16);
  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;

    for (const node of nodes) {
      nodeInputs[node.id].in0 = 0;
      nodeInputs[node.id].in1 = 0;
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
      if (node.type === 'SWITCH') {
        nextVal = switchOverrides?.[node.id] ?? node.value;
      } else if (node.type === 'BULB') {
        nextVal = nodeInputs[node.id].in0;
      } else {
        const meta = GATE_META[node.type];
        nextVal = meta.eval(nodeInputs[node.id].in0, nodeInputs[node.id].in1);
      }

      if (nodeOutputs[node.id] !== nextVal) {
        nodeOutputs[node.id] = nextVal;
        changed = true;
      }
    }

    if (!changed) break;
  }

  // Ensure wireValues reflect settled outputs
  for (const wire of wires) {
    wireValues[wire.id] = nodeOutputs[wire.fromNodeId] ?? 0;
  }

  return { nodeOutputs, nodeInputs, wireValues };
}

export interface TruthTableRow {
  inputs: Bit[];
  outputs: Bit[];
  isCurrent: boolean;
}

export interface TruthTableData {
  inputNodes: CircuitNode[];
  outputNodes: CircuitNode[];
  rows: TruthTableRow[];
  truncated: boolean;
  maxSwitches: number;
}

const MAX_TRUTH_TABLE_SWITCHES = 5;

export function computeTruthTable(
  nodes: CircuitNode[],
  wires: CircuitWire[]
): TruthTableData {
  const inputNodes = nodes.filter((n) => n.type === 'SWITCH');
  const outputNodes = nodes.filter((n) => n.type === 'BULB');

  if (inputNodes.length === 0 || outputNodes.length === 0) {
    return {
      inputNodes,
      outputNodes,
      rows: [],
      truncated: false,
      maxSwitches: MAX_TRUTH_TABLE_SWITCHES,
    };
  }

  if (inputNodes.length > MAX_TRUTH_TABLE_SWITCHES) {
    return {
      inputNodes,
      outputNodes,
      rows: [],
      truncated: true,
      maxSwitches: MAX_TRUTH_TABLE_SWITCHES,
    };
  }

  const totalRows = 1 << inputNodes.length;
  const rows: TruthTableRow[] = [];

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

    const evaluation = evaluateCircuit(nodes, wires, overrides);
    const outputs = outputNodes.map((out) => evaluation.nodeOutputs[out.id] ?? 0);
    rows.push({ inputs, outputs, isCurrent });
  }

  return {
    inputNodes,
    outputNodes,
    rows,
    truncated: false,
    maxSwitches: MAX_TRUTH_TABLE_SWITCHES,
  };
}

export function getNextSwitchLabel(nodes: CircuitNode[]): string {
  const used = new Set(nodes.filter((n) => n.type === 'SWITCH').map((n) => n.label.toUpperCase()));
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const ch of alphabet) {
    if (!used.has(ch)) return ch;
  }
  let idx = 1;
  while (used.has(`S${idx}`)) idx++;
  return `S${idx}`;
}

export function getNextBulbLabel(nodes: CircuitNode[]): string {
  const used = new Set(nodes.filter((n) => n.type === 'BULB').map((n) => n.label.toUpperCase()));
  if (!used.has('OUT')) return 'OUT';
  let idx = 1;
  while (used.has(`OUT${idx}`)) idx++;
  return `OUT${idx}`;
}
