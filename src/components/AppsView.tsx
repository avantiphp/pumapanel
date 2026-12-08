import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  HardDrive,
  Pause,
  Play,
  Plus,
  Rocket,
  RotateCw,
  Search,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type {
  AppDetailTab,
  EnvVar,
  LogLevel,
  ServiceRecord,
  ServiceStatus,
} from '../types/puma';
import {
  buildEnvFileContent,
  buildTraefikLabelsForService,
} from '../utils/configGenerator';
import { StatusLabel } from './StatusLabel';

interface AppsViewProps {
  t: Translations;
  services: ServiceRecord[];
  selectedId: string | null;
  activeTab: AppDetailTab;
  logsPaused: boolean;
  onSelectService: (id: string) => void;
  onChangeTab: (tab: AppDetailTab) => void;
  onToggleLogsPaused: () => void;
  onRedeploy: (id: string) => void;
  onRestart: (id: string) => void;
  onToggleState: (id: string) => void;
  onUpdateReplicas: (id: string, replicas: number) => void;
  onDelete: (id: string) => void;
  onUpdateEnvVars: (id: string, envVars: EnvVar[]) => void;
  onUpdateDomain: (id: string, domain: string, sslEnabled: boolean) => void;
  onClearLogs: (id: string) => void;
  onOpenDeployModal: () => void;
  onNotify: (msg: string) => void;
}

