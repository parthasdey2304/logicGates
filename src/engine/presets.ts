import type { CircuitState } from './circuit';

export interface CircuitPreset {
  id: string;
  name: string;
  description: string;
  circuit: CircuitState;
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'and-demo',
    name: 'AND Gate Demo',
    description: 'Two switches feeding an AND gate connected to an output bulb.',
    circuit: {
      nodes: [
        { id: 'sw-a', type: 'SWITCH', label: 'A', x: 60, y: 100, value: 1 },
        { id: 'sw-b', type: 'SWITCH', label: 'B', x: 60, y: 240, value: 1 },
        { id: 'g-and', type: 'AND', label: 'AND', x: 300, y: 154, value: 0 },
        { id: 'bulb-out', type: 'BULB', label: 'OUT', x: 540, y: 154, value: 0 },
      ],
      wires: [
        { id: 'w-1', fromNodeId: 'sw-a', fromPin: 'out', toNodeId: 'g-and', toPin: 'in0' },
        { id: 'w-2', fromNodeId: 'sw-b', fromPin: 'out', toNodeId: 'g-and', toPin: 'in1' },
        { id: 'w-3', fromNodeId: 'g-and', fromPin: 'out', toNodeId: 'bulb-out', toPin: 'in0' },
      ],
    },
  },
  {
    id: 'half-adder',
    name: 'Half Adder',
    description: 'Computes SUM (A⊕B) and CARRY (A·B) from two binary inputs.',
    circuit: {
      nodes: [
        { id: 'ha-a', type: 'SWITCH', label: 'A', x: 60, y: 100, value: 1 },
        { id: 'ha-b', type: 'SWITCH', label: 'B', x: 60, y: 260, value: 1 },
        { id: 'ha-xor', type: 'XOR', label: 'XOR', x: 300, y: 84, value: 0 },
        { id: 'ha-and', type: 'AND', label: 'AND', x: 300, y: 244, value: 0 },
        { id: 'ha-sum', type: 'BULB', label: 'SUM', x: 540, y: 84, value: 0 },
        { id: 'ha-carry', type: 'BULB', label: 'CARRY', x: 540, y: 244, value: 0 },
      ],
      wires: [
        { id: 'w-ha-1', fromNodeId: 'ha-a', fromPin: 'out', toNodeId: 'ha-xor', toPin: 'in0' },
        { id: 'w-ha-2', fromNodeId: 'ha-b', fromPin: 'out', toNodeId: 'ha-xor', toPin: 'in1' },
        { id: 'w-ha-3', fromNodeId: 'ha-a', fromPin: 'out', toNodeId: 'ha-and', toPin: 'in0' },
        { id: 'w-ha-4', fromNodeId: 'ha-b', fromPin: 'out', toNodeId: 'ha-and', toPin: 'in1' },
        { id: 'w-ha-5', fromNodeId: 'ha-xor', fromPin: 'out', toNodeId: 'ha-sum', toPin: 'in0' },
        { id: 'w-ha-6', fromNodeId: 'ha-and', fromPin: 'out', toNodeId: 'ha-carry', toPin: 'in0' },
      ],
    },
  },
  {
    id: 'full-adder',
    name: 'Full Adder',
    description: 'Adds A, B, and Cin to produce SUM and Cout.',
    circuit: {
      nodes: [
        { id: 'fa-a', type: 'SWITCH', label: 'A', x: 40, y: 60, value: 1 },
        { id: 'fa-b', type: 'SWITCH', label: 'B', x: 40, y: 180, value: 0 },
        { id: 'fa-cin', type: 'SWITCH', label: 'Cin', x: 40, y: 320, value: 1 },
        { id: 'fa-xor1', type: 'XOR', label: 'XOR', x: 240, y: 80, value: 0 },
        { id: 'fa-and1', type: 'AND', label: 'AND', x: 240, y: 220, value: 0 },
        { id: 'fa-xor2', type: 'XOR', label: 'XOR', x: 460, y: 80, value: 0 },
        { id: 'fa-and2', type: 'AND', label: 'AND', x: 460, y: 220, value: 0 },
        { id: 'fa-or', type: 'OR', label: 'OR', x: 660, y: 240, value: 0 },
        { id: 'fa-sum', type: 'BULB', label: 'SUM', x: 860, y: 80, value: 0 },
        { id: 'fa-cout', type: 'BULB', label: 'Cout', x: 860, y: 240, value: 0 },
      ],
      wires: [
        { id: 'w-fa-1', fromNodeId: 'fa-a', fromPin: 'out', toNodeId: 'fa-xor1', toPin: 'in0' },
        { id: 'w-fa-2', fromNodeId: 'fa-b', fromPin: 'out', toNodeId: 'fa-xor1', toPin: 'in1' },
        { id: 'w-fa-3', fromNodeId: 'fa-a', fromPin: 'out', toNodeId: 'fa-and1', toPin: 'in0' },
        { id: 'w-fa-4', fromNodeId: 'fa-b', fromPin: 'out', toNodeId: 'fa-and1', toPin: 'in1' },
        { id: 'w-fa-5', fromNodeId: 'fa-xor1', fromPin: 'out', toNodeId: 'fa-xor2', toPin: 'in0' },
        { id: 'w-fa-6', fromNodeId: 'fa-cin', fromPin: 'out', toNodeId: 'fa-xor2', toPin: 'in1' },
        { id: 'w-fa-7', fromNodeId: 'fa-xor1', fromPin: 'out', toNodeId: 'fa-and2', toPin: 'in0' },
        { id: 'w-fa-8', fromNodeId: 'fa-cin', fromPin: 'out', toNodeId: 'fa-and2', toPin: 'in1' },
        { id: 'w-fa-9', fromNodeId: 'fa-and2', fromPin: 'out', toNodeId: 'fa-or', toPin: 'in0' },
        { id: 'w-fa-10', fromNodeId: 'fa-and1', fromPin: 'out', toNodeId: 'fa-or', toPin: 'in1' },
        { id: 'w-fa-11', fromNodeId: 'fa-xor2', fromPin: 'out', toNodeId: 'fa-sum', toPin: 'in0' },
        { id: 'w-fa-12', fromNodeId: 'fa-or', fromPin: 'out', toNodeId: 'fa-cout', toPin: 'in0' },
      ],
    },
  },
  {
    id: 'xor-gate',
    name: 'XOR Gate',
    description: 'Exclusive OR gate demonstrating parity detection.',
    circuit: {
      nodes: [
        { id: 'x-a', type: 'SWITCH', label: 'A', x: 60, y: 100, value: 1 },
        { id: 'x-b', type: 'SWITCH', label: 'B', x: 60, y: 240, value: 0 },
        { id: 'x-xor', type: 'XOR', label: 'XOR', x: 300, y: 154, value: 0 },
        { id: 'x-out', type: 'BULB', label: 'OUT', x: 540, y: 154, value: 0 },
      ],
      wires: [
        { id: 'w-x-1', fromNodeId: 'x-a', fromPin: 'out', toNodeId: 'x-xor', toPin: 'in0' },
        { id: 'w-x-2', fromNodeId: 'x-b', fromPin: 'out', toNodeId: 'x-xor', toPin: 'in1' },
        { id: 'w-x-3', fromNodeId: 'x-xor', fromPin: 'out', toNodeId: 'x-out', toPin: 'in0' },
      ],
    },
  },
];

export function cloneCircuit(circuit: CircuitState): CircuitState {
  return {
    nodes: circuit.nodes.map((n) => ({ ...n })),
    wires: circuit.wires.map((w) => ({ ...w })),
  };
}
