import { useMemo } from 'react';
import {
  CartesianGrid,
  Legend,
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

interface HistoryTrendChartProps {
  readings: SensorReading[];
  visibleParameters: ParameterKey[];
  normalizedMode: boolean;
}

export function HistoryTrendChart({
  readings,
  visibleParameters,
  normalizedMode,
}: HistoryTrendChartProps) {
  const chartData = useMemo(() => {
    return readings.map((r) => {
      const point: Record<string, string | number> = {
        id: r.id,
        label: new Date(r.timestamp).toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      for (const key of PARAMETER_ORDER) {
        const meta = SCIENTIFIC_METADATA[key];
        const rawVal = r.parameters[key];
        point[`raw_${key}`] = rawVal;
        point[key] = normalizedMode
          ? Number((((rawVal - meta.min) / (meta.max - meta.min)) * 100).toFixed(1))
          : rawVal;
      }
      return point;
    });
  }, [readings, normalizedMode]);

  if (readings.length === 0) {
    return (
      <p className="py-10 text-center text-xs text-text-muted">
        No readings match the current date filter.
      </p>
    );
  }

  if (visibleParameters.length === 0) {
    return (
      <p className="py-10 text-center text-xs text-text-muted">
        Select at least one parameter above to plot trends.
      </p>
    );
  }

  const singleParam =
    visibleParameters.length === 1 ? visibleParameters[0] : null;

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
        >
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
            stroke="var(--chart-grid)"
          />
          <YAxis
            tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
            stroke="var(--chart-grid)"
            domain={normalizedMode ? [0, 100] : ['auto', 'auto']}
            unit={
              normalizedMode
                ? '%'
                : singleParam
                  ? ` ${SCIENTIFIC_METADATA[singleParam].unit}`
                  : ''
            }
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface-elevated)',
              borderColor: 'var(--border-subtle)',
              borderRadius: '10px',
              color: 'var(--text-primary)',
              fontSize: '12px',
            }}
            formatter={(_value, name, props) => {
              const key = name as ParameterKey;
              const meta = SCIENTIFIC_METADATA[key];
              const raw = props?.payload?.[`raw_${key}`];
              if (typeof raw === 'number' && meta) {
                return [
                  `${formatParameterValue(key, raw)} ${meta.unit}`,
                  meta.label,
                ];
              }
              return [String(_value), String(name)];
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          {visibleParameters.map((key) => {
            const meta = SCIENTIFIC_METADATA[key];
            return (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                name={key}
                stroke={meta.chartToken}
                strokeWidth={2}
                dot={{ r: 3, fill: meta.chartToken }}
                activeDot={{ r: 5 }}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
