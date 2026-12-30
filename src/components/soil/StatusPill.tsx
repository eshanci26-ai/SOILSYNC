import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { Badge, type BadgeVariant } from '../ui/Badge';
import type { ParameterStatus } from '../../types/analysis';

const STATUS_MAP: Record<
  ParameterStatus,
  { variant: BadgeVariant; icon: typeof CheckCircle2 }
> = {
  'optimal-band': { variant: 'optimal', icon: CheckCircle2 },
  caution: { variant: 'caution', icon: AlertTriangle },
  critical: { variant: 'critical', icon: OctagonAlert },
};

export function StatusPill({
  status,
  label,
}: {
  status: ParameterStatus;
  label: string;
}) {
  const cfg = STATUS_MAP[status];
  const Icon = cfg.icon;
  return (
    <Badge variant={cfg.variant}>
      <Icon
        className={`h-3 w-3 shrink-0 ${
          status === 'critical' ? '' : 'text-[var(--icon-accent)]'
        }`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </Badge>
  );
}
