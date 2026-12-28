# SOILSYNC — Design System & Dual-Theme Architecture

## 1. Visual Direction & Aesthetic Principles

SOILSYNC is designed as a **precision agricultural telemetry workspace**—clean, restrained, legible in bright outdoor/field conditions (Light Mode) and comfortable in low-light lab/evening review (Dark Mode).

### Design Pillars
- **Clarity Over Decoration**: Strong typographic hierarchy, crisp 1px borders, generous padding, and tabular numbers (`tabular-nums`) for live sensor readouts.
- **Restrained Agricultural Palette**: Deep botanical emerald/forest primary accents paired with neutral slate/stone surfaces—no neon cyberpunk gradients, no heavy glassmorphism, no gratuitous animations.
- **Provenance First**: Every reading card, chart, and architecture block clearly displays a subtle semantic pill (`SIMULATED`, `DEMO DATA`, `SOFTWARE ANALYSIS`, or `PROPOSED HARDWARE`) so educational boundaries are unmistakable.

### Anti-Patterns Explicitly Avoided
- Oversized hero banners pushing data below the fold.
- Unstyled default Recharts colors that clash or disappear on dark backgrounds.
- Hardcoded hex colors (`#ffffff`, `#1e293b`) inside `.tsx` files.
- Ambiguous traffic-light red/green judgments without units and explanatory labels.

---

## 2. Dual-Theme Architecture (Light & Dark Mode)

### Mechanism
1. **State & Persistence**: `ThemeContext` manages `themeMode: 'light' | 'dark' | 'system'` persisted under `soilsync_theme_v1` in `localStorage`.
2. **Pre-Paint Boot Script (`index.html`)**: A tiny synchronous inline `<script>` in `<head>` reads `soilsync_theme_v1` (or `prefers-color-scheme`) before React mounts and toggles `.dark` on `document.documentElement`, preventing any white flash on reload.
3. **Tailwind CSS v4 Binding**:
   - Declare `@custom-variant dark (&:where(.dark, .dark *));` in `src/styles/index.css`.
   - Define all semantic tokens in `src/styles/tokens.css` under `:root` (Light) and `.dark` (Dark), and expose them to Tailwind via `@theme`.
4. **Header Toggle**: `ThemeToggle` in `TopHeader` cycles/selects Light, Dark, or System with accessible `aria-label` and clear icon feedback (`Sun`, `Moon`, `Monitor`).

---

## 3. Centralized Theme Tokens (`src/styles/tokens.css`)

| Semantic Token | Purpose | Light Mode Value | Dark Mode Value |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | Main app background | `#F6F7F5` (Warm stone white) | `#0D1110` (Deep charcoal-slate) |
| `--bg-surface` | Primary cards, sidebar, header | `#FFFFFF` | `#151B19` |
| `--bg-surface-elevated` | Modals, dropdowns, chart tooltips | `#FFFFFF` | `#1C2421` |
| `--bg-surface-muted` | Subtle wells, table headers, track bg | `#EEF1EE` | `#1F2825` |
| `--border-subtle` | Card & layout dividers | `#DCE2DC` | `#27332F` |
| `--border-strong` | Inputs, focus boundaries | `#BAC4BC` | `#394A44` |
| `--text-primary` | Headings, metric values | `#141C18` | `#ECF2EE` |
| `--text-secondary` | Labels, descriptions | `#4B5952` | `#A4B5AC` |
| `--text-muted` | Captions, units, timestamps | `#6D7C74` | `#74857D` |
| `--accent-primary` | Primary buttons, active nav | `#156F4B` (Botanical Emerald) | `#34B37E` |
| `--accent-primary-hover` | Button hover state | `#115A3C` | `#47C791` |
| `--accent-soft` | Active nav tint, subtle highlights | `#E6F4ED` | `#132E23` |
| `--status-optimal` | Within illustrative optimal band | `#15803D` / `#DCFCE7` bg | `#4ADE80` / `#122D1E` bg |
| `--status-caution` | Moderate / watch band | `#B45309` / `#FEF3C7` bg | `#FBBF24` / `#2E220D` bg |
| `--status-critical` | High concern / alert threshold | `#B91C1C` / `#FEE2E2` bg | `#F87171` / `#331517` bg |
| `--status-info` | Educational / simulated info | `#0369A1` / `#E0F2FE` bg | `#38BDF8` / `#0F2736` bg |

### Chart Series Tokens (Accessible in Both Themes)

| Token | Parameter | Light Mode | Dark Mode |
| :--- | :--- | :--- | :--- |
| `--chart-grid` | Cartesian grid & axis lines | `#E2E8E4` | `#26322E` |
| `--chart-axis` | Axis tick text | `#5D6B64` | `#96A89F` |
| `--chart-moisture` | Moisture (`% VWC`) | `#0284C7` (Sky Blue) | `#38BDF8` |
| `--chart-ph` | Soil pH | `#7C3AED` (Violet) | `#A78BFA` |
| `--chart-ec` | EC (`dS/m`) | `#D97706` (Amber) | `#FBBF24` |
| `--chart-n` | Nitrogen (`mg/kg`) | `#15803D` (Green) | `#4ADE80` |
| `--chart-p` | Phosphorus (`mg/kg`) | `#C2410C` (Terracotta) | `#FB923C` |
| `--chart-k` | Potassium (`mg/kg`) | `#BE185D` (Berry) | `#F472B6` |

