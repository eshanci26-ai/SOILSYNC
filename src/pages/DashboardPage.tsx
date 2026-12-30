import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Lightbulb,
  MapPin,
  Pause,
  Play,
  Save,
  Sliders,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { PARAMETER_ORDER } from '../data/scientificMetadata';
import { evaluateAlertRules } from '../domain/alertEngine';
import { evaluateIllustrativeBand } from '../domain/parameterBands';
import { createReadingSnapshot } from '../domain/simulatorEngine';
import { TrendPreviewChart } from '../components/charts/TrendPreviewChart';
import { ParameterCard } from '../components/soil/ParameterCard';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { InteractiveSurface } from '../components/ui/InteractiveSurface';
import { useSoilSync } from '../state/SoilSyncContext';
import type { AppView } from '../types/settings';

interface DashboardPageProps {
  onNavigate: (view: AppView) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const {
    state,
    dispatch,
    activeField,
    activeFieldReadings,
    activeFieldAlerts,
  } = useSoilSync();
  const [savedNotice, setSavedNotice] = useState(false);

  const optimalCount = useMemo(() => {
    return PARAMETER_ORDER.filter(
      (key) =>
        evaluateIllustrativeBand(key, state.currentSimulatedParameters[key])
          .status === 'optimal-band'
    ).length;
  }, [state.currentSimulatedParameters]);

