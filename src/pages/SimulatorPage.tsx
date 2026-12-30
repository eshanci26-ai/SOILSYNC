import {
  Check,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Save,
  Sliders,
} from 'lucide-react';
import { useState } from 'react';
import {
  PARAMETER_ORDER,
  SCIENTIFIC_METADATA,
} from '../data/scientificMetadata';
import { SOIL_PRESETS } from '../data/soilPresets';
import { createReadingSnapshot } from '../domain/simulatorEngine';
import { evaluateAlertRules } from '../domain/alertEngine';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { StatusPill } from '../components/soil/StatusPill';
import { evaluateIllustrativeBand } from '../domain/parameterBands';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { InteractiveSurface } from '../components/ui/InteractiveSurface';
import { Select } from '../components/ui/Select';
import { SliderControl } from '../components/ui/SliderControl';
import { useSoilSync } from '../state/SoilSyncContext';
import type { SimulationScenario } from '../types/simulation';
import type { ParameterKey } from '../types/soil';

export function SimulatorPage() {
  const { state, dispatch, activeField } = useSoilSync();
  const [note, setNote] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const { simulationConfig, currentSimulatedParameters } = state;
  const isSampling = simulationConfig.status === 'sampling';

  if (!activeField) {
    return (
      <EmptyState
        icon={Sliders}
        title="No active field selected"
        description="Create or restore a virtual field in Field Management before running the sensor simulator."
      />
    );
  }

  const handleParamChange = (key: ParameterKey, value: number) => {
    dispatch({
      type: 'SET_SIMULATED_PARAMS',
      parameters: {
        ...currentSimulatedParameters,
        [key]: value,
      },
    });
  };

  const handleToggleSampling = () => {
    dispatch({
      type: 'UPDATE_SIM_CONFIG',
      patch: {
        status: isSampling ? 'paused' : 'sampling',
        deviceHealth: isSampling
          ? 'connected-sim'
          : simulationConfig.noiseEnabled
            ? 'connected-sim'
            : 'connected-sim',
      },
    });
  };

  const handleReset = () => {
    const activePreset = SOIL_PRESETS.find(
      (p) => p.id === simulationConfig.activePresetId
    );
    const resetTarget = activePreset
      ? activePreset.parameters
      : activeField.defaultParameters;

    dispatch({
      type: 'UPDATE_SIM_CONFIG',
      patch: { status: 'idle', deviceHealth: 'calibrating-sim' },
    });
    dispatch({ type: 'SET_SIMULATED_PARAMS', parameters: resetTarget });

    window.setTimeout(() => {
      dispatch({
        type: 'UPDATE_SIM_CONFIG',
        patch: { deviceHealth: 'connected-sim' },
      });
    }, 600);
  };

  const handleSaveReading = () => {
    const reading = createReadingSnapshot(
      activeField.id,
      currentSimulatedParameters,
      simulationConfig.activePresetId,
      note
    );
    const newAlerts = evaluateAlertRules({
      fieldId: activeField.id,
      readingId: reading.id,
      parameters: reading.parameters,
      rules: state.alertRules,
      existingAlerts: state.alerts,
      enforceCooldown: false,
      nowIso: reading.timestamp,
    });
    dispatch({ type: 'SAVE_READING', reading, newAlerts });
    setNote('');
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-5">
      <Banner
        variant="info"
        title="Virtual Sensor Simulator — Software Simulation Only"
      >
        Controls below adjust virtual soil probe outputs in real time for{' '}
        <strong>{activeField.name}</strong>. No physical hardware is connected;
        values are educational simulations.
      </Banner>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: 6 interactive parameter controls */}
        <div className="space-y-4 lg:col-span-8">
          <Card
            title="Virtual Probe Channels"
            subtitle="Adjust sliders or type exact values. Live updates reflect immediately on the Dashboard."
            action={<ProvenanceBadge provenance="virtual-simulator" />}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PARAMETER_ORDER.map((key) => {
                const meta = SCIENTIFIC_METADATA[key];
                const value = currentSimulatedParameters[key];
                const band = evaluateIllustrativeBand(key, value);
                return (
                  <div key={key} className="space-y-1.5">
                    <SliderControl
                      label={meta.label}
                      unit={meta.unit}
                      value={value}
                      min={meta.min}
                      max={meta.max}
                      step={meta.step}
                      decimals={meta.decimals}
                      accentColor={meta.chartToken}
                      onChange={(val) => handleParamChange(key, val)}
                    />
                    <div className="flex items-center justify-between px-1">
                      <StatusPill status={band.status} label={band.bandLabel} />
                      <span className="text-[10px] text-text-muted">
                        {meta.illustrativeOptimalSummary}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card
            title="Dakshina Kannada & Reference Soil Presets"
            subtitle="Load realistic regional demonstration profiles into the virtual probe."
            action={<ProvenanceBadge provenance="demo-seed" />}
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SOIL_PRESETS.map((preset) => {
                const isSelected = simulationConfig.activePresetId === preset.id;
                return (
                  <InteractiveSurface
                    key={preset.id}
                    className={`rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent-soft/60'
                        : 'border-border-subtle bg-surface-muted/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'APPLY_PRESET',
                          presetId: preset.id,
                          parameters: preset.parameters,
                          scenario: preset.suggestedScenario,
                        })
                      }
                      className="relative z-[2] w-full p-3 text-left focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-text-primary">
                          {preset.name}
                        </p>
                        {isSelected && <Badge variant="optimal">Loaded</Badge>}
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-accent">
                        {preset.regionContext}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
                        {preset.description}
                      </p>
                    </button>
                  </InteractiveSurface>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right: Simulation transport & snapshot saving */}
        <div className="space-y-4 lg:col-span-4">
          <Card
            title="Simulation Engine"
            subtitle="Virtual sampling loop and drift behavior"
            action={
              <Badge variant={isSampling ? 'optimal' : 'neutral'}>
                <Radio className="h-3 w-3 text-[var(--icon-accent)]" aria-hidden="true" />
                <span>
                  {simulationConfig.deviceHealth === 'calibrating-sim'
                    ? 'Calibrating (Sim)'
                    : isSampling
                      ? 'Sampling (Sim)'
                      : 'Standby (Sim)'}
                </span>
              </Badge>
            }
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={isSampling ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleToggleSampling}
                  className="flex-1"
                >
                  {isSampling ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Sampling</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start Live Sampling</span>
                    </>
                  )}
                </Button>
                <Button variant="secondary" size="sm" onClick={handleReset}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </Button>
              </div>

              <Select
                id="sim-scenario"
                label="Environmental Drift Scenario"
                value={simulationConfig.scenario}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SIM_CONFIG',
                    patch: { scenario: e.target.value as SimulationScenario },
                  })
                }
                options={[
                  { value: 'steady', label: 'Steady State (Noise Only)' },
                  {
                    value: 'monsoon-leaching',
                    label: 'Monsoon Leaching (+Moisture, -pH/N/K)',
                  },
                  {
                    value: 'dry-evaporation',
                    label: 'Dry Evaporation (-Moisture, +EC)',
                  },
                ]}
                helperText="Applied once per 2-second sampling tick when Live Sampling is active."
              />

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border-subtle bg-surface-muted/40 px-3 py-2.5">
                <div>
                  <span className="block text-xs font-medium text-text-primary">
                    Simulated Sensor Noise
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    Adds bounded ADC/probe jitter on each tick
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={simulationConfig.noiseEnabled}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_SIM_CONFIG',
                      patch: { noiseEnabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          </Card>

          <Card
            title="Save Reading Snapshot"
            subtitle={`Record current simulated values to "${activeField.name}"`}
          >
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="reading-note"
                  className="mb-1 block text-xs font-medium text-text-secondary"
                >
                  Optional Observation Note
                </label>
                <input
                  id="reading-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Post-rain laterite test"
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-accent"
                />
              </div>

              <Button
                variant="primary"
                className="w-full"
                onClick={handleSaveReading}
              >
                {savedToast ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Saved to Field History</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save Reading</span>
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
