import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileCode2,
  Lock,
  RotateCw,
  Server,
  Terminal,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { ClusterNode, DatabaseInstance, ServiceRecord } from '../types/puma';
import { StatusLabel } from './StatusLabel';

interface OverviewViewProps {
  t: Translations;
  services: ServiceRecord[];
  databases: DatabaseInstance[];
  nodes: ClusterNode[];
  panelRamMb: number;
  onInspectLogs: (serviceId: string) => void;
  onRestartService: (serviceId: string) => void;
  onOpenConfigs: () => void;
  onOpenDeployModal: () => void;
  onNotify: (msg: string) => void;
}

export function OverviewView({
  t,
  services,
  databases,
  nodes,
  panelRamMb,
  onInspectLogs,
  onRestartService,
  onOpenConfigs,
  onOpenDeployModal,
  onNotify,
}: OverviewViewProps) {
  const [copiedCurl, setCopiedCurl] = useState(false);
  const runningApps = services.filter((s) => s.status === 'running').length;
  const runningDbs = databases.filter((d) => d.status === 'running').length;
  const sslRoutes = services.filter((s) => s.sslEnabled).length;
  const curlCmd =
    'curl -fsSL https://raw.githubusercontent.com/avantiphp/pumapanel/v1.0.0/install.sh | bash';

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCmd);
      setCopiedCurl(true);
      onNotify(t.configs.copiedToast);
      window.setTimeout(() => setCopiedCurl(false), 1600);
    } catch {
      // Clipboard blocked fallback ignored
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          {t.overview.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {t.overview.subtitle}
        </p>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.kpiActiveApps}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {runningApps}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              / {services.length}
            </span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.kpiRunningDbs}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {runningDbs}
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              / {databases.length}
            </span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.kpiPanelRam}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {panelRamMb} MB
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.kpiRamTarget}
            </span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.overview.kpiSslRoutes}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {sslRoutes}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Let&apos;s Encrypt</span>
            </span>
          </div>
        </div>
      </div>

      {/* Manager & Agent Topology Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              {t.overview.topologyTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.overview.topologySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenConfigs}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors whitespace-nowrap"
          >
            <span>{t.header.openConfigs}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {nodes.map((node) => {
            const nodeMemory = node.frankenPhpRamMb + node.agentRamMb;
            return (
              <div
                key={node.id}
                className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Server
                        className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {node.hostname}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {node.role === 'manager'
                          ? t.overview.managerRole
                          : t.overview.agentRole}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{node.os}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{node.ipAddress}</span>
                    </div>
                  </div>
                  <StatusLabel status={node.status} label={t.status[node.status]} />
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500">Runtime</div>
                    <div className="mt-1 text-slate-800 dark:text-slate-200 font-medium truncate">
                      {node.role === 'manager' ? 'FrankenPHP 8.6' : 'PHP CLI Daemon'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Docker Engine</div>
                    <div className="mt-1 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      v{node.dockerVersion}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-500">Daemon RAM</div>
                    <div className="mt-1 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
                      {nodeMemory} MB
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Install via curl */}
        <div className="p-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.configs.curlTitle}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {t.configs.curlSubtitle}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2.5 px-3 py-2 bg-slate-900 dark:bg-[#0B1120] border border-slate-800 rounded-lg min-w-0">
            <code className="text-xs font-mono text-slate-100 truncate">
              {curlCmd}
            </code>
            <button
              type="button"
              onClick={handleCopyCurl}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 rounded hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedCurl ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{t.configs.copyCurl}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Services High-Density Table */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
            {t.overview.servicesTableTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {t.overview.servicesTableSubtitle}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {services.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.overview.noServices}
              </p>
              <button
                type="button"
                onClick={onOpenDeployModal}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
              >
                {t.header.deployApp}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">{t.overview.colService}</th>
                    <th className="py-3 px-4">{t.overview.colSource}</th>
                    <th className="py-3 px-4">{t.overview.colDomain}</th>
                    <th className="py-3 px-4 text-right">{t.overview.colResources}</th>
                    <th className="py-3 px-4">{t.overview.colStatus}</th>
                    <th className="py-3 px-4 text-right">{t.overview.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-sm">
                  {services.map((svc) => (
                    <tr
                      key={svc.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-mono font-medium text-slate-900 dark:text-slate-100">
                          {svc.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums">
                          :{svc.internalPort} · {svc.replicas}x
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-medium text-slate-700 dark:text-slate-300 capitalize">
                          {svc.sourceType}
                        </div>
                        <div className="text-xs text-slate-500 font-mono max-w-[200px] truncate">
                          {svc.sourceRef}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs font-mono text-slate-800 dark:text-slate-200">
                          {svc.domain}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {svc.sslEnabled ? 'Traefik · HTTPS' : 'Traefik · HTTP'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                        <div>{svc.cpuPercent.toFixed(1)}% CPU</div>
                        <div className="text-slate-500">
                          {svc.memoryMb} / {svc.memoryLimitMb} MB
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusLabel status={svc.status} label={t.status[svc.status]} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectLogs(svc.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                            <span>{t.overview.actionLogs}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRestartService(svc.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                            title={t.overview.actionRestart}
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={onOpenConfigs}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                            title={t.overview.actionConfig}
                          >
                            <FileCode2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
