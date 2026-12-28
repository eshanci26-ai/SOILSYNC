export type RecommendationCategory =
  | 'irrigation'
  | 'acidity'
  | 'nutrients'
  | 'salinity'
  | 'verification';

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  priority: 'high' | 'medium' | 'info';
  title: string;
  guidance: string;
  whyTriggered: string;
  limitationNote: string;
}
