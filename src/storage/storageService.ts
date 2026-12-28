import { createInitialSeedState } from '../data/seedData';
import type { PersistedAppState } from '../types/state';
import { migrateState } from './migrations';
import {
  SOILSYNC_CORRUPT_BACKUP_KEY,
  SOILSYNC_STATE_KEY,
} from './storageKeys';

export interface StorageLoadResult {
  state: PersistedAppState;
  warning: string | null;
}

export function loadAppState(): StorageLoadResult {
  try {
    const raw = localStorage.getItem(SOILSYNC_STATE_KEY);
    if (!raw) {
      const seed = createInitialSeedState();
      saveAppState(seed);
      return { state: seed, warning: null };
    }
    const parsed: unknown = JSON.parse(raw);
    const migrated = migrateState(parsed);
    return { state: migrated, warning: null };
  } catch {
    try {
      const corruptRaw = localStorage.getItem(SOILSYNC_STATE_KEY);
      if (corruptRaw) {
        localStorage.setItem(SOILSYNC_CORRUPT_BACKUP_KEY, corruptRaw);
      }
    } catch {
      // Ignore secondary backup errors
    }
    const fallback = createInitialSeedState();
    return {
      state: fallback,
      warning:
        'Saved local data could not be parsed and was safely reset to demonstration defaults.',
    };
  }
}

export function saveAppState(state: PersistedAppState): string | null {
  try {
    localStorage.setItem(SOILSYNC_STATE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Unable to persist changes to LocalStorage (storage may be full or restricted). Changes remain active in memory.';
  }
}
