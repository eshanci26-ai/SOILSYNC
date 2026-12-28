# SOILSYNC — Technical Architecture

## 1. Recommended Technology Architecture

SOILSYNC is architected as a **local-first, zero-backend Single-Page Application (SPA)** optimized for fast startup, offline resilience, low dependency footprint, and clean future extensibility to physical ESP32 hardware.

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **UI Framework** | **React 19 + TypeScript (strict)** | Component modularity, strong compile-time type safety across domain models, familiar ecosystem. |
| **Bundler** | **Vite 6** | Instant HMR, fast production tree-shaking, lightweight static asset output suitable for ordinary laptops. |
| **Styling** | **Tailwind CSS v4 (`@tailwindcss/vite`)** | Utility-first layout speed paired with native CSS custom properties for instant Light/Dark theme switching. |
| **Charts** | **Recharts** | Declarative SVG charts that natively consume CSS variables (`var(--chart-*)`), responsive containers, clean tooltips. |
| **Icons** | **Lucide React** | Crisp, uniform stroke icons, tree-shaken per import. |
| **State Management** | **React Context + `useReducer`** | Deterministic state transitions across fields, simulator, readings, alerts, and settings without external state library overhead. |
| **Navigation** | **Typed View State + URL Hash Sync** | Syncs active view (`#/dashboard`, `#/simulator`, etc.) with `window.location.hash` for browser Back/Forward and bookmarking without adding `react-router-dom`. |
| **Persistence** | **Versioned `localStorage`** | Synchronous offline persistence with schema versioning, structural validation, and automatic migrations. |
| **Testing** | **Vitest** | Fast unit testing for pure domain engines (`simulator`, `analyzer`, `recommendations`, `alerts`, `migrations`, `csvExport`). |

---

## 2. Complete Folder Structure

```text
c:\PROJECTS\SOILSYNC\
├── index.html                        # Pre-paint theme script + app root
├── package.json
├── tsconfig.json / tsconfig.app.json
├── vite.config.ts
├── vitest.config.ts
├── CLAUDE.md                         # AI assistant instructions
├── README.md                         # Project overview & setup
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── DATA_MODEL.md
│   ├── DEVELOPMENT_LOG.md
│   └── NEXT_STEPS.md
└── src/
    ├── main.tsx                      # React entry point
    ├── App.tsx                       # Providers + active view router
    ├── styles/
    │   ├── tokens.css                # Light & Dark semantic CSS variables
    │   └── index.css                 # Tailwind v4 @import + @theme bindings
    ├── types/
    │   ├── soil.ts                   # SoilParameters, SensorReading, ParameterKey, Provenance
    │   ├── field.ts                  # Field, FieldDraft
    │   ├── analysis.ts               # ParameterAnalysis, CrossParameterInsight, SoilAnalysisResult
    │   ├── recommendation.ts         # Recommendation, RecommendationCategory
    │   ├── alert.ts                  # AlertRule, Alert, AlertSeverity
    │   ├── simulation.ts             # SimulationConfiguration, SoilPreset, SimulationScenario
    │   ├── settings.ts               # ApplicationSettings, ThemeMode, AppView
    │   └── state.ts                  # PersistedAppState, AppAction
    ├── data/
    │   ├── soilPresets.ts            # 5 Dakshina Kannada & reference soil presets
    │   ├── scientificMetadata.ts     # Units, ranges, demo bands, limitations per parameter
    │   ├── defaultAlertRules.ts      # Default illustrative threshold rules
    │   ├── seedData.ts               # 3 initial Dakshina Kannada fields + sample time-series
    │   └── proposedHardware.ts       # ESP32-S3, sensor specs, data flow steps (Module H)
    ├── domain/
    │   ├── simulatorEngine.ts        # Clamping, noise generation, scenario drift, sensor status
    │   ├── soilAnalyzer.ts           # Parameter scoring, cross-parameter relationships
    │   ├── recommendationEngine.ts   # Rule-based general guidance with triggers & limitations
    │   ├── alertEngine.ts            # Threshold evaluation, cooldown/debounce, alert factory
    │   ├── csvExport.ts              # RFC-4180 CSV serializer & safe filename builder
    │   └── __tests__/                # Vitest unit test suite for all domain modules
    ├── storage/
    │   ├── storageKeys.ts            # Centralized localStorage keys & schema version constant
    │   ├── validation.ts             # Defensive runtime guards for persisted JSON
    │   ├── migrations.ts             # Schema v1+ migration pipeline
    │   └── storageService.ts         # Load, save, reset, export/import state
    ├── state/
    │   ├── ThemeContext.tsx          # Light/Dark/System theme state + document .dark class
    │   ├── SoilSyncReducer.ts        # Pure reducer handling all state mutations
    │   └── SoilSyncContext.tsx       # Context provider + persistence & live-tick wiring
    ├── components/
    │   ├── ui/                       # Reusable headless/styled primitives
    │   │   ├── Badge.tsx
    │   │   ├── Banner.tsx
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── ConfirmDialog.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── FieldModal.tsx
    │   │   ├── Select.tsx
    │   │   └── SliderControl.tsx
    │   ├── layout/
    │   │   ├── AppShell.tsx          # Responsive sidebar + header + main content slot
    │   │   ├── Sidebar.tsx
    │   │   ├── TopHeader.tsx         # Field selector, sim status pill, theme toggle
    │   │   └── ThemeToggle.tsx
    │   ├── soil/
    │   │   ├── ParameterCard.tsx     # Reusable card for Moisture, pH, EC, N, P, K
    │   │   ├── ProvenanceBadge.tsx   # SIMULATED / DEMO DATA / SOFTWARE ANALYSIS / PROPOSED HW
    │   │   └── StatusPill.tsx
    │   └── charts/
    │       ├── TrendPreviewChart.tsx # Dashboard compact trend preview
    │       ├── HistoryTrendChart.tsx # Full interactive Recharts time-series
    │       └── ComparisonBarChart.tsx# Side-by-side reading comparison chart
    └── pages/
        ├── DashboardPage.tsx         # Module A
        ├── SimulatorPage.tsx         # Module B
        ├── AnalysisPage.tsx          # Module C
        ├── RecommendationsPage.tsx   # Module D
        ├── HistoryPage.tsx           # Module E
        ├── AlertsPage.tsx            # Module F
        ├── FieldsPage.tsx            # Module G
        └── DeviceInfoPage.tsx        # Module H
```

