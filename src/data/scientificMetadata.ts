import type { ParameterKey, SoilParameters } from '../types/soil';

export interface ParameterMetadata {
  key: ParameterKey;
  label: string;
  shortLabel: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
  chartToken: string;
  whatItRepresents: string;
  influencingFactors: string[];
  limitations: string;
  illustrativeOptimalSummary: string;
}

export const PARAMETER_ORDER: ParameterKey[] = [
  'moisture',
  'ph',
  'ec',
  'n',
  'p',
  'k',
];

export const SCIENTIFIC_METADATA: Record<ParameterKey, ParameterMetadata> = {
  moisture: {
    key: 'moisture',
    label: 'Soil Moisture',
    shortLabel: 'Moisture',
    unit: '% VWC',
    min: 0,
    max: 100,
    step: 0.5,
    decimals: 1,
    chartToken: 'var(--chart-moisture)',
    whatItRepresents:
      'Volumetric Water Content (% VWC) estimates the volume of water per unit volume of bulk soil.',
    influencingFactors: [
      'Soil texture and porosity (gravelly laterite drains faster than clay)',
      'Organic matter content and surface mulching',
      'Recent rainfall intensity, drainage slope, and evapotranspiration',
    ],
    limitations:
      'Capacitive probes respond to soil dielectric permittivity and require soil-specific calibration in porous or stony laterites.',
    illustrativeOptimalSummary: '25 – 45 % VWC (illustrative demo band)',
  },
  ph: {
    key: 'ph',
    label: 'Soil pH',
    shortLabel: 'pH',
    unit: 'pH',
    min: 3.5,
    max: 9.0,
    step: 0.05,
    decimals: 2,
    chartToken: 'var(--chart-ph)',
    whatItRepresents:
      'Measures hydrogen ion activity (acidity or alkalinity) in the soil-water suspension, governing nutrient solubility and microbial activity.',
    influencingFactors: [
      'Heavy monsoon leaching of basic cations (Ca2+, Mg2+, K+) in Dakshina Kannada',
      'Iron and aluminum oxide dominance in laterite soils',
      'Ammonium-based fertilizers, organic amendments, or liming history',
    ],
    limitations:
      'Glass electrodes require 2-point buffer calibration (pH 4.0 / 7.0) and adequate moisture contact. Soil pH alone does not measure lime requirement, which depends on soil buffering capacity.',
    illustrativeOptimalSummary: '5.8 – 7.2 pH (illustrative demo band)',
  },
  ec: {
    key: 'ec',
    label: 'Electrical Conductivity (EC)',
    shortLabel: 'EC',
    unit: 'dS/m',
    min: 0,
    max: 4.0,
    step: 0.01,
    decimals: 2,
    chartToken: 'var(--chart-ec)',
    whatItRepresents:
      'Reflects total dissolved ion concentration (bulk salinity) in soil water, not any single nutrient species.',
    influencingFactors: [
      'Soil moisture content (drying concentrates salts in pore water)',
      'Temperature (standard lab reporting normalizes to 25 °C)',
      'Recent fertilizer salts, coastal salinity intrusion, or heavy rain dilution',
    ],
    limitations:
      'Bulk EC cannot distinguish beneficial nitrate/potassium ions from sodium or chloride; field probes require temperature compensation and lab 1:2 or saturated-paste correlation.',
    illustrativeOptimalSummary: '0.20 – 1.00 dS/m (illustrative demo band)',
  },
  n: {
    key: 'n',
    label: 'Nitrogen (N)',
    shortLabel: 'N',
    unit: 'mg/kg',
    min: 0,
    max: 300,
    step: 1,
    decimals: 0,
    chartToken: 'var(--chart-n)',
    whatItRepresents:
      'Illustrative estimate of available soil nitrogen (mg/kg dry-soil equivalent), essential for vegetative growth and chlorophyll synthesis.',
    influencingFactors: [
      'Rapid nitrate (NO3-) leaching during intense coastal monsoon rainfall',
      'Organic matter mineralization rates and microbial activity',
      'Crop uptake and timing of organic/mineral applications',
    ],
    limitations:
      'Portable solid-state or optical NPK probes have significant cross-ion interference and moisture sensitivity. Laboratory Kjeldahl or alkaline permanganate testing is required for accurate N status.',
    illustrativeOptimalSummary: '50 – 120 mg/kg (illustrative demo band)',
  },
  p: {
    key: 'p',
    label: 'Phosphorus (P)',
    shortLabel: 'P',
    unit: 'mg/kg',
    min: 0,
    max: 150,
    step: 1,
    decimals: 0,
    chartToken: 'var(--chart-p)',
    whatItRepresents:
      'Illustrative estimate of plant-available phosphorus (mg/kg), critical for root development and energy transfer.',
    influencingFactors: [
      'Strong chemical fixation by Fe and Al oxides in acidic laterite soils (pH < 5.5)',
      'Organic matter chelation reducing phosphate tie-up',
      'Low mobility in soil compared to nitrate or potassium',
    ],
    limitations:
      'Portable probes cannot replicate standard Bray-1 or Olsen chemical extractions. Acidic laterite plots often show low available P even when total soil P is moderate.',
    illustrativeOptimalSummary: '15 – 40 mg/kg (illustrative demo band)',
  },
  k: {
    key: 'k',
    label: 'Potassium (K)',
    shortLabel: 'K',
    unit: 'mg/kg',
    min: 0,
    max: 350,
    step: 1,
    decimals: 0,
    chartToken: 'var(--chart-k)',
    whatItRepresents:
      'Illustrative estimate of exchangeable potassium (mg/kg), supporting water regulation, enzyme activation, and stress tolerance.',
    influencingFactors: [
      'Leaching loss from coarse-textured or low-CEC lateritic profiles during monsoon',
      'Clay mineralogy and cation exchange capacity (CEC)',
      'Crop residue retention and organic matter additions',
    ],
    limitations:
      'Requires laboratory Ammonium Acetate extraction and flame photometry/ICP calibration before determining agronomic potassium status.',
    illustrativeOptimalSummary: '60 – 150 mg/kg (illustrative demo band)',
  },
};

export function clampParameter(key: ParameterKey, value: number): number {
  const meta = SCIENTIFIC_METADATA[key];
  if (!Number.isFinite(value)) {
    return meta.min;
  }
  const clamped = Math.min(meta.max, Math.max(meta.min, value));
  const factor = Math.pow(10, meta.decimals);
  return Math.round(clamped * factor) / factor;
}

export function clampSoilParameters(params: SoilParameters): SoilParameters {
  return {
    moisture: clampParameter('moisture', params.moisture),
    ph: clampParameter('ph', params.ph),
    ec: clampParameter('ec', params.ec),
    n: clampParameter('n', params.n),
    p: clampParameter('p', params.p),
    k: clampParameter('k', params.k),
  };
}
