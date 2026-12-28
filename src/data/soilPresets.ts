import type { SoilPreset } from '../types/simulation';

export const SOIL_PRESETS: SoilPreset[] = [
  {
    id: 'balanced-loam',
    name: 'Balanced Garden Loam (Demo Reference)',
    regionContext: 'General Reference Profile',
    description:
      'Well-drained reference profile with moderate moisture, near-neutral pH, and balanced illustrative NPK levels.',
    parameters: {
      moisture: 36.0,
      ph: 6.35,
      ec: 0.55,
      n: 88,
      p: 28,
      k: 112,
    },
    suggestedScenario: 'steady',
  },
  {
    id: 'acidic-laterite-monsoon',
    name: 'Acidic Laterite — Monsoon Leached',
    regionContext: 'Dakshina Kannada (Bantwal / Coastal Laterite)',
    description:
      'High moisture and acidic pH typical of heavy coastal monsoon rainfall, showing depleted soluble N/K and low available P due to Fe/Al fixation.',
    parameters: {
      moisture: 58.5,
      ph: 4.85,
      ec: 0.18,
      n: 34,
      p: 11,
      k: 48,
    },
    suggestedScenario: 'monsoon-leaching',
  },
  {
    id: 'dry-laterite-slope',
    name: 'Dry Pre-Monsoon Laterite Slope',
    regionContext: 'Dakshina Kannada (Belthangady Foothill)',
    description:
      'Porous upland laterite experiencing pre-monsoon moisture deficit, mild acidity, and concentrated pore-water EC.',
    parameters: {
      moisture: 14.5,
      ph: 5.35,
      ec: 0.72,
      n: 52,
      p: 16,
      k: 76,
    },
    suggestedScenario: 'dry-evaporation',
  },
  {
    id: 'saturated-paddy-terrace',
    name: 'Lowland Saturated Paddy Terrace',
    regionContext: 'Dakshina Kannada (Puttur Valley)',
    description:
      'Waterlogged valley plot near saturation with moderate acidity and elevated leaching risk if surface runoff occurs.',
    parameters: {
      moisture: 74.0,
      ph: 5.55,
      ec: 0.42,
      n: 62,
      p: 22,
      k: 85,
    },
    suggestedScenario: 'steady',
  },
  {
    id: 'high-ec-salinity-stress',
    name: 'High-EC / Salt-Accumulation Stress',
    regionContext: 'Concentrated Input / Coastal Brackish Demo',
    description:
      'Elevated electrical conductivity paired with low moisture, demonstrating osmotic stress and salt accumulation warning conditions.',
    parameters: {
      moisture: 19.0,
      ph: 7.45,
      ec: 2.35,
      n: 148,
      p: 48,
      k: 195,
    },
    suggestedScenario: 'dry-evaporation',
  },
];
