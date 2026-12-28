import { Badge, type BadgeVariant } from '../ui/Badge';
import type { DataProvenance } from '../../types/soil';

const PROVENANCE_CONFIG: Record<
  DataProvenance,
  { label: string; variant: BadgeVariant }
> = {
  'virtual-simulator': { label: 'SIMULATED', variant: 'info' },
  'demo-seed': { label: 'DEMO DATA', variant: 'neutral' },
  'software-analysis': { label: 'SOFTWARE ANALYSIS', variant: 'caution' },
  'proposed-hardware': { label: 'PROPOSED HARDWARE', variant: 'neutral' },
};

export function ProvenanceBadge({
  provenance,
  className = '',
}: {
  provenance: DataProvenance;
  className?: string;
}) {
  const cfg = PROVENANCE_CONFIG[provenance];
  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
