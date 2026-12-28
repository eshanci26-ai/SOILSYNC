import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { Banner } from './components/ui/Banner';
import { Button } from './components/ui/Button';
import { AlertsPage } from './pages/AlertsPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { DashboardPage } from './pages/DashboardPage';
import { DeviceInfoPage } from './pages/DeviceInfoPage';
import { FieldsPage } from './pages/FieldsPage';
import { HistoryPage } from './pages/HistoryPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { SoilSyncProvider, useSoilSync } from './state/SoilSyncContext';
import { ThemeProvider } from './state/ThemeContext';
import type { AppView } from './types/settings';

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  simulator: 'Virtual Sensor Simulator',
  analysis: 'Soil Health Analysis',
  recommendations: 'Management Recommendations',
  history: 'Historical Data & Analytics',
  alerts: 'Alerts & Thresholds',
  fields: 'Field Management',
  device: 'Device Architecture',
};

const VALID_VIEWS = new Set<AppView>(Object.keys(VIEW_TITLES) as AppView[]);

function parseHashView(): AppView {
  const hash = window.location.hash.replace(/^#\/?/, '') as AppView;
  return VALID_VIEWS.has(hash) ? hash : 'dashboard';
}

function SoilSyncWorkspace() {
  const [activeView, setActiveView] = useState<AppView>(parseHashView);
  const {
    state,
    dispatch,
    unacknowledgedAlertCount,
    storageWarning,
    dismissStorageWarning,
  } = useSoilSync();

  useEffect(() => {
    const onHashChange = () => setActiveView(parseHashView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    const targetHash = `#/${view}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleSelectView} />;
      case 'simulator':
        return <SimulatorPage />;
      case 'analysis':
        return <AnalysisPage />;
      case 'recommendations':
        return <RecommendationsPage />;
      case 'history':
        return <HistoryPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'fields':
        return <FieldsPage />;
      case 'device':
        return <DeviceInfoPage />;
      default:
        return <DashboardPage onNavigate={handleSelectView} />;
    }
  };

  return (
    <AppShell
      activeView={activeView}
      viewTitle={VIEW_TITLES[activeView]}
      onSelectView={handleSelectView}
      fields={state.fields.map((f) => ({ id: f.id, name: f.name }))}
      activeFieldId={state.activeFieldId}
      onSelectField={(fieldId) => dispatch({ type: 'SELECT_FIELD', fieldId })}
      simulationStatus={state.simulationConfig.status}
      activeAlertCount={unacknowledgedAlertCount}
    >
      <div className="space-y-4">
        {storageWarning && (
          <Banner
            variant="warning"
            title="LocalStorage Notice"
            action={
              <Button size="sm" variant="ghost" onClick={dismissStorageWarning}>
                Dismiss
              </Button>
            }
          >
            {storageWarning}
          </Banner>
        )}
        {renderView()}
      </div>
    </AppShell>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <SoilSyncProvider>
        <SoilSyncWorkspace />
      </SoilSyncProvider>
    </ThemeProvider>
  );
}

export default App;
