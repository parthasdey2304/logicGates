import { describe, expect, test } from 'bun:test';
import { GATE_META, computeTruthTable, evaluateCircuit, type Bit } from './circuit';
import { CIRCUIT_PRESETS } from './presets';

describe('Logic Gate Truth Functions', () => {
  const pairs: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  test('AND, OR, NAND, NOR, XOR, XNOR match boolean algebra', () => {
    expect(pairs.map(([a, b]) => GATE_META.AND.eval(a, b))).toEqual([0, 0, 0, 1]);
    expect(pairs.map(([a, b]) => GATE_META.OR.eval(a, b))).toEqual([0, 1, 1, 1]);
    expect(pairs.map(([a, b]) => GATE_META.NAND.eval(a, b))).toEqual([1, 1, 1, 0]);
    expect(pairs.map(([a, b]) => GATE_META.NOR.eval(a, b))).toEqual([1, 0, 0, 0]);
    expect(pairs.map(([a, b]) => GATE_META.XOR.eval(a, b))).toEqual([0, 1, 1, 0]);
    expect(pairs.map(([a, b]) => GATE_META.XNOR.eval(a, b))).toEqual([1, 0, 0, 1]);
  });

  test('NOT gate inverts single input', () => {
    expect(GATE_META.NOT.eval(0, 0)).toBe(1);
    expect(GATE_META.NOT.eval(1, 0)).toBe(0);
  });
});

describe('Circuit Simulation & Presets', () => {
  test('AND Gate Demo evaluates 1 & 1 = 1', () => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === 'and-demo')!;
    const res = evaluateCircuit(preset.circuit.nodes, preset.circuit.wires);
    expect(res.nodeOutputs['g-and']).toBe(1);
    expect(res.nodeOutputs['bulb-out']).toBe(1);

    const tt = computeTruthTable(preset.circuit.nodes, preset.circuit.wires);
    expect(tt.rows.map((r) => [...r.inputs, ...r.outputs])).toEqual([
      [0, 0, 0],
      [0, 1, 0],
      [1, 0, 0],
      [1, 1, 1],
    ]);
    expect(tt.rows.find((r) => r.isCurrent)?.inputs).toEqual([1, 1]);
  });

  test('Half Adder truth table produces exact SUM and CARRY', () => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === 'half-adder')!;
    const tt = computeTruthTable(preset.circuit.nodes, preset.circuit.wires);
    expect(tt.rows.map((r) => [...r.inputs, ...r.outputs])).toEqual([
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 0, 1, 0],
      [1, 1, 0, 1],
    ]);
  });

  test('Full Adder truth table produces exact SUM and Cout for all 8 rows', () => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === 'full-adder')!;
    const tt = computeTruthTable(preset.circuit.nodes, preset.circuit.wires);
    expect(tt.rows.length).toBe(8);
    expect(tt.rows.map((r) => [...r.inputs, ...r.outputs])).toEqual([
      [0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 1, 0, 1],
      [1, 0, 0, 1, 0],
      [1, 0, 1, 0, 1],
      [1, 1, 0, 0, 1],
      [1, 1, 1, 1, 1],
    ]);
  });
});
