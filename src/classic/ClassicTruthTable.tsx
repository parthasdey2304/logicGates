import { Maximize2, Minimize2, Table2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CLASSIC_GATE_SPECS,
  isClassicGate,
  type Bit,
  type ClassicEvaluation,
  type ClassicNode,
  type ClassicTruthTableData,
} from './classicEngine';
import type { ThemePalette } from './classicTheme';

interface ClassicTruthTableProps {
  truthTable: ClassicTruthTableData;
  selectedNode: ClassicNode | null;
  evaluation: ClassicEvaluation;
  palette: ThemePalette;
  onApplyRow: (inputs: Bit[]) => void;
  onUpdateNodeLabel: (nodeId: string, label: string) => void;
  onUpdateNodeText: (nodeId: string, text: string) => void;
  onClose?: () => void;
}

function TruthTableMatrix({
  truthTable,
  palette,
  onApplyRow,
  large = false,
}: {
  truthTable: ClassicTruthTableData;
  palette: ThemePalette;
  onApplyRow: (inputs: Bit[]) => void;
  large?: boolean;
}) {
  if (truthTable.truncated) {
    return (
      <div
        style={{
          backgroundColor: palette.surfaceCard,
          borderColor: palette.borderSubtle,
          color: palette.rulerText,
        }}
        className="rounded border p-3 text-xs"
      >
        Truth table supports up to {truthTable.maxInputs} inputs (32 rows). Currently{' '}
        {truthTable.inputNodes.length} inputs on canvas.
      </div>
    );
  }

  if (
    truthTable.inputNodes.length === 0 ||
    (truthTable.gateNodes.length === 0 && truthTable.outputNodes.length === 0)
  ) {
    return (
      <div
        style={{
          backgroundColor: palette.surfaceCard,
          borderColor: palette.borderSubtle,
          color: palette.rulerText,
        }}
        className="rounded border p-3 text-xs leading-relaxed"
      >
        Place at least one <strong>Switch / Button</strong> and one{' '}
        <strong>Gate or Light</strong> to generate the live truth table.
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: palette.surfaceCard,
        borderColor: palette.borderSubtle,
      }}
      className={`rounded border overflow-x-auto overflow-y-auto ${
        large ? 'max-h-[65vh]' : 'max-h-[280px]'
      }`}
    >
      <table
        className={`w-full min-w-max text-left border-collapse font-mono tabular-nums ${
          large ? 'text-sm' : 'text-xs'
        }`}
      >
        <thead
          style={{
            backgroundColor: palette.toolbarBg,
            borderColor: palette.borderSubtle,
          }}
          className="sticky top-0 z-10 border-b"
        >
          {/* Optional group header in expanded view */}
          {large && (
            <tr
              style={{
                borderColor: palette.borderSubtle,
                color: palette.rulerText,
              }}
              className="border-b text-[10px] uppercase tracking-wider"
            >
              <th colSpan={truthTable.inputNodes.length} className="py-1 px-3 font-semibold">
                Inputs
              </th>
              {truthTable.gateNodes.length > 0 && (
                <th
                  colSpan={truthTable.gateNodes.length}
                  style={{ borderColor: palette.borderSubtle, color: palette.selectedTeal }}
                  className="py-1 px-3 font-semibold border-l"
                >
                  Gates
                </th>
              )}
              {truthTable.outputNodes.length > 0 && (
                <th
                  colSpan={truthTable.outputNodes.length}
                  style={{ borderColor: palette.borderSubtle, color: palette.accent }}
                  className="py-1 px-3 font-semibold text-right border-l"
                >
                  Outputs
                </th>
              )}
            </tr>
          )}

          <tr>
            {truthTable.inputNodes.map((sw) => (
              <th
                key={sw.id}
                className={`${large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'} font-semibold whitespace-nowrap`}
                title={`Input: ${sw.label}`}
              >
                {sw.label}
              </th>
            ))}

            {truthTable.gateNodes.map((gate, gIdx) => (
              <th
                key={gate.id}
                style={{
                  color: palette.selectedTeal,
                  borderColor: palette.borderSubtle,
                }}
                className={`${large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'} font-semibold whitespace-nowrap ${
                  gIdx === 0 ? 'border-l' : ''
                }`}
                title={`Gate (${gate.type}): ${gate.label}`}
              >
                {gate.label}
              </th>
            ))}

            {truthTable.outputNodes.map((out, oIdx) => (
              <th
                key={out.id}
                style={{
                  color: palette.accent,
                  borderColor: palette.borderSubtle,
                }}
                className={`${large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'} font-semibold text-right whitespace-nowrap ${
                  oIdx === 0 ? 'border-l' : ''
                }`}
                title={`Output: ${out.label}`}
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
              onClick={() => onApplyRow(row.inputs)}
              style={{
                backgroundColor: row.isCurrent ? `${palette.accent}22` : undefined,
                borderColor: palette.borderSubtle,
                color: row.isCurrent ? palette.accent : palette.headerText,
              }}
              className={`cursor-pointer border-b last:border-b-0 transition-colors ${
                row.isCurrent ? 'font-bold' : 'hover:bg-black/5'
              }`}
              title="Click row to apply input combination"
            >
              {row.inputs.map((b, i) => (
                <td key={i} className={large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'}>
                  {b}
                </td>
              ))}

              {row.gateOutputs.map((b, i) => (
                <td
                  key={i}
                  style={{
                    borderColor: palette.borderSubtle,
                    color: b === 1 ? palette.selectedTeal : undefined,
                  }}
                  className={`${large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'} font-medium ${
                    i === 0 ? 'border-l' : ''
                  }`}
                >
                  {b}
                </td>
              ))}

              {row.outputs.map((b, i) => (
                <td
                  key={i}
                  style={{
                    borderColor: palette.borderSubtle,
                    color: b === 1 ? palette.wireOn : undefined,
                  }}
                  className={`${large ? 'py-2 px-3.5' : 'py-1.5 px-2.5'} text-right font-semibold ${
                    i === 0 ? 'border-l' : ''
                  }`}
                >
                  {b}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ClassicTruthTable({
  truthTable,
  selectedNode,
  evaluation,
  palette,
  onApplyRow,
  onUpdateNodeLabel,
  onUpdateNodeText,
  onClose,
}: ClassicTruthTableProps) {
  const [expanded, setExpanded] = useState(false);
  const selectedVal = selectedNode ? evaluation.nodeOutputs[selectedNode.id] ?? 0 : 0;

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const badgeText = `${truthTable.inputNodes.length} IN · ${truthTable.gateNodes.length} G · ${truthTable.outputNodes.length} OUT`;

  return (
    <div
      style={{
        backgroundColor: palette.headerBg,
        borderColor: palette.borderSubtle,
        color: palette.headerText,
      }}
      className="flex flex-col h-full border-l overflow-hidden"
    >
      {/* Truth Table Header */}
      <div
        style={{ borderColor: palette.borderSubtle }}
        className="px-3 py-2.5 border-b flex items-center justify-between gap-1.5"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Table2 className="w-4 h-4 shrink-0" style={{ color: palette.accent }} />
          <span className="text-sm font-semibold truncate">Truth Table</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            style={{
              backgroundColor: palette.surfaceCard,
              borderColor: palette.borderSubtle,
              color: palette.rulerText,
            }}
            className="font-mono text-[10px] px-1.5 py-0.5 rounded border whitespace-nowrap"
          >
            {badgeText}
          </span>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="p-1 rounded hover:bg-black/10 cursor-pointer"
            title="Expand Truth Table to larger view"
            aria-label="Expand Truth Table"
          >
            <Maximize2 className="w-3.5 h-3.5" style={{ color: palette.accent }} />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1 rounded hover:bg-black/10 cursor-pointer"
              aria-label="Close Truth Table"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Truth Table Matrix (stays fixed sidebar width with horizontal scrollbar) */}
      <div className="p-3 border-b" style={{ borderColor: palette.borderSubtle }}>
        <TruthTableMatrix
          truthTable={truthTable}
          palette={palette}
          onApplyRow={onApplyRow}
        />
        <div className="mt-1.5 flex items-center justify-between text-[10px]" style={{ color: palette.rulerText }}>
          <span>Scroll → for gates &amp; outputs</span>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="font-medium hover:underline cursor-pointer"
            style={{ color: palette.accent }}
          >
            Open Larger View
          </button>
        </div>
      </div>

      {/* Selected Element Properties / Label / Info */}
      <div className="p-3 flex-1 overflow-y-auto space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: palette.rulerText }}>
            Element Properties
          </span>
          {selectedNode && (
            <span
              className="font-mono text-[11px] px-2 py-0.5 rounded font-semibold"
              style={{
                backgroundColor: selectedVal === 1 ? `${palette.wireOn}22` : palette.surfaceCard,
                color: selectedVal === 1 ? palette.wireOn : palette.rulerText,
              }}
            >
              {selectedVal === 1 ? 'HIGH (1)' : 'LOW (0)'}
            </span>
          )}
        </div>

        {selectedNode ? (
          <div
            style={{
              backgroundColor: palette.surfaceCard,
              borderColor: palette.borderSubtle,
            }}
            className="rounded border p-3 space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <span style={{ color: palette.rulerText }}>Type</span>
              <span className="font-mono font-semibold">{selectedNode.type}</span>
            </div>

            <div className="flex items-center justify-between">
              <span style={{ color: palette.rulerText }}>Rotation</span>
              <span className="font-mono">{selectedNode.rotation}°</span>
            </div>

            <div className="space-y-1 pt-1 border-t" style={{ borderColor: palette.borderSubtle }}>
              <label className="block font-mono text-[11px]" style={{ color: palette.rulerText }}>
                {selectedNode.type === 'TEXT' ? 'Annotation Text' : 'Element Label'}
              </label>
              <input
                type="text"
                value={
                  selectedNode.type === 'TEXT'
                    ? selectedNode.text ?? selectedNode.label
                    : selectedNode.label
                }
                onChange={(e) =>
                  selectedNode.type === 'TEXT'
                    ? onUpdateNodeText(selectedNode.id, e.target.value)
                    : onUpdateNodeLabel(selectedNode.id, e.target.value)
                }
                style={{
                  backgroundColor: palette.canvasBg,
                  borderColor: palette.borderSubtle,
                  color: palette.headerText,
                }}
                className="w-full px-2.5 py-1.5 rounded border font-mono text-xs outline-none focus:border-[#E25331]"
              />
            </div>

            {isClassicGate(selectedNode.type) && (
              <div className="pt-2 border-t space-y-1" style={{ borderColor: palette.borderSubtle }}>
                <div className="flex items-center justify-between">
                  <span style={{ color: palette.rulerText }}>Equation</span>
                  <span className="font-mono font-semibold" style={{ color: palette.accent }}>
                    {CLASSIC_GATE_SPECS[selectedNode.type].expression}
                  </span>
                </div>
                <p style={{ color: palette.rulerText }} className="leading-relaxed">
                  {CLASSIC_GATE_SPECS[selectedNode.type].description}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              backgroundColor: palette.surfaceCard,
              borderColor: palette.borderSubtle,
              color: palette.rulerText,
            }}
            className="rounded border p-3 text-xs leading-relaxed"
          >
            Select any gate, switch, bulb, or text on the canvas to rename it, rotate it, or
            inspect its boolean behavior. Hold and drag any segment of a square wire to reshape it.
          </div>
        )}
      </div>

      {/* Expanded Larger Truth Table Modal */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Truth Table"
        >
          <div
            style={{
              backgroundColor: palette.headerBg,
              borderColor: palette.borderSubtle,
              color: palette.headerText,
            }}
            className="w-full max-w-5xl rounded-lg border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{ backgroundColor: palette.accent, color: palette.accentText }}
              className="px-4 py-2.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Table2 className="w-4 h-4" />
                <span className="text-sm font-semibold">
                  Full Circuit Truth Table ({badgeText})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/15 hover:bg-black/25 text-xs font-medium cursor-pointer"
                aria-label="Close Expanded Truth Table"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            <div className="p-4 overflow-auto">
              <TruthTableMatrix
                truthTable={truthTable}
                palette={palette}
                onApplyRow={onApplyRow}
                large
              />
              <p className="mt-2.5 text-xs" style={{ color: palette.rulerText }}>
                Click any row to apply those switch states directly onto the circuit canvas.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
