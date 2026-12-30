import {
  CheckCircle2,
  Droplets,
  FlaskConical,
  Leaf,
  Lightbulb,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { generateRecommendations } from '../domain/recommendationEngine';
import { analyzeSoilParameters } from '../domain/soilAnalyzer';
import { ProvenanceBadge } from '../components/soil/ProvenanceBadge';
import { Badge, type BadgeVariant } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useSoilSync } from '../state/SoilSyncContext';
import type { RecommendationCategory } from '../types/recommendation';

const CATEGORIES: Array<{ id: 'all' | RecommendationCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'irrigation', label: 'Irrigation' },
  { id: 'acidity', label: 'Acidity' },
  { id: 'nutrients', label: 'Nutrients' },
  { id: 'salinity', label: 'Salinity' },
  { id: 'verification', label: 'Lab Verification' },
];

const PRIORITY_VARIANT: Record<'high' | 'medium' | 'info', BadgeVariant> = {
  high: 'critical',
  medium: 'caution',
  info: 'info',
};

const CATEGORY_ICONS: Record<RecommendationCategory, LucideIcon> = {
  irrigation: Droplets,
  acidity: FlaskConical,
  nutrients: Leaf,
  salinity: Zap,
  verification: CheckCircle2,
};

export function RecommendationsPage() {
  const { state, activeField } = useSoilSync();
  const [categoryFilter, setCategoryFilter] = useState<'all' | RecommendationCategory>('all');

  const recommendations = useMemo(() => {
    const analysis = analyzeSoilParameters(state.currentSimulatedParameters);
    return generateRecommendations(state.currentSimulatedParameters, analysis);
  }, [state.currentSimulatedParameters]);

  if (!activeField) {
    return (
      <EmptyState
        icon={Lightbulb}
        title="No active field selected"
        description="Select or create a virtual field to view general soil-management recommendations."
      />
    );
  }

  const filtered =
    categoryFilter === 'all'
      ? recommendations
      : recommendations.filter((r) => r.category === categoryFilter);

  return (
    <div className="space-y-5">
      <Banner
        variant="info"
        title="General Guidance Only — No Exact Fertilizer Dosages"
      >
        Recommendations below explain general irrigation, acidity, and nutrient
        stewardship principles for <strong>{activeField.name}</strong>. SoilSync
        never fabricates exact chemical dosages or crop-specific prescriptions.
      </Banner>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                categoryFilter === cat.id
                  ? 'border-accent bg-accent-soft text-accent-soft-text'
                  : 'border-border-subtle bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <ProvenanceBadge provenance="software-analysis" />
      </div>

      <div className="space-y-3.5">
        {filtered.map((rec) => {
          const CategoryIcon = CATEGORY_ICONS[rec.category];
          return (
            <Card
              key={rec.id}
              title={rec.title}
              action={
                <div className="flex items-center gap-1.5">
                  <Badge variant="neutral">
                    <CategoryIcon
                      className="h-3 w-3 text-[var(--icon-accent)]"
                      aria-hidden="true"
                    />
                    <span>{rec.category}</span>
                  </Badge>
                  <Badge variant={PRIORITY_VARIANT[rec.priority]}>
                    {rec.priority} priority
                  </Badge>
                </div>
              }
            >
              <div className="space-y-3 text-xs">
                <p className="text-sm leading-relaxed text-text-primary">
                  {rec.guidance}
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-border-subtle bg-surface-muted/40 p-2.5">
                    <span className="block font-semibold text-text-secondary">
                      Why This Appeared
                    </span>
                    <p className="mt-0.5 text-text-primary">{rec.whyTriggered}</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-muted/40 p-2.5">
                    <span className="block font-semibold text-text-secondary">
                      Scope &amp; Limitations
                    </span>
                    <p className="mt-0.5 text-text-secondary">{rec.limitationNote}</p>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
