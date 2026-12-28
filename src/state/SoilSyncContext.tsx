import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import { evaluateAlertRules } from '../domain/alertEngine';
import { stepSimulation } from '../domain/simulatorEngine';
import { loadAppState, saveAppState } from '../storage/storageService';
import type { Alert } from '../types/alert';
import type { Field } from '../types/field';
import type { SensorReading } from '../types/soil';
import type { AppAction, PersistedAppState } from '../types/state';
import { soilSyncReducer } from './SoilSyncReducer';

interface SoilSyncContextValue {
  state: PersistedAppState;
  dispatch: Dispatch<AppAction>;
  activeField: Field | null;
  activeFieldReadings: SensorReading[];
  activeFieldAlerts: Alert[];
  unacknowledgedAlertCount: number;
  storageWarning: string | null;
  dismissStorageWarning: () => void;
}

const SoilSyncContext = createContext<SoilSyncContextValue | null>(null);

export function SoilSyncProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => loadAppState());
  const [state, dispatch] = useReducer(soilSyncReducer, initial.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initial.warning
  );

  useEffect(() => {
    const err = saveAppState(state);
    if (err) {
      setStorageWarning(err);
    }
  }, [state]);

  const latestParamsRef = useRef(state.currentSimulatedParameters);
  const latestConfigRef = useRef(state.simulationConfig);
  const latestStateRef = useRef(state);
  latestParamsRef.current = state.currentSimulatedParameters;
  latestConfigRef.current = state.simulationConfig;
  latestStateRef.current = state;

  useEffect(() => {
    if (state.simulationConfig.status !== 'sampling') return;

    const timer = window.setInterval(() => {
      const nextParams = stepSimulation(
        latestParamsRef.current,
        latestConfigRef.current
      );
      dispatch({ type: 'SET_SIMULATED_PARAMS', parameters: nextParams });

      const currentState = latestStateRef.current;
      if (
        currentState.simulationConfig.evaluateAlertsOnLiveTick &&
        currentState.activeFieldId
      ) {
        const liveAlerts = evaluateAlertRules({
          fieldId: currentState.activeFieldId,
          readingId: null,
          parameters: nextParams,
          rules: currentState.alertRules,
          existingAlerts: currentState.alerts,
          enforceCooldown: true,
        });
        if (liveAlerts.length > 0) {
          dispatch({ type: 'APPEND_ALERTS', alerts: liveAlerts });
        }
      }
    }, state.simulationConfig.sampleIntervalMs);

    return () => window.clearInterval(timer);
  }, [state.simulationConfig.status, state.simulationConfig.sampleIntervalMs]);

  const activeField = useMemo(
    () => state.fields.find((f) => f.id === state.activeFieldId) ?? null,
    [state.fields, state.activeFieldId]
  );

  const activeFieldReadings = useMemo(() => {
    if (!state.activeFieldId) return [];
    return state.readings
      .filter((r) => r.fieldId === state.activeFieldId)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }, [state.readings, state.activeFieldId]);

  const activeFieldAlerts = useMemo(() => {
    if (!state.activeFieldId) return [];
    return state.alerts
      .filter((a) => a.fieldId === state.activeFieldId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.alerts, state.activeFieldId]);

  const unacknowledgedAlertCount = useMemo(
    () => state.alerts.filter((a) => !a.acknowledged).length,
    [state.alerts]
  );

  const value = useMemo<SoilSyncContextValue>(
    () => ({
      state,
      dispatch,
      activeField,
      activeFieldReadings,
      activeFieldAlerts,
      unacknowledgedAlertCount,
      storageWarning,
      dismissStorageWarning: () => setStorageWarning(null),
    }),
    [
      state,
      activeField,
      activeFieldReadings,
      activeFieldAlerts,
      unacknowledgedAlertCount,
      storageWarning,
    ]
  );

  return (
    <SoilSyncContext.Provider value={value}>
      {children}
    </SoilSyncContext.Provider>
  );
}

export function useSoilSync(): SoilSyncContextValue {
  const ctx = useContext(SoilSyncContext);
  if (!ctx) {
    throw new Error('useSoilSync must be used within a SoilSyncProvider');
  }
  return ctx;
}
