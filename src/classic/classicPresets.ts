import {
  buildDefaultInteriorPoints,
  getPinWorldPos,
  type ClassicCircuitState,
  type ClassicNode,
  type ClassicWire,
} from './classicEngine';

export interface ClassicPreset {
  id: string;
  name: string;
  circuit: ClassicCircuitState;
}

function wireWithAutoRoute(
  id: string,
  fromNodeId: string,
  fromPin: string,
  toNodeId: string,
  toPin: string,
  nodes: ClassicNode[]
): ClassicWire {
  const fromNode = nodes.find((n) => n.id === fromNodeId)!;
  const toNode = nodes.find((n) => n.id === toNodeId)!;
  const start = getPinWorldPos(fromNode, fromPin);
  const end = getPinWorldPos(toNode, toPin);
  return {
    id,
    fromNodeId,
    fromPin,
    toNodeId,
    toPin,
    interiorPoints: buildDefaultInteriorPoints(start, end),
  };
}

const andDemoNodes: ClassicNode[] = [
  { id: 'sw1', type: 'SWITCH', label: 'Switch 1', x: 80, y: 80, rotation: 0, value: 1 },
  { id: 'sw2', type: 'SWITCH', label: 'Switch 2', x: 80, y: 180, rotation: 0, value: 1 },
  { id: 'and1', type: 'AND', label: 'And 1', x: 280, y: 140, rotation: 0, value: 0 },
  { id: 'l1', type: 'LIGHT', label: 'Light 1', x: 460, y: 100, rotation: 0, value: 0 },
];

const halfAdderNodes: ClassicNode[] = [
  { id: 'ha-sw1', type: 'SWITCH', label: 'A', x: 80, y: 60, rotation: 0, value: 1 },
  { id: 'ha-sw2', type: 'SWITCH', label: 'B', x: 160, y: 120, rotation: 0, value: 0 },
  { id: 'ha-xor', type: 'XOR', label: 'Xor 1', x: 320, y: 120, rotation: 0, value: 0 },
  { id: 'ha-and', type: 'AND', label: 'And 2', x: 320, y: 220, rotation: 0, value: 0 },
  { id: 'ha-sum', type: 'LIGHT', label: 'SUM', x: 500, y: 80, rotation: 0, value: 0 },
  { id: 'ha-carry', type: 'LIGHT', label: 'CARRY', x: 500, y: 180, rotation: 0, value: 0 },
  {
    id: 'ha-txt',
    type: 'TEXT',
    label: 'Text 1',
    x: 80,
    y: 280,
    rotation: 0,
    value: 0,
    text: 'Half Adder (SUM = A⊕B, CARRY = A·B)',
  },
];

const fullAdderNodes: ClassicNode[] = [
  { id: 'fa-a', type: 'SWITCH', label: 'A', x: 40, y: 40, rotation: 0, value: 1 },
  { id: 'fa-b', type: 'SWITCH', label: 'B', x: 100, y: 120, rotation: 0, value: 1 },
  { id: 'fa-cin', type: 'SWITCH', label: 'Cin', x: 160, y: 200, rotation: 0, value: 0 },
  { id: 'fa-xor1', type: 'XOR', label: 'Xor 1', x: 280, y: 100, rotation: 0, value: 0 },
  { id: 'fa-and1', type: 'AND', label: 'And 1', x: 280, y: 220, rotation: 0, value: 0 },
  { id: 'fa-xor2', type: 'XOR', label: 'Xor 2', x: 460, y: 120, rotation: 0, value: 0 },
  { id: 'fa-and2', type: 'AND', label: 'And 2', x: 460, y: 200, rotation: 0, value: 0 },
  { id: 'fa-or', type: 'OR', label: 'Or 1', x: 620, y: 210, rotation: 0, value: 0 },
  { id: 'fa-sum', type: 'LIGHT', label: 'SUM', x: 780, y: 80, rotation: 0, value: 0 },
  { id: 'fa-cout', type: 'LIGHT', label: 'Cout', x: 780, y: 170, rotation: 0, value: 0 },
];

export const CLASSIC_PRESETS: ClassicPreset[] = [
  {
    id: 'project-1',
    name: 'Project 1 (AND)',
    circuit: {
      title: 'Project 1',
      nodes: andDemoNodes,
      wires: [
        wireWithAutoRoute('w1', 'sw1', 'out', 'and1', 'in0', andDemoNodes),
        wireWithAutoRoute('w2', 'sw2', 'out', 'and1', 'in1', andDemoNodes),
        wireWithAutoRoute('w3', 'and1', 'out', 'l1', 'in0', andDemoNodes),
      ],
    },
  },
  {
    id: 'half-adder',
    name: 'Half Adder',
    circuit: {
      title: 'Half Adder',
      nodes: halfAdderNodes,
      wires: [
        wireWithAutoRoute('hw1', 'ha-sw1', 'out', 'ha-xor', 'in0', halfAdderNodes),
        wireWithAutoRoute('hw2', 'ha-sw2', 'out', 'ha-xor', 'in1', halfAdderNodes),
        wireWithAutoRoute('hw3', 'ha-sw1', 'out', 'ha-and', 'in0', halfAdderNodes),
        wireWithAutoRoute('hw4', 'ha-sw2', 'out', 'ha-and', 'in1', halfAdderNodes),
        wireWithAutoRoute('hw5', 'ha-xor', 'out', 'ha-sum', 'in0', halfAdderNodes),
        wireWithAutoRoute('hw6', 'ha-and', 'out', 'ha-carry', 'in0', halfAdderNodes),
      ],
    },
  },
  {
    id: 'full-adder',
    name: 'Full Adder',
    circuit: {
      title: 'Full Adder',
      nodes: fullAdderNodes,
      wires: [
        wireWithAutoRoute('fw1', 'fa-a', 'out', 'fa-xor1', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw2', 'fa-b', 'out', 'fa-xor1', 'in1', fullAdderNodes),
        wireWithAutoRoute('fw3', 'fa-a', 'out', 'fa-and1', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw4', 'fa-b', 'out', 'fa-and1', 'in1', fullAdderNodes),
        wireWithAutoRoute('fw5', 'fa-xor1', 'out', 'fa-xor2', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw6', 'fa-cin', 'out', 'fa-xor2', 'in1', fullAdderNodes),
        wireWithAutoRoute('fw7', 'fa-xor1', 'out', 'fa-and2', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw8', 'fa-cin', 'out', 'fa-and2', 'in1', fullAdderNodes),
        wireWithAutoRoute('fw9', 'fa-and2', 'out', 'fa-or', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw10', 'fa-and1', 'out', 'fa-or', 'in1', fullAdderNodes),
        wireWithAutoRoute('fw11', 'fa-xor2', 'out', 'fa-sum', 'in0', fullAdderNodes),
        wireWithAutoRoute('fw12', 'fa-or', 'out', 'fa-cout', 'in0', fullAdderNodes),
      ],
    },
  },
];

export function cloneClassicCircuit(c: ClassicCircuitState): ClassicCircuitState {
  return {
    title: c.title,
    nodes: c.nodes.map((n) => ({ ...n })),
    wires: c.wires.map((w) => ({
      ...w,
      interiorPoints: w.interiorPoints.map((p) => ({ ...p })),
    })),
  };
}
