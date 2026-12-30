import { Download, GitCompare, History as HistoryIcon, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  PARAMETER_ORDER,
  SCIENTIFIC_METADATA,
} from '../data/scientificMetadata';
import {
  buildCsvFilename,
  serializeReadingsToCsv,
} from '../domain/csvExport';
import { formatParameterValue } from '../domain/parameterBands';
import { HistoryTrendChart } from '../components/charts/HistoryTrendChart';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useSoilSync } from '../state/SoilSyncContext';
import type { ParameterKey, SensorReading } from '../types/soil';

type DatePreset = '7d' | '30d' | 'all' | 'custom';

export function HistoryPage() {
  const { dispatch, activeField, activeFieldReadings } = useSoilSync();

  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [visibleParams, setVisibleParams] = useState<ParameterKey[]>([
    'moisture',
    'ph',
    'n',
  ]);
  const [normalizedMode, setNormalizedMode] = useState(true);
  const [compareAId, setCompareAId] = useState<string>('');
  const [compareBId, setCompareBId] = useState<string>('');
  const [deletingReading, setDeletingReading] = useState<SensorReading | null>(
    null
  );

  const filteredReadings = useMemo(() => {
    if (datePreset === 'all') return activeFieldReadings;

    const now = Date.now();
    if (datePreset === '7d' || datePreset === '30d') {
      const days = datePreset === '7d' ? 7 : 30;
      const cutoff = now - days * 24 * 60 * 60 * 1000;
      return activeFieldReadings.filter(
        (r) => Date.parse(r.timestamp) >= cutoff
      );
    }

    return activeFieldReadings.filter((r) => {
      const ts = r.timestamp.slice(0, 10);
      if (customStart && ts < customStart) return false;
      if (customEnd && ts > customEnd) return false;
      return true;
    });
  }, [activeFieldReadings, datePreset, customStart, customEnd]);

  useEffect(() => {
    if (filteredReadings.length >= 2) {
      setCompareAId(filteredReadings[0].id);
      setCompareBId(filteredReadings[filteredReadings.length - 1].id);
    } else if (filteredReadings.length === 1) {
      setCompareAId(filteredReadings[0].id);
      setCompareBId(filteredReadings[0].id);
    } else {
      setCompareAId('');
      setCompareBId('');
    }
  }, [filteredReadings]);

  if (!activeField) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="No active field selected"
        description="Select or create a virtual field to view saved historical readings and trend charts."
      />
    );
  }

  const toggleParam = (key: ParameterKey) => {
    setVisibleParams((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExportCsv = () => {
    if (filteredReadings.length === 0) return;
    const csv = serializeReadingsToCsv(activeField.name, filteredReadings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildCsvFilename(activeField.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const readingA = filteredReadings.find((r) => r.id === compareAId) ?? null;
  const readingB = filteredReadings.find((r) => r.id === compareBId) ?? null;

  return (
    <div className="space-y-5">
      <Banner variant="info" title="Historical Records & Offline CSV Export">
        Viewing saved readings for <strong>{activeField.name}</strong>. Both
        pre-seeded demonstration points and virtual simulator snapshots are
        labeled by provenance.
      </Banner>

      {/* Filter & Export Controls */}
      <Card
        title="Date Range & Parameter Controls"
        action={
          <Button
            variant="primary"
            size="sm"
            disabled={filteredReadings.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV ({filteredReadings.length})</span>
          </Button>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: '7d', label: 'Last 7 Days' },
                { id: '30d', label: 'Last 30 Days' },
                { id: 'all', label: 'All Time' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDatePreset(preset.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  datePreset === preset.id
                    ? 'border-accent bg-accent-soft text-accent-soft-text'
                    : 'border-border-subtle bg-surface-muted/40 text-text-secondary hover:text-text-primary'
                }`}
              >
                {preset.label}
              </button>
            ))}

            {datePreset === 'custom' && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="date"
                  aria-label="Start date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-text-primary"
                />
                <span className="text-text-muted">to</span>
                <input
                  type="date"
                  aria-label="End date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-text-primary"
                />
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
            <input
              type="checkbox"
              checked={normalizedMode}
              onChange={(e) => setNormalizedMode(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)]"
            />
            <span>Normalize multi-unit axes (0–100% of sensor range)</span>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PARAMETER_ORDER.map((key) => {
            const meta = SCIENTIFIC_METADATA[key];
            const active = visibleParams.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleParam(key)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-border-strong bg-surface-muted text-text-primary'
                    : 'border-border-subtle bg-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.chartToken }}
                />
                <span>
                  {meta.shortLabel} ({meta.unit})
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Trend Chart */}
      <Card
        title="Parameter Trends"
        subtitle={
          normalizedMode
            ? 'Normalized % of sensor range (hover points for exact raw units)'
            : 'Raw sensor units'
        }
      >
        <HistoryTrendChart
          readings={filteredReadings}
          visibleParameters={visibleParams}
          normalizedMode={normalizedMode}
        />
      </Card>

      {/* Reading-to-Reading Comparison */}
      <Card
        title="Reading Comparison"
        subtitle="Compare any two saved readings to inspect changes over time"
        action={<GitCompare className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />}
      >
        {filteredReadings.length < 2 ? (
          <p className="text-xs text-text-muted">
            At least 2 saved readings in the current filter are needed for comparison.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="compare-a"
                  className="mb-1 block text-xs font-medium text-text-secondary"
                >
                  Baseline Reading (A)
                </label>
                <select
                  id="compare-a"
                  value={compareAId}
                  onChange={(e) => setCompareAId(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                >
                  {filteredReadings.map((r) => (
                    <option key={r.id} value={r.id}>
                      {new Date(r.timestamp).toLocaleString()} ({r.source})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="compare-b"
                  className="mb-1 block text-xs font-medium text-text-secondary"
                >
                  Comparison Reading (B)
                </label>
                <select
                  id="compare-b"
                  value={compareBId}
                  onChange={(e) => setCompareBId(e.target.value)}
                  className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-text-primary"
                >
                  {filteredReadings.map((r) => (
                    <option key={r.id} value={r.id}>
                      {new Date(r.timestamp).toLocaleString()} ({r.source})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {readingA && readingB && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-text-muted">
                      <th className="py-2 pr-3 font-medium">Parameter</th>
                      <th className="px-2 py-2 font-medium">Reading A</th>
                      <th className="px-2 py-2 font-medium">Reading B</th>
                      <th className="py-2 pl-2 font-medium">Delta (B − A)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {PARAMETER_ORDER.map((key) => {
                      const meta = SCIENTIFIC_METADATA[key];
                      const valA = readingA.parameters[key];
                      const valB = readingB.parameters[key];
                      const delta = valB - valA;
                      const sign = delta > 0 ? '+' : '';
                      return (
                        <tr key={key}>
                          <td className="py-2 pr-3 font-medium text-text-primary">
                            {meta.label}
                          </td>
                          <td className="px-2 py-2 font-mono tabular-nums text-text-secondary">
                            {formatParameterValue(key, valA)} {meta.unit}
                          </td>
                          <td className="px-2 py-2 font-mono tabular-nums text-text-primary">
                            {formatParameterValue(key, valB)} {meta.unit}
                          </td>
                          <td className="py-2 pl-2 font-mono font-semibold tabular-nums text-accent">
                            {sign}
                            {delta.toFixed(meta.decimals)} {meta.unit}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Full Saved Readings Table */}
      <Card
        title="Saved Readings Log"
        subtitle={`${filteredReadings.length} record(s) shown`}
      >
        {filteredReadings.length === 0 ? (
          <p className="text-xs text-text-muted">
            No saved readings match this filter.
          </p>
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
                  <th className="px-2 py-2 font-medium">Source</th>
                  <th className="px-2 py-2 font-medium">Note</th>
                  <th className="py-2 pl-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {[...filteredReadings].reverse().map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap py-2.5 pr-3 text-text-secondary tabular-nums">
                      {new Date(r.timestamp).toLocaleString()}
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
                    <td className="px-2 py-2.5">
                      <ProvenanceBadge
                        provenance={
                          r.source === 'demo-seed'
                            ? 'demo-seed'
                            : 'virtual-simulator'
                        }
                      />
                    </td>
                    <td className="max-w-[180px] truncate px-2 py-2.5 text-text-secondary">
                      {r.note || '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Delete reading"
                        onClick={() => setDeletingReading(r)}
                      >
                        <Trash2
                          className="h-3.5 w-3.5 text-[var(--status-critical)]"
                          aria-hidden="true"
                        />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={deletingReading !== null}
        title="Delete Saved Reading?"
        description="This reading will be permanently removed from this field's local history."
        confirmLabel="Delete Reading"
        destructive
        onConfirm={() => {
          if (deletingReading) {
            dispatch({ type: 'DELETE_READING', readingId: deletingReading.id });
            setDeletingReading(null);
          }
        }}
        onCancel={() => setDeletingReading(null)}
      />
    </div>
  );
}
