import { useState, type ReactNode } from 'react';
import type { AppView } from '../../types/settings';
import { CursorLens } from '../ui/CursorLens';
import { RevealNavDrawer } from './RevealNavDrawer';
import { TopHeader, type FieldSummaryOption } from './TopHeader';

interface AppShellProps {
  activeView: AppView;
  viewTitle: string;
  onSelectView: (view: AppView) => void;
  fields: FieldSummaryOption[];
  activeFieldId: string | null;
  onSelectField: (fieldId: string) => void;
  simulationStatus?: 'idle' | 'sampling' | 'paused';
  activeAlertCount?: number;
  children: ReactNode;
}

export function AppShell({
  activeView,
  viewTitle,
  onSelectView,
  fields,
  activeFieldId,
  onSelectField,
  simulationStatus,
  activeAlertCount = 0,
  children,
}: AppShellProps) {
  const [revealNavOpen, setRevealNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-canvas text-text-primary">
      <CursorLens />

      <RevealNavDrawer
        open={revealNavOpen}
        activeView={activeView}
        activeAlertCount={activeAlertCount}
        onSelectView={onSelectView}
        onClose={() => setRevealNavOpen(false)}
      />

      <div
        className={`flex min-w-0 flex-1 flex-col transition-[filter,opacity] duration-300 ${
          revealNavOpen ? 'pointer-events-none opacity-65 blur-[2px]' : ''
        }`}
      >
        <TopHeader
          viewTitle={viewTitle}
          fields={fields}
          activeFieldId={activeFieldId}
          onSelectField={onSelectField}
          simulationStatus={simulationStatus}
          activeAlertCount={activeAlertCount}
          onNavigate={onSelectView}
          onOpenRevealNav={() => setRevealNavOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {children}
        </main>

        <footer className="border-t border-border-subtle bg-surface/50 px-4 py-3 text-center text-[11px] text-text-muted sm:px-6">
          SOILSYNC Digital Simulation — Educational &amp; demonstrative tool only. Does not replace laboratory soil testing.
        </footer>
      </div>
    </div>
  );
}
