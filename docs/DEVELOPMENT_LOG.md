# SOILSYNC — Development Log & Architectural Decisions

This log records key engineering decisions, trade-offs, environment discoveries, and batch progress so any future AI assistant or developer has full context.

---

## Environment & Workspace Inspection Log

- **2026-12-28 — Initial Inspection**:
  - Inspected `c:\PROJECTS\SOILSYNC`: workspace was completely empty (no existing files or `.git` repository).
  - Checked runtime environment: Node.js `v26.13.1` installed.
  - **Important Windows Shell Constraint**: PowerShell execution policy restricts running `npm.ps1`. Future command invocations in PowerShell must use `npm.cmd` and `npx.cmd` (or execute via `cmd.exe`).

---

## Architectural Decision Records (ADRs)

### ADR-001: Hash-Synced State Navigation Instead of `react-router-dom`
- **Decision**: Use a typed `AppView` state inside `SoilSyncContext` synchronized with `window.location.hash` (`#/dashboard`, `#/simulator`, etc.) rather than installing `react-router-dom`.
- **Rationale**: All 8 modules live in a flat, single-level workspace without nested dynamic URL routes or server-side routing. Avoiding an extra router dependency minimizes bundle size, prevents router version churn, works identically on `vite dev`, `vite preview`, and static local builds, and still supports browser Back/Forward navigation.

### ADR-002: React Context + `useReducer` Over External State Libraries
- **Decision**: Manage application state via `SoilSyncContext` + `useReducer` paired with `storageService.ts`.
- **Rationale**: State complexity is well-bounded (active field, virtual parameters, readings, alerts, rules, settings). Built-in React primitives keep dependencies minimal and eliminate external store boilerplate while keeping domain logic pure in `src/domain/`.

### ADR-003: Pure Domain Layer Isolated From React & Storage
- **Decision**: Keep `simulatorEngine.ts`, `soilAnalyzer.ts`, `recommendationEngine.ts`, `alertEngine.ts`, and `csvExport.ts` completely free of React, DOM, and `localStorage` imports.
- **Rationale**: Enables fast, deterministic Vitest unit testing of all scientific rules, threshold comparisons, simulation drift, and CSV escaping without DOM test harnesses, saving development time and AI credits.

### ADR-004: Centralized Semantic CSS Tokens for Dual Themes
- **Decision**: Define all colors (surfaces, text, borders, status levels, and Recharts series) as CSS custom properties in `src/styles/tokens.css` using Tailwind CSS v4 `@theme` and `.dark` class toggling, plus a synchronous `<head>` pre-paint script.
- **Rationale**: Prevents theme drift, eliminates white flash on reload in Dark Mode, and guarantees Recharts SVG elements and custom tooltips switch themes simultaneously without component rewrites.

### ADR-005: Strict Scientific & Agronomic Boundaries
- **Decision**: Label every threshold as an **Illustrative Demo Threshold**, explicitly document solid-state/optical NPK probe calibration limitations, and prohibit exact fertilizer dosage formulas (`kg/ha`, crop-specific prescriptions) in `recommendationEngine.ts`.
- **Rationale**: Preserves scientific accuracy for a Student Innovation Project and prevents presenting educational simulations as validated laboratory agronomy.

### ADR-006: Offline-First Static Asset Strategy
- **Decision**: Use system UI + system monospace font stacks and inline SVG hardware architecture diagrams with zero external CDN requests.
- **Rationale**: Guarantees 100% offline capability in field or lab demonstrations with zero network errors or font flicker.

---

## Batch Progress Tracker

