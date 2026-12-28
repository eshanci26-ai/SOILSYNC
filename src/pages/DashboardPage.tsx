import {
  Activity,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Pause,
  Play,
  Save,
  Sliders,
} from 'lucide-react';
import { useState } from 'react';
import { PARAMETER_ORDER } from '../data/scientificMetadata';
import { createReadingSnapshot } from '../domain/simulatorEngine';
import { evaluateAlertRules } from '../domain/alertEngine';
import { TrendPreviewChart } from '../components/charts/TrendPreviewChart';
import { ParameterCard } from '../components/soil/ParameterCard';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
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
    <div className="space-y-5">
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

      {/* Field & Quick Simulator Control Bar */}
      <Card
        title={activeField.name}
        subtitle={`${activeField.location || 'Dakshina Kannada'} • ${activeField.soilType || 'Laterite Soil'}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ProvenanceBadge
              provenance={activeField.isDemoSeed ? 'demo-seed' : 'virtual-simulator'}
            />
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
              <span>Simulator</span>
            </Button>
          </div>
        }
      >
        <p className="text-xs leading-relaxed text-text-secondary">
          {activeField.description || 'Virtual soil monitoring plot.'}
        </p>
      </Card>

      {/* 6 Soil Parameter Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PARAMETER_ORDER.map((key) => (
          <ParameterCard
            key={key}
            parameterKey={key}
            value={state.currentSimulatedParameters[key]}
            provenance="virtual-simulator"
          />
        ))}
      </div>

      {/* Bottom Split: Recent Readings + Alerts & Trend Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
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
                    <th className="py-2 pr-3 font-medium">Timestamp</th>
                    <th className="px-2 py-2 font-medium">Moisture</th>
                    <th className="px-2 py-2 font-medium">pH</th>
                    <th className="px-2 py-2 font-medium">EC</th>
                    <th className="px-2 py-2 font-medium">N / P / K</th>
                    <th className="py-2 pl-2 font-medium">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {recentReadings.map((r) => (
                    <tr key={r.id} className="text-text-primary">
                      <td className="whitespace-nowrap py-2.5 pr-3 text-text-secondary tabular-nums">
                        {new Date(r.timestamp).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-2 py-2.5 font-mono tabular-nums">
                        {r.parameters.moisture.toFixed(1)}%
                      </td>
                      <td className="px-2 py-2.5 font-mono tabular-nums">
                        {r.parameters.ph.toFixed(2)}
                      </td>
                      <td className="px-2 py-2.5 font-mono tabular-nums">
                        {r.parameters.ec.toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-2.5 font-mono tabular-nums">
                        {r.parameters.n}/{r.parameters.p}/{r.parameters.k}
                      </td>
                      <td className="py-2.5 pl-2">
                        <ProvenanceBadge provenance={r.source === 'demo-seed' ? 'demo-seed' : 'virtual-simulator'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-4 lg:col-span-5">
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
              <div className="flex items-center gap-2.5 rounded-lg bg-surface-muted/50 px-3 py-3 text-xs text-text-secondary">
                <AlertTriangle className="h-4 w-4 text-text-muted" aria-hidden="true" />
                <span>
                  No active unacknowledged alerts for this field. Alert evaluation
                  on saved readings activates in Batch 4.
                </span>
              </div>
            ) : (
              <ul className="space-y-2">
                {unacknowledged.slice(0, 3).map((alert) => (
                  <li
                    key={alert.id}
                    className="rounded-lg border border-border-subtle bg-surface-muted/40 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-text-primary">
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
                  </li>
                ))}
              </ul>
            )}
          </Card>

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
            title="Diagnostics & Guidance"
            subtitle="Explore deeper interpretations"
          >
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('analysis')}
              >
                Soil Analysis
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('recommendations')}
              >
                Recommendations
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
