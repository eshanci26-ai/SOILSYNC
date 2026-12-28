# SOILSYNC — Implementation Roadmap & MVP Definition

This document defines the exact, credit-efficient implementation sequence. Each batch produces a complete, independently testable vertical slice without leaving half-built placeholders.

---

## Implementation Batches

### Batch 1 — Project Scaffold, Dual-Theme System & App Shell
**Goal**: Create the runnable Vite + React + TypeScript + Tailwind CSS v4 foundation with full Light/Dark theming and responsive navigation chrome.
- **Deliverables**:
  - `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html` (with synchronous pre-paint theme script).
  - Install dependencies: `react`, `react-dom`, `lucide-react`, `recharts`, and devDependencies (`typescript`, `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `tailwindcss`, `vitest`, `@types/react`, `@types/react-dom`).
  - `src/styles/tokens.css` & `src/styles/index.css` (Light + Dark semantic variables + chart tokens).
  - `src/state/ThemeContext.tsx` & `src/components/layout/ThemeToggle.tsx`.
  - Reusable UI core (`Card`, `Badge`, `Button`, `Banner`, `Select`, `EmptyState`, `ConfirmDialog`).
  - `AppShell`, `Sidebar` (8 grouped nav items), `TopHeader` (with hash-synced view switching).
- **Verification**:
  - `npx.cmd tsc -b` and `npm.cmd run build` pass cleanly.
  - Light/Dark/System toggle updates all surfaces and persists across browser refresh without white flash.
  - Responsive layout verified at desktop (`1280px`) and mobile (`375px`).

---

### Batch 2 — Data Models, Persistence, Migrations & Field Management (Module G)
**Goal**: Establish all TypeScript contracts, `localStorage` persistence + validation/migrations, Dakshina Kannada seed data, and complete Field CRUD.
- **Deliverables**:
  - All interfaces in `src/types/` (`soil.ts`, `field.ts`, `analysis.ts`, `recommendation.ts`, `alert.ts`, `simulation.ts`, `settings.ts`, `state.ts`).
  - `src/data/scientificMetadata.ts`, `src/data/soilPresets.ts`, `src/data/defaultAlertRules.ts`, `src/data/seedData.ts` (3 Dakshina Kannada fields + 7-day realistic demo readings).
  - `src/storage/` (`storageKeys.ts`, `validation.ts`, `migrations.ts`, `storageService.ts`).
  - `src/state/SoilSyncReducer.ts` & `src/state/SoilSyncContext.tsx`.
  - `src/pages/FieldsPage.tsx` + `src/components/ui/FieldModal.tsx` + TopHeader field switcher.
  - Unit tests: `migrations.test.ts` (corrupt JSON, clamping, orphan cleanup).
- **Verification**:
  - Create, edit, switch, and delete fields; verify data survives page reload.
  - Deleting a field removes its isolated readings/alerts cleanly; "Restore Demo Fields" option works when empty.
  - `npx.cmd vitest run` passes migration tests.

---

### Batch 3 — Virtual Sensor Simulator & Dashboard Overview (Modules B & A)
**Goal**: Build the deterministic sensor simulation engine, interactive Simulator page, and live Dashboard parameter cards.
- **Deliverables**:
  - `src/domain/simulatorEngine.ts` (clamping, noise generation, steady/monsoon-leaching/dry-evaporation drift, simulated device health status).
  - `src/components/ui/SliderControl.tsx`, `src/components/soil/ParameterCard.tsx`, `src/components/soil/ProvenanceBadge.tsx`, `src/components/soil/StatusPill.tsx`.
  - `src/pages/SimulatorPage.tsx` (6 sliders + numeric inputs, 5 Dakshina Kannada presets, live sampling start/pause/reset, noise toggle, scenario selector, Save Reading button).
  - `src/pages/DashboardPage.tsx` (overall soil health overview, 6 parameter cards, recent 5 readings, quick alert/trend placeholders wired cleanly to real state).
  - Unit tests: `simulatorEngine.test.ts`.
- **Verification**:
  - Adjusting sliders or running Live Sampling updates Simulator and Dashboard simultaneously.
  - Saving a reading appends to the active field's history and persists on reload.
  - `SIMULATED` and `DEMO DATA` provenance badges are clearly visible.

---

### Batch 4 — Soil Analysis, Recommendations & Alerts Engines (Modules C, D, F)
**Goal**: Implement all scientific interpretation, non-prescriptive guidance, and configurable alert workflows with full unit test coverage.
- **Deliverables**:
  - `src/domain/soilAnalyzer.ts` (6 parameter evaluations + 4 cross-parameter Dakshina Kannada insights).
  - `src/domain/recommendationEngine.ts` (general management + irrigation + acidity + verification guidance with `whyTriggered` and `limitationNote`).
  - `src/domain/alertEngine.ts` (rule evaluation, live-tick cooldown debounce, alert factory).
  - `src/pages/AnalysisPage.tsx`, `src/pages/RecommendationsPage.tsx`, `src/pages/AlertsPage.tsx`.
  - Wire active alerts summary and status indicators into `DashboardPage.tsx` and alert badge count into `Sidebar` / `TopHeader`.
  - Unit tests: `soilAnalyzer.test.ts`, `recommendationEngine.test.ts`, `alertEngine.test.ts`.
- **Verification**:
  - Saving an out-of-band reading triggers matching alerts with explanation and updates Alerts badge.
  - Users can edit alert thresholds, toggle rules, acknowledge alerts, and reset defaults.
  - Analysis & Recommendations clearly state illustrative limits and never output exact fertilizer dosages.

---

### Batch 5 — Historical Data, Recharts Analytics & CSV Export (Module E)
**Goal**: Deliver interactive historical charts, date filtering, reading-to-reading comparison, CSV export, and Dashboard trend preview.
- **Deliverables**:
  - `src/domain/csvExport.ts` (RFC-4180 CSV serializer + formula-injection neutralization).
  - `src/components/charts/HistoryTrendChart.tsx`, `src/components/charts/ComparisonBarChart.tsx`, `src/components/charts/TrendPreviewChart.tsx`.
  - `src/pages/HistoryPage.tsx` (parameter toggles, 7d/30d/All/Custom date filters, two-reading delta comparison table, sortable readings table with delete, CSV download).
  - Integrate `TrendPreviewChart` into `DashboardPage.tsx`.
  - Unit tests: `csvExport.test.ts`.
- **Verification**:
  - Charts render cleanly and update colors immediately when switching between Light and Dark Mode.
  - CSV downloads offline with correct headers, units, provenance, and active field name.

---

### Batch 6 — Device Architecture (Module H), Polish & Final Verification
**Goal**: Complete the hardware architecture education view, perform cross-module Light/Dark and mobile QA, verify offline operation, and finalize docs.
- **Deliverables**:
  - `src/data/proposedHardware.ts` (ESP32-S3, capacitive moisture, glass pH, EC + temp comp, RS-485 NPK probe, OLED/BLE/Wi-Fi specs, calibration notes, future integration contract).
  - `src/pages/DeviceInfoPage.tsx` (inline theme-reactive SVG hardware/data-flow diagram, proposed vs. simulated comparison table, sensor limitation cards).
  - Responsive layout & keyboard accessibility pass across all 8 views in both Light and Dark Mode.
  - Final `npx.cmd tsc -b`, `npx.cmd vitest run`, `npm.cmd run build`, and `npm.cmd run preview` offline check.
  - Update `docs/DEVELOPMENT_LOG.md` and `README.md`.

---

## Risks & Technical Challenges

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Multi-Unit Chart Distortion** (`pH` 4–8 vs `K` 0–350) | Plotting raw values on one Y-axis makes pH/EC look flat. | Group or provide parameter-selector tabs / normalized percentage-of-range view alongside raw-unit tooltips in `HistoryTrendChart`. |
| **Alert Flooding in Live Simulation** | A 2-second live tick crossing a threshold could generate dozens of duplicate alerts. | Default `evaluateAlertsOnLiveTick` to false (evaluate on Save Reading) or enforce strict `cooldownMinutes` + cap stored alerts at 200. |
| **Theme Flash / Recharts Stale Colors** | Hardcoded Recharts stroke/tooltip colors break Dark Mode contrast. | Bind all Recharts props to `var(--chart-*)` / `var(--bg-surface-elevated)` CSS variables + `<head>` pre-paint script. |
| **LocalStorage Corruption or Quota Errors** | Hand-edited or full storage crashes app boot. | Defensive `validation.ts`, automatic backup + fallback to seed data, and per-field reading retention cap (`500`). |
| **Scientific Over-Claiming** | Presenting demo thresholds or NPK numbers as lab truth undermines SIP validity. | Enforce provenance badges, explicit disclaimers, and unit tests checking recommendation text boundaries. |
| **Windows PowerShell `npm.ps1` Block** | `npm` commands fail in PowerShell unless `.cmd` wrapper is used. | Documented in `CLAUDE.md` and `README.md` to use `npm.cmd` / `npx.cmd`. |

---

## Definition of Completed MVP

The SOILSYNC MVP is **complete** when all of the following are verified:
1. All **8 modules (A–H)** are implemented, integrated in one cohesive app, and reachable via responsive navigation.
2. **Offline & Local-First**: Application runs via `npm.cmd run build` + `npm.cmd run preview` with zero network requests and persists fields, readings, alerts, alert rules, simulation config, and theme across page refreshes.
3. **Dual Theme**: Light Mode and Dark Mode are equally polished across all pages, modals, dropdowns, and Recharts charts with zero hardcoded theme-breaking colors.
4. **Scientific Integrity**: Every parameter shows exact units, limitations, and illustrative-threshold notices; simulated data, demo data, software analysis, and proposed hardware are clearly distinguished; no fabricated fertilizer dosages appear.
5. **Quality Gates**: `npx.cmd tsc -b` passes with 0 errors, Vitest unit suite passes for all domain engines and storage migrations, `npm.cmd run build` succeeds cleanly, and `docs/DEVELOPMENT_LOG.md` is up to date.
