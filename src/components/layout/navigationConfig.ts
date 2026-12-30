import {
  Activity,
  Bell,
  Cpu,
  History,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Sliders,
  type LucideIcon,
} from 'lucide-react';
import type { AppView } from '../../types/settings';

export interface NavItemConfig {
  id: AppView;
  label: string;
  subtitle: string;
  icon: LucideIcon;
}

export interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

export const NAV_GROUPS: NavGroupConfig[] = [
  {
    title: 'Monitor',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        subtitle: 'Field overview & live parameter cards',
        icon: LayoutDashboard,
      },
      {
        id: 'simulator',
        label: 'Virtual Simulator',
        subtitle: 'Interactive probes, presets & drift',
        icon: Sliders,
      },
    ],
  },
  {
    title: 'Insights',
    items: [
      {
        id: 'analysis',
        label: 'Soil Analysis',
        subtitle: 'Parameter interpretation & interactions',
        icon: Activity,
      },
      {
        id: 'recommendations',
        label: 'Recommendations',
        subtitle: 'General soil-management guidance',
        icon: Lightbulb,
      },
      {
        id: 'history',
        label: 'History & Analytics',
        subtitle: 'Trends, comparisons & CSV export',
        icon: History,
      },
      {
        id: 'alerts',
        label: 'Alerts',
        subtitle: 'Configurable thresholds & history',
        icon: Bell,
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        id: 'fields',
        label: 'Fields',
        subtitle: 'Manage virtual Dakshina Kannada plots',
        icon: MapPin,
      },
      {
        id: 'device',
        label: 'Device Architecture',
        subtitle: 'Proposed ESP32-S3 hardware blueprint',
        icon: Cpu,
      },
    ],
  },
];
