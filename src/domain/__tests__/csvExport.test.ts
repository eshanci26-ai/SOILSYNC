import { describe, expect, it } from 'vitest';
import {
  buildCsvFilename,
  escapeCsvCell,
  serializeReadingsToCsv,
} from '../csvExport';
import type { SensorReading } from '../../types/soil';

describe('csvExport', () => {
  it('escapes commas, quotes, and formula-injection prefixes safely', () => {
    expect(escapeCsvCell('Bantwal, Plot A')).toBe('"Bantwal, Plot A"');
    expect(escapeCsvCell('Quote "test"')).toBe('"Quote ""test"""');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('+cmd|calc')).toBe("'+cmd|calc");
    expect(escapeCsvCell('@evil')).toBe("'@evil");
  });

  it('serializes readings with explicit units and provenance', () => {
    const readings: SensorReading[] = [
      {
        id: 'r1',
        fieldId: 'f1',
        timestamp: '2026-12-28T08:00:00.000Z',
        parameters: { moisture: 45.5, ph: 5.1, ec: 0.35, n: 55, p: 16, k: 72 },
        source: 'virtual-simulator',
        presetId: 'acidic-laterite-monsoon',
        note: 'Post-rain, check',
      },
    ];

    const csv = serializeReadingsToCsv('Bantwal Plot', readings);
    const lines = csv.split('\r\n');

    expect(lines.length).toBe(2);
    expect(lines[0]).toContain('Moisture (% VWC)');
    expect(lines[0]).toContain('EC (dS/m)');
    expect(lines[1]).toContain('45.5');
    expect(lines[1]).toContain('virtual-simulator');
    expect(lines[1]).toContain('"Post-rain, check"');
  });

  it('builds a clean slugged filename', () => {
    const filename = buildCsvFilename('Laterite Areca Plot — Bantwal');
    expect(filename).toMatch(/^soilsync-laterite-areca-plot-bantwal-\d{4}-\d{2}-\d{2}\.csv$/);
  });
});
