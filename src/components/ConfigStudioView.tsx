import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, Package, Terminal } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type {
  GeneratorSettings,
  PanelDatabase,
  TargetOS,
  WorkspaceState,
} from '../types/puma';
import {
  generateCaddyfile,
  generateCurlInstallCommand,
  generateDockerCompose,
  generateInstallScript,
  generateSystemdService,
  generateTraefikConfig,
} from '../utils/configGenerator';

interface ConfigStudioViewProps {
  t: Translations;
  state: WorkspaceState;
  onUpdateSettings: (patch: Partial<GeneratorSettings>) => void;
  onNotify: (msg: string) => void;
}

type ConfigTab =
  | 'compose'
  | 'traefik'
  | 'caddyfile'
  | 'install'
  | 'systemd';

export function ConfigStudioView({
  t,
  state,
  onUpdateSettings,
  onNotify,
}: ConfigStudioViewProps) {
  const [activeFile, setActiveFile] = useState<ConfigTab>('compose');
  const [curlMode, setCurlMode] = useState<'standard' | 'configured'>('standard');
  const [copied, setCopied] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const curlCommand = useMemo(
    () => generateCurlInstallCommand(state, curlMode),
    [state, curlMode]
  );

  const files = useMemo(() => {
    return {
      compose: {
        filename: 'docker-compose.yml',
        desc: t.configs.fileDescCompose,
        content: generateDockerCompose(state),
      },
      traefik: {
        filename: 'traefik.yml',
        desc: t.configs.fileDescTraefik,
        content: generateTraefikConfig(state),
      },
      caddyfile: {
        filename: 'Caddyfile',
        desc: t.configs.fileDescCaddy,
        content: generateCaddyfile(state),
      },
      install: {
        filename: 'install-puma.sh',
        desc: t.configs.fileDescInstall,
        content: generateInstallScript(state),
      },
      systemd: {
        filename: 'puma-agent.service',
        desc: t.configs.fileDescSystemd,
        content: generateSystemdService(state),
      },
    };
  }, [state, t]);

  const current = files[activeFile];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(true);
      onNotify(t.configs.copiedToast);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked fallback ignored
    }
  };

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand);
      setCopiedCurl(true);
      onNotify(t.configs.copiedToast);
      window.setTimeout(() => setCopiedCurl(false), 1600);
    } catch {
      // Clipboard blocked fallback ignored
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([current.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = current.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBundle = () => {
    const bundle = {
      generatedAt: new Date().toISOString(),
      settings: state.generator,
      curlInstall: curlCommand,
      files: Object.values(files).reduce<Record<string, string>>((acc, f) => {
        acc[f.filename] = f.content;
        return acc;
      }, {}),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `puma-cloud-bundle-${state.generator.targetOs}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {t.configs.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.configs.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadBundle}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Package className="w-3.5 h-3.5" />
          <span>{t.configs.downloadBundle}</span>
        </button>
      </div>

      {/* Direct Install via curl */}
      <section className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-display font-semibold text-slate-900 dark:text-slate-100">
              {t.configs.curlTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.configs.curlSubtitle}
            </p>
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setCurlMode('standard')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                curlMode === 'standard'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.configs.curlModeStandard}
            </button>
            <button
              type="button"
              onClick={() => setCurlMode('configured')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                curlMode === 'configured'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t.configs.curlModeCustom}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-900 dark:bg-[#0B1120] border border-slate-800 rounded-lg">
          <div className="flex items-center gap-2.5 min-w-0 overflow-x-auto">
            <Terminal className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <code className="text-xs font-mono text-slate-100 whitespace-nowrap">
              {curlCommand}
            </code>
          </div>
          <button
            type="button"
            onClick={handleCopyCurl}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedCurl ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{t.configs.copyCurl}</span>
          </button>
        </div>
      </section>

      {/* Generator Parameters Panel */}
      <div className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.configs.osLabel}
          </label>
          <select
            value={state.generator.targetOs}
            onChange={(e) => onUpdateSettings({ targetOs: e.target.value as TargetOS })}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          >
            <option value="ubuntu">Ubuntu 24.04 LTS</option>
            <option value="debian">Debian 12 Bookworm</option>
            <option value="rocky">Rocky Linux 9</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.configs.panelDbLabel}
          </label>
          <select
            value={state.generator.panelDb}
            onChange={(e) =>
              onUpdateSettings({ panelDb: e.target.value as PanelDatabase })
            }
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          >
            <option value="sqlite">SQLite (Embedded)</option>
            <option value="mysql">MySQL 8.4</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.configs.baseDomainLabel}
          </label>
          <input
            type="text"
            value={state.generator.baseDomain}
            onChange={(e) => onUpdateSettings({ baseDomain: e.target.value })}
            className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.configs.acmeEmailLabel}
          </label>
          <input
            type="email"
            value={state.generator.acmeEmail}
            onChange={(e) => onUpdateSettings({ acmeEmail: e.target.value })}
            className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.configs.workersLabel}
          </label>
          <input
            type="number"
            min={1}
            max={16}
            value={state.generator.frankenPhpWorkers}
            onChange={(e) =>
              onUpdateSettings({
                frankenPhpWorkers: Math.max(1, Math.min(16, Number(e.target.value) || 2)),
              })
            }
            className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-end pb-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={state.generator.swarmEnabled}
              onChange={(e) => onUpdateSettings({ swarmEnabled: e.target.checked })}
              className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-600"
            />
            <span>{t.configs.swarmLabel}</span>
          </label>
        </div>
      </div>

      {/* Generated Artifacts Tabs + Code Viewer */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pt-2 md:pt-0">
            {(
              [
                'compose',
                'traefik',
                'caddyfile',
                'install',
                'systemd',
              ] as const
            ).map((key) => {
              const isSelected = activeFile === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveFile(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-3 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-100 font-medium'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{files[key].filename}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pb-2 md:pb-0 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{t.configs.copyFile}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSingle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.configs.downloadFile}</span>
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-slate-50 dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
          {current.desc}
        </div>

        <pre className="p-5 bg-slate-900 dark:bg-[#0B1120] font-mono text-xs text-slate-200 overflow-x-auto max-h-[540px] leading-relaxed">
          {current.content}
        </pre>
      </div>
    </div>
  );
}
