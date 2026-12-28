import { describe, expect, it } from 'vitest';
import { generateRecommendations } from '../recommendationEngine';
import { analyzeSoilParameters } from '../soilAnalyzer';
import type { SoilParameters } from '../../types/soil';

describe('recommendationEngine', () => {
  it('generates acidity, monsoon stewardship, and verification recommendations with triggers and limitations', () => {
    const acidicMonsoon: SoilParameters = {
      moisture: 60,
      ph: 4.85,
      ec: 0.19,
      n: 35,
      p: 12,
      k: 50,
    };

    const analysis = analyzeSoilParameters(acidicMonsoon);
    const recs = generateRecommendations(acidicMonsoon, analysis);

    expect(recs.some((r) => r.category === 'acidity')).toBe(true);
    expect(recs.some((r) => r.category === 'nutrients')).toBe(true);
    expect(recs.some((r) => r.category === 'verification')).toBe(true);

    for (const rec of recs) {
      expect(rec.whyTriggered.length).toBeGreaterThan(5);
      expect(rec.limitationNote.length).toBeGreaterThan(5);
      // Must never invent exact fertilizer dosages
      expect(rec.guidance.toLowerCase()).not.toMatch(/\b\d+\s*(kg\/ha|g\/plant|lbs\/acre)\b/);
    }
  });

  it('generates irrigation and salinity recommendations for dry high-EC profile', () => {
    const drySalty: SoilParameters = {
      moisture: 14,
      ph: 6.5,
      ec: 2.4,
      n: 90,
      p: 30,
      k: 120,
    };

    const analysis = analyzeSoilParameters(drySalty);
    const recs = generateRecommendations(drySalty, analysis);

    expect(recs.some((r) => r.category === 'irrigation')).toBe(true);
    expect(recs.some((r) => r.category === 'salinity')).toBe(true);
  });
});
