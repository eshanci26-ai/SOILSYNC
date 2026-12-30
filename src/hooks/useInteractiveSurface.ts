import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';

interface UseInteractiveSurfaceOptions {
  tilt?: boolean;
  liftPx?: number;
  maxTiltDeg?: number;
}

function canUsePointerEffects(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  );
}

export function useInteractiveSurface<T extends HTMLElement = HTMLElement>({
  tilt = false,
  liftPx = 2,
  maxTiltDeg = 2.5,
}: UseInteractiveSurfaceOptions = {}) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const [enabled, setEnabled] = useState<boolean>(canUsePointerEffects);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const sync = () => setEnabled(fineMedia.matches && motionMedia.matches);

    fineMedia.addEventListener('change', sync);
    motionMedia.addEventListener('change', sync);
    return () => {
      fineMedia.removeEventListener('change', sync);
      motionMedia.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const onPointerEnter = (e: ReactPointerEvent<T>) => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--surface-opacity', '1');
    if (!tilt && liftPx > 0) {
      el.style.transform = `translateY(-${liftPx}px)`;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<T>) => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = clientX - rect.left;
      const y = clientY - rect.top;

      el.style.setProperty('--surface-mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--surface-my', `${y.toFixed(1)}px`);
      el.style.setProperty('--surface-opacity', '1');

      if (tilt) {
        const normX = (x / rect.width - 0.5) * 2;
        const normY = (y / rect.height - 0.5) * 2;
        const rotateY = normX * maxTiltDeg;
        const rotateX = -normY * maxTiltDeg;
        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-${liftPx}px)`;
      }
    });
  };

  const onPointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--surface-opacity', '0');
    el.style.transform = tilt
      ? 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)'
      : 'translateY(0px)';
  };

  return {
    ref,
    enabled,
    pointerProps: enabled
      ? {
          onPointerEnter,
          onPointerMove,
          onPointerLeave,
        }
      : {},
  };
}
