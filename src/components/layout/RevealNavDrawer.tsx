import gsap from 'gsap';
import { ArrowUpRight, Sprout, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AppView } from '../../types/settings';
import { NAV_GROUPS } from './navigationConfig';

interface RevealNavDrawerProps {
  open: boolean;
  activeView: AppView;
  activeAlertCount?: number;
  onSelectView: (view: AppView) => void;
  onClose: () => void;
}

export function RevealNavDrawer({
  open,
  activeView,
  activeAlertCount = 0,
  onSelectView,
  onClose,
}: RevealNavDrawerProps) {
  const [rendered, setRendered] = useState(open);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const sheet1Ref = useRef<HTMLDivElement | null>(null);
  const sheet2Ref = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
    }
  }, [open]);

  // Body scroll lock & Escape key handler while drawer is rendered
  useEffect(() => {
    if (!rendered) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [rendered, onClose]);

  // GSAP layered reveal & exit timeline
  useEffect(() => {
    if (!rendered) return;
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sheets = [sheet1Ref.current, sheet2Ref.current, panelRef.current].filter(
      Boolean
    );
    const items = root.querySelectorAll('[data-reveal-item]');
    const metaBlocks = root.querySelectorAll('[data-reveal-meta]');

    timelineRef.current?.kill();

    if (prefersReducedMotion) {
      if (open) {
        gsap.set(backdropRef.current, { opacity: 1 });
        gsap.set(sheets, { xPercent: 0 });
        gsap.set([items, metaBlocks], { opacity: 1, y: 0 });
        closeBtnRef.current?.focus();
      } else {
        setRendered(false);
      }
      return;
    }

    const ctx = gsap.context(() => {
      if (open) {
        gsap.set(backdropRef.current, { opacity: 0 });
        gsap.set(sheets, { xPercent: -102 });
        gsap.set(items, { opacity: 0, y: 18 });
        gsap.set(metaBlocks, { opacity: 0, y: 10 });

        const tl = gsap.timeline({
          defaults: { ease: 'power4.out' },
          onComplete: () => {
            closeBtnRef.current?.focus();
          },
        });

        tl.to(backdropRef.current, { opacity: 1, duration: 0.28 }, 0)
          .to(sheet1Ref.current, { xPercent: 0, duration: 0.44 }, 0.02)
          .to(sheet2Ref.current, { xPercent: 0, duration: 0.46 }, 0.08)
          .to(panelRef.current, { xPercent: 0, duration: 0.5 }, 0.14)
          .to(
            metaBlocks,
            { opacity: 1, y: 0, duration: 0.32, stagger: 0.05 },
            0.28
          )
          .to(
            items,
            {
              opacity: 1,
              y: 0,
              duration: 0.36,
              stagger: 0.035,
              ease: 'power3.out',
            },
            0.3
          );

        timelineRef.current = tl;
      } else {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.in' },
          onComplete: () => {
            setRendered(false);
          },
        });

        tl.to(
          items,
          { opacity: 0, y: -8, duration: 0.16, stagger: 0.015 },
          0
        )
          .to(metaBlocks, { opacity: 0, duration: 0.15 }, 0)
          .to(panelRef.current, { xPercent: -102, duration: 0.32 }, 0.08)
          .to(sheet2Ref.current, { xPercent: -102, duration: 0.32 }, 0.13)
          .to(sheet1Ref.current, { xPercent: -102, duration: 0.32 }, 0.18)
          .to(backdropRef.current, { opacity: 0, duration: 0.25 }, 0.2);

        timelineRef.current = tl;
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [open, rendered]);

  if (!rendered) return null;

  const handleSelect = (view: AppView) => {
    onSelectView(view);
    onClose();
  };

  let runningIndex = 0;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Reveal Navigation 2.0"
      className="fixed inset-0 z-50"
    >
      {/* Dimmed Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        aria-hidden="true"
        className="reveal-nav-animate absolute inset-0 backdrop-blur-[2px]"
        style={{ backgroundColor: 'var(--reveal-backdrop)' }}
      />

      {/* Layered Curtain Container: Full-viewport on mobile, cinematic panel on desktop */}
      <div className="relative h-full w-full overflow-hidden sm:max-w-[540px]">
        {/* Curtain Layer 1 */}
        <div
          ref={sheet1Ref}
          aria-hidden="true"
          className="reveal-nav-animate absolute inset-0"
          style={{ backgroundColor: 'var(--reveal-layer-1)' }}
        />

        {/* Curtain Layer 2 */}
        <div
          ref={sheet2Ref}
          aria-hidden="true"
          className="reveal-nav-animate absolute inset-0"
          style={{ backgroundColor: 'var(--reveal-layer-2)' }}
        />

        {/* Primary Content Sheet (Layer 3) */}
        <div
          ref={panelRef}
          className="reveal-nav-animate relative flex h-full w-full flex-col border-r border-border-subtle shadow-2xl"
          style={{ backgroundColor: 'var(--reveal-layer-3)' }}
        >
          {/* Drawer Header */}
          <div
            data-reveal-meta
            className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#171a18] text-[var(--icon-accent-on-dark)]">
                <Sprout className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span className="block text-sm font-semibold tracking-tight text-text-primary">
                  SOILSYNC
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-text-muted">
                  Reveal Navigation 2.0
                </span>
              </div>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close navigation drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted/60 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Staggered Navigation Groups */}
          <nav
            aria-label="Overlay Navigation"
            className="flex-1 space-y-6 overflow-y-auto px-5 py-5"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <p
                  data-reveal-meta
                  className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-widest text-text-muted"
                >
                  {group.title}
                </p>
                <ul className="space-y-1.5">
                  {group.items.map((item) => {
                    runningIndex += 1;
                    const itemIndex = String(runningIndex).padStart(2, '0');
                    const Icon = item.icon;
                    const isActive = activeView === item.id;
                    const badgeCount =
                      item.id === 'alerts' && activeAlertCount > 0
                        ? activeAlertCount
                        : undefined;

                    return (
                      <li key={item.id} data-reveal-item>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`group flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                            isActive
                              ? 'border-accent/40 bg-accent-soft text-accent-soft-text'
                              : 'border-transparent bg-surface-muted/35 text-text-primary hover:translate-x-1 hover:border-border-subtle hover:bg-surface-muted/80'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-mono text-[11px] font-medium text-text-muted tabular-nums">
                              {itemIndex}
                            </span>
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-[#171a18] text-[var(--icon-accent-on-dark)]'
                                  : 'bg-surface text-[var(--icon-accent)]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <span className="block truncate text-sm font-semibold">
                                {item.label}
                              </span>
                              <span className="block truncate text-[11px] text-text-secondary">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>

                          <div className="ml-2 flex shrink-0 items-center gap-2">
                            {badgeCount !== undefined && (
                              <span className="rounded-full bg-[var(--status-critical-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-critical)] tabular-nums">
                                {badgeCount}
                              </span>
                            )}
                            <ArrowUpRight
                              className="h-4 w-4 text-text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Drawer Footer */}
          <div
            data-reveal-meta
            className="shrink-0 border-t border-border-subtle px-5 py-3.5 text-[11px] text-text-muted"
          >
            <div className="flex items-center justify-between">
              <span>Press Esc to close</span>
              <span className="font-mono">Dakshina Kannada Sim</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
