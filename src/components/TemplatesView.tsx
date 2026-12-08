import { useMemo, useState } from 'react';
import { Rocket, Search, X } from 'lucide-react';
import { ONE_CLICK_TEMPLATES } from '../data/seed';
import type { Translations } from '../i18n/translations';
import type { Language, OneClickTemplateDef } from '../types/puma';

interface TemplatesViewProps {
  t: Translations;
  language: Language;
  baseDomain: string;
  onDeployTemplate: (
    template: OneClickTemplateDef,
    appName: string,
    domain: string
  ) => void;
}

export function TemplatesView({
  t,
  language,
  baseDomain,
  onDeployTemplate,
}: TemplatesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedTpl, setSelectedTpl] = useState<OneClickTemplateDef | null>(null);
  const [appName, setAppName] = useState('');
  const [domain, setDomain] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ONE_CLICK_TEMPLATES;
    return ONE_CLICK_TEMPLATES.filter(
      (tpl) =>
        tpl.name.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.descriptionPt.toLowerCase().includes(q) ||
        tpl.descriptionEn.toLowerCase().includes(q)
    );
  }, [search]);

  const openDeploy = (tpl: OneClickTemplateDef) => {
    setSelectedTpl(tpl);
    setAppName(tpl.id);
    setDomain(`${tpl.id}.${baseDomain}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTpl || !appName.trim() || !domain.trim()) return;
    onDeployTemplate(selectedTpl, appName, domain);
    setSelectedTpl(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {t.templates.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.templates.subtitle}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.templates.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                  {tpl.name}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {tpl.category}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {language === 'pt' ? tpl.descriptionPt : tpl.descriptionEn}
              </p>
              <div className="text-[11px] font-mono text-slate-500 truncate">{tpl.image}</div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                :{tpl.defaultPort} · {tpl.memoryLimitMb}MB
                {tpl.recommendedDb ? ` · +${tpl.recommendedDb}` : ''}
              </div>
              <button
                type="button"
                onClick={() => openDeploy(tpl)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>{t.templates.deployOneClick}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70">
          <div className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-slate-100">
                {t.templates.modalTitle} · {selectedTpl.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTpl(null)}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.templates.appNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.templates.domainLabel}
                </label>
                <input
                  type="text"
                  required
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-[#0B1120] border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
              {selectedTpl.recommendedDb && (
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                  {t.templates.includesDb}:{' '}
                  <span className="font-mono text-slate-900 dark:text-slate-200">
                    {selectedTpl.recommendedDb}
                  </span>
                  . {t.templates.autoDbNote}
                </p>
              )}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTpl(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {t.apps.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
                >
                  {t.templates.confirmDeploy}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
