import { SCIENTIFIC_METADATA } from '../data/scientificMetadata';
import type { Alert, AlertRule } from '../types/alert';
import type { SoilParameters } from '../types/soil';
import { formatParameterValue } from './parameterBands';

export interface EvaluateAlertsInput {
  fieldId: string;
  readingId: string | null;
  parameters: SoilParameters;
  rules: AlertRule[];
  existingAlerts: Alert[];
  enforceCooldown?: boolean;
  nowIso?: string;
}

function makeAlertId(ruleId: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `alert-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `alert-${ruleId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

export function evaluateAlertRules({
  fieldId,
  readingId,
  parameters,
  rules,
  existingAlerts,
  enforceCooldown = false,
  nowIso = new Date().toISOString(),
}: EvaluateAlertsInput): Alert[] {
  const nowMs = Date.parse(nowIso);
  const triggered: Alert[] = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;

    const observed = parameters[rule.parameter];
    const breached =
      rule.condition === 'below'
        ? observed < rule.threshold
        : observed > rule.threshold;

    if (!breached) continue;

    if (enforceCooldown && rule.cooldownMinutes > 0) {
      const cooldownMs = rule.cooldownMinutes * 60_000;
      const recentSameRule = existingAlerts.find(
        (a) =>
          a.fieldId === fieldId &&
          a.ruleId === rule.id &&
          nowMs - Date.parse(a.createdAt) < cooldownMs
      );
      if (recentSameRule) continue;
    }

    const meta = SCIENTIFIC_METADATA[rule.parameter];
    const formattedVal = formatParameterValue(rule.parameter, observed);
    const comparatorText = rule.condition === 'below' ? '<' : '>';

    triggered.push({
      id: makeAlertId(rule.id),
      fieldId,
      readingId,
      ruleId: rule.id,
      parameter: rule.parameter,
      observedValue: observed,
      threshold: rule.threshold,
      condition: rule.condition,
      severity: rule.severity,
      message: `${rule.label}: ${formattedVal} ${meta.unit} (${comparatorText} ${rule.threshold} ${meta.unit})`,
      explanation:
        rule.explanationTemplate ||
        `Simulated ${meta.label} (${formattedVal} ${meta.unit}) crossed the illustrative ${rule.condition} threshold of ${rule.threshold} ${meta.unit}.`,
      createdAt: nowIso,
      acknowledged: false,
      acknowledgedAt: null,
      provenance: 'simulated-alert',
    });
  }

  return triggered;
}
