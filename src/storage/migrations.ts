import { createInitialSeedState } from '../data/seedData';
import type { PersistedAppState } from '../types/state';
import { CURRENT_SCHEMA_VERSION } from './storageKeys';
import { validateAndNormalizeState } from './validation';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function migrateV0ToV1(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    ...raw,
    schemaVersion: 1,
  };
}

export function migrateState(raw: unknown): PersistedAppState {
  if (!isRecord(raw)) {
    return createInitialSeedState();
  }

  let working: Record<string, unknown> = { ...raw };
  const version =
    typeof working.schemaVersion === 'number' &&
    Number.isFinite(working.schemaVersion)
      ? working.schemaVersion
      : 0;

  if (version < 1) {
    working = migrateV0ToV1(working);
  }

  // Future migrations: if (version === 1) working = migrateV1ToV2(working);
  working.schemaVersion = CURRENT_SCHEMA_VERSION;

  return validateAndNormalizeState(working);
}
