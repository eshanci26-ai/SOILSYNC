import { Bell, Menu, Radio } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { ThemeToggle } from './ThemeToggle';
import type { AppView } from '../../types/settings';

export interface FieldSummaryOption {
  id: string;
  name: string;
}

interface TopHeaderProps {
  viewTitle: string;
  fields: FieldSummaryOption[];
  activeFieldId: string | null;
  onSelectField: (fieldId: string) => void;
  simulationStatus?: 'idle' | 'sampling' | 'paused';
  activeAlertCount?: number;
  onNavigate: (view: AppView) => void;
  onOpenRevealNav: () => void;
}

export function TopHeader({
  viewTitle,
  fields,
  activeFieldId,
  onSelectField,
  simulationStatus = 'idle',
  activeAlertCount = 0,
  onNavigate,
  onOpenRevealNav,
}: TopHeaderProps) {
  const simLabel =
    simulationStatus === 'sampling'
      ? 'Sim: Sampling'
      : simulationStatus === 'paused'
        ? 'Sim: Paused'
        : 'Sim: Idle';

  const simVariant =
    simulationStatus === 'sampling' ? 'optimal' : 'info';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenRevealNav}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted/50 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Menu className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-text-primary sm:text-lg">
            {viewTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {fields.length > 0 && (
          <div className="hidden sm:block">
            <label htmlFor="header-field-select" className="sr-only">
              Active Field
            </label>
            <select
              id="header-field-select"
              value={activeFieldId ?? ''}
              onChange={(e) => onSelectField(e.target.value)}
              className="max-w-[200px] rounded-lg border border-border-subtle bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <Badge variant={simVariant} className="hidden md:inline-flex">
          <Radio className="h-3 w-3 text-[var(--icon-accent)]" aria-hidden="true" />
          <span>{simLabel}</span>
        </Badge>

        <button
          type="button"
          onClick={() => onNavigate('alerts')}
          aria-label={`Alerts (${activeAlertCount} active)`}
          className="relative inline-flex items-center justify-center rounded-lg border border-border-subtle bg-surface-muted/70 p-1.5 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Bell className="h-4 w-4 text-[var(--icon-accent)]" aria-hidden="true" />
          {activeAlertCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--status-critical)] px-1 text-[10px] font-semibold text-white tabular-nums">
              {activeAlertCount}
            </span>
          )}
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
