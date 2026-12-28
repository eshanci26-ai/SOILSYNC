import {
  Activity,
  Bell,
  Cpu,
  History,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Sliders,
  Sprout,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { AppView } from '../../types/settings';

interface NavItem {
  id: AppView;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  activeAlertCount?: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  activeAlertCount = 0,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navGroups: NavGroup[] = [
    {
      title: 'Monitor',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'simulator', label: 'Virtual Simulator', icon: Sliders },
      ],
    },
    {
      title: 'Insights',
      items: [
        { id: 'analysis', label: 'Soil Analysis', icon: Activity },
        { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
        { id: 'history', label: 'History & Analytics', icon: History },
        {
          id: 'alerts',
          label: 'Alerts',
          icon: Bell,
          badgeCount: activeAlertCount > 0 ? activeAlertCount : undefined,
        },
      ],
    },
    {
      title: 'System',
      items: [
        { id: 'fields', label: 'Fields', icon: MapPin },
        { id: 'device', label: 'Device Architecture', icon: Cpu },
      ],
    },
  ];

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-border-subtle bg-surface">
      <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Sprout className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-text-primary">
              SOILSYNC
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-text-muted">
              Soil Diagnostics Sim
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-text-secondary hover:bg-surface-muted lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isActive
                          ? 'bg-accent-soft text-accent-soft-text'
                          : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      {item.badgeCount !== undefined && (
                        <span className="rounded-full bg-[var(--status-critical-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-critical)] tabular-nums">
                          {item.badgeCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border-subtle p-3">
        <div className="rounded-lg bg-surface-muted/70 p-2.5 text-[11px] leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">Software Simulation</span>
          <p className="mt-0.5">
            No physical sensors connected. Educational model for Dakshina Kannada soils.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
