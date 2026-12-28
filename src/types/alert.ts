import type { ParameterKey } from './soil';

export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertCondition = 'below' | 'above';

export interface AlertRule {
  id: string;
  parameter: ParameterKey;
  condition: AlertCondition;
  threshold: number;
  severity: AlertSeverity;
  enabled: boolean;
  cooldownMinutes: number;
  label: string;
  explanationTemplate: string;
  isIllustrativeDefault: boolean;
}

export interface Alert {
  id: string;
  fieldId: string;
  readingId: string | null;
  ruleId: string;
  parameter: ParameterKey;
  observedValue: number;
  threshold: number;
  condition: AlertCondition;
  severity: AlertSeverity;
  message: string;
  explanation: string;
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt: string | null;
  provenance: 'simulated-alert';
}
