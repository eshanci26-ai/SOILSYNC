import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '../../data/seedData';
import { migrateState } from '../migrations';
import { CURRENT_SCHEMA_VERSION } from '../storageKeys';

describe('migrateState & validation', () => {
  it('returns seed state when input is null or non-object', () => {
    const fromNull = migrateState(null);
    const seed = createInitialSeedState();

    expect(fromNull.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(fromNull.fields.length).toBe(seed.fields.length);
    expect(fromNull.readings.length).toBe(seed.readings.length);
  });

  it('upgrades schemaVersion < 1 and preserves valid fields', () => {
    const seed = createInitialSeedState();
    const legacy = {
      ...seed,
      schemaVersion: 0,
    };

    const migrated = migrateState(legacy);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(migrated.fields.length).toBe(seed.fields.length);
  });

  it('clamps out-of-range and NaN soil parameters safely', () => {
    const seed = createInitialSeedState();
    const corrupted = {
      ...seed,
      currentSimulatedParameters: {
        moisture: 180,
        ph: 1.2,
        ec: -5,
        n: Number.NaN,
        p: 999,
        k: -10,
      },
    };

    const migrated = migrateState(corrupted);
    expect(migrated.currentSimulatedParameters.moisture).toBe(100);
    expect(migrated.currentSimulatedParameters.ph).toBe(3.5);
    expect(migrated.currentSimulatedParameters.ec).toBe(0);
    expect(migrated.currentSimulatedParameters.n).toBe(
      seed.fields[0].defaultParameters.n
    );
    expect(migrated.currentSimulatedParameters.p).toBe(150);
    expect(migrated.currentSimulatedParameters.k).toBe(0);
  });

  it('prunes orphaned readings and alerts whose fieldId no longer exists', () => {
    const seed = createInitialSeedState();
    const withOrphans = {
      ...seed,
      readings: [
        ...seed.readings,
        {
          id: 'orphan-r1',
          fieldId: 'non-existent-field',
          timestamp: new Date().toISOString(),
          parameters: seed.currentSimulatedParameters,
          source: 'virtual-simulator',
        },
      ],
      alerts: [
        {
          id: 'orphan-a1',
          fieldId: 'non-existent-field',
          readingId: null,
          ruleId: 'rule-ph-acidic',
          parameter: 'ph',
          observedValue: 4.5,
          threshold: 5.0,
          condition: 'below',
          severity: 'critical',
          message: 'Orphan',
          explanation: 'Orphan',
          createdAt: new Date().toISOString(),
          acknowledged: false,
          acknowledgedAt: null,
          provenance: 'simulated-alert',
        },
      ],
    };

    const migrated = migrateState(withOrphans);
    expect(migrated.readings.some((r) => r.id === 'orphan-r1')).toBe(false);
    expect(migrated.alerts.length).toBe(0);
  });

  it('respects intentionally empty fields array and sets activeFieldId to null', () => {
    const seed = createInitialSeedState();
    const emptied = {
      ...seed,
      fields: [],
      readings: [],
      alerts: [],
      activeFieldId: 'field-bantwal-areca',
    };

    const migrated = migrateState(emptied);
    expect(migrated.fields.length).toBe(0);
    expect(migrated.activeFieldId).toBeNull();
  });
});