---

## 3. Navigation Structure & User Flows

### Primary Navigation (8 Views in 3 Sidebar Groups)

| Group | View Key (`AppView`) | Label | Module | Hash Route |
| :--- | :--- | :--- | :--- | :--- |
| **Monitor** | `dashboard` | Dashboard | A | `#/dashboard` |
| **Monitor** | `simulator` | Virtual Simulator | B | `#/simulator` |
| **Insights** | `analysis` | Soil Analysis | C | `#/analysis` |
| **Insights** | `recommendations` | Recommendations | D | `#/recommendations` |
| **Insights** | `history` | History & Analytics | E | `#/history` |
| **Insights** | `alerts` | Alerts | F | `#/alerts` |
| **System** | `fields` | Fields | G | `#/fields` |
| **System** | `device` | Device Architecture | H | `#/device` |

### Core User Flows

1. **First-Run Flow**:
   App loads `seedData.ts` (3 Dakshina Kannada demo fields + 7-day sample readings) into `localStorage` under `schemaVersion: 1`. User lands on **Dashboard** with a clear `DEMO DATA` & `SIMULATED` provenance header notice.
2. **Simulate $\rightarrow$ Analyze $\rightarrow$ Save $\rightarrow$ Alert Flow**:
   - User opens **Virtual Simulator** (or inspects **Dashboard**).
   - Selects a preset (e.g., *Acidic Laterite — Monsoon Leached*) or adjusts sliders, optionally enabling **Live Sampling** with noise/drift.
   - Clicks **Save Reading**: `SoilSyncReducer` snapshots `SoilParameters`, tags `source: 'virtual-simulator'`, appends to `readingsByField[activeFieldId]`, runs `alertEngine.evaluateReading()`, appends any new alerts, and persists to `localStorage`.
   - User navigates to **Soil Analysis** and **Recommendations** to inspect parameter interpretations, cross-parameter relationships, and triggered guidance.
3. **Compare & Export Flow**:
   - User opens **History & Analytics**, filters by date range, toggles parameters on the Recharts chart, selects two readings to inspect parameter deltas ($\Delta$), and clicks **Export CSV**.
