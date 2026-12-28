import type { Alert, AlertRule } from './alert';
import type { Field, FieldDraft } from './field';
import type { ApplicationSettings } from './settings';
import type { SimulationConfiguration } from './simulation';
import type { SensorReading, SoilParameters } from './soil';

export interface PersistedAppState {
  schemaVersion: number;
  activeFieldId: string | null;
  fields: Field[];
  readings: SensorReading[];
  alerts: Alert[];
  alertRules: AlertRule[];
  simulationConfig: SimulationConfiguration;
  currentSimulatedParameters: SoilParameters;
  settings: ApplicationSettings;
}

export type AppAction =
  | { type: 'SELECT_FIELD'; fieldId: string }
  | { type: 'CREATE_FIELD'; draft: FieldDraft }
  | { type: 'UPDATE_FIELD'; fieldId: string; draft: FieldDraft }
  | { type: 'DELETE_FIELD'; fieldId: string }
  | { type: 'RESTORE_DEMO_FIELDS' }
  | { type: 'SET_SIMULATED_PARAMS'; parameters: SoilParameters }
  | { type: 'APPLY_PRESET'; presetId: string; parameters: SoilParameters; scenario?: SimulationConfiguration['scenario'] }
  | { type: 'UPDATE_SIM_CONFIG'; patch: Partial<SimulationConfiguration> }
  | { type: 'SAVE_READING'; reading: SensorReading; newAlerts?: Alert[] }
  | { type: 'APPEND_ALERTS'; alerts: Alert[] }
  | { type: 'DELETE_READING'; readingId: string }
  | { type: 'ACKNOWLEDGE_ALERT'; alertId: string }
  | { type: 'CLEAR_ACKNOWLEDGED_ALERTS'; fieldId?: string }
  | { type: 'UPDATE_ALERT_RULE'; ruleId: string; patch: Partial<AlertRule> }
  | { type: 'RESET_ALERT_RULES' }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<ApplicationSettings> };
