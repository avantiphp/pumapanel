import { useState } from 'react';
import { Rocket, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { NewDeployInput } from '../store/useWorkspace';
import type { EnvVar, SourceType } from '../types/puma';

interface DeployModalProps {
  t: Translations;
  open: boolean;
  baseDomain: string;
  onClose: () => void;
  onSubmit: (input: NewDeployInput) => void;
}

export function DeployModal({
  t,
  open,
  baseDomain,
  onClose,
  onSubmit,
}: DeployModalProps) {
  const [name, setName] = useState('');
  const [sourceType, setSourceType] = useState<SourceType>('dockerfile');
  const [sourceRef, setSourceRef] = useState('Dockerfile');
  const [gitBranch, setGitBranch] = useState('main');
  const [dockerfileSnippet, setDockerfileSnippet] = useState(
    'FROM dunglas/frankenphp:1-php8.6-alpine\nCOPY . /app\nEXPOSE 8080'
  );
  const [composeSnippet, setComposeSnippet] = useState(
    'services:\n  web:\n    build: .\n    ports:\n      - "3000:3000"'
  );
  const [internalPort, setInternalPort] = useState('8080');
  const [memoryLimitMb, setMemoryLimitMb] = useState('512');
  const [domain, setDomain] = useState('');
  const [sslEnabled, setSslEnabled] = useState(true);
  const [rawEnv, setRawEnv] = useState('APP_ENV=production');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSourceChange = (next: SourceType) => {
    setSourceType(next);
    if (next === 'dockerfile') setSourceRef('Dockerfile');
    if (next === 'compose') setSourceRef('docker-compose.yml');
    if (next === 'image') setSourceRef('nginx:1.27-alpine');
    if (next === 'git') setSourceRef('https://github.com/acme/service.git');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().toLowerCase();
    if (!cleanName) {
      setError(t.deployModal.errNameRequired);
      return;
    }
    if (!/^[a-z0-9-]+$/.test(cleanName)) {
      setError(t.deployModal.errNameInvalid);
      return;
    }
    const portNum = Number(internalPort);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      setError(t.deployModal.errPortInvalid);
      return;
    }

    const envVars: EnvVar[] = rawEnv
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line, i) => {
        const idx = line.indexOf('=');
        const k = line.slice(0, idx).trim().toUpperCase();
        const v = line.slice(idx + 1).trim();
        return {
          id: `env-init-${Date.now()}-${i}`,
          key: k,
          value: v,
          isSecret: /SECRET|PASS|KEY|TOKEN/i.test(k),
        };
      });

    onSubmit({
      name: cleanName,
      sourceType,
      sourceRef: sourceRef.trim() || cleanName,
      gitBranch: sourceType === 'git' ? gitBranch.trim() || 'main' : undefined,
      dockerfileSnippet: sourceType === 'dockerfile' ? dockerfileSnippet : undefined,
      composeSnippet: sourceType === 'compose' ? composeSnippet : undefined,
      internalPort: portNum,
      memoryLimitMb: Math.max(128, Number(memoryLimitMb) || 512),
      domain: domain.trim() || `${cleanName}.${baseDomain}`,
      sslEnabled,
      envVars,
    });

    setName('');
    setDomain('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70">
      <div className="w-full max-w-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
              {t.deployModal.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.deployModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.appName}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                placeholder="checkout-api"
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.domain}
              </label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder={`${name ? name.toLowerCase() : 'app'}.${baseDomain}`}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.deployModal.sourceMethod}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'dockerfile', label: t.deployModal.sourceDockerfile },
                  { id: 'compose', label: t.deployModal.sourceCompose },
                  { id: 'image', label: t.deployModal.sourceImage },
                  { id: 'git', label: t.deployModal.sourceGit },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSourceChange(m.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    sourceType === m.id
                      ? 'bg-blue-50 dark:bg-blue-600/20 border-blue-500 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-50 dark:bg-[#0B1120] border-slate-300 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {sourceType === 'image' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.sourceRefLabelImage}
              </label>
              <input
                type="text"
                value={sourceRef}
                onChange={(e) => setSourceRef(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {sourceType === 'git' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.deployModal.sourceRefLabelGit}
                </label>
                <input
                  type="text"
                  value={sourceRef}
                  onChange={(e) => setSourceRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.deployModal.gitBranch}
                </label>
                <input
                  type="text"
                  value={gitBranch}
                  onChange={(e) => setGitBranch(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {sourceType === 'dockerfile' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.dockerfileContent}
              </label>
              <textarea
                rows={3}
                value={dockerfileSnippet}
                onChange={(e) => setDockerfileSnippet(e.target.value)}
                className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {sourceType === 'compose' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.composeContent}
              </label>
              <textarea
                rows={4}
                value={composeSnippet}
                onChange={(e) => setComposeSnippet(e.target.value)}
                className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.internalPort}
              </label>
              <input
                type="number"
                value={internalPort}
                onChange={(e) => setInternalPort(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.deployModal.memoryLimit}
              </label>
              <input
                type="number"
                step={64}
                value={memoryLimitMb}
                onChange={(e) => setMemoryLimitMb(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.deployModal.initialEnv}
            </label>
            <textarea
              rows={2}
              value={rawEnv}
              onChange={(e) => setRawEnv(e.target.value)}
              className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sslEnabled}
              onChange={(e) => setSslEnabled(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-blue-600"
            />
            <span>{t.deployModal.enableSsl}</span>
          </label>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
            >
              {t.deployModal.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{t.deployModal.submit}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
