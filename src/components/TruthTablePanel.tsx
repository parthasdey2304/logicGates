import { Sliders, Table2, Trash2, Unplug } from 'lucide-react';
import {
  GATE_META,
  isGateType,
  type Bit,
  type CircuitNode,
  type CircuitWire,
  type InputPinId,
  type NodeEvaluation,
  type TruthTableData,
} from '../engine/circuit';

interface TruthTablePanelProps {
  truthTable: TruthTableData;
  selectedNode: CircuitNode | null;
  selectedWire: CircuitWire | null;
  wires: CircuitWire[];
  evaluation: NodeEvaluation;
  onRenameNode: (nodeId: string, label: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDeleteWire: (wireId: string) => void;
  onApplyInputRow: (inputs: Bit[]) => void;
  section?: 'all' | 'truthTable' | 'inspector';
}

export function TruthTablePanel({
  truthTable,
  selectedNode,
  selectedWire,
  wires,
  evaluation,
  onRenameNode,
  onDeleteNode,
  onDeleteWire,
  onApplyInputRow,
  section = 'all',
}: TruthTablePanelProps) {
  const showTable = section === 'all' || section === 'truthTable';
  const showInspector = section === 'all' || section === 'inspector';

  const selectedValue: Bit = selectedNode
    ? evaluation.nodeOutputs[selectedNode.id] ?? 0
    : 0;

  const incomingWires = selectedNode
    ? wires.filter((w) => w.toNodeId === selectedNode.id)
    : [];

  return (
    <div className="flex flex-col h-full">
      {showTable && (
        <div className={`p-3 ${showInspector ? 'border-b border-[#3c494c]' : ''}`}>
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Table2 className="w-4 h-4 text-[#8aebff]" />
              <h3 className="text-sm font-semibold text-[#d5e3fc]">Truth Table</h3>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#1d2b3d] text-[#8aebff]">
              {truthTable.inputNodes.length} IN · {truthTable.outputNodes.length} OUT
            </span>
          </div>

          {truthTable.truncated ? (
            <div className="rounded-lg border border-[#3c494c] bg-[#0d1c2e] p-3 text-xs text-[#bbc9cd]">
              Truth table supports up to {truthTable.maxSwitches} switches (32 rows). You currently have{' '}
              <span className="font-mono text-[#8aebff]">{truthTable.inputNodes.length}</span> switches.
            </div>
          ) : truthTable.inputNodes.length === 0 || truthTable.outputNodes.length === 0 ? (
            <div className="rounded-lg border border-[#3c494c] bg-[#0d1c2e] p-3 text-xs text-[#bbc9cd] leading-relaxed">
              Add at least one <span className="text-[#4edea3] font-medium">Toggle Switch</span> and one{' '}
              <span className="text-[#ffb147] font-medium">Light Bulb</span> to auto-generate a live truth table.
            </div>
          ) : (
            <div className="rounded-lg border border-[#3c494c] overflow-hidden max-h-[260px] overflow-y-auto">
              <table className="w-full text-left border-collapse font-mono text-xs tabular-nums">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#1d2b3d] text-[#bbc9cd] border-b border-[#3c494c]">
                    {truthTable.inputNodes.map((sw) => (
                      <th key={sw.id} className="py-1.5 px-2.5 font-semibold truncate max-w-[64px]" title={sw.label}>
                        {sw.label}
                      </th>
                    ))}
                    {truthTable.outputNodes.map((out) => (
                      <th
                        key={out.id}
                        className="py-1.5 px-2.5 font-semibold text-right text-[#8aebff] border-l border-[#3c494c]/70 truncate max-w-[72px]"
                        title={out.label}
                      >
                        {out.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {truthTable.rows.map((row, idx) => (
                    <tr
                      key={idx}
                      onClick={() => onApplyInputRow(row.inputs)}
                      title="Click row to apply inputs"
                      className={`cursor-pointer transition-colors ${
                        row.isCurrent
                          ? 'bg-[#22d3ee]/20 text-[#8aebff] font-semibold border-l-2 border-[#8aebff]'
                          : 'bg-[#010f20] hover:bg-[#0d1c2e] text-[#bbc9cd] border-b border-[#3c494c]/40'
                      }`}
                    >
                      {row.inputs.map((bit, i) => (
                        <td key={i} className="py-1.5 px-2.5">
                          {bit}
                        </td>
                      ))}
                      {row.outputs.map((bit, i) => (
                        <td
                          key={i}
                          className={`py-1.5 px-2.5 text-right border-l border-[#3c494c]/40 ${
                            bit === 1 ? 'text-[#ffb147] font-semibold' : ''
                          }`}
                        >
                          {bit}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showInspector && (
        <div className="p-3 flex-1 flex flex-col gap-3 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#8aebff]" />
              <h3 className="text-sm font-semibold text-[#d5e3fc]">Node Inspector</h3>
            </div>
            <span className="font-mono text-[11px] text-[#859397]">
              {selectedNode
                ? selectedNode.type === 'SWITCH'
                  ? 'Input'
                  : selectedNode.type === 'BULB'
                    ? 'Output'
                    : 'Logic Gate'
                : selectedWire
                  ? 'Wire'
                  : 'None'}
            </span>
          </div>

          {selectedNode ? (
            <>
              <div className="p-3 rounded-lg bg-[#0d1c2e] border border-[#3c494c] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#bbc9cd]">Selected</span>
                  <span className="text-sm font-semibold text-[#d5e3fc] truncate">
                    {selectedNode.type === 'SWITCH'
                      ? `Switch ${selectedNode.label}`
                      : selectedNode.type === 'BULB'
                        ? `Bulb ${selectedNode.label}`
                        : GATE_META[selectedNode.type].name}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#bbc9cd]">Logic State</span>
                  <span
                    className={`font-mono text-[11px] px-2 py-0.5 rounded ${
                      selectedValue === 1
                        ? selectedNode.type === 'SWITCH'
                          ? 'bg-[#00a572]/25 text-[#4edea3]'
                          : selectedNode.type === 'BULB'
                            ? 'bg-[#ffb147]/25 text-[#ffd6a7]'
                            : 'bg-[#22d3ee]/20 text-[#8aebff]'
                        : 'bg-[#1d2b3d] text-[#bbc9cd]'
                    }`}
                  >
                    {selectedValue === 1 ? 'HIGH (1)' : 'LOW (0)'}
                  </span>
                </div>

                {(selectedNode.type === 'SWITCH' || selectedNode.type === 'BULB') && (
                  <div className="space-y-1.5 pt-2 border-t border-[#3c494c]">
                    <label
                      htmlFor="var-name-input"
                      className="block font-mono text-[11px] text-[#bbc9cd]"
                    >
                      {selectedNode.type === 'SWITCH' ? 'Variable Name' : 'Output Label'}
                    </label>
                    <input
                      id="var-name-input"
                      type="text"
                      maxLength={8}
                      value={selectedNode.label}
                      onChange={(e) => onRenameNode(selectedNode.id, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#010f20] border border-[#3c494c] focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] font-mono text-xs text-[#d5e3fc] outline-none transition-all"
                      placeholder={selectedNode.type === 'SWITCH' ? 'e.g. A' : 'e.g. OUT'}
                    />
                  </div>
                )}

                {isGateType(selectedNode.type) && (
                  <div className="space-y-1.5 pt-2 border-t border-[#3c494c]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#bbc9cd]">Boolean Rule</span>
                      <span className="font-mono text-xs text-[#8aebff]">
                        {GATE_META[selectedNode.type].expression}
                      </span>
                    </div>
                    <p className="text-xs text-[#859397] leading-relaxed">
                      {GATE_META[selectedNode.type].description}
                    </p>
                  </div>
                )}

                {incomingWires.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[#3c494c]">
                    <span className="block font-mono text-[11px] text-[#bbc9cd]">
                      Input Connections
                    </span>
                    <div className="space-y-1">
                      {incomingWires.map((wire) => (
                        <div
                          key={wire.id}
                          className="flex items-center justify-between px-2 py-1 rounded bg-[#010f20] border border-[#3c494c]/70 text-xs font-mono"
                        >
                          <span className="text-[#bbc9cd]">
                            Pin {(wire.toPin as InputPinId) === 'in0' ? '1' : '2'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteWire(wire.id)}
                            className="flex items-center gap-1 text-[#ffb4ab] hover:text-white cursor-pointer"
                            title="Disconnect wire"
                          >
                            <Unplug className="w-3 h-3" />
                            <span>Unplug</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={() => onDeleteNode(selectedNode.id)}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#ffb4ab]/40 bg-[#93000a]/25 text-[#ffb4ab] hover:bg-[#93000a]/45 font-mono text-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Component</span>
                </button>
              </div>
            </>
          ) : selectedWire ? (
            <div className="p-3 rounded-lg bg-[#0d1c2e] border border-[#3c494c] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#bbc9cd]">Wire Signal</span>
                <span
                  className={`font-mono text-[11px] px-2 py-0.5 rounded ${
                    evaluation.wireValues[selectedWire.id] === 1
                      ? 'bg-[#22d3ee]/20 text-[#8aebff]'
                      : 'bg-[#1d2b3d] text-[#bbc9cd]'
                  }`}
                >
                  {evaluation.wireValues[selectedWire.id] === 1 ? 'HIGH (1)' : 'LOW (0)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onDeleteWire(selectedWire.id)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#ffb4ab]/40 bg-[#93000a]/25 text-[#ffb4ab] hover:bg-[#93000a]/45 font-mono text-xs active:scale-[0.98] transition-all cursor-pointer"
              >
                <Unplug className="w-3.5 h-3.5" />
                <span>Disconnect Wire</span>
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-[#0d1c2e] border border-[#3c494c] text-xs text-[#859397] leading-relaxed">
              Click any switch, gate, bulb, or wire on the canvas to inspect properties, rename variables, or disconnect pins.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
