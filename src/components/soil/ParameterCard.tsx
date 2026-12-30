import {
  Droplets,
  Flame,
  FlaskConical,
  Leaf,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { SCIENTIFIC_METADATA } from '../../data/scientificMetadata';
import {
  evaluateIllustrativeBand,
  formatParameterValue,
} from '../../domain/parameterBands';
import { useInteractiveSurface } from '../../hooks/useInteractiveSurface';
import type { DataProvenance, ParameterKey } from '../../types/soil';
import { ProvenanceBadge } from './ProvenanceBadge';
import { StatusPill } from './StatusPill';

interface ParameterCardProps {
  parameterKey: ParameterKey;
  value: number;
  provenance?: DataProvenance;
}

const PARAMETER_ICONS: Record<ParameterKey, LucideIcon> = {
  moisture: Droplets,
  ph: FlaskConical,
  ec: Zap,
  n: Leaf,
  p: Flame,
  k: Sparkles,
};

export function ParameterCard({
  parameterKey,
  value,
  provenance = 'virtual-simulator',
}: ParameterCardProps) {
  const meta = SCIENTIFIC_METADATA[parameterKey];
  const band = evaluateIllustrativeBand(parameterKey, value);
  const Icon = PARAMETER_ICONS[parameterKey];

  const pct = Math.min(
    100,
    Math.max(0, ((value - meta.min) / (meta.max - meta.min)) * 100)
  );

  const { ref, pointerProps } = useInteractiveSurface<HTMLElement>({
    tilt: true,
    liftPx: 3,
    maxTiltDeg: 3,
  });

  return (
    <article
      ref={ref}
      {...pointerProps}
      className="interactive-surface group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 will-change-transform"
    >
      <div className="relative z-[2] flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted/75 text-[var(--icon-accent)] transition-colors group-hover:border-border-strong">
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              {meta.label}
            </h3>
            <p className="mt-0.5 text-[11px] text-text-muted">
              {meta.illustrativeOptimalSummary.replace(' (illustrative demo band)', '')}
            </p>
          </div>
        </div>

        <ProvenanceBadge provenance={provenance} />
      </div>

      <div className="relative z-[2] mt-5 flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tracking-tight text-text-primary tabular-nums">
          {formatParameterValue(parameterKey, value)}
        </span>
        <span className="text-xs font-medium text-text-muted">{meta.unit}</span>
      </div>

      <div className="relative z-[2] mt-5 space-y-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full transition-[width] duration-200 ease-out"
            style={{
              width: `${pct}%`,
              backgroundColor: meta.chartToken,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusPill status={band.status} label={band.bandLabel} />
          <span className="font-mono text-[11px] text-text-muted tabular-nums">
            {meta.min}–{meta.max} {meta.unit}
          </span>
        </div>
      </div>
    </article>
  );
}