  if (!activeField) {
    return (
      <EmptyState
        icon={MapPin}
        title="No virtual fields available"
        description="Create a virtual field or restore the Dakshina Kannada demonstration plots to view soil diagnostics."
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate('fields')}
          >
            Go to Field Management
          </Button>
        }
      />
    );
  }

  const isSampling = state.simulationConfig.status === 'sampling';
  const recentReadings = [...activeFieldReadings].reverse().slice(0, 5);
  const unacknowledged = activeFieldAlerts.filter((a) => !a.acknowledged);

  const handleToggleSampling = () => {
    dispatch({
      type: 'UPDATE_SIM_CONFIG',
      patch: { status: isSampling ? 'paused' : 'sampling' },
    });
  };

  const handleQuickSave = () => {
    const snapshot = createReadingSnapshot(
      activeField.id,
      state.currentSimulatedParameters,
      state.simulationConfig.activePresetId
    );
    const newAlerts = evaluateAlertRules({
      fieldId: activeField.id,
      readingId: snapshot.id,
      parameters: snapshot.parameters,
      rules: state.alertRules,
      existingAlerts: state.alerts,
      enforceCooldown: false,
      nowIso: snapshot.timestamp,
    });
    dispatch({ type: 'SAVE_READING', reading: snapshot, newAlerts });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="space-y-8">
      {state.settings.showDemoDisclaimerBanner && (
        <Banner
          variant="info"
          title="Educational Digital Simulation — No Physical Sensors Connected"
          action={
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                dispatch({
                  type: 'UPDATE_SETTINGS',
                  patch: { showDemoDisclaimerBanner: false },
                })
              }
            >
              Hide
            </Button>
          }
        >
          Readings below come from the browser-based virtual sensor simulator and
          demonstration datasets for Dakshina Kannada. Thresholds are illustrative
          and do not replace laboratory soil testing.
        </Banner>
      )}

      {/* Section 1: Hero Field Overview & Telemetry Summary */}
      <InteractiveSurface
        as="section"
        tilt={false}
        className="rounded-2xl border border-border-subtle bg-surface p-6 sm:p-7"
      >
        <div className="relative z-[2] flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <ProvenanceBadge
                provenance={
                  activeField.isDemoSeed ? 'demo-seed' : 'virtual-simulator'
                }
              />
              <span className="text-xs font-medium text-text-muted">
                {activeField.location || 'Dakshina Kannada'} •{' '}
                {activeField.soilType || 'Laterite Soil'}
                {activeField.areaLabel ? ` • ${activeField.areaLabel}` : ''}
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
              {activeField.name}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
              {activeField.description || 'Virtual soil monitoring plot.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleToggleSampling}
            >
              {isSampling ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause Sim</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Live Sim</span>
                </>
              )}
            </Button>
            <Button variant="primary" size="sm" onClick={handleQuickSave}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{savedNotice ? 'Saved!' : 'Save Snapshot'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('simulator')}
            >
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Simulator</span>
            </Button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="relative z-[2] mt-6 grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-3">
          <InteractiveSurface className="rounded-xl border border-border-subtle/60 bg-surface-muted/45 px-4 py-3.5">
            <span className="relative z-[2] text-xs font-medium text-text-muted">
              Parameters in Optimal Band
            </span>
            <p className="relative z-[2] mt-1 font-mono text-2xl font-semibold text-text-primary tabular-nums">
              {optimalCount} <span className="text-sm font-normal text-text-muted">/ 6</span>
            </p>
          </InteractiveSurface>
          <InteractiveSurface className="rounded-xl border border-border-subtle/60 bg-surface-muted/45 px-4 py-3.5">
            <span className="relative z-[2] text-xs font-medium text-text-muted">
              Saved Field Readings
            </span>
            <p className="relative z-[2] mt-1 font-mono text-2xl font-semibold text-text-primary tabular-nums">
              {activeFieldReadings.length}
            </p>
          </InteractiveSurface>
          <InteractiveSurface className="rounded-xl border border-border-subtle/60 bg-surface-muted/45 px-4 py-3.5">
            <span className="relative z-[2] text-xs font-medium text-text-muted">
              Active Unacknowledged Alerts
            </span>
            <p className="relative z-[2] mt-1 font-mono text-2xl font-semibold text-text-primary tabular-nums">
              {unacknowledged.length}
            </p>
          </InteractiveSurface>
        </div>
      </InteractiveSurface>

      {/* Section 2: Interactive Soil Parameter Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-text-primary sm:text-lg">
              Live Soil Parameters
            </h2>
            <p className="text-xs text-text-secondary">
              Simulated real-time probe channels with illustrative status bands
            </p>
          </div>
          <ProvenanceBadge provenance="virtual-simulator" />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {PARAMETER_ORDER.map((key) => (
            <ParameterCard
              key={key}
              parameterKey={key}
              value={state.currentSimulatedParameters[key]}
              provenance="virtual-simulator"
            />
          ))}
        </div>
      </section>

      {/* Section 3: Analytics, Recent Readings & Alerts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card
            title="Historical Trend Preview"
            subtitle={`Recent progression for ${activeField.name}`}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('history')}
              >
                <span>Full Analytics</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          >
            <TrendPreviewChart readings={activeFieldReadings} />
          </Card>

          <Card
            title="Recent Saved Readings"
            subtitle={`Latest ${recentReadings.length} records for ${activeField.name}`}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('history')}
              >
                <span>View History</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          >
            {recentReadings.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No saved readings yet"
                description="Adjust the Virtual Simulator and click Save Snapshot to record historical readings for this field."
                action={
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onNavigate('simulator')}
                  >
                    Open Simulator
                  </Button>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-text-muted">
                      <th className="py-2.5 pr-4 font-medium">Timestamp</th>
                      <th className="px-2.5 py-2.5 font-medium">Moisture</th>
                      <th className="px-2.5 py-2.5 font-medium">pH</th>
                      <th className="px-2.5 py-2.5 font-medium">EC</th>
                      <th className="px-2.5 py-2.5 font-medium">N / P / K</th>
                      <th className="py-2.5 pl-2.5 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {recentReadings.map((r) => (
                      <tr key={r.id} className="text-text-primary">
                        <td className="whitespace-nowrap py-3 pr-4 text-text-secondary tabular-nums">
                          {new Date(r.timestamp).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-2.5 py-3 font-mono tabular-nums">
                          {r.parameters.moisture.toFixed(1)}%
                        </td>
                        <td className="px-2.5 py-3 font-mono tabular-nums">
                          {r.parameters.ph.toFixed(2)}
                        </td>
                        <td className="px-2.5 py-3 font-mono tabular-nums">
                          {r.parameters.ec.toFixed(2)}
                        </td>
                        <td className="whitespace-nowrap px-2.5 py-3 font-mono tabular-nums">
                          {r.parameters.n}/{r.parameters.p}/{r.parameters.k}
                        </td>
                        <td className="py-3 pl-2.5">
                          <ProvenanceBadge
                            provenance={
                              r.source === 'demo-seed'
                                ? 'demo-seed'
                                : 'virtual-simulator'
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card
            title="Active Field Alerts"
            subtitle="Illustrative threshold notifications"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('alerts')}
              >
                <span>Manage Alerts</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            }
          >
            {unacknowledged.length === 0 ? (
              <div className="flex items-start gap-3 rounded-xl bg-surface-muted/50 p-4 text-xs leading-relaxed text-text-secondary">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--icon-accent)]"
                  aria-hidden="true"
                />
                <span>
                  No active unacknowledged alerts for this field. Save a reading
                  or adjust rules in Alerts to test threshold notifications.
                </span>
              </div>
            ) : (
              <ul className="space-y-3">
                {unacknowledged.slice(0, 4).map((alert) => (
                  <InteractiveSurface
                    as="li"
                    key={alert.id}
                    className="rounded-xl border border-border-subtle bg-surface-muted/40 p-3.5 text-xs"
                  >
                    <div className="relative z-[2] flex items-start justify-between gap-2">
                      <span className="font-semibold leading-snug text-text-primary">
                        {alert.message}
                      </span>
                      <Badge
                        variant={
                          alert.severity === 'critical' ? 'critical' : 'caution'
                        }
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                  </InteractiveSurface>
                ))}
              </ul>
            )}
          </Card>

          <Card
            title="Diagnostic Workflows"
            subtitle="Interpret readings, review guidance, or inspect proposed hardware"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onNavigate('analysis')}
                >
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Soil Analysis</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate('recommendations')}
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Recommendations</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate('device')}
                >
                  <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Device Info</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
