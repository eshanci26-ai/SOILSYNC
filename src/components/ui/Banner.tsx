import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

type BannerVariant = 'info' | 'warning' | 'critical';

interface BannerProps {
  variant?: BannerVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<BannerVariant, string> = {
  info: 'border-[var(--status-info-border)] bg-[var(--status-info-bg)] text-[var(--status-info)]',
  warning:
    'border-[var(--status-caution-border)] bg-[var(--status-caution-bg)] text-[var(--status-caution)]',
  critical:
    'border-[var(--status-critical-border)] bg-[var(--status-critical-bg)] text-[var(--status-critical)]',
};

export function Banner({
  variant = 'info',
  title,
  children,
  action,
  className = '',
}: BannerProps) {
  const Icon =
    variant === 'critical'
      ? ShieldAlert
      : variant === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <div
      role="status"
      className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed ${VARIANT_STYLES[variant]} ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            variant === 'critical' ? '' : 'text-[var(--icon-accent)]'
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0">
          {title && <p className="font-semibold">{title}</p>}
          <div className="text-text-primary/90">{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
