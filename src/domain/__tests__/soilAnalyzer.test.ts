import { describe, expect, it } from 'vitest';
import { analyzeSoilParameters } from '../soilAnalyzer';
import type { SoilParameters } from '../../types/soil';

describe('soilAnalyzer', () => {
  it('evaluates balanced reference profile as optimal-band across all 6 parameters', () => {
    const balanced: SoilParameters = {
      moisture: 36,
      ph: 6.4,
      ec: 0.55,
      n: 85,
      p: 28,
      k: 110,
    };

    const result = analyzeSoilParameters(balanced);
    expect(result.parameters.moisture.status).toBe('optimal-band');
    expect(result.parameters.ph.status).toBe('optimal-band');
    expect(result.parameters.ec.status).toBe('optimal-band');
    expect(result.parameters.n.status).toBe('optimal-band');
    expect(result.parameters.p.status).toBe('optimal-band');
    expect(result.parameters.k.status).toBe('optimal-band');
    expect(result.crossInsights.length).toBe(0);
  });

  it('triggers laterite acidity + P fixation, monsoon leaching, and base-poor insights', () => {
    const leachedAcidic: SoilParameters = {
      moisture: 62,
      ph: 4.8,
      ec: 0.16,
      n: 34,
      p: 11,
      k: 48,
    };

    const result = analyzeSoilParameters(leachedAcidic);
    const ids = result.crossInsights.map((i) => i.id);

    expect(ids).toContain('insight-acidity-p-fixation');
    expect(ids).toContain('insight-monsoon-leaching');
    expect(ids).toContain('insight-base-poor-leached');
    expect(result.parameters.ph.status).toBe('critical');
  });

  it('triggers high EC + dry moisture osmotic stress insight', () => {
    const saltyDry: SoilParameters = {
      moisture: 18,
      ph: 7.4,
      ec: 2.3,
      n: 140,
      p: 45,
      k: 180,
    };

    const result = analyzeSoilParameters(saltyDry);
    const ids = result.crossInsights.map((i) => i.id);
    expect(ids).toContain('insight-ec-drying-concentration');
    expect(result.parameters.ec.status).toBe('critical');
  });
});
