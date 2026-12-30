import { Activity, GitCompare, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PARAMETER_ORDER } from '../data/scientificMetadata';
import { analyzeSoilParameters } from '../domain/soilAnalyzer';
import { formatParameterValue } from '../domain/parameterBands';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { StatusPill } from '../components/soil/StatusPill';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { InteractiveSurface } from '../components/ui/InteractiveSurface';
import { useSoilSync } from '../state/SoilSyncContext';

export function AnalysisPage() {
  const { state, activeField, activeFieldReadings } = useSoilSync();
  const [sourceMode, setSourceMode] = useState<'live' | 'latest-saved'>('live');

  const latestSaved =
    activeFieldReadings.length > 0
      ? activeFieldReadings[activeFieldReadings.length - 1]
      : null;

  const effectiveParams =
    sourceMode === 'latest-saved' && latestSaved
      ? latestSaved.parameters
      : state.currentSimulatedParameters;

  const analysis = useMemo(
    () => analyzeSoilParameters(effectiveParams),
    [effectiveParams]
  );

  if (!activeField) {
    return (
      <EmptyState
        icon={Activity}
        title="No active field selected"
        description="Select or create a virtual field in Field Management to inspect soil analysis."
      />
    );
  }

  return (
    <div className="space-y-5">
      <Banner
        variant="warning"
        title="Educational & Diagnostic Limitations"
      >
        {analysis.disclaimer}
      </Banner>

      {/* Source Toggle & Summary */}
      <Card
        title={`Diagnostic Summary — ${activeField.name}`}
        subtitle={analysis.overallSummary}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ProvenanceBadge provenance="software-analysis" />
            <div className="inline-flex rounded-lg border border-border-subtle bg-surface-muted p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSourceMode('live')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  sourceMode === 'live'
                    ? 'bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Live Simulator
              </button>
              <button
                type="button"
                disabled={!latestSaved}
                onClick={() => setSourceMode('latest-saved')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors disabled:opacity-40 ${
                  sourceMode === 'latest-saved'
                    ? 'bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Latest Saved
              </button>
            </div>
          </div>
        }
      >
        <p className="text-xs text-text-secondary">
          Evaluating{' '}
          <strong className="text-text-primary">
            {sourceMode === 'latest-saved' && latestSaved
              ? `Saved reading from ${new Date(latestSaved.timestamp).toLocaleString()}`
              : 'Current Virtual Simulator output'}
          </strong>
          .
        </p>
      </Card>

      {/* Cross-Parameter Insights */}
      <Card
        title="Cross-Parameter Relationships"
        subtitle="Multi-variable interactions relevant to Dakshina Kannada lateritic soils"
        action={<ProvenanceBadge provenance="software-analysis" />}
      >
        {analysis.crossInsights.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg bg-surface-muted/50 px-3 py-3 text-xs text-text-secondary">
            <Info className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />
            <span>
              No combined cross-parameter stress patterns (such as acidity-induced P
              fixation or high-moisture leaching) are triggered for the current values.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {analysis.crossInsights.map((insight) => (
              <InteractiveSurface
                key={insight.id}
                className="rounded-xl border border-border-subtle bg-surface-muted/35 p-3.5"
              >
                <div className="relative z-[2] flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GitCompare className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-text-primary">
                      {insight.title}
                    </h3>
                  </div>
                  <Badge
                    variant={
                      insight.severity === 'critical'
                        ? 'critical'
                        : insight.severity === 'caution'
                          ? 'caution'
                          : 'info'
                    }
                  >
                    {insight.severity}
                  </Badge>
                </div>
                <p className="relative z-[2] mt-2 text-xs leading-relaxed text-text-secondary">
                  {insight.explanation}
                </p>
                <p className="relative z-[2] mt-2 rounded-md bg-surface px-2.5 py-1.5 font-mono text-[11px] text-text-muted">
                  Trigger: {insight.whyTriggered}
                </p>
              </InteractiveSurface>
            ))}
          </div>
        )}
      </Card>

      {/* Per-Parameter Detailed Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {PARAMETER_ORDER.map((key) => {
          const item = analysis.parameters[key];
          return (
            <Card
              key={key}
              title={item.label}
              subtitle={item.whatItRepresents}
              action={<StatusPill status={item.status} label={item.bandLabel} />}
            >
              <div className="space-y-3 text-xs">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-xl font-semibold text-text-primary tabular-nums">
                    {formatParameterValue(key, item.value)}
                  </span>
                  <span className="text-text-muted">{item.unit}</span>
                </div>

                <p className="leading-relaxed text-text-primary">
                  {item.interpretation}
                </p>

                <div>
                  <p className="font-semibold text-text-secondary">
                    Factors Affecting Interpretation:
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-text-secondary">
                    {item.influencingFactors.map((factor) => (
                      <li key={factor}>{factor}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-border-subtle bg-surface-muted/40 p-2.5 text-[11px] leading-relaxed text-text-secondary">
                  <strong className="text-text-primary">
                    Sensor &amp; Calibration Limitation:
                  </strong>{' '}
                  {item.limitations}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