4. **Field Isolation Flow**:
   - User switches active field from **TopHeader** dropdown or creates/edits/deletes fields in **Fields**. Dashboard, Simulator baseline, Analysis, History, and Alerts immediately reflect the active field.

---

## 4. Module Responsibilities & Data Flow

```text
  [Virtual Simulator UI / Live Tick Timer]
                   │
                   ▼
        simulatorEngine.ts (noise, drift, clamping)
                   │
                   ▼
      SoilSyncContext (activeParameters + activeFieldId)
         │               │                   │
         ▼               ▼                   ▼
  soilAnalyzer.ts   alertEngine.ts    storageService.ts
         │           (on Save / Cooldown)  (localStorage v1)
         ▼
  recommendationEngine.ts
         │
         ▼
  Pages: Dashboard / Analysis / Recommendations / History / Alerts
```

- **Pure Domain Layer Rule**: `simulatorEngine`, `soilAnalyzer`, `recommendationEngine`, `alertEngine`, and `csvExport` accept plain TypeScript objects and return plain TypeScript objects. They never read `localStorage` or import React.

---

## 5. Sensor Simulation Architecture (`simulatorEngine.ts`)

1. **Manual Control**: Slider or numeric input updates a single parameter, clamped to sensor operational bounds (`moisture: 0–100`, `ph: 3.5–9.0`, `ec: 0–4.0`, `n: 0–300`, `p: 0–150`, `k: 0–350`).
2. **Presets**: Applying a `SoilPreset` replaces `currentParameters` with the preset's baseline and records `activePresetId`.
3. **Live Sampling Loop**:
   - Controlled by `SimulationConfiguration`: `status: 'idle' | 'sampling' | 'paused'`, `sampleIntervalMs` (default `2000`), `noiseEnabled` (boolean), `scenario: 'steady' | 'monsoon-leaching' | 'dry-evaporation'`.
   - On each tick:
     - Applies deterministic scenario drift (e.g., `monsoon-leaching`: `+0.8%` moisture, `-0.015` pH, `-1.2` N, `-0.8` K, `-0.01` EC per tick within physical bounds; `dry-evaporation`: `-0.7%` moisture, `+0.01` EC concentration effect).
     - If `noiseEnabled`, adds bounded zero-mean jitter (`±1.2%` moisture, `±0.05` pH, `±0.03` EC, `±3` N/P/K) using a pure `rng` injection parameter so unit tests stay deterministic.
     - Updates simulated device status (`connected-sim`, or `calibrating-sim` briefly on reset/preset switch for realistic UX).
