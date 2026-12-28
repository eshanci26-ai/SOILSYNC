import { formatParameterValue } from './parameterBands';
import type { SensorReading } from '../types/soil';

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = raw === null || raw === undefined ? '' : String(raw);
  const safe = FORMULA_PREFIX.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeReadingsToCsv(
  fieldName: string,
  readings: SensorReading[]
): string {
  const headers = [
    'Field Name',
    'Timestamp (UTC)',
    'Moisture (% VWC)',
    'Soil pH',
    'EC (dS/m)',
    'Nitrogen (mg/kg)',
    'Phosphorus (mg/kg)',
    'Potassium (mg/kg)',
    'Source',
    'Preset ID',
    'Note',
  ];

  const rows = readings.map((r) => [
    escapeCsvCell(fieldName),
    escapeCsvCell(r.timestamp),
    escapeCsvCell(formatParameterValue('moisture', r.parameters.moisture)),
    escapeCsvCell(formatParameterValue('ph', r.parameters.ph)),
    escapeCsvCell(formatParameterValue('ec', r.parameters.ec)),
    escapeCsvCell(formatParameterValue('n', r.parameters.n)),
    escapeCsvCell(formatParameterValue('p', r.parameters.p)),
    escapeCsvCell(formatParameterValue('k', r.parameters.k)),
    escapeCsvCell(r.source),
    escapeCsvCell(r.presetId ?? ''),
    escapeCsvCell(r.note ?? ''),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
}

export function buildCsvFilename(fieldName: string): string {
  const slug = fieldName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'field';
  const datePart = new Date().toISOString().slice(0, 10);
  return `soilsync-${slug}-${datePart}.csv`;
}
