import { describe, expect, test } from 'bun:test';
import {
  CLASSIC_GATE_SPECS,
  computeClassicTruthTable,
  dragWireSegment,
  evaluateClassicCircuit,
  getSmartLabelPlacement,
  getWirePolyline,
  type Bit,
} from './classicEngine';
import { CLASSIC_PRESETS } from './classicPresets';

describe('Classic Android Engine', () => {
  const pairs: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  test('All classic gate truth functions including BUFFER and 3-input gates', () => {
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.AND.eval([a, b]))).toEqual([0, 0, 0, 1]);
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.OR.eval([a, b]))).toEqual([0, 1, 1, 1]);
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.NAND.eval([a, b]))).toEqual([1, 1, 1, 0]);
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.NOR.eval([a, b]))).toEqual([1, 0, 0, 0]);
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.XOR.eval([a, b]))).toEqual([0, 1, 1, 0]);
    expect(pairs.map(([a, b]) => CLASSIC_GATE_SPECS.XNOR.eval([a, b]))).toEqual([1, 0, 0, 1]);
    expect(CLASSIC_GATE_SPECS.NOT.eval([0])).toBe(1);
    expect(CLASSIC_GATE_SPECS.NOT.eval([1])).toBe(0);
    expect(CLASSIC_GATE_SPECS.BUFFER.eval([0])).toBe(0);
    expect(CLASSIC_GATE_SPECS.BUFFER.eval([1])).toBe(1);
    expect(CLASSIC_GATE_SPECS.AND3.eval([1, 1, 1])).toBe(1);
    expect(CLASSIC_GATE_SPECS.AND3.eval([1, 1, 0])).toBe(0);
    expect(CLASSIC_GATE_SPECS.OR3.eval([0, 0, 1])).toBe(1);
    expect(CLASSIC_GATE_SPECS.NAND3.eval([1, 1, 1])).toBe(0);
    expect(CLASSIC_GATE_SPECS.NOR3.eval([0, 0, 0])).toBe(1);
  });

  test('Orthogonal wire polyline remains strictly horizontal/vertical when segment dragged', () => {
    const preset = CLASSIC_PRESETS[0].circuit;
    const wire = preset.wires[2]; // and1 -> l1
    const full = getWirePolyline(wire, preset.nodes);
    expect(full.length).toBeGreaterThanOrEqual(3);

    // Every consecutive pair shares either X or Y
    for (let i = 0; i < full.length - 1; i++) {
      const sameX = Math.abs(full[i].x - full[i + 1].x) < 0.5;
      const sameY = Math.abs(full[i].y - full[i + 1].y) < 0.5;
      expect(sameX || sameY).toBe(true);
    }

    // Drag segment 0 vertically -> keeps pin anchors and stays orthogonal
    const updatedInterior = dragWireSegment(full, 0, 380, 220);
    const updatedWire = { ...wire, interiorPoints: updatedInterior };
    const afterFull = getWirePolyline(updatedWire, preset.nodes);
    for (let i = 0; i < afterFull.length - 1; i++) {
      const sameX = Math.abs(afterFull[i].x - afterFull[i + 1].x) < 0.5;
      const sameY = Math.abs(afterFull[i].y - afterFull[i + 1].y) < 0.5;
      expect(sameX || sameY).toBe(true);
    }
  });

  test('Half Adder & Full Adder truth tables evaluate accurately', () => {
    const half = CLASSIC_PRESETS[1].circuit;
    const ev = evaluateClassicCircuit(half.nodes, half.wires);
    expect(ev.nodeOutputs['ha-sum']).toBe(1);
    expect(ev.nodeOutputs['ha-carry']).toBe(0);

    const ttHalf = computeClassicTruthTable(half.nodes, half.wires);
    expect(ttHalf.rows.map((r) => [...r.inputs, ...r.outputs])).toEqual([
      [0, 0, 0, 0],
      [0, 1, 1, 0],
      [1, 0, 1, 0],
      [1, 1, 0, 1],
    ]);

    const full = CLASSIC_PRESETS[2].circuit;
    const ttFull = computeClassicTruthTable(full.nodes, full.wires);
    expect(ttFull.rows.length).toBe(8);
    expect(ttFull.gateNodes.map((g) => g.label)).toEqual([
      'Xor 1',
      'And 1',
      'Xor 2',
      'And 2',
      'Or 1',
    ]);
    expect(ttFull.rows.map((r) => [...r.inputs, ...r.outputs])).toEqual([
      [0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0],
      [0, 1, 0, 1, 0],
      [0, 1, 1, 0, 1],
      [1, 0, 0, 1, 0],
      [1, 0, 1, 0, 1],
      [1, 1, 0, 0, 1],
      [1, 1, 1, 1, 1],
    ]);
    // For A=1, B=1, Cin=0: Xor1=0, And1=1, Xor2=0, And2=0, Or1=1
    const row110 = ttFull.rows.find((r) => r.inputs.join('') === '110')!;
    expect(row110.gateOutputs).toEqual([0, 1, 0, 0, 1]);
  });

  test('Smart label placement avoids intersecting wires below, above, and around nodes', () => {
    const half = CLASSIC_PRESETS[1].circuit;
    const polylines: Record<string, { x: number; y: number }[]> = {};
    for (const w of half.wires) {
      polylines[w.id] = getWirePolyline(w, half.nodes);
    }

    const swB = half.nodes.find((n) => n.id === 'ha-sw2')!;
    const placement = getSmartLabelPlacement(swB, half.nodes, polylines);
    expect(placement.side).not.toBe('bottom');

    // If a wire runs both directly below and directly above a gate, label moves to left or right
    const andGate = half.nodes.find((n) => n.id === 'ha-and')!;
    const crowdedPolylines = {
      ...polylines,
      topWire: [
        { x: andGate.x, y: andGate.y - 8 },
        { x: andGate.x + 80, y: andGate.y - 8 },
      ],
      bottomWire: [
        { x: andGate.x, y: andGate.y + 46 },
        { x: andGate.x + 80, y: andGate.y + 46 },
      ],
    };
    const gatePlacement = getSmartLabelPlacement(andGate, half.nodes, crowdedPolylines);
    expect(['left', 'right']).toContain(gatePlacement.side);
  });
});
