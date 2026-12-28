export type ThemeMode = 'light' | 'dark' | 'system';

export type AppView =
  | 'dashboard'
  | 'simulator'
  | 'analysis'
  | 'recommendations'
  | 'history'
  | 'alerts'
  | 'fields'
  | 'device';

export interface ApplicationSettings {
  themeMode: ThemeMode;
  showDemoDisclaimerBanner: boolean;
  dateFormat: 'local-short' | 'iso-date';
}
