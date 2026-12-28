import type { SoilParameters } from './soil';

export interface Field {
  id: string;
  name: string;
  location: string;
  soilType: string;
  areaLabel: string;
  description: string;
  defaultParameters: SoilParameters;
  isDemoSeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FieldDraft = Omit<Field, 'id' | 'isDemoSeed' | 'createdAt' | 'updatedAt'>;
