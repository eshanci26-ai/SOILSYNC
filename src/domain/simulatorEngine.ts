import { clampSoilParameters } from '../data/scientificMetadata';
import type {
  SimulationConfiguration,
  SimulationScenario,
} from '../types/simulation';
import type { ParameterKey, SensorReading, SoilParameters } from '../types/soil';

const SCENARIO_DRIFT: Record<SimulationScenario, Partial<SoilParameters>> = {
  steady: {},
  'monsoon-leaching': {
    moisture: 0.8,
    ph: -0.015,
    ec: -0.01,
    n: -1.2,
    p: -0.2,
    k: -0.8,
  },
  'dry-evaporation': {
    moisture: -0.7,
    ec: 0.01,
  },
};

const NOISE_AMPLITUDE: Record<ParameterKey, number> = {
  moisture: 1.2,
  ph: 0.05,
  ec: 0.03,
  n: 3.0,
  p: 1.5,
  k: 3.0,
};

/**
 * Advances simulated soil parameters by one sampling tick.
 * Accepts an injectable `rng` ([0, 1)) for deterministic unit testing.
 */
export function stepSimulation(
  current: SoilParameters,
  config: Pick<SimulationConfiguration, 'scenario' | 'noiseEnabled'>,
  rng: () => number = Math.random
): SoilParameters {
  const drift = SCENARIO_DRIFT[config.scenario];
  const keys: ParameterKey[] = ['moisture', 'ph', 'ec', 'n', 'p', 'k'];

  const next: SoilParameters = { ...current };

  for (const key of keys) {
    const delta = drift[key] ?? 0;
    const jitter = config.noiseEnabled
      ? (rng() * 2 - 1) * NOISE_AMPLITUDE[key]
      : 0;
    next[key] = current[key] + delta + jitter;
  }

  return clampSoilParameters(next);
}

export function createReadingSnapshot(
  fieldId: string,
  parameters: SoilParameters,
  presetId: string | null = null,
  note?: string
): SensorReading {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `sim-${crypto.randomUUID().slice(0, 8)}`
      : `sim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    id,
    fieldId,
    timestamp: new Date().toISOString(),
    parameters: clampSoilParameters(parameters),
    source: 'virtual-simulator',
    presetId,
    note: note?.trim() ? note.trim() : undefined,
  };
}