4. **Reset**: Restores `activePresetId` values (or active field's default profile) without modifying saved `SensorReading[]`.

---

## 6. Scientific Assumptions & Domain Engine Logic

### 6.1 Soil Analysis Logic (`soilAnalyzer.ts`)

Evaluates each of the 6 parameters against **illustrative demo bands** (defined in `scientificMetadata.ts`) and outputs:
- `status`: `'optimal-band' | 'caution' | 'critical'` (mapped visually without claiming universal agronomic truth).
- `bandLabel`: e.g., `"Strongly Acidic (< 5.0 pH)"`, `"Low Moisture (15–25% VWC)"`.
- `interpretation`: Plain-language explanation of what the reading suggests in the Dakshina Kannada context.
- `influencingFactors` & `limitations`: Explicit reminders (e.g., EC depends on moisture & temperature; solid-state NPK probes require lab verification).

**Cross-Parameter Insights (`CrossParameterInsight[]`)**:
1. **Laterite Acidity & Phosphorus Fixation**: Triggered when `ph < 5.5` AND `p < 20`. Explains that acidic lateritic soils rich in Fe/Al oxides immobilize phosphate, so surface P readings or added P may show limited plant availability until acidity is evaluated by a lab.
2. **Monsoon Leaching Risk**: Triggered when `moisture > 55` AND (`n < 60` OR `k < 70`). Explains that saturated, porous coastal laterite soils accelerate downward leaching of nitrate and potassium.
3. **Osmotic / Salinity Stress under Drying**: Triggered when `ec > 1.8` AND `moisture < 25`. Explains that low soil water concentrates dissolved salts in the root zone, increasing osmotic stress and skewing apparent EC.
4. **Base-Poor Leached Profile**: Triggered when `ph < 5.2` AND `ec < 0.25`. Indicates low soluble ionic strength consistent with heavily rain-leached soils.

### 6.2 Recommendation Logic (`recommendationEngine.ts`)

Produces non-prescriptive, educational `Recommendation[]` directly from `SoilAnalysisResult`:
- **Never** outputs `kg/ha`, `g/plant`, or crop-specific chemical prescriptions.
- Each recommendation includes:
  - `id`, `category` (`irrigation | acidity | nutrients | salinity | verification`)
  - `priority` (`high | medium | info`)
  - `title` and `guidance` (actionable general practice, e.g., check drainage, consider split organic/nutrient timing outside heavy rain, schedule KVK/lab soil test for lime requirement).
  - `whyTriggered`: Exact reading values & rule (e.g., `"Triggered because Soil Moisture = 14.2% VWC (below 20% illustrative dry band)"`).
  - `limitationNote`: Explicit caveat reminding the user to verify with a laboratory test and local agricultural extension guidance.

### 6.3 Alert Logic (`alertEngine.ts`)

- Evaluates `SoilParameters` against user-configurable `AlertRule[]`.
- Every rule has `parameter`, `condition` (`below` | `above`), `threshold`, `severity` (`info` | `warning` | `critical`), `enabled`, and `cooldownMinutes`.
- **Anti-Spam Guard**:
  - Saving a reading checks rules immediately (creating alerts if a rule isn't in active unacknowledged duplicate state for the same reading).
  - Live simulation ticks enforce a per-rule cooldown (`lastTriggeredAt` check) and cap total retained alerts (e.g., newest 200 alerts) so `localStorage` never bloats.
- Alerts are explicitly tagged `provenance: 'simulated-alert'` and reference the rule threshold that fired.

---

## 7. Offline Functionality Strategy

1. **Zero Network Dependencies**: No backend API, no external CDN fonts/scripts, no external map tiles.
2. **Self-Contained Assets**: All icons (`lucide-react`), charts (`recharts`), and hardware diagrams (inline SVG) bundle directly into `dist/`.
3. **Resilient Storage**: State auto-saves to `localStorage` on every mutation; if `localStorage` is unavailable or quota-exceeded, app falls back gracefully to in-memory state and surfaces a non-blocking warning banner.
4. **Data Portability**: Users can export field readings to CSV (and optionally reset/re-seed demo data) completely offline.

---

## 8. Testing & Validation Strategy

1. **Automated Unit Tests (Vitest)** — run after every domain/storage batch:
   - `simulatorEngine.test.ts`: parameter clamping, deterministic noise bounds, monsoon-leaching & drying drift directions.
   - `soilAnalyzer.test.ts`: band classification for all 6 parameters, cross-parameter insight triggers (acidity+P, moisture+leaching, EC+dryness).
   - `recommendationEngine.test.ts`: presence of `whyTriggered` & `limitationNote`, zero exact-dosage strings.
   - `alertEngine.test.ts`: min/max rule matching, disabled rules ignored, live cooldown throttling.
   - `migrations.test.ts`: corrupted JSON recovery, schema v1 validation, missing-field fallback.
   - `csvExport.test.ts`: header generation, comma/quote escaping, formula-injection sanitization (`=`, `+`, `-`, `@` prefix handling if needed).
2. **Static Verification**: `npx.cmd tsc -b` (zero TypeScript errors) + `npm.cmd run build` (clean production bundle).
3. **Manual UI Smoke Checklist (per batch)**:
   - Light Mode & Dark Mode toggle (verify cards, Recharts tooltips/axes, modals, selects, focus rings).
   - Desktop (`1280px+`) and mobile (`375px`) responsive layout check.
   - Page refresh persistence check (`localStorage` survival).

---

## 9. Proposed Future Hardware Integration Boundary (Module H)

The `SensorReading` model isolates acquisition from analysis via `source`:
- Today: `source: 'virtual-simulator' | 'demo-seed'`
- Future Hardware Phase: An adapter (e.g., Web Serial / Web Bluetooth / local ESP32 HTTP endpoint) only needs to emit `{ moisture, ph, ec, n, p, k, capturedAt }` with `source: 'physical-device'`. The entire analysis, alerting, charting, and storage pipeline works unchanged.
