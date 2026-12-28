import type { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'optimal' | 'caution' | 'critical' | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'border-border-subtle bg-surface-muted text-text-secondary',
  optimal:
    'border-[var(--status-optimal-border)] bg-[var(--status-optimal-bg)] text-[var(--status-optimal)]',
  caution:
    'border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] text-[var(--status-caution)]',
  critical:
    'border-[var(--status-critical-border)] bg-[var(--status-critical-bg)] text-[var(--status-critical)]',
  info:
    'border-[var(--status-info-border)] bg-[var(--status-info-bg)] text-[var(--status-info)]',
};

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
