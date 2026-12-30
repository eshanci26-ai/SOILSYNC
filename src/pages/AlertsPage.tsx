import { Bell, CheckCheck, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SCIENTIFIC_METADATA } from '../data/scientificMetadata';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useSoilSync } from '../state/SoilSyncContext';
import type { AlertSeverity } from '../types/alert';

const SEVERITY_VARIANT: Record<AlertSeverity, BadgeVariant> = {
  info: 'info',
  warning: 'caution',
  critical: 'critical',
};

export function AlertsPage() {
  const { state, dispatch, activeField, activeFieldAlerts } = useSoilSync();
  const [tab, setTab] = useState<'history' | 'rules'>('history');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'acknowledged'>('all');

  const filteredAlerts = activeFieldAlerts.filter((a) => {
    if (statusFilter === 'active') return !a.acknowledged;
    if (statusFilter === 'acknowledged') return a.acknowledged;
    return true;
  });

  return (
    <div className="space-y-5">
      <Banner
        variant="warning"
        title="Illustrative Threshold Alerts — Simulation Only"
      >
        Alert rules use editable illustrative thresholds. They notify you when
        saved readings (or optional live-sampling ticks) cross configured bounds,
        and must be validated against local laboratory standards before field use.
      </Banner>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-border-subtle bg-surface-muted p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              tab === 'history'
                ? 'bg-surface text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Alert History ({activeFieldAlerts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('rules')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
              tab === 'rules'
                ? 'bg-surface text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Threshold Rules ({state.alertRules.length})
          </button>
        </div>

        {tab === 'history' && activeField && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter alerts by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as typeof statusFilter)
              }
              className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="acknowledged">Acknowledged</option>
            </select>

            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                dispatch({
                  type: 'CLEAR_ACKNOWLEDGED_ALERTS',
                  fieldId: activeField.id,
                })
              }
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Acknowledged</span>
            </Button>
          </div>
        )}

        {tab === 'rules' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => dispatch({ type: 'RESET_ALERT_RULES' })}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default Rules</span>
          </Button>
        )}
      </div>

      {tab === 'history' ? (
        !activeField ? (
          <EmptyState
            icon={Bell}
            title="No active field selected"
            description="Select a virtual field to view its alert history."
          />
        ) : filteredAlerts.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No matching alerts"
            description="Save a reading in the Virtual Simulator that crosses an enabled threshold rule to generate a simulated alert."
          />
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert) => (
              <Card
                key={alert.id}
                title={alert.message}
                subtitle={`${new Date(alert.createdAt).toLocaleString()} • Simulated Alert`}
                action={
                  <div className="flex items-center gap-2">
                    <Badge variant={SEVERITY_VARIANT[alert.severity]}>
                      {alert.severity}
                    </Badge>
                    {alert.acknowledged ? (
                      <Badge variant="neutral">Acknowledged</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          dispatch({ type: 'ACKNOWLEDGE_ALERT', alertId: alert.id })
                        }
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Acknowledge</span>
                      </Button>
                    )}
                  </div>
                }
              >
                <p className="text-xs leading-relaxed text-text-secondary">
                  {alert.explanation}
                </p>
              </Card>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <Card
            title="Live Sampling Alert Evaluation"
            subtitle="Control whether live simulator ticks can also trigger alerts (with cooldown protection)."
            action={<Bell className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />}
          >
            <label className="flex cursor-pointer items-center justify-between text-xs">
              <span className="text-text-secondary">
                Evaluate alert rules automatically during Live Sampling ticks
                (15-minute per-rule cooldown applies)
              </span>
              <input
                type="checkbox"
                checked={state.simulationConfig.evaluateAlertsOnLiveTick}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SIM_CONFIG',
                    patch: { evaluateAlertsOnLiveTick: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
            </label>
          </Card>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.alertRules.map((rule) => {
              const meta = SCIENTIFIC_METADATA[rule.parameter];
              return (
                <Card
                  key={rule.id}
                  title={rule.label}
                  subtitle={`${meta.label} (${rule.condition} threshold)`}
                  action={
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_ALERT_RULE',
                            ruleId: rule.id,
                            patch: { enabled: e.target.checked },
                          })
                        }
                        className="h-4 w-4 accent-[var(--accent-primary)]"
                      />
                      <span>{rule.enabled ? 'Enabled' : 'Disabled'}</span>
                    </label>
                  }
                >
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label
                        htmlFor={`rule-threshold-${rule.id}`}
                        className="mb-1 block text-text-secondary"
                      >
                        Threshold ({meta.unit})
                      </label>
                      <input
                        id={`rule-threshold-${rule.id}`}
                        type="number"
                        step={meta.step}
                        min={meta.min}
                        max={meta.max}
                        value={rule.threshold}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (Number.isFinite(val)) {
                            dispatch({
                              type: 'UPDATE_ALERT_RULE',
                              ruleId: rule.id,
                              patch: { threshold: val },
                            });
                          }
                        }}
                        className="w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs text-text-primary tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`rule-severity-${rule.id}`}
                        className="mb-1 block text-text-secondary"
                      >
                        Severity
                      </label>
                      <select
                        id={`rule-severity-${rule.id}`}
                        value={rule.severity}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_ALERT_RULE',
                            ruleId: rule.id,
                            patch: {
                              severity: e.target.value as AlertSeverity,
                            },
                          })
                        }
                        className="w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-text-primary"
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] text-text-muted">
                    Illustrative Demo Threshold — validate against local lab standards.
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
