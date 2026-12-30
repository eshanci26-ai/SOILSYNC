import type { ReactNode } from 'react';
import { useInteractiveSurface } from '../../hooks/useInteractiveSurface';

interface CardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
}: CardProps) {
  const { ref, pointerProps } = useInteractiveSurface<HTMLElement>({
    tilt: false,
    liftPx: 2,
  });

  return (
    <section
      ref={ref}
      {...pointerProps}
      className={`interactive-surface rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6 ${className}`}
    >
      {(title || subtitle || action) && (
        <header className="relative z-[2] mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base font-semibold tracking-tight text-text-primary">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-text-secondary">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className="relative z-[2]">{children}</div>
    </section>
  );
}
