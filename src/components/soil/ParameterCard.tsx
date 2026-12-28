import { SCIENTIFIC_METADATA } from '../../data/scientificMetadata';
import {
  evaluateIllustrativeBand,
  formatParameterValue,
} from '../../domain/parameterBands';
import type { DataProvenance, ParameterKey } from '../../types/soil';
import { ProvenanceBadge } from './ProvenanceBadge';
import { StatusPill } from './StatusPill';

interface ParameterCardProps {
  parameterKey: ParameterKey;
  value: number;
  provenance?: DataProvenance;
}

export function ParameterCard({
  parameterKey,
  value,
  provenance = 'virtual-simulator',
}: ParameterCardProps) {
  const meta = SCIENTIFIC_METADATA[parameterKey];
  const band = evaluateIllustrativeBand(parameterKey, value);
  const pct = Math.min(
    100,
    Math.max(0, ((value - meta.min) / (meta.max - meta.min)) * 100)
  );

  return (
    <article className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface p-4 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            {meta.label}
          </h3>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold tracking-tight text-text-primary tabular-nums">
              {formatParameterValue(parameterKey, value)}
            </span>
            <span className="text-xs font-medium text-text-muted">
              {meta.unit}
            </span>
          </div>
        </div>
        <ProvenanceBadge provenance={provenance} />
      </div>

      <div className="mt-3 space-y-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${pct}%`,
              backgroundColor: meta.chartToken,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusPill status={band.status} label={band.bandLabel} />
          <span className="text-[10px] text-text-muted tabular-nums">
            {meta.min}–{meta.max} {meta.unit}
          </span>
        </div>
      </div>
    </article>
  );
}
