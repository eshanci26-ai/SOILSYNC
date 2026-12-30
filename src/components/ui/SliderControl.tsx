import { useId } from 'react';
import { useInteractiveSurface } from '../../hooks/useInteractiveSurface';

interface SliderControlProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals: number;
  accentColor?: string;
  onChange: (value: number) => void;
}

export function SliderControl({
  label,
  unit,
  value,
  min,
  max,
  step,
  decimals,
  accentColor = 'var(--accent-primary)',
  onChange,
}: SliderControlProps) {
  const id = useId();
  const { ref, pointerProps } = useInteractiveSurface<HTMLDivElement>({
    tilt: true,
    liftPx: 2,
    maxTiltDeg: 2,
  });

  return (
    <div
      ref={ref}
      {...pointerProps}
      className="interactive-surface space-y-2 rounded-xl border border-border-subtle bg-surface-muted/35 p-3.5"
    >
      <div className="relative z-[2] flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-text-primary">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            aria-label={`${label} numeric value`}
            value={Number(value.toFixed(decimals))}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const parsed = Number(e.target.value);
              if (Number.isFinite(parsed)) {
                onChange(parsed);
              }
            }}
            className="w-20 rounded-md border border-border-subtle bg-surface px-2 py-1 text-right font-mono text-xs font-semibold text-text-primary tabular-nums focus-visible:outline-2 focus-visible:outline-accent"
          />
          <span className="min-w-[44px] text-[11px] font-medium text-text-muted">
            {unit}
          </span>
        </div>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ accentColor }}
        className="relative z-[2] h-2 w-full cursor-pointer rounded-lg bg-surface-muted"
      />

      <div className="relative z-[2] flex justify-between text-[10px] text-text-muted tabular-nums">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  );
}
