import { describe, expect, it } from 'vitest';
import { createReadingSnapshot, stepSimulation } from '../simulatorEngine';
import type { SoilParameters } from '../../types/soil';

const BASELINE: SoilParameters = {
  moisture: 40,
  ph: 6.0,
  ec: 0.5,
  n: 80,
  p: 25,
  k: 100,
};

describe('simulatorEngine', () => {
  it('keeps parameters unchanged in steady scenario with noise disabled', () => {
    const next = stepSimulation(BASELINE, {
      scenario: 'steady',
      noiseEnabled: false,
    });
    expect(next).toEqual(BASELINE);
  });

  it('applies monsoon-leaching drift direction deterministically', () => {
    const next = stepSimulation(BASELINE, {
      scenario: 'monsoon-leaching',
      noiseEnabled: false,
    });
    expect(next.moisture).toBeGreaterThan(BASELINE.moisture);
    expect(next.ph).toBeLessThan(BASELINE.ph);
    expect(next.n).toBeLessThan(BASELINE.n);
    expect(next.k).toBeLessThan(BASELINE.k);
  });

  it('applies dry-evaporation drift direction deterministically', () => {
    const next = stepSimulation(BASELINE, {
      scenario: 'dry-evaporation',
      noiseEnabled: false,
    });
    expect(next.moisture).toBeLessThan(BASELINE.moisture);
    expect(next.ec).toBeGreaterThan(BASELINE.ec);
  });

  it('bounds noise within configured amplitude using deterministic rng', () => {
    // rng = 1 => +1 * amplitude
    const high = stepSimulation(
      BASELINE,
      { scenario: 'steady', noiseEnabled: true },
      () => 1
    );
    expect(high.moisture).toBe(41.2);
    expect(high.ph).toBe(6.05);
    expect(high.n).toBe(83);

    // rng = 0 => -1 * amplitude
    const low = stepSimulation(
      BASELINE,
      { scenario: 'steady', noiseEnabled: true },
      () => 0
    );
    expect(low.moisture).toBe(38.8);
    expect(low.ph).toBe(5.95);
    expect(low.n).toBe(77);
  });

  it('clamps parameters at sensor bounds', () => {
    const extreme: SoilParameters = {
      moisture: 99.8,
      ph: 3.5,
      ec: 0,
      n: 0,
      p: 150,
      k: 0,
    };
    const next = stepSimulation(extreme, {
      scenario: 'monsoon-leaching',
      noiseEnabled: false,
    });
    expect(next.moisture).toBe(100);
    expect(next.ph).toBe(3.5);
    expect(next.ec).toBe(0);
    expect(next.n).toBe(0);
  });

  it('creates a clamped virtual-simulator reading snapshot', () => {
    const snapshot = createReadingSnapshot(
      'field-bantwal-areca',
      { ...BASELINE, moisture: 120 },
      'balanced-loam',
      '  Test note  '
    );
    expect(snapshot.fieldId).toBe('field-bantwal-areca');
    expect(snapshot.source).toBe('virtual-simulator');
    expect(snapshot.parameters.moisture).toBe(100);
    expect(snapshot.presetId).toBe('balanced-loam');
    expect(snapshot.note).toBe('Test note');
  });
});
