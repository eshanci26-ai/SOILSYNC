import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  PARAMETER_ORDER,
  SCIENTIFIC_METADATA,
} from '../../data/scientificMetadata';
import { formatParameterValue } from '../../domain/parameterBands';
import type { ParameterKey, SensorReading } from '../../types/soil';

interface TrendPreviewChartProps {
  readings: SensorReading[];
}

export function TrendPreviewChart({ readings }: TrendPreviewChartProps) {
  const [selectedParam, setSelectedParam] = useState<ParameterKey>('moisture');
  const meta = SCIENTIFIC_METADATA[selectedParam];

  const data = useMemo(
    () =>
      readings.slice(-15).map((r) => ({
        label: new Date(r.timestamp).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
        value: r.parameters[selectedParam],
      })),
    [readings, selectedParam]
  );

  if (data.length < 2) {
    return (
      <p className="py-6 text-center text-xs text-text-muted">
        Save at least 2 readings to view a historical trend preview.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {PARAMETER_ORDER.map((key) => {
          const item = SCIENTIFIC_METADATA[key];
          const active = key === selectedParam;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedParam(key)}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'border-accent bg-accent-soft text-accent-soft-text'
                  : 'border-border-subtle bg-surface-muted/40 text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              stroke="var(--chart-grid)"
            />
            <YAxis
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              stroke="var(--chart-grid)"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-surface-elevated)',
                borderColor: 'var(--border-subtle)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                fontSize: '12px',
              }}
              formatter={(value: number) => [
                `${formatParameterValue(selectedParam, value)} ${meta.unit}`,
                meta.label,
              ]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={meta.chartToken}
              strokeWidth={2}
              dot={{ r: 3, fill: meta.chartToken }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
