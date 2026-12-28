import type { Field } from '../types/field';
import type { SensorReading } from '../types/soil';
import type { PersistedAppState } from '../types/state';
import { DEFAULT_ALERT_RULES } from './defaultAlertRules';

function daysAgoIso(daysAgo: number, hour = 9): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
}

export const DEMO_FIELDS: Field[] = [
  {
    id: 'field-bantwal-areca',
    name: 'Laterite Areca Plot — Bantwal',
    location: 'Bantwal Taluk, Dakshina Kannada',
    soilType: 'Acidic Gravelly Laterite',
    areaLabel: '1.5 acres',
    description:
      'Demonstration plot modeling coastal lateritic soil under monsoon rainfall with mild-to-strong acidity and leaching sensitivity.',
    defaultParameters: {
      moisture: 52.0,
      ph: 4.95,
      ec: 0.24,
      n: 42,
      p: 13,
      k: 56,
    },
    isDemoSeed: true,
    createdAt: daysAgoIso(14),
    updatedAt: daysAgoIso(1),
  },
  {
    id: 'field-puttur-paddy',
    name: 'Paddy Valley Terrace — Puttur',
    location: 'Puttur Taluk, Dakshina Kannada',
    soilType: 'Alluvial-Lateritic Clay Loam',
    areaLabel: '2.0 acres',
    description:
      'Low-lying terraced demonstration plot with higher water retention and moderate organic buffering.',
    defaultParameters: {
      moisture: 61.5,
      ph: 5.65,
      ec: 0.48,
      n: 74,
      p: 24,
      k: 94,
    },
    isDemoSeed: true,
    createdAt: daysAgoIso(14),
    updatedAt: daysAgoIso(1),
  },
  {
    id: 'field-belthangady-cashew',
    name: 'Upland Cashew Slope — Belthangady',
    location: 'Belthangady Taluk, Dakshina Kannada',
    soilType: 'Porous Red Laterite',
    areaLabel: '1.8 acres',
    description:
      'Well-drained foothill slope demonstrating rapid moisture drawdown during dry intervals.',
    defaultParameters: {
      moisture: 21.0,
      ph: 5.4,
      ec: 0.62,
      n: 58,
      p: 18,
      k: 82,
    },
    isDemoSeed: true,
    createdAt: daysAgoIso(14),
    updatedAt: daysAgoIso(1),
  },
];

export const DEMO_READINGS: SensorReading[] = [
  // Bantwal Areca Plot (6-day progression showing monsoon leaching trend)
  {
    id: 'demo-r-bantwal-1',
    fieldId: 'field-bantwal-areca',
    timestamp: daysAgoIso(6, 8),
    parameters: { moisture: 44.0, ph: 5.2, ec: 0.32, n: 58, p: 16, k: 72 },
    source: 'demo-seed',
    note: 'Demo baseline before heavy rain spell',
  },
  {
    id: 'demo-r-bantwal-2',
    fieldId: 'field-bantwal-areca',
    timestamp: daysAgoIso(5, 8),
    parameters: { moisture: 49.5, ph: 5.1, ec: 0.29, n: 53, p: 15, k: 68 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-bantwal-3',
    fieldId: 'field-bantwal-areca',
    timestamp: daysAgoIso(4, 8),
    parameters: { moisture: 55.0, ph: 5.02, ec: 0.26, n: 48, p: 14, k: 63 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-bantwal-4',
    fieldId: 'field-bantwal-areca',
    timestamp: daysAgoIso(2, 8),
    parameters: { moisture: 54.0, ph: 4.98, ec: 0.25, n: 45, p: 13, k: 59 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-bantwal-5',
    fieldId: 'field-bantwal-areca',
    timestamp: daysAgoIso(1, 8),
    parameters: { moisture: 52.0, ph: 4.95, ec: 0.24, n: 42, p: 13, k: 56 },
    source: 'demo-seed',
    note: 'Latest demo reading — acidic pH & leaching profile',
  },

  // Puttur Paddy Terrace
  {
    id: 'demo-r-puttur-1',
    fieldId: 'field-puttur-paddy',
    timestamp: daysAgoIso(5, 9),
    parameters: { moisture: 56.0, ph: 5.72, ec: 0.52, n: 79, p: 25, k: 98 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-puttur-2',
    fieldId: 'field-puttur-paddy',
    timestamp: daysAgoIso(3, 9),
    parameters: { moisture: 59.0, ph: 5.68, ec: 0.5, n: 76, p: 24, k: 96 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-puttur-3',
    fieldId: 'field-puttur-paddy',
    timestamp: daysAgoIso(1, 9),
    parameters: { moisture: 61.5, ph: 5.65, ec: 0.48, n: 74, p: 24, k: 94 },
    source: 'demo-seed',
  },

  // Belthangady Cashew Slope
  {
    id: 'demo-r-belthangady-1',
    fieldId: 'field-belthangady-cashew',
    timestamp: daysAgoIso(5, 10),
    parameters: { moisture: 28.5, ph: 5.45, ec: 0.55, n: 61, p: 19, k: 85 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-belthangady-2',
    fieldId: 'field-belthangady-cashew',
    timestamp: daysAgoIso(3, 10),
    parameters: { moisture: 24.5, ph: 5.42, ec: 0.59, n: 59, p: 18, k: 83 },
    source: 'demo-seed',
  },
  {
    id: 'demo-r-belthangady-3',
    fieldId: 'field-belthangady-cashew',
    timestamp: daysAgoIso(1, 10),
    parameters: { moisture: 21.0, ph: 5.4, ec: 0.62, n: 58, p: 18, k: 82 },
    source: 'demo-seed',
  },
];

export function createInitialSeedState(): PersistedAppState {
  const firstField = DEMO_FIELDS[0];
  return {
    schemaVersion: 1,
    activeFieldId: firstField.id,
    fields: DEMO_FIELDS.map((f) => ({
      ...f,
      defaultParameters: { ...f.defaultParameters },
    })),
    readings: DEMO_READINGS.map((r) => ({
      ...r,
      parameters: { ...r.parameters },
    })),
    alerts: [],
    alertRules: DEFAULT_ALERT_RULES.map((rule) => ({ ...rule })),
    simulationConfig: {
      status: 'idle',
      sampleIntervalMs: 2000,
      noiseEnabled: true,
      scenario: 'steady',
      activePresetId: null,
      deviceHealth: 'connected-sim',
      evaluateAlertsOnLiveTick: false,
    },
    currentSimulatedParameters: { ...firstField.defaultParameters },
    settings: {
      themeMode: 'system',
      showDemoDisclaimerBanner: true,
      dateFormat: 'local-short',
    },
  };
}
