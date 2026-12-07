<div align="center">

# ⚡ Logic Circuit Simulator Pro

**Interactive Digital Logic Workbench & Schematic Simulator built with Bun, Vite, React & TypeScript**

[![Runtime: Bun](https://img.shields.io/badge/Runtime-Bun_1.4-f9f1e1?style=for-the-badge&logo=bun&logoColor=000)](https://bun.sh)
[![Bundler: Vite](https://img.shields.io/badge/Bundler-Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=fff)](https://vite.dev)
[![Framework: React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=fff)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=fff)](https://tailwindcss.com)

</div>

---

## 🧭 Overview

**Logic Circuit Simulator Pro** brings real-time combinational and sequential digital logic simulation to the browser with two distinct interfaces:

| Route | Interface | Aesthetic & Focus |
| :--- | :--- | :--- |
| **`/`** | **Classic Android Replica** | Faithful desktop & mobile adaptation of *Logic Circuit Simulator Pro* — square-grid canvas, coordinate rulers, 90° orthogonal draggable wires, transparent IEEE gates, and multi-theme support. |
| **`/new`** | **Modern CAD Workbench** | Dark-mode engineering workbench designed with Stitch — dot-grid canvas, electric cyan/emerald/amber signal glow, 3-pane desktop dock, tablet drawers, and a collapsible mobile bottom sheet. |

---

## 🔧 Hardware & Component Library

### 🔌 Logic Gates (`2-Input`, `1-Input` & `3-Input`)
All gates use transparent-interior **IEEE / ANSI** distinctive-shape schematics, rotatable in **90° increments** (`0°`, `90°`, `180°`, `270°`):

| Gate | Inputs | Boolean Rule | Description |
| :--- | :---: | :--- | :--- |
| **AND** / **AND3** | 2 / 3 | `A·B` / `A·B·C` | Outputs `1` only when all inputs are `1`. |
| **OR** / **OR3** | 2 / 3 | `A+B` / `A+B+C` | Outputs `1` when at least one input is `1`. |
| **NAND** / **NAND3** | 2 / 3 | `¬(A·B)` / `¬(A·B·C)` | Inverted AND — outputs `0` only when all inputs are `1`. |
| **NOR** / **NOR3** | 2 / 3 | `¬(A+B)` / `¬(A+B+C)` | Inverted OR — outputs `1` only when all inputs are `0`. |
| **XOR** | 2 | `A⊕B` | Outputs `1` when the two inputs differ. |
| **XNOR** | 2 | `¬(A⊕B)` | Outputs `1` when the two inputs match. |
| **NOT** | 1 | `¬A` | Signal inverter (`0 ↔ 1`). |
| **BUFFER** | 1 | `A` | Passes the input signal unchanged. |

### 🎛️ Inputs, Generators & Constants
- **🎚️ Toggle Switch (`SWITCH`)** — Interactive rocker switch (`0` / `1`), fills signal-red when `HIGH (1)`.
- **🔴 Push Button (`BUTTON`)** — Momentary/interactive push button input.
- **🔋 Constant `HIGH (1)` / `LOW (0)`** — Fixed logic-level power and ground sources.
- **⏱️ 1 Hz Clock (`CLOCK_1HZ`)** — Real-time square-wave pulse generator toggling every `500 ms`.

### 💡 Outputs, Displays & Annotations
- **💡 Light Bulb (`LIGHT`)** — Classic incandescent bulb with internal filament and screw base; illuminates bright yellow when `1`.
- **🟢 RGB LED (`RGB_LED`)** — Domed LED indicator.
- **🔦 Flashlight (`FLASHLIGHT`)** — Directional beam indicator.
- **🔢 7-Segment Display (`SEVEN_SEG`)** — 7-pin (`A`–`G`) LED segment display.
- **🔗 Wire Junction (`NODE`)** — Explicit branch node for clean signal splits.
- **🏷️ Text Annotation (`TEXT`)** — Editable labels placed directly on the schematic grid.

---

## ✨ Key Features

- **📐 90° Orthogonal Square Wires**:
  - Wires route strictly horizontally and vertically with junction dots at branch splits and active signal coloring (`#DF2C14` red when `1`, `#1F1F1F`/`#EDEBE4` when `0`).
  - **Hold and drag any horizontal or vertical wire segment** to reshape the square path while keeping pins connected (`dragWireSegment`).
- **📊 Live Truth Table (Inputs · Gates · Outputs)**:
  - Automatically evaluates all `2^N` input combinations (up to 5 inputs / 32 rows) and displays **Inputs**, **Intermediate Gate Outputs**, and **Final Output Lights**.
  - Keeps the right-hand sidebar compact with a **horizontal scrollbar** (`overflow-x-auto`) and includes an **Expand** modal (`Full Circuit Truth Table`) to inspect wide circuits at full scale.
  - Click any row in the Truth Table to apply those switch states directly onto the canvas.
- **🧠 Collision-Free Smart Labels**:
  - `getSmartLabelPlacement` automatically positions component labels (`bottom-right`, `top`, `right`, `left`, `bottom`) so variable and gate names never get crossed by wires or adjacent components.
- **🧰 Complete Workbench Controls**:
  - **Modes**: `Single`, `Multi` (marquee box), `Touch` (interact), `Connect` (pin-to-pin wiring), plus `Scroll back` (auto-fit), `Rotate`, `Label`, `Cut`, `Copy`, `Paste`, `Delete`, `Undo`/`Redo`, and JSON **Save**.
  - **Themes on `/`**: `Light Cream (Orange)`, `Dark Matte (Orange)`, and `Light White (Green)`.
  - **Built-in Presets**: `Project 1 (AND)`, `Half Adder`, and `Full Adder` (plus `XOR Gate` on `/new`).

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Z` / `Cmd + Z` | Undo last circuit action |
| `Ctrl + Y` / `Ctrl + Shift + Z` | Redo action |
| `Delete` / `Backspace` | Delete selected component(s) or wire |
| `Escape` | Cancel pending wire connection or close modal |
| `Mouse Wheel` | Zoom in / out on canvas |

---

## 🗂️ Project Structure

```text
src/
├── App.tsx                       # Client-side router (/ and /new)
├── classic/
│   ├── classicEngine.ts          # Gate evaluation, orthogonal wire router & smart label placement
│   ├── classicEngine.test.ts     # Unit tests for gates, wire dragging, adders & label collision
│   ├── classicPresets.ts         # Project 1 (AND), Half Adder & Full Adder presets
│   ├── classicTheme.ts           # Light Cream, Dark Matte & Light White palettes
│   ├── ClassicCanvas.tsx         # Interactive grid, rulers, square wires & node dragging
│   ├── ClassicNodeRenderer.tsx   # IEEE gates, switches, buttons, bulbs, 7-seg & icons
│   ├── ClassicTruthTable.tsx     # Scrollable Truth Table sidebar, inspector & expanded modal
│   └── ElementDrawer.tsx         # Categorized "Select element to add" bottom drawer
├── engine/
│   ├── circuit.ts                # Modern workbench simulation engine & truth table
│   ├── circuit.test.ts           # Unit tests for modern engine & presets
│   └── presets.ts                # Presets for /new
├── components/                   # Modern /new workbench UI components
└── pages/
    ├── ClassicSimulator.tsx      # Main / route (Android replica)
    └── NewWorkbench.tsx          # /new route (Stitch CAD workbench)
```

---

## 🚀 Getting Started (Bun)

This project uses **[Bun](https://bun.sh)** as its package manager, runtime, bundler, and test runner.

```bash
# Install dependencies
bun install

# Start Vite dev server
bun run dev

# Run all unit tests
bun test

# Run oxlint
bun run lint

# Type-check and build for production
bun run build
```
