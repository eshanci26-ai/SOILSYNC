import { DEFAULT_ALERT_RULES } from '../data/defaultAlertRules';
import { clampSoilParameters } from '../data/scientificMetadata';
import { createInitialSeedState } from '../data/seedData';
import { MAX_ALERTS } from '../storage/storageKeys';
import { capReadingsPerField } from '../storage/validation';
import type { Field } from '../types/field';
import type { AppAction, PersistedAppState } from '../types/state';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function soilSyncReducer(
  state: PersistedAppState,
  action: AppAction
): PersistedAppState {
  switch (action.type) {
    case 'SELECT_FIELD': {
      const target = state.fields.find((f) => f.id === action.fieldId);
      if (!target) return state;
      return {
        ...state,
        activeFieldId: target.id,
        currentSimulatedParameters: { ...target.defaultParameters },
        simulationConfig: {
          ...state.simulationConfig,
          status: 'idle',
          activePresetId: null,
        },
      };
    }

    case 'CREATE_FIELD': {
      const now = new Date().toISOString();
      const newField: Field = {
        id: generateId('field'),
        name: action.draft.name.trim(),
        location: action.draft.location.trim(),
        soilType: action.draft.soilType.trim(),
        areaLabel: action.draft.areaLabel.trim(),
        description: action.draft.description.trim(),
        defaultParameters: clampSoilParameters(action.draft.defaultParameters),
        isDemoSeed: false,
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...state,
        fields: [...state.fields, newField],
        activeFieldId: newField.id,
        currentSimulatedParameters: { ...newField.defaultParameters },
        simulationConfig: {
          ...state.simulationConfig,
          status: 'idle',
          activePresetId: null,
        },
      };
    }

    case 'UPDATE_FIELD': {
      const now = new Date().toISOString();
      const fields = state.fields.map((f) =>
        f.id === action.fieldId
          ? {
              ...f,
              name: action.draft.name.trim(),
              location: action.draft.location.trim(),
              soilType: action.draft.soilType.trim(),
              areaLabel: action.draft.areaLabel.trim(),
              description: action.draft.description.trim(),
              defaultParameters: clampSoilParameters(action.draft.defaultParameters),
              updatedAt: now,
            }
          : f
      );
      return {
        ...state,
        fields,
      };
    }

    case 'DELETE_FIELD': {
      const remainingFields = state.fields.filter((f) => f.id !== action.fieldId);
      const remainingReadings = state.readings.filter(
        (r) => r.fieldId !== action.fieldId
      );
      const remainingAlerts = state.alerts.filter(
        (a) => a.fieldId !== action.fieldId
      );

      const nextActiveFieldId =
        state.activeFieldId === action.fieldId
          ? remainingFields[0]?.id ?? null
          : state.activeFieldId;

      const nextActiveField = remainingFields.find(
        (f) => f.id === nextActiveFieldId
      );

      return {
        ...state,
        fields: remainingFields,
        readings: remainingReadings,
        alerts: remainingAlerts,
        activeFieldId: nextActiveFieldId,
        currentSimulatedParameters: nextActiveField
          ? { ...nextActiveField.defaultParameters }
          : state.currentSimulatedParameters,
        simulationConfig:
          state.activeFieldId === action.fieldId
            ? { ...state.simulationConfig, status: 'idle' }
            : state.simulationConfig,
      };
    }

    case 'RESTORE_DEMO_FIELDS': {
      const seed = createInitialSeedState();
      const existingIds = new Set(state.fields.map((f) => f.id));
      const addedFields = seed.fields.filter((f) => !existingIds.has(f.id));
      const existingReadingIds = new Set(state.readings.map((r) => r.id));
      const addedReadings = seed.readings.filter(
        (r) => !existingReadingIds.has(r.id)
      );
      const mergedFields = [...state.fields, ...addedFields];
      const nextActiveId = state.activeFieldId ?? mergedFields[0]?.id ?? null;
      const nextActiveField = mergedFields.find((f) => f.id === nextActiveId);

      return {
        ...state,
        fields: mergedFields,
        readings: capReadingsPerField([...state.readings, ...addedReadings]),
        activeFieldId: nextActiveId,
        currentSimulatedParameters: nextActiveField
          ? { ...nextActiveField.defaultParameters }
          : state.currentSimulatedParameters,
      };
    }

    case 'SET_SIMULATED_PARAMS':
      return {
        ...state,
        currentSimulatedParameters: clampSoilParameters(action.parameters),
      };

    case 'APPLY_PRESET':
      return {
        ...state,
        currentSimulatedParameters: clampSoilParameters(action.parameters),
        simulationConfig: {
          ...state.simulationConfig,
          activePresetId: action.presetId,
          scenario: action.scenario ?? state.simulationConfig.scenario,
        },
      };

    case 'UPDATE_SIM_CONFIG':
      return {
        ...state,
        simulationConfig: {
          ...state.simulationConfig,
          ...action.patch,
        },
      };

    case 'SAVE_READING': {
      const nextReadings = capReadingsPerField([
        ...state.readings,
        action.reading,
      ]);
      const nextAlerts =
        action.newAlerts && action.newAlerts.length > 0
          ? [...state.alerts, ...action.newAlerts].slice(-MAX_ALERTS)
          : state.alerts;
      return {
        ...state,
        readings: nextReadings,
        alerts: nextAlerts,
      };
    }

    case 'APPEND_ALERTS': {
      if (action.alerts.length === 0) return state;
      return {
        ...state,
        alerts: [...state.alerts, ...action.alerts].slice(-MAX_ALERTS),
      };
    }

    case 'DELETE_READING':
      return {
        ...state,
        readings: state.readings.filter((r) => r.id !== action.readingId),
      };

    case 'ACKNOWLEDGE_ALERT': {
      const now = new Date().toISOString();
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.alertId
            ? { ...a, acknowledged: true, acknowledgedAt: now }
            : a
        ),
      };
    }

    case 'CLEAR_ACKNOWLEDGED_ALERTS':
      return {
        ...state,
        alerts: state.alerts.filter((a) => {
          if (!a.acknowledged) return true;
          if (action.fieldId && a.fieldId !== action.fieldId) return true;
          return false;
        }),
      };

    case 'UPDATE_ALERT_RULE':
      return {
        ...state,
        alertRules: state.alertRules.map((rule) =>
          rule.id === action.ruleId ? { ...rule, ...action.patch } : rule
        ),
      };

    case 'RESET_ALERT_RULES':
      return {
        ...state,
        alertRules: DEFAULT_ALERT_RULES.map((r) => ({ ...r })),
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.patch,
        },
      };

    default:
      return state;
  }
}
