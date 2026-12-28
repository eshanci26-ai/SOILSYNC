# SOILSYNC — Data Model & LocalStorage Persistence

## 1. Core TypeScript Interfaces

All domain models live in `src/types/` and serve as the single contract across UI, domain engines, and persistence.

### 1.1 Soil & Sensor Models (`src/types/soil.ts`)

```ts
export type ParameterKey = 'moisture' | 'ph' | 'ec' | 'n' | 'p' | 'k';

export type DataProvenance =
  | 'virtual-simulator'
  | 'demo-seed'
  | 'software-analysis'
  | 'proposed-hardware';

export interface SoilParameters {
  moisture: number; // % VWC (0 - 100)
  ph: number;       // pH units (3.5 - 9.0)
  ec: number;       // dS/m (0.00 - 4.00)
  n: number;        // mg/kg (0 - 300)
  p: number;        // mg/kg (0 - 150)
  k: number;        // mg/kg (0 - 350)
}

export interface SensorReading {
  id: string;
  fieldId: string;
  timestamp: string; // ISO-8601 UTC string
  parameters: SoilParameters;
  source: 'virtual-simulator' | 'demo-seed' | 'physical-device';
  presetId?: string | null;
  note?: string;
}
```

### 1.2 Field Model (`src/types/field.ts`)

```ts
export interface Field {
  id: string;
  name: string;
  location: string;         // e.g., "Bantwal, Dakshina Kannada"
  soilType: string;         // e.g., "Gravelly Laterite"
  areaLabel: string;        // e.g., "1.2 acres"
  description: string;
  defaultParameters: SoilParameters;
  isDemoSeed: boolean;
  createdAt: string;        // ISO-8601
  updatedAt: string;        // ISO-8601
}

export type FieldDraft = Omit<Field, 'id' | 'isDemoSeed' | 'createdAt' | 'updatedAt'>;
```

### 1.3 Analysis & Recommendation Models (`src/types/analysis.ts`, `src/types/recommendation.ts`)

```ts
export type ParameterStatus = 'optimal-band' | 'caution' | 'critical';

export interface ParameterAnalysis {
  key: ParameterKey;
  label: string;
  value: number;
  unit: string;
  status: ParameterStatus;
  bandLabel: string;          // e.g., "Strongly Acidic (< 5.0 pH)"
  whatItRepresents: string;
  interpretation: string;
  influencingFactors: string[];
  limitations: string;
}

export interface CrossParameterInsight {
  id: string;
  title: string;
  severity: 'info' | 'caution' | 'critical';
  involvedParameters: ParameterKey[];
  explanation: string;
  whyTriggered: string;
}

export interface SoilAnalysisResult {
  evaluatedAt: string;
  parameters: Record<ParameterKey, ParameterAnalysis>;
  crossInsights: CrossParameterInsight[];
  overallSummary: string;
  disclaimer: string;
}

export type RecommendationCategory =
  | 'irrigation'
  | 'acidity'
  | 'nutrients'
  | 'salinity'
  | 'verification';

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  priority: 'high' | 'medium' | 'info';
  title: string;
  guidance: string;
  whyTriggered: string;
  limitationNote: string;
}
```

### 1.4 Alert Models (`src/types/alert.ts`)

```ts
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertCondition = 'below' | 'above';

export interface AlertRule {
  id: string;
  parameter: ParameterKey;
  condition: AlertCondition;
  threshold: number;
  severity: AlertSeverity;
  enabled: boolean;
  cooldownMinutes: number;
  label: string;
  explanationTemplate: string;
  isIllustrativeDefault: boolean;
}

export interface Alert {
  id: string;
  fieldId: string;
  readingId: string | null;
  ruleId: string;
  parameter: ParameterKey;
  observedValue: number;
  threshold: number;
  condition: AlertCondition;
  severity: AlertSeverity;
  message: string;
  explanation: string;
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  provenance: 'simulated-alert';
}
```

### 1.5 Simulation & Application Settings (`src/types/simulation.ts`, `src/types/settings.ts`)

