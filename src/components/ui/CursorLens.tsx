import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

function isDesktopPointerSupported(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return finePointer && !reducedMotion;
}

/**
 * Compact mouse-following spotlight (~124px) with soft feathered glass-like refraction.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 * Always pointer-events: none so charts, tooltips, sliders, and inputs remain unobstructed.
 */
export function CursorLens() {
  const [enabled, setEnabled] = useState<boolean>(isDesktopPointerSupported);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setEnabled(fineMedia.matches && !motionMedia.matches);
    };

    fineMedia.addEventListener('change', sync);
    motionMedia.addEventListener('change', sync);
    return () => {
      fineMedia.removeEventListener('change', sync);
      motionMedia.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const spotlightEl = spotlightRef.current;
    const lensEl = lensRef.current;
    if (!spotlightEl || !lensEl) return;

    let visible = false;

    const ctx = gsap.context(() => {
      gsap.set([spotlightEl, lensEl], {
        xPercent: -50,
        yPercent: -50,
        opacity: 0,
      });

      const moveSpotX = gsap.quickTo(spotlightEl, 'x', {
        duration: 0.28,
        ease: 'power3.out',
      });
      const moveSpotY = gsap.quickTo(spotlightEl, 'y', {
        duration: 0.28,
        ease: 'power3.out',
      });
      const moveLensX = gsap.quickTo(lensEl, 'x', {
        duration: 0.14,
        ease: 'power3.out',
      });
      const moveLensY = gsap.quickTo(lensEl, 'y', {
        duration: 0.14,
        ease: 'power3.out',
      });

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;

        if (!visible) {
          visible = true;
          gsap.to(spotlightEl, { opacity: 1, duration: 0.22, overwrite: 'auto' });
          gsap.to(lensEl, { opacity: 1, duration: 0.18, overwrite: 'auto' });
        }

        moveSpotX(e.clientX);
        moveSpotY(e.clientY);
        moveLensX(e.clientX);
        moveLensY(e.clientY);

        const target = e.target as HTMLElement | null;
        const isInteractive = Boolean(
          target?.closest('button, a, input, select, textarea, [role="button"]')
        );
        gsap.to(lensEl, {
          scale: isInteractive ? 1.12 : 1,
          duration: 0.2,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const onPointerLeave = () => {
        visible = false;
        gsap.to([spotlightEl, lensEl], {
          opacity: 0,
          duration: 0.22,
          overwrite: 'auto',
        });
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      };
    });

    return () => {
      ctx.revert();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="cursor-lens-layer pointer-events-none fixed inset-0 z-[35] overflow-hidden"
    >
      {/* Compact Ambient Radial Spotlight (~124px) */}
      <div
        ref={spotlightRef}
        className="absolute left-0 top-0 h-[124px] w-[124px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, var(--lens-spotlight-core) 0%, var(--lens-spotlight-mid) 45%, transparent 74%)',
        }}
      />

      {/* Soft Feathered Glass-Like Refraction Core (no sharp circular border) */}
      <div
        ref={lensRef}
        className="absolute left-0 top-0 h-[56px] w-[56px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, var(--lens-glass-inner) 0%, transparent 70%)',
          backdropFilter: 'blur(1.4px) saturate(1.1)',
          WebkitBackdropFilter: 'blur(1.4px) saturate(1.1)',
          maskImage: 'radial-gradient(circle, black 28%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle, black 28%, transparent 72%)',
        }}
      />
    </div>
  );
}
