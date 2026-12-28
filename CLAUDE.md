# CLAUDE.md — AI Coding Assistant Instructions for SOILSYNC

This file provides authoritative guidance for AI coding assistants (and human contributors) working on **SOILSYNC — Smart Soil Health Monitoring System**. Read this before inspecting or modifying code so you do not waste tokens rediscovering architecture or violating project constraints.

---

## 1. Project Identity & Core Constraints

- **Project**: SOILSYNC — Smart Soil Health Monitoring System (Student Innovation Project).
- **Target Context**: Dakshina Kannada, Karnataka, India — specifically addressing laterite soils, soil acidity, high-rainfall monsoon nutrient leaching, and irrigation decision-making.
- **Current Phase**: Software-only digital simulation of a proposed portable IoT soil diagnostics device. **No physical hardware is connected.**
- **Critical Provenance Rule**: Never represent simulated readings, illustrative thresholds, or software interpretations as real sensor measurements or validated agronomic prescriptions. Every UI view and data record must distinguish:
  1. **Proposed Hardware** (future physical ESP32/sensor unit)
  2. **Simulated Hardware Behavior** (virtual sensor values, sampling ticks, noise, drift)
  3. **Software-Generated Analysis** (rule-based explanations, cross-parameter relationships, alerts)
  4. **Demonstration Data** (pre-seeded fields, historical points, illustrative thresholds)

---

## 2. Tech Stack & Environment Notes

- **Runtime / Build**: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`).
- **Visualization & Icons**: Recharts, Lucide React.
- **Persistence**: Browser `localStorage` only (versioned JSON schema, zero backend, zero cloud DB, zero auth, zero paid APIs).
- **Routing**: Typed state-driven view switching synced with `window.location.hash` (no `react-router-dom` dependency).
- **Testing**: Vitest for pure domain logic (`src/domain/*.test.ts`); `tsc -b` + `npm.cmd run build` for type and bundle checks.
- **Windows PowerShell Note**: On the project workstation, PowerShell execution policy blocks `npm.ps1`. Always invoke `npm.cmd` and `npx.cmd` (or run inside `cmd.exe`) rather than bare `npm` / `npx`.

---

## 3. Non-Negotiable Architecture Rules

1. **Strict Separation of Concerns**:
   - `src/types/` — Shared TypeScript interfaces only. No runtime logic.
   - `src/data/` — Static constants, Dakshina Kannada presets, scientific reference metadata, proposed hardware specs, seed data.
   - `src/domain/` — Pure, deterministic TypeScript functions (`simulatorEngine.ts`, `soilAnalyzer.ts`, `recommendationEngine.ts`, `alertEngine.ts`, `csvExport.ts`). **Zero React imports, zero DOM access, zero `localStorage` calls.** Must be 100% unit-testable.
   - `src/storage/` — `localStorage` read/write, schema validation, and versioned migrations (`storageService.ts`, `themeStorage.ts`).
   - `src/state/` — React Context + `useReducer` (`SoilSyncContext.tsx`) and custom hooks (`useSoilSync.ts`, `useTheme.ts`).
   - `src/components/` — Reusable UI primitives (`ui/`), layout chrome (`layout/`), and shared domain widgets (`charts/`, `soil/`).
   - `src/pages/` — Top-level module views (A–H). Pages orchestrate state and components; they do **not** implement raw analysis formulas or direct `localStorage` calls.
2. **Dual Theme (Light & Dark Mode) Mandatory**:
   - Never hardcode hex/rgb colors inside components or Recharts props.
   - Use semantic CSS variables from `src/styles/tokens.css` (mapped via Tailwind v4 `@theme`) for backgrounds, surfaces, borders, text, statuses, and chart series (`var(--chart-moisture)`, `var(--chart-ph)`, etc.).
   - Every new component, modal, tooltip, dropdown, and chart must be verified in both Light and Dark modes.
3. **Scientific Integrity Rules**:
   - Always state exact units: Moisture (`% VWC`), pH (`pH`), EC (`dS/m`), N (`mg/kg`), P (`mg/kg`), K (`mg/kg`).
   - Never invent exact fertilizer dosages (e.g., "apply 45 kg/ha urea") or crop-specific prescription formulas.
   - Clearly label all parameter bands as **Illustrative Demo Thresholds** and state NPK probe limitations (solid-state/optical NPK sensors require lab calibration against Kjeldahl/Olsen/Bray-1/Ammonium Acetate methods).
   - Every recommendation and alert must include its triggering rule/values and limitations.
4. **Offline-First & Low Dependency Discipline**:
   - Do not add external font CDNs, map tile servers, analytics scripts, or unnecessary npm packages.
   - Keep bundle lean and responsive on ordinary student laptops.

---

## 4. Folder Map (Target Structure)

```text
src/
├── types/          # Core interfaces (soil, field, alert, config, theme, state)
├── data/           # Presets, seed fields/readings, scientific metadata, hardware specs
├── domain/         # Pure engines: simulator, analyzer, recommendations, alerts, csv
├── storage/        # Versioned LocalStorage persistence, validation & migrations
├── state/          # SoilSyncContext, reducer actions, ThemeContext
├── styles/         # tokens.css (light/dark CSS variables) & index.css (Tailwind v4)
├── components/
│   ├── ui/         # Card, Badge, Button, SliderInput, Select, Modal, EmptyState, Banner
│   ├── layout/     # AppShell, Sidebar, TopHeader, ThemeToggle, ProvenanceNotice
│   ├── soil/       # ParameterCard, ProvenanceTag, StatusPill
│   └── charts/     # TrendChart, MultiParamChart, SparklinePreview
└── pages/          # 8 module views matching Modules A–H
```

---

## 5. Credit-Efficient Development Workflow

Work strictly according to the batch plan in `docs/NEXT_STEPS.md`:
1. Before coding a batch, read `docs/NEXT_STEPS.md` and `docs/DEVELOPMENT_LOG.md` to confirm current state.
2. Implement one full, cohesive batch at a time—do not build partial placeholders that require rework in a later batch.
3. Reuse `src/components/ui/` primitives rather than duplicating card, badge, or modal markup across pages.
4. Run `npx.cmd tsc -b`, Vitest (`npx.cmd vitest run` once configured), and `npm.cmd run build` after each batch.
5. Update `docs/DEVELOPMENT_LOG.md` and check off the completed batch in `docs/NEXT_STEPS.md` at the end of each batch.

---

## 6. Reference Documentation Index

- [README.md](./README.md) — Project summary, setup, scripts, and disclaimer.
- [docs/PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md) — Problem statement, Dakshina Kannada context, module requirements, scientific boundaries.
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System architecture, module boundaries, simulation/analysis/alert pipelines, offline strategy.
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — Light/Dark theme tokens, typography, spacing, component inventory, chart styling.
- [docs/DATA_MODEL.md](./docs/DATA_MODEL.md) — TypeScript schemas, validation rules, `localStorage` keys, and migration strategy.
- [docs/DEVELOPMENT_LOG.md](./docs/DEVELOPMENT_LOG.md) — Architectural decisions, assumptions, and batch progress log.
- [docs/NEXT_STEPS.md](./docs/NEXT_STEPS.md) — Ordered implementation batches (Batches 1–6), verification criteria, and MVP definition.
