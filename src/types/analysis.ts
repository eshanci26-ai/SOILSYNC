import type { ParameterKey } from './soil';

export type ParameterStatus = 'optimal-band' | 'caution' | 'critical';

export interface ParameterAnalysis {
  key: ParameterKey;
  label: string;
  value: number;
  unit: string;
  status: ParameterStatus;
  bandLabel: string;
  whatItRepresents: string;
  interpretation: string;
  influencingFactors: string[];
  limitations: string;
}

export interface CrossParameterInsight {
  id: string;
  title: string;
  severity: 'info' | 'caution' | 'critical';
  involvedParameters: ParameterKey[];
  explanation: string;
  whyTriggered: string;
}

export interface SoilAnalysisResult {
  evaluatedAt: string;
  parameters: Record<ParameterKey, ParameterAnalysis>;
  crossInsights: CrossParameterInsight[];
  overallSummary: string;
  disclaimer: string;
}