> **Recharts Rule**: Always pass `stroke="var(--chart-moisture)"`, `tick={{ fill: 'var(--chart-axis)', fontSize: 12 }}`, and style `<Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }} />` so charts adapt instantly when toggling theme.

---

## 4. Typography & Layout Scale

- **Font Stacks (100% Offline)**:
  - Sans: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
  - Monospace (sensor numbers, timestamps, units): `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Scale**:
  - Page Title: `1.25rem`–`1.5rem` (`20px–24px`), `font-semibold`, tight tracking.
  - Section Heading: `1rem` (`16px`), `font-semibold`.
  - Card Metric Value: `1.5rem`–`1.75rem` (`24px–28px`), `font-semibold`, `tabular-nums`.
  - Body / Guidance: `0.875rem` (`14px`), `leading-relaxed` (`1.6`).
  - Micro Labels / Badges / Units: `0.75rem` (`12px`), `font-medium`.
- **Spacing & Radii**:
  - Page container padding: `16px` mobile, `24px` desktop (`max-w-[1440px]`).
  - Card padding: `16px`–`20px`, border radius `12px` (`rounded-xl`), grid gap `16px` (`gap-4`).
  - Responsive Grid:
    - Parameter cards: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3`
    - Dashboard bottom split: `grid-cols-1 lg:grid-cols-12` (7 cols trend preview + 5 cols alerts/recent readings)

---

## 5. Reusable Component Inventory

To prevent duplicate markup and ensure uniform Light/Dark behavior, every page must compose from these shared primitives:

| Component | Location | Responsibility |
| :--- | :--- | :--- |
| `AppShell` | `components/layout/AppShell.tsx` | Responsive frame: collapsible mobile drawer / persistent desktop sidebar (`240px`), `TopHeader` (`64px`), main scroll region, footer disclaimer. |
| `TopHeader` | `components/layout/TopHeader.tsx` | Active field switcher dropdown, live simulation status badge, alert count shortcut, `ThemeToggle`. |
| `Card` | `components/ui/Card.tsx` | Standard elevated surface with optional header, subtitle, action slot, and consistent border/padding. |
| `Badge` | `components/ui/Badge.tsx` | Semantic status/category chip (`neutral`, `optimal`, `caution`, `critical`, `info`). |
| `ProvenanceBadge` | `components/soil/ProvenanceBadge.tsx` | Standardized tag distinguishing `SIMULATED`, `DEMO DATA`, `SOFTWARE ANALYSIS`, and `PROPOSED HARDWARE`. |
| `Button` | `components/ui/Button.tsx` | Variants: `primary`, `secondary`, `ghost`, `danger`; sizes `sm`, `md`; consistent focus-visible ring. |
| `SliderControl` | `components/ui/SliderControl.tsx` | Accessible synchronized range slider + numeric input + unit label + min/max ticks for simulator & threshold rules. |
| `Select` | `components/ui/Select.tsx` | Theme-aware styled `<select>` wrapper with label and helper text. |
| `Banner` | `components/ui/Banner.tsx` | Educational/scientific disclaimer or warning callout (`info`, `warning`, `critical`). |
| `ConfirmDialog` | `components/ui/ConfirmDialog.tsx` | Accessible modal dialog for destructive actions (delete field, clear alerts, reset data). |
| `EmptyState` | `components/ui/EmptyState.tsx` | Clean zero-data state with icon, explanation, and primary recovery CTA (e.g., "Record First Reading"). |
| `ParameterCard` | `components/soil/ParameterCard.tsx` | Displays parameter label, numeric value + unit, illustrative status pill, mini range indicator bar, and provenance badge. |
| `TrendPreviewChart` | `components/charts/TrendPreviewChart.tsx` | Compact Recharts area/line chart for Dashboard preview with parameter selector pill. |
| `HistoryTrendChart` | `components/charts/HistoryTrendChart.tsx` | Full-size multi-series Recharts chart with parameter toggles, theme-aware grid/tooltip, and responsive container. |

---

## 6. Accessibility & Interaction Rules

- Minimum contrast ratio $\ge 4.5:1$ for all normal text in both Light and Dark themes.
- Every interactive control (`Button`, `SliderControl`, `Select`, `ThemeToggle`, sidebar nav items) has a visible `:focus-visible` ring (`2px solid var(--accent-primary)`).
- Never convey status solely by color—always pair status colors with text labels (`Optimal Band`, `Caution`, `Critical`) and/or icons.
- Animations are limited to subtle `150ms–200ms` CSS color/opacity transitions (`prefers-reduced-motion` respected).
