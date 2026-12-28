import { DEFAULT_ALERT_RULES } from '../data/defaultAlertRules';
import { clampSoilParameters } from '../data/scientificMetadata';
import { createInitialSeedState } from '../data/seedData';
import type { Alert, AlertRule } from '../types/alert';
import type { Field } from '../types/field';
import type { ApplicationSettings } from '../types/settings';
import type { SimulationConfiguration } from '../types/simulation';
import type { SensorReading, SoilParameters } from '../types/soil';
import type { PersistedAppState } from '../types/state';
import {
  CURRENT_SCHEMA_VERSION,
  MAX_ALERTS,
  MAX_READINGS_PER_FIELD,
} from './storageKeys';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : fallback;
}

function asOptionalString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asFiniteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function normalizeSoilParameters(
  raw: unknown,
  fallback: SoilParameters
): SoilParameters {
  if (!isRecord(raw)) return clampSoilParameters(fallback);
  return clampSoilParameters({
    moisture: asFiniteNumber(raw.moisture, fallback.moisture),
    ph: asFiniteNumber(raw.ph, fallback.ph),
    ec: asFiniteNumber(raw.ec, fallback.ec),
    n: asFiniteNumber(raw.n, fallback.n),
    p: asFiniteNumber(raw.p, fallback.p),
    k: asFiniteNumber(raw.k, fallback.k),
  });
}

function normalizeField(raw: unknown, fallbackParams: SoilParameters): Field | null {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null;
  const now = new Date().toISOString();
  return {
    id: raw.id,
    name: asString(raw.name, 'Unnamed Field'),
    location: asOptionalString(raw.location),
    soilType: asOptionalString(raw.soilType),
    areaLabel: asOptionalString(raw.areaLabel),
    description: asOptionalString(raw.description),
    defaultParameters: normalizeSoilParameters(raw.defaultParameters, fallbackParams),
    isDemoSeed: Boolean(raw.isDemoSeed),
    createdAt: asString(raw.createdAt, now),
    updatedAt: asString(raw.updatedAt, now),
  };
}

function normalizeReading(
  raw: unknown,
  validFieldIds: Set<string>,
  fallbackParams: SoilParameters
): SensorReading | null {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null;
  if (typeof raw.fieldId !== 'string' || !validFieldIds.has(raw.fieldId)) {
    return null;
  }
  const source =
    raw.source === 'virtual-simulator' ||
    raw.source === 'demo-seed' ||
    raw.source === 'physical-device'
      ? raw.source
      : 'virtual-simulator';

  return {
    id: raw.id,
    fieldId: raw.fieldId,
    timestamp: asString(raw.timestamp, new Date().toISOString()),
    parameters: normalizeSoilParameters(raw.parameters, fallbackParams),
    source,
    presetId: typeof raw.presetId === 'string' ? raw.presetId : null,
    note: typeof raw.note === 'string' ? raw.note : undefined,
  };
}

function normalizeAlert(raw: unknown, validFieldIds: Set<string>): Alert | null {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null;
  if (typeof raw.fieldId !== 'string' || !validFieldIds.has(raw.fieldId)) {
    return null;
  }
  const parameter =
    raw.parameter === 'moisture' ||
    raw.parameter === 'ph' ||
    raw.parameter === 'ec' ||
    raw.parameter === 'n' ||
    raw.parameter === 'p' ||
    raw.parameter === 'k'
      ? raw.parameter
      : 'moisture';

  const severity =
    raw.severity === 'info' ||
    raw.severity === 'warning' ||
    raw.severity === 'critical'
      ? raw.severity
      : 'warning';

  const condition = raw.condition === 'above' ? 'above' : 'below';

  return {
    id: raw.id,
    fieldId: raw.fieldId,
    readingId: typeof raw.readingId === 'string' ? raw.readingId : null,
    ruleId: asString(raw.ruleId, 'custom-rule'),
    parameter,
    observedValue: asFiniteNumber(raw.observedValue, 0),
    threshold: asFiniteNumber(raw.threshold, 0),
    condition,
    severity,
    message: asString(raw.message, 'Simulated threshold alert'),
    explanation: asOptionalString(raw.explanation),
    createdAt: asString(raw.createdAt, new Date().toISOString()),
    acknowledged: Boolean(raw.acknowledged),
    acknowledgedAt:
      typeof raw.acknowledgedAt === 'string' ? raw.acknowledgedAt : null,
    provenance: 'simulated-alert',
  };
}

