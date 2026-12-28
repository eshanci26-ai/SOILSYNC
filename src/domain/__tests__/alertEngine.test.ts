import { describe, expect, it } from 'vitest';
import { DEFAULT_ALERT_RULES } from '../../data/defaultAlertRules';
import { evaluateAlertRules } from '../alertEngine';
import type { SoilParameters } from '../../types/soil';

const CRITICAL_PARAMS: SoilParameters = {
  moisture: 14,
  ph: 4.6,
  ec: 2.4,
  n: 30,
  p: 10,
  k: 45,
};

describe('alertEngine', () => {
  it('triggers matching enabled rules and skips disabled rules', () => {
    const rules = DEFAULT_ALERT_RULES.map((r) =>
      r.id === 'rule-ec-high' ? { ...r, enabled: false } : r
    );

    const alerts = evaluateAlertRules({
      fieldId: 'field-1',
      readingId: 'r-1',
      parameters: CRITICAL_PARAMS,
      rules,
      existingAlerts: [],
    });

    expect(alerts.some((a) => a.ruleId === 'rule-ph-acidic')).toBe(true);
    expect(alerts.some((a) => a.ruleId === 'rule-moisture-low')).toBe(true);
    expect(alerts.some((a) => a.ruleId === 'rule-ec-high')).toBe(false);
    expect(alerts.every((a) => a.provenance === 'simulated-alert')).toBe(true);
  });

  it('enforces cooldown when enforceCooldown is true', () => {
    const now = '2026-12-28T10:10:00.000Z';
    const firstBatch = evaluateAlertRules({
      fieldId: 'field-1',
      readingId: null,
      parameters: CRITICAL_PARAMS,
      rules: DEFAULT_ALERT_RULES,
      existingAlerts: [],
      enforceCooldown: true,
      nowIso: '2026-12-28T10:05:00.000Z',
    });

    expect(firstBatch.length).toBeGreaterThan(0);

    const secondBatch = evaluateAlertRules({
      fieldId: 'field-1',
      readingId: null,
      parameters: CRITICAL_PARAMS,
      rules: DEFAULT_ALERT_RULES,
      existingAlerts: firstBatch,
      enforceCooldown: true,
      nowIso: now,
    });

    expect(secondBatch.length).toBe(0);
  });
});