export function AppsView({
  t,
  services,
  selectedId,
  activeTab,
  logsPaused,
  onSelectService,
  onChangeTab,
  onToggleLogsPaused,
  onRedeploy,
  onRestart,
  onToggleState,
  onUpdateReplicas,
  onDelete,
  onUpdateEnvVars,
  onUpdateDomain,
  onClearLogs,
  onOpenDeployModal,
  onNotify,
}: AppsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [newKey, setNewKey] = useState('');
  const [newVal, setNewVal] = useState('');
  const [newSecret, setNewSecret] = useState(false);
  const [envError, setEnvError] = useState('');
  const [revealedEnvIds, setRevealedEnvIds] = useState<Record<string, boolean>>({});
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const [logLevelFilter, setLogLevelFilter] = useState<'ALL' | LogLevel>('ALL');
  const [logSearch, setLogSearch] = useState('');

  const selectedApp = useMemo(
    () => services.find((s) => s.id === selectedId) ?? services[0] ?? null,
    [services, selectedId]
  );

  const [domainDraft, setDomainDraft] = useState(selectedApp?.domain ?? '');
  const [sslDraft, setSslDraft] = useState(selectedApp?.sslEnabled ?? true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedApp) {
      setDomainDraft(selectedApp.domain);
      setSslDraft(selectedApp.sslEnabled);
      setEnvError('');
      setConfirmDeleteId(null);
    }
  }, [selectedApp?.id, selectedApp?.domain, selectedApp?.sslEnabled]);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      const matchesStatus = statusFilter === 'all' || svc.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.domain.toLowerCase().includes(q) ||
        svc.sourceRef.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [services, statusFilter, search]);

  const filteredLogs = useMemo(() => {
    if (!selectedApp) return [];
    const q = logSearch.trim().toLowerCase();
    return selectedApp.logs.filter((entry) => {
      const levelMatch = logLevelFilter === 'ALL' || entry.level === logLevelFilter;
      const textMatch =
        !q ||
        entry.message.toLowerCase().includes(q) ||
        entry.source.toLowerCase().includes(q);
      return levelMatch && textMatch;
    });
  }, [selectedApp, logLevelFilter, logSearch]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(t.toasts.copied);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleAddEnv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const cleanKey = newKey.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    if (!cleanKey) return;
    if (selectedApp.envVars.some((v) => v.key === cleanKey)) {
      setEnvError(t.apps.envDuplicateErr);
      return;
    }
    const next: EnvVar[] = [
      ...selectedApp.envVars,
      {
        id: `env-${Date.now().toString(36)}`,
        key: cleanKey,
        value: newVal,
        isSecret: newSecret,
      },
    ];
    onUpdateEnvVars(selectedApp.id, next);
    setNewKey('');
    setNewVal('');
    setNewSecret(false);
    setEnvError('');
    onNotify(t.toasts.saved);
  };

  const handleApplyBulkEnv = () => {
    if (!selectedApp) return;
    const lines = bulkText.split(/\r?\n/);
    const map = new Map<string, EnvVar>();
    for (const existing of selectedApp.envVars) {
      map.set(existing.key, existing);
    }

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!key) continue;
      const looksSecret = /SECRET|PASS|KEY|TOKEN|URL/i.test(key);
      map.set(key, {
        id: map.get(key)?.id ?? `env-${Math.random().toString(36).slice(2, 8)}`,
        key,
        value: val,
        isSecret: map.get(key)?.isSecret ?? looksSecret,
      });
    }

    onUpdateEnvVars(selectedApp.id, Array.from(map.values()));
    setBulkOpen(false);
    setBulkText('');
    onNotify(t.toasts.envImported);
  };

  const handleDownloadEnv = () => {
    if (!selectedApp) return;
    const content = buildEnvFileContent(selectedApp.envVars);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedApp.name}.env`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadLogs = () => {
    if (!selectedApp) return;
    const content = selectedApp.logs
      .map((l) => `[${l.timestamp}] [${l.level}] [${l.source}] ${l.message}`)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedApp.name}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {t.apps.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.apps.subtitle}</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.apps.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          {(['all', 'running', 'building', 'stopped'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {st === 'all' ? t.apps.filterAll : t.status[st]}
            </button>
          ))}
        </div>
      </div>

      {filteredServices.length === 0 ? (
        <div className="p-12 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl text-center space-y-3">
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
            {t.apps.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {t.apps.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onOpenDeployModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.apps.newDeployBtn}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* App Selector List */}
          <div className="xl:col-span-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800/80 overflow-hidden">
            {filteredServices.map((svc) => {
              const isSelected = selectedApp?.id === svc.id;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onSelectService(svc.id)}
                  className={`w-full text-left p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800/70'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {svc.name}
                    </span>
                    <StatusLabel status={svc.status} label={t.status[svc.status]} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                    <span className="capitalize">{svc.sourceType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono truncate">{svc.domain}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
                    <span>CPU {svc.cpuPercent.toFixed(1)}%</span>
                    <span>
                      RAM {svc.memoryMb}/{svc.memoryLimitMb} MB
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* App Detail Workspace */}
          {selectedApp && (
            <div className="xl:col-span-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {/* App Header + Lifecycle Bar */}
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-lg font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {selectedApp.name}
                    </h2>
                    <StatusLabel
                      status={selectedApp.status}
                      label={t.status[selectedApp.status]}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">
                      {selectedApp.sslEnabled ? 'https://' : 'http://'}
                      {selectedApp.domain}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">:{selectedApp.internalPort}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{selectedApp.sourceType}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRedeploy(selectedApp.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>{t.apps.btnDeploy}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRestart(selectedApp.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{t.apps.btnRestart}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleState(selectedApp.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {selectedApp.status === 'stopped' ? (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{t.apps.btnStart}</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-3 h-3" />
                        <span>{t.apps.btnStop}</span>
                      </>
                    )}
                  </button>

                  {confirmDeleteId === selectedApp.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(selectedApp.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-900/70 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-800 transition-colors whitespace-nowrap"
                      >
                        {t.apps.confirmDelete}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 whitespace-nowrap"
                      >
                        {t.apps.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedApp.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-red-300 dark:hover:border-red-800/70 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.apps.btnDelete}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Detail Tabs */}
              <div className="px-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6 overflow-x-auto">
                {(
                  [
                    { id: 'overview', label: t.apps.tabOverview },
                    { id: 'env', label: `${t.apps.tabEnv} (${selectedApp.envVars.length})` },
                    { id: 'logs', label: t.apps.tabLogs },
                    { id: 'domains', label: t.apps.tabDomains },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeTab(tab.id)}
                    className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-100'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-5">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {t.apps.cpuLabel}
                        </div>
                        <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {selectedApp.cpuPercent.toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {t.apps.ramLabel}
                        </div>
                        <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {selectedApp.memoryMb} MB
                        </div>
                      </div>
                      <div className="p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {t.apps.portLabel}
                        </div>
                        <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {selectedApp.internalPort}
                        </div>
                      </div>
                      <div className="p-3.5 bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {t.apps.replicasLabel}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateReplicas(selectedApp.id, selectedApp.replicas - 1)
                            }
                            className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-mono"
                          >
                            -
                          </button>
                          <span className="text-lg font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {selectedApp.replicas}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateReplicas(selectedApp.id, selectedApp.replicas + 1)
                            }
                            className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-mono"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t.apps.sourceLabel}
                      </div>
                      <div className="p-3.5 bg-slate-900 dark:bg-[#0B1120] border border-slate-800 rounded-lg font-mono text-xs text-slate-300 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 uppercase">{selectedApp.sourceType}:</span>
                          <span className="text-slate-100">{selectedApp.sourceRef}</span>
                          {selectedApp.gitBranch && (
                            <span className="text-blue-400">#{selectedApp.gitBranch}</span>
                          )}
                        </div>
                        {selectedApp.dockerfileSnippet && (
                          <pre className="pt-2 border-t border-slate-800 text-[11px] text-slate-300 overflow-x-auto leading-relaxed">
                            {selectedApp.dockerfileSnippet}
                          </pre>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t.apps.volumesLabel}
                      </div>
                      {selectedApp.volumes.length === 0 ? (
                        <p className="text-xs text-slate-500">{t.apps.noVolumes}</p>
                      ) : (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-[#0B1120]">
                          {selectedApp.volumes.map((vol) => (
                            <div
                              key={vol.id}
                              className="px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-mono text-slate-700 dark:text-slate-300"
                            >
                              <HardDrive className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                              <span className="truncate">{vol.hostPath}</span>
                              <span className="text-slate-400 dark:text-slate-600">-&gt;</span>
                              <span className="text-blue-600 dark:text-blue-400 truncate">
                                {vol.containerPath}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'env' && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {t.apps.envTitle}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {t.apps.envSubtitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setBulkOpen((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{t.apps.envBulkBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadEnv}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.apps.envExportBtn}</span>
                        </button>
                      </div>
                    </div>

                    {bulkOpen && (
                      <div className="p-4 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {t.apps.envBulkTitle}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {t.apps.envBulkHint}
                        </p>
                        <textarea
                          rows={4}
                          value={bulkText}
                          onChange={(e) => setBulkText(e.target.value)}
                          placeholder={'APP_ENV=production\nAPI_SECRET=my_secret_key'}
                          className="w-full p-2.5 text-xs font-mono bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setBulkOpen(false)}
                            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                          >
                            {t.apps.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={handleApplyBulkEnv}
                            className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500"
                          >
                            {t.apps.envBulkApply}
                          </button>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleAddEnv} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={newKey}
                        onChange={(e) => {
                          setNewKey(e.target.value);
                          setEnvError('');
                        }}
                        placeholder={t.apps.envKeyPlaceholder}
                        className="sm:col-span-4 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                      />
                      <input
                        type="text"
                        value={newVal}
                        onChange={(e) => setNewVal(e.target.value)}
                        placeholder={t.apps.envValPlaceholder}
                        className="sm:col-span-5 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                      />
                      <label className="sm:col-span-1 flex items-center justify-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={newSecret}
                          onChange={(e) => setNewSecret(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-600"
                        />
                        <span>{t.apps.envSecretLabel}</span>
                      </label>
                      <button
                        type="submit"
                        className="sm:col-span-2 px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
                      >
                        {t.apps.envAddBtn}
                      </button>
                    </form>
                    {envError && (
                      <p className="text-xs text-red-600 dark:text-red-400">{envError}</p>
                    )}

                    {selectedApp.envVars.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4">{t.apps.envEmpty}</p>
                    ) : (
                      <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800/80 bg-slate-50 dark:bg-[#0B1120]">
                        {selectedApp.envVars.map((env) => {
                          const revealed = !env.isSecret || revealedEnvIds[env.id];
                          return (
                            <div
                              key={env.id}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-mono"
                            >
                              <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                                <span className="sm:col-span-4 text-slate-900 dark:text-slate-200 font-medium truncate">
                                  {env.key}
                                </span>
                                <span className="sm:col-span-8 text-slate-600 dark:text-slate-400 truncate">
                                  {revealed ? env.value : '••••••••••••••••••••'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {env.isSecret && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedEnvIds((prev) => ({
                                        ...prev,
                                        [env.id]: !prev[env.id],
                                      }))
                                    }
                                    className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded"
                                    title={revealed ? t.databases.hide : t.databases.reveal}
                                  >
                                    {revealed ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleCopy(`${env.key}=${env.value}`, env.id)}
                                  className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded"
                                  title="Copy"
                                >
                                  {copiedId === env.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateEnvVars(
                                      selectedApp.id,
                                      selectedApp.envVars.filter((v) => v.id !== env.id)
                                    )
                                  }
                                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded"
                                  title={t.apps.btnDelete}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'logs' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {t.apps.logsTitle}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {t.apps.logsSubtitle}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={onToggleLogsPaused}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          {logsPaused ? (
                            <>
                              <Play className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>{t.apps.logsResume}</span>
                            </>
                          ) : (
                            <>
                              <Pause className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              <span>{t.apps.logsPause}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onClearLogs(selectedApp.id)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          {t.apps.logsClear}
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadLogs}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.apps.logsDownload}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <input
                        type="text"
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        placeholder={t.apps.logsSearch}
                        className="flex-1 px-3 py-1.5 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
                      />
                      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg">
                        {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setLogLevelFilter(lvl)}
                            className={`px-2.5 py-1 text-[11px] font-mono rounded transition-colors ${
                              logLevelFilter === lvl
                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-900 dark:bg-[#0B1120] border border-slate-800 rounded-lg p-3.5 h-80 overflow-y-auto font-mono text-xs leading-relaxed space-y-1">
                      {filteredLogs.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-slate-400">
                          {t.apps.logsEmpty}
                        </div>
                      ) : (
                        filteredLogs.map((log) => (
                          <div key={log.id} className="flex items-start gap-2.5">
                            <span className="text-slate-500 tabular-nums shrink-0">
                              {log.timestamp}
                            </span>
                            <span
                              className={`shrink-0 w-11 ${
                                log.level === 'ERROR'
                                  ? 'text-red-400'
                                  : log.level === 'WARN'
                                    ? 'text-amber-400'
                                    : 'text-emerald-400'
                              }`}
                            >
                              [{log.level}]
                            </span>
                            <span className="text-blue-400 shrink-0">{log.source}:</span>
                            <span className="text-slate-200 break-all">{log.message}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'domains' && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {t.apps.domainsTitle}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {t.apps.domainsSubtitle}
                      </p>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!domainDraft.trim()) return;
                        onUpdateDomain(selectedApp.id, domainDraft, sslDraft);
                        onNotify(t.toasts.saved);
                      }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-8 space-y-1.5">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                            {t.apps.domainInputLabel}
                          </label>
                          <div className="relative">
                            <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={domainDraft}
                              onChange={(e) => setDomainDraft(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-4">
                          <button
                            type="submit"
                            className="w-full px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
                          >
                            {t.apps.saveDomainBtn}
                          </button>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sslDraft}
                          onChange={(e) => setSslDraft(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-600"
                        />
                        <span>{t.apps.sslToggleLabel}</span>
                      </label>
                    </form>

                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t.apps.traefikLabelsPreview}
                      </div>
                      <pre className="p-3.5 bg-slate-900 dark:bg-[#0B1120] border border-slate-800 rounded-lg font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
                        {buildTraefikLabelsForService({
                          ...selectedApp,
                          domain: domainDraft || selectedApp.domain,
                          sslEnabled: sslDraft,
                        }).join('\n')}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
