# Logic Circuit Simulator Pro

An interactive digital logic circuit simulator built with **Bun**, **Vite**, **React**, **TypeScript**, and **Tailwind CSS v4**.

## Routes

- **`/` — Classic Android Replica**: Inspired by *Logic Circuit Simulator Pro*, featuring:
  - Square-grid canvas with left & bottom numeric coordinate rulers (`8.0` unit major grid intervals).
  - **90° orthogonal square-shaped wires** with junction dots and draggable horizontal/vertical segments.
  - Transparent-interior IEEE logic gates (`AND`, `OR`, `NAND`, `NOR`, `XOR`, `XNOR`, `NOT`, `BUFFER`, and 3-input `AND3`, `OR3`, `NAND3`, `NOR3`), rotatable in 90° steps.
  - Inputs (`SWITCH`, `BUTTON`, `HIGH`, `LOW`, `1 HZ` clock), Outputs (`LIGHT`, `RGB LED`, `FLASHLIGHT`, `7-SEGM.`), `NODE` junctions, and editable `TEXT` annotations.
  - Live **Truth Table** showing inputs, intermediate gate outputs, and final outputs, with horizontal scrolling and an **Expanded Truth Table** modal.
  - Themes: **Light Cream (Orange)**, **Dark Matte (Orange)**, and **Light White (Green)**.
  - Built-in presets: **Project 1 (AND)**, **Half Adder**, and **Full Adder**.
- **`/new` — Modern Workbench**: Dark-mode CAD workbench designed with Stitch, featuring a responsive 3-pane desktop layout, slide-over tablet drawers, and a collapsible mobile bottom sheet.

## Getting Started (Bun)

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Run unit tests
bun test

# Run linter
bun run lint

# Build for production
bun run build
```
