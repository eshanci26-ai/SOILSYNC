import type { SoilParameters } from './soil';

export type SimulationStatus = 'idle' | 'sampling' | 'paused';
export type SimulationScenario = 'steady' | 'monsoon-leaching' | 'dry-evaporation';
export type SimulatedDeviceHealth =
  | 'connected-sim'
  | 'calibrating-sim'
  | 'noise-warning-sim';

export interface SimulationConfiguration {
  status: SimulationStatus;
  sampleIntervalMs: number;
  noiseEnabled: boolean;
  scenario: SimulationScenario;
  activePresetId: string | null;
  deviceHealth: SimulatedDeviceHealth;
  evaluateAlertsOnLiveTick: boolean;
}

export interface SoilPreset {
  id: string;
  name: string;
  regionContext: string;
  description: string;
  parameters: SoilParameters;
  suggestedScenario: SimulationScenario;
}
