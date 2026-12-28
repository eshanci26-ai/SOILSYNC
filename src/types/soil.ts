export type ParameterKey = 'moisture' | 'ph' | 'ec' | 'n' | 'p' | 'k';

export type DataProvenance =
  | 'virtual-simulator'
  | 'demo-seed'
  | 'software-analysis'
  | 'proposed-hardware';

export interface SoilParameters {
  moisture: number; // % VWC (0 - 100)
  ph: number;       // pH units (3.5 - 9.0)
  ec: number;       // dS/m (0.00 - 4.00)
  n: number;        // mg/kg (0 - 300)
  p: number;        // mg/kg (0 - 150)
  k: number;        // mg/kg (0 - 350)
}

export interface SensorReading {
  id: string;
  fieldId: string;
  timestamp: string; // ISO-8601 UTC string
  parameters: SoilParameters;
  source: 'virtual-simulator' | 'demo-seed' | 'physical-device';
  presetId?: string | null;
  note?: string;
}