```ts
export type SimulationStatus = 'idle' | 'sampling' | 'paused';
export type SimulationScenario = 'steady' | 'monsoon-leaching' | 'dry-evaporation';
export type SimulatedDeviceHealth = 'connected-sim' | 'calibrating-sim' | 'noise-warning-sim';

export interface SimulationConfiguration {
  status: SimulationStatus;
  sampleIntervalMs: number;      // Default: 2000
  noiseEnabled: boolean;         // Default: true
  scenario: SimulationScenario;  // Default: 'steady'
  activePresetId: string | null;
  deviceHealth: SimulatedDeviceHealth;
  evaluateAlertsOnLiveTick: boolean; // Default: false (or true with cooldown)
}

export interface SoilPreset {
  id: string;
  name: string;
  regionContext: string;
  description: string;
  parameters: SoilParameters;
  suggestedScenario: SimulationScenario;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppView =
  | 'dashboard'
  | 'simulator'
  | 'analysis'
  | 'recommendations'
  | 'history'
  | 'alerts'
  | 'fields'
  | 'device';

export interface ApplicationSettings {
  themeMode: ThemeMode;
  showDemoDisclaimerBanner: boolean;
  dateFormat: 'local-short' | 'iso-date';
}
```

### 1.6 Persisted Application State (`src/types/state.ts`)

```ts
export interface PersistedAppState {
  schemaVersion: number; // Current: 1
  activeFieldId: string | null;
  fields: Field[];
  readings: SensorReading[];
  alerts: Alert[];
  alertRules: AlertRule[];
  simulationConfig: SimulationConfiguration;
  currentSimulatedParameters: SoilParameters;
  settings: ApplicationSettings;
}
```

---

## 2. LocalStorage Structure & Key Strategy

| Key | Purpose | Size Budget |
| :--- | :--- | :--- |
| `soilsync_state_v1` | Full serialized `PersistedAppState` JSON | Typically `< 250 KB` |
| `soilsync_theme_v1` | Dedicated mirror of `ThemeMode` (`'light' \| 'dark' \| 'system'`) read synchronously in `index.html` pre-paint script before React boots | `< 20 B` |

### Why One Primary State Key + One Theme Key?
- **Atomic Consistency**: Storing fields, readings, alerts, and rules together in `soilsync_state_v1` guarantees cross-references (`reading.fieldId`, `alert.fieldId`) never drift out of sync across partial writes.
- **Fast Pre-Paint Theme**: Keeping `soilsync_theme_v1` tiny avoids parsing the entire JSON state inside the blocking `<head>` theme script.

---

## 3. Data Validation, Storage Caps & Migration Strategy

### 3.1 Defensive Validation (`src/storage/validation.ts`)
When reading `soilsync_state_v1`:
1. Parse JSON inside `try/catch`; if malformed, preserve raw backup key (`soilsync_corrupt_backup`) for inspection and safely fall back to freshly seeded v1 state.
2. Validate required top-level fields (`schemaVersion`, `fields` array, `readings` array, `alertRules` array, `settings` object).
3. Clamp all numeric `SoilParameters` to sensor bounds so manually edited `localStorage` cannot inject `NaN`, `Infinity`, or negative concentrations.
4. Prune orphaned readings/alerts whose `fieldId` no longer exists in `fields`.
5. Ensure `activeFieldId` points to an existing field (or `fields[0]?.id ?? null`).

### 3.2 Retention & Quota Safeguards
- Cap `readings` per field (e.g., newest `500` readings per field) and total `alerts` (newest `200` alerts) to guarantee `localStorage` stays well below browser `~5 MB` limits even under long simulation sessions.
- Wrap `localStorage.setItem` in `try/catch` (`QuotaExceededError`, Safari private mode) and surface a dismissible storage-warning banner without crashing the UI.

### 3.3 Versioning & Migration Pipeline (`src/storage/migrations.ts`)
- Every saved payload carries `schemaVersion: 1`.
- On load, `migrateState(rawUnknown)`:
  ```ts
  // Example forward-compatible pipeline
  let state = raw;
  if (state.schemaVersion < 1) {
    state = migrateV0ToV1(state);
  }
  // Future: if (state.schemaVersion === 1) state = migrateV1ToV2(state);
  return validateAndNormalizeState(state);
  ```
- Seed data (`seedData.ts`) is **versioned/idempotent**: if `fields` is intentionally emptied by the user, the app displays a clean `EmptyState` with a "Create Field" or "Load Demo Dakshina Kannada Fields" button—it does **not** silently overwrite user deletions on refresh.
