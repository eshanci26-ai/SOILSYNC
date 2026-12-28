import { SCIENTIFIC_METADATA } from '../data/scientificMetadata';
import type { ParameterStatus } from '../types/analysis';
import type { ParameterKey } from '../types/soil';

export interface BandEvaluation {
  status: ParameterStatus;
  bandLabel: string;
}

/**
 * Evaluates a single parameter against illustrative demonstration bands.
 * These are educational reference ranges, not validated agronomic standards.
 */
export function evaluateIllustrativeBand(
  key: ParameterKey,
  value: number
): BandEvaluation {
  switch (key) {
    case 'moisture':
      if (value < 15) return { status: 'critical', bandLabel: 'Very Dry (<15%)' };
      if (value < 25) return { status: 'caution', bandLabel: 'Low (15–25%)' };
      if (value <= 45) return { status: 'optimal-band', bandLabel: 'Moderate (25–45%)' };
      if (value <= 65) return { status: 'caution', bandLabel: 'High (45–65%)' };
      return { status: 'critical', bandLabel: 'Saturated (>65%)' };

    case 'ph':
      if (value < 5.0) return { status: 'critical', bandLabel: 'Strongly Acidic (<5.0)' };
      if (value < 5.8) return { status: 'caution', bandLabel: 'Acidic (5.0–5.8)' };
      if (value <= 7.2) return { status: 'optimal-band', bandLabel: 'Near Neutral (5.8–7.2)' };
      if (value <= 7.8) return { status: 'caution', bandLabel: 'Mildly Alkaline (7.2–7.8)' };
      return { status: 'critical', bandLabel: 'Alkaline (>7.8)' };

    case 'ec':
      if (value < 0.2) return { status: 'caution', bandLabel: 'Very Low (<0.20)' };
      if (value <= 1.0) return { status: 'optimal-band', bandLabel: 'Normal (0.20–1.00)' };
      if (value <= 2.0) return { status: 'caution', bandLabel: 'Elevated (1.00–2.00)' };
      return { status: 'critical', bandLabel: 'High Salinity (>2.00)' };

    case 'n':
      if (value < 50) return { status: 'caution', bandLabel: 'Low (<50)' };
      if (value <= 120) return { status: 'optimal-band', bandLabel: 'Moderate (50–120)' };
      return { status: 'optimal-band', bandLabel: 'High (>120)' };

    case 'p':
      if (value < 15) return { status: 'caution', bandLabel: 'Low (<15)' };
      if (value <= 40) return { status: 'optimal-band', bandLabel: 'Moderate (15–40)' };
      return { status: 'optimal-band', bandLabel: 'High (>40)' };

    case 'k':
      if (value < 60) return { status: 'caution', bandLabel: 'Low (<60)' };
      if (value <= 150) return { status: 'optimal-band', bandLabel: 'Moderate (60–150)' };
      return { status: 'optimal-band', bandLabel: 'High (>150)' };
  }
}

export function formatParameterValue(key: ParameterKey, value: number): string {
  const meta = SCIENTIFIC_METADATA[key];
  return value.toFixed(meta.decimals);
}
