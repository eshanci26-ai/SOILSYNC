import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../state/ThemeContext';
import type { ThemeMode } from '../../types/settings';

const MODE_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export function ThemeToggle() {
  const { themeMode, resolvedTheme, cycleThemeMode } = useTheme();

  const Icon =
    themeMode === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={cycleThemeMode}
      aria-label={`Theme mode: ${MODE_LABELS[themeMode]}. Click to switch.`}
      title={`Theme: ${MODE_LABELS[themeMode]} (${resolvedTheme})`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-muted/70 px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">{MODE_LABELS[themeMode]}</span>
    </button>
  );
}
