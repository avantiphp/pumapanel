/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppsView } from './components/AppsView';
import { ConfigStudioView } from './components/ConfigStudioView';
import { DatabasesView } from './components/DatabasesView';
import { DeployModal } from './components/DeployModal';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { Sidebar } from './components/Sidebar';
import { TemplatesView } from './components/TemplatesView';
import { translations } from './i18n/translations';
import { useWorkspace } from './store/useWorkspace';
import type { AppDetailTab, NavSection } from './types/puma';

export default function App() {
  const {
    state,
    logsPaused,
    setLogsPaused,
    setLanguage,
    setTheme,
    toggleSidebarCollapsed,
    updateGeneratorSettings,
    deployService,
    redeployService,
    restartService,
    toggleServiceState,
    updateServiceReplicas,
    deleteService,
    updateServiceEnvVars,
    updateServiceDomain,
    clearServiceLogs,
    provisionDatabase,
    toggleDatabaseState,
    deleteDatabase,
    deployOneClickTemplate,
    resetWorkspace,
  } = useWorkspace();

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(
    state.services[0]?.id ?? null
  );
  const [appTab, setAppTab] = useState<AppDetailTab>('overview');
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = translations[state.language];

  useEffect(() => {
    document.documentElement.lang = state.language === 'pt' ? 'pt-BR' : 'en';
  }, [state.language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const managerNode = state.nodes.find((n) => n.role === 'manager') ?? state.nodes[0];
  const panelRamMb = managerNode
    ? managerNode.frankenPhpRamMb + managerNode.agentRamMb
    : 136;

  const selectedApp = state.services.find((s) => s.id === selectedAppId) ?? state.services[0];

  const handleInspectLogs = (serviceId: string) => {
    setSelectedAppId(serviceId);
    setAppTab('logs');
    setActiveNav('apps');
  };

  const handleExportWorkspaceJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'puma-cloud-workspace.json';
    a.click();
    URL.revokeObjectURL(url);
    notify(t.toasts.saved);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      <Sidebar
        t={t}
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        language={state.language}
        onChangeLanguage={setLanguage}
        theme={state.theme}
        onChangeTheme={setTheme}
        collapsed={state.sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        appCount={state.services.length}
        dbCount={state.databases.length}
        panelRamMb={panelRamMb}
        onExportJson={handleExportWorkspaceJson}
        onResetWorkspace={() => {
          resetWorkspace();
          notify(t.toasts.workspaceReset);
        }}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          t={t}
          activeNav={activeNav}
          selectedAppName={selectedApp?.name}
          theme={state.theme}
          onToggleTheme={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenDeployModal={() => setDeployModalOpen(true)}
          onOpenConfigStudio={() => setActiveNav('configs')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeNav === 'overview' && (
            <OverviewView
              t={t}
              services={state.services}
              databases={state.databases}
              nodes={state.nodes}
              panelRamMb={panelRamMb}
              onInspectLogs={handleInspectLogs}
              onRestartService={(id) => {
                restartService(id);
                notify(t.toasts.restarted);
              }}
              onOpenConfigs={() => setActiveNav('configs')}
              onOpenDeployModal={() => setDeployModalOpen(true)}
              onNotify={notify}
            />
          )}

          {activeNav === 'apps' && (
            <AppsView
              t={t}
              services={state.services}
              selectedId={selectedAppId}
              activeTab={appTab}
              logsPaused={logsPaused}
              onSelectService={(id) => setSelectedAppId(id)}
              onChangeTab={setAppTab}
              onToggleLogsPaused={() => setLogsPaused((p) => !p)}
              onRedeploy={(id) => {
                redeployService(id);
                setAppTab('logs');
                notify(t.toasts.deployStarted);
              }}
              onRestart={(id) => {
                restartService(id);
                notify(t.toasts.restarted);
              }}
              onToggleState={(id) => {
                const target = state.services.find((s) => s.id === id);
                toggleServiceState(id);
                notify(target?.status === 'stopped' ? t.toasts.started : t.toasts.stopped);
              }}
              onUpdateReplicas={updateServiceReplicas}
              onDelete={(id) => {
                deleteService(id);
                setSelectedAppId(null);
                notify(t.toasts.deleted);
              }}
              onUpdateEnvVars={updateServiceEnvVars}
              onUpdateDomain={updateServiceDomain}
              onClearLogs={clearServiceLogs}
              onOpenDeployModal={() => setDeployModalOpen(true)}
              onNotify={notify}
            />
          )}

          {activeNav === 'databases' && (
            <DatabasesView
              t={t}
              language={state.language}
              databases={state.databases}
              onProvision={provisionDatabase}
              onToggleState={toggleDatabaseState}
              onDelete={(id) => {
                deleteDatabase(id);
                notify(t.toasts.deleted);
              }}
              onNotify={notify}
            />
          )}

          {activeNav === 'templates' && (
            <TemplatesView
              t={t}
              language={state.language}
              baseDomain={state.generator.baseDomain}
              onDeployTemplate={(tpl, appName, domain) => {
                deployOneClickTemplate(tpl, appName, domain);
                setActiveNav('apps');
                setAppTab('logs');
                notify(t.toasts.templateDeployed);
              }}
            />
          )}

          {activeNav === 'configs' && (
            <ConfigStudioView
              t={t}
              state={state}
              onUpdateSettings={updateGeneratorSettings}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <DeployModal
        t={t}
        open={deployModalOpen}
        baseDomain={state.generator.baseDomain}
        onClose={() => setDeployModalOpen(false)}
        onSubmit={(input) => {
          const created = deployService(input);
          setSelectedAppId(created.id);
          setAppTab('logs');
          setActiveNav('apps');
          notify(t.toasts.deployStarted);
        }}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-slate-100 shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
