import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'button-04 border-border-strong',
  secondary:
    'button-04 border-border-subtle',
  ghost:
    'bg-transparent text-text-secondary border-transparent hover:bg-surface-muted hover:text-text-primary transition-colors',
  danger:
    'bg-[var(--status-critical-bg)] text-[var(--status-critical)] border-[var(--status-critical-border)] hover:opacity-90 transition-colors',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-2.5 py-1.5 text-xs gap-1.5',
  md: 'px-3.5 py-2 text-sm gap-2',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const isAnimatedFill = variant === 'primary' || variant === 'secondary';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg border font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {isAnimatedFill ? (
        <span className="span-wrapper">
          <span className="span-text">{children}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