- [x] **Batch 0 — Master Architecture & Project Planning** (2026-12-28): Created `CLAUDE.md`, `README.md`, and complete `docs/` suite (`PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `DATA_MODEL.md`, `DEVELOPMENT_LOG.md`, `NEXT_STEPS.md`). No dependencies installed or code written yet.
- [x] **Batch 1 — Project Scaffold, Dual-Theme System & App Shell** (2026-12-28): Initialized Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Recharts + Lucide React + Vitest (`npm.cmd install`, 159 packages). Added `src/vite-env.d.ts`, `index.html` pre-paint theme script, Light/Dark semantic tokens (`src/styles/tokens.css`, `src/styles/index.css`), `ThemeContext`, `ThemeToggle`, reusable UI primitives (`Card`, `Badge`, `Button`, `Banner`, `Select`, `EmptyState`, `ConfirmDialog`), and hash-synced `AppShell` (`Sidebar`, `TopHeader`). Verified `npx.cmd tsc -b` and `npm.cmd run build` (`dist/assets/index-BF1U11iU.js` 246.02 kB).
- [x] **Batch 2 — Data Models, LocalStorage Persistence, Migrations & Field Management (Module G)** (2026-12-28): Created all domain interfaces in `src/types/`, scientific metadata & bounds in `src/data/scientificMetadata.ts`, 5 Dakshina Kannada presets in `src/data/soilPresets.ts`, default illustrative alert rules in `src/data/defaultAlertRules.ts`, and 3 demo fields + time-series readings in `src/data/seedData.ts`. Implemented `src/storage/` (`storageKeys.ts`, `validation.ts`, `migrations.ts`, `storageService.ts`), `SoilSyncReducer` + `SoilSyncContext`, `ProvenanceBadge`, `FieldModal`, and `FieldsPage`. Verified `npx.cmd tsc -b`, `npx.cmd vitest run` (5/5 tests in `migrations.test.ts`), and `npm.cmd run build` (`dist/assets/index-C8MJvE9N.js` 284.43 kB).
- [x] **Batch 3 — Virtual Sensor Simulator & Dashboard Core (Modules B & A)** (2026-12-28): Built pure `src/domain/parameterBands.ts` and `src/domain/simulatorEngine.ts` (clamping, bounded noise, steady/monsoon-leaching/dry-evaporation drift, snapshot factory). Created `SliderControl`, `StatusPill`, and `ParameterCard`, wired live 2s sampling loop into `SoilSyncContext`, and implemented `SimulatorPage` (Module B) and `DashboardPage` (Module A). Verified `npx.cmd tsc -b`, `npx.cmd vitest run` (11/11 tests across 2 files), and `npm.cmd run build` (`dist/assets/index-X87D4Ovd.js` 305.08 kB).
- [x] **Batch 4 — Scientific Analysis, Recommendations & Alerts (Modules C, D, F + Unit Tests)** (2026-12-28): Implemented pure `soilAnalyzer.ts` (6 parameter interpretations + 4 Dakshina Kannada cross-parameter insights), `recommendationEngine.ts` (non-prescriptive general guidance with triggers & limitations), and `alertEngine.ts` (threshold evaluation with live-tick cooldown). Built `AnalysisPage`, `RecommendationsPage`, and `AlertsPage`, and wired alert generation into reading saves and optional live ticks. Verified `npx.cmd tsc -b`, `npx.cmd vitest run` (18/18 tests across 5 files), and `npm.cmd run build` (`dist/assets/index-BJVWndoZ.js` 331.26 kB).
- [x] **Batch 5 — Historical Data, Recharts Analytics & CSV Export (Module E)** (2026-12-28): Built RFC-4180 + formula-safe `csvExport.ts` (`csvExport.test.ts`), theme-reactive Recharts `TrendPreviewChart` and `HistoryTrendChart` (supporting both normalized multi-axis and raw-unit views), and `HistoryPage` with 7d/30d/All/Custom date filtering, reading-to-reading delta comparison, log table with delete confirmation, and offline CSV download. Wired `TrendPreviewChart` into `DashboardPage`. Verified `npx.cmd tsc -b`, `npx.cmd vitest run` (21/21 tests across 6 files), and `npm.cmd run build` (`dist/assets/index-DlHEDBgY.js` 754.07 kB).
- [x] **Batch 6 — Device Architecture (Module H), Accessibility, Offline & Final QA** (2026-12-28): Added `src/data/proposedHardware.ts` and `DeviceInfoPage.tsx` with theme-reactive inline SVG hardware block diagram, proposed-vs-simulated comparison table, sensor calibration/limitation cards, and future ESP32-S3 integration flow. Added `manualChunks` in `vite.config.ts` to eliminate chunk-size warnings. Final verification: `npx.cmd tsc -b` (0 errors), `npx.cmd vitest run` (21/21 tests across 6 files), `npm.cmd run build` (`index-6-Wq2mn0.js` 328.63 kB, `vendor-charts-DznfASjF.js` 411.42 kB, `vendor-icons-BSjsU1hy.js` 23.86 kB). MVP complete.
- [x] **GitHub Pages Deployment Configuration** (2026-12-28): Added `.gitignore`, configured `base: '/SOILSYNC/'` in `vite.config.ts` (preserving hash-based `#/view` routing for direct-refresh compatibility), created `.github/workflows/deploy.yml` (`push` to `main` + `workflow_dispatch`, `npm ci`, `tsc -b`, `vitest run`, `npm run build`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`), and updated `README.md`.
- [x] **Visual Upgrade — Reveal Navigation 2.0 & Interactive Cursor Lens** (`feature/cursor-lens-effect`, 2026-12-30): Installed `gsap` (`vendor-motion` chunk in `vite.config.ts`), added Light/Dark reveal-sheet & cursor-lens tokens (`src/styles/tokens.css`, `src/styles/index.css`), extracted shared `NAV_GROUPS` (`src/components/layout/navigationConfig.ts`), built GSAP-animated `RevealNavDrawer.tsx` (layered 3-sheet curtain, staggered item reveals, `Escape` & scroll-lock, reduced-motion fallback, persistent desktop `Sidebar` preserved), and added `CursorLens.tsx` (`gsap.quickTo` spotlight + subtle glass rim/backdrop refraction, `pointer-events: none`, auto-disabled on touch and `prefers-reduced-motion`). Verified `npx.cmd tsc -b`, `npx.cmd vitest run` (21/21), and `npm.cmd run build`.
- [x] **Desktop Navigation Redesign & UI Refinements** (`feature/cursor-lens-effect`, 2026-12-30): Removed permanent desktop sidebar from `AppShell.tsx` and unified desktop/tablet/Android navigation around the ☰ hamburger trigger in `TopHeader.tsx` + `RevealNavDrawer.tsx` with dimmed/blurred background overlay. Refined `CursorLens.tsx` spotlight to `124px` with soft feathered `56px` glass refraction (no sharp circle border). Added pure-CSS `.button-04` green color-fill hover animation in `src/styles/index.css` and `src/components/ui/Button.tsx` (`primary`/`secondary` variants, touch-safe and reduced-motion-safe).
- [x] **Space Indigo & White Palette + Interactive Cards + Dashboard Redesign** (`feature/cursor-lens-effect`, 2026-12-30): Replaced the entire color system in `src/styles/tokens.css` with Space Indigo (`#1B264F`) and White (`#FBFFFE`) across Light/Dark modes, charts, Reveal Navigation 2.0, Cursor Lens, and `.button-04` (Space Indigo base with White upward fill). Upgraded `ParameterCard.tsx` with gentle `rAF` 3D tilt, lift, cursor-reactive Space Indigo/White sheen, and parameter icons (disabled on touch/reduced-motion). Redesigned `DashboardPage.tsx` with spacious `space-y-8` rhythm, hero KPI summary strip, and balanced analytics/alerts layout.
