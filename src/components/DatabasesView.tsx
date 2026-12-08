import { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  HardDrive,
  Play,
  Plus,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { DATABASE_CATALOG } from '../data/seed';
import type { Translations } from '../i18n/translations';
import type {
  DatabaseCatalogDef,
  DatabaseInstance,
  Language,
} from '../types/puma';
import { buildDatabaseConnectionUri } from '../utils/configGenerator';
import { StatusLabel } from './StatusLabel';

interface DatabasesViewProps {
  t: Translations;
  language: Language;
  databases: DatabaseInstance[];
  onProvision: (input: {
    name: string;
    engine: DatabaseCatalogDef['engine'];
    version: string;
    databaseName: string;
  }) => void;
  onToggleState: (id: string) => void;
  onDelete: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function DatabasesView({
  t,
  language,
  databases,
  onProvision,
  onToggleState,
  onDelete,
  onNotify,
}: DatabasesViewProps) {
  const [selectedCatalog, setSelectedCatalog] = useState<DatabaseCatalogDef | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [versionInput, setVersionInput] = useState('');
  const [dbSchemaInput, setDbSchemaInput] = useState('app_prod');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openModal = (def: DatabaseCatalogDef) => {
    setSelectedCatalog(def);
    setNameInput(`${def.engine === 'postgresql' ? 'postgres' : def.engine}-01`);
    setVersionInput(def.defaultVersion);
    setDbSchemaInput(def.engine === 'redis' ? '0' : 'app_prod');
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(t.toasts.copied);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatalog || !nameInput.trim()) return;
    onProvision({
      name: nameInput,
      engine: selectedCatalog.engine,
      version: versionInput,
      databaseName: dbSchemaInput,
    });
    setSelectedCatalog(null);
    onNotify(t.toasts.dbProvisioned);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          {t.databases.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.databases.subtitle}
        </p>
      </div>

      {/* One-Click Database Engines Catalog */}
      <section className="space-y-3">
        <h2 className="text-sm font-display font-semibold text-slate-800 dark:text-slate-200">
          {t.databases.catalogTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {DATABASE_CATALOG.map((def) => (
            <div
              key={def.engine}
              className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                    {def.label}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    :{def.defaultPort}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {language === 'pt' ? def.descriptionPt : def.descriptionEn}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800/80">
                <span className="text-xs font-mono text-slate-500">v{def.defaultVersion}</span>
                <button
                  type="button"
                  onClick={() => openModal(def)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.databases.provisionBtn}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Provisioned Instances */}
      <section className="space-y-3">
        <h2 className="text-sm font-display font-semibold text-slate-800 dark:text-slate-200">
          {t.databases.instancesTitle}
        </h2>

        {databases.length === 0 ? (
          <div className="p-10 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl text-center space-y-2">
            <Database className="w-6 h-6 text-slate-400 dark:text-slate-500 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.databases.emptyTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t.databases.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {databases.map((db) => {
              const uri = buildDatabaseConnectionUri(db);
              const revealed = !!revealedIds[db.id];
              return (
                <div
                  key={db.id}
                  className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {db.name}
                        </h3>
                        <StatusLabel status={db.status} label={t.status[db.status]} />
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="capitalize">{db.engine}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{db.version}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{db.memoryMb} MB RAM</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleState(db.id)}
                        className="p-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800"
                        title={db.status === 'running' ? t.apps.btnStop : t.apps.btnStart}
                      >
                        {db.status === 'running' ? (
                          <Square className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {confirmDeleteId === db.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDelete(db.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 text-xs font-medium text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-900/70 border border-red-300 dark:border-red-700 rounded-md"
                        >
                          {t.apps.confirmDelete}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(db.id)}
                          className="p-1.5 text-red-600 dark:text-red-400 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:border-red-400 dark:hover:border-red-800/70"
                          title={t.apps.btnDelete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Connection URI & Volume */}
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                        <span>{t.databases.connectionString}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((p) => ({ ...p, [db.id]: !p[db.id] }))
                            }
                            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                          >
                            {revealed ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>{revealed ? t.databases.hide : t.databases.reveal}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(uri, `uri-${db.id}`)}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
                          >
                            {copiedId === `uri-${db.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{t.databases.copyConn}</span>
                          </button>
                        </div>
                      </div>
                      <div className="font-mono text-slate-800 dark:text-slate-200 truncate">
                        {revealed
                          ? uri
                          : uri.replace(db.password, '••••••••••••')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400 font-mono">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <HardDrive className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span className="truncate">{db.hostPath}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(db.password, `pw-${db.id}`)}
                        className="text-xs font-sans text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 whitespace-nowrap"
                      >
                        {copiedId === `pw-${db.id}` ? t.toasts.copied : t.databases.copyPass}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Provision Modal */}
      {selectedCatalog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70">
          <div className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                {t.databases.modalTitle} · {selectedCatalog.label}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCatalog(null)}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.databases.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.databases.versionLabel}
                  </label>
                  <select
                    value={versionInput}
                    onChange={(e) => setVersionInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    {selectedCatalog.versions.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.databases.dbNameLabel}
                  </label>
                  <input
                    type="text"
                    value={dbSchemaInput}
                    disabled={selectedCatalog.engine === 'redis'}
                    onChange={(e) => setDbSchemaInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCatalog(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {t.apps.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
                >
                  {t.databases.createBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