function normalizeAlertRules(raw: unknown): AlertRule[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_ALERT_RULES.map((r) => ({ ...r }));
  }
  const valid = raw
    .filter((item): item is Record<string, unknown> => isRecord(item) && typeof item.id === 'string')
    .map((item): AlertRule => {
      const parameter =
        item.parameter === 'moisture' ||
        item.parameter === 'ph' ||
        item.parameter === 'ec' ||
        item.parameter === 'n' ||
        item.parameter === 'p' ||
        item.parameter === 'k'
          ? item.parameter
          : 'moisture';
      const condition = item.condition === 'above' ? 'above' : 'below';
      const severity =
        item.severity === 'info' ||
        item.severity === 'warning' ||
        item.severity === 'critical'
          ? item.severity
          : 'warning';
      return {
        id: item.id as string,
        parameter,
        condition,
        threshold: asFiniteNumber(item.threshold, 0),
        severity,
        enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
        cooldownMinutes: Math.max(0, asFiniteNumber(item.cooldownMinutes, 15)),
        label: asString(item.label, 'Custom Alert Rule'),
        explanationTemplate: asOptionalString(item.explanationTemplate),
        isIllustrativeDefault: Boolean(item.isIllustrativeDefault),
      };
    });

  return valid.length > 0 ? valid : DEFAULT_ALERT_RULES.map((r) => ({ ...r }));
}

export function capReadingsPerField(readings: SensorReading[]): SensorReading[] {
  const byField = new Map<string, SensorReading[]>();
  for (const reading of readings) {
    const list = byField.get(reading.fieldId) ?? [];
    list.push(reading);
    byField.set(reading.fieldId, list);
  }
  const result: SensorReading[] = [];
  for (const list of byField.values()) {
    list.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    result.push(...list.slice(-MAX_READINGS_PER_FIELD));
  }
  return result.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export function validateAndNormalizeState(raw: unknown): PersistedAppState {
  const seed = createInitialSeedState();
  if (!isRecord(raw)) {
    return seed;
  }

  const fallbackParams = seed.currentSimulatedParameters;

  const fields: Field[] = Array.isArray(raw.fields)
    ? raw.fields
        .map((f) => normalizeField(f, fallbackParams))
        .filter((f): f is Field => f !== null)
    : seed.fields;

  const validFieldIds = new Set(fields.map((f) => f.id));

  const activeFieldId =
    typeof raw.activeFieldId === 'string' && validFieldIds.has(raw.activeFieldId)
      ? raw.activeFieldId
      : fields[0]?.id ?? null;

  const readings: SensorReading[] = Array.isArray(raw.readings)
    ? capReadingsPerField(
        raw.readings
          .map((r) => normalizeReading(r, validFieldIds, fallbackParams))
          .filter((r): r is SensorReading => r !== null)
      )
    : [];

  const alerts: Alert[] = Array.isArray(raw.alerts)
    ? raw.alerts
        .map((a) => normalizeAlert(a, validFieldIds))
        .filter((a): a is Alert => a !== null)
        .slice(-MAX_ALERTS)
    : [];

  const alertRules = normalizeAlertRules(raw.alertRules);

  const rawSim = isRecord(raw.simulationConfig) ? raw.simulationConfig : {};
  const simulationConfig: SimulationConfiguration = {
    status:
      rawSim.status === 'sampling' || rawSim.status === 'paused'
        ? rawSim.status
        : 'idle',
    sampleIntervalMs: Math.max(
      500,
      asFiniteNumber(rawSim.sampleIntervalMs, seed.simulationConfig.sampleIntervalMs)
    ),
    noiseEnabled:
      typeof rawSim.noiseEnabled === 'boolean'
        ? rawSim.noiseEnabled
        : seed.simulationConfig.noiseEnabled,
    scenario:
      rawSim.scenario === 'monsoon-leaching' ||
      rawSim.scenario === 'dry-evaporation'
        ? rawSim.scenario
        : 'steady',
    activePresetId:
      typeof rawSim.activePresetId === 'string' ? rawSim.activePresetId : null,
    deviceHealth:
      rawSim.deviceHealth === 'calibrating-sim' ||
      rawSim.deviceHealth === 'noise-warning-sim'
        ? rawSim.deviceHealth
        : 'connected-sim',
    evaluateAlertsOnLiveTick: Boolean(rawSim.evaluateAlertsOnLiveTick),
  };

  const rawSettings = isRecord(raw.settings) ? raw.settings : {};
  const settings: ApplicationSettings = {
    themeMode:
      rawSettings.themeMode === 'light' || rawSettings.themeMode === 'dark'
        ? rawSettings.themeMode
        : 'system',
    showDemoDisclaimerBanner:
      typeof rawSettings.showDemoDisclaimerBanner === 'boolean'
        ? rawSettings.showDemoDisclaimerBanner
        : true,
    dateFormat:
      rawSettings.dateFormat === 'iso-date' ? 'iso-date' : 'local-short',
  };

  const activeField = fields.find((f) => f.id === activeFieldId);
  const currentSimulatedParameters = normalizeSoilParameters(
    raw.currentSimulatedParameters,
    activeField?.defaultParameters ?? fallbackParams
  );

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    activeFieldId,
    fields,
    readings,
    alerts,
    alertRules,
    simulationConfig,
    currentSimulatedParameters,
    settings,
  };
}
