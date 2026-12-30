import type { ReactNode } from 'react';
import { useInteractiveSurface } from '../../hooks/useInteractiveSurface';

interface InteractiveSurfaceProps {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  liftPx?: number;
  as?: 'div' | 'section' | 'article' | 'li';
}

export function InteractiveSurface({
  children,
  className = '',
  tilt = true,
  liftPx = 2,
  as = 'div',
}: InteractiveSurfaceProps) {
  const { ref, pointerProps } = useInteractiveSurface<HTMLDivElement>({
    tilt,
    liftPx,
  });

  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      {...(pointerProps as Record<string, unknown>)}
      className={`interactive-surface ${className}`}
    >
      {children}
    </Tag>
  );
}
