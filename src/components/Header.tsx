import { ChevronRight, FileCode2, Menu, Moon, Plus, Sun } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { NavSection, ThemeMode } from '../types/puma';

interface HeaderProps {
  t: Translations;
  activeNav: NavSection;
  selectedAppName?: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  onOpenDeployModal: () => void;
  onOpenConfigStudio: () => void;
}

export function Header({
  t,
  activeNav,
  selectedAppName,
  theme,
  onToggleTheme,
  onOpenMobileNav,
  onOpenDeployModal,
  onOpenConfigStudio,
}: HeaderProps) {
  const sectionLabel = t.nav[activeNav];

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex items-center gap-1.5 text-sm min-w-0" aria-label="Breadcrumb">
          <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t.header.workspace}
          </span>
          <ChevronRight
            className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0"
            aria-hidden="true"
          />
          <span
            className={`whitespace-nowrap truncate ${
              selectedAppName && activeNav === 'apps'
                ? 'text-slate-500 dark:text-slate-400'
                : 'text-slate-900 dark:text-slate-100 font-medium'
            }`}
          >
            {sectionLabel}
          </span>
          {selectedAppName && activeNav === 'apps' && (
            <>
              <ChevronRight
                className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0"
                aria-hidden="true"
              />
              <span className="text-slate-900 dark:text-slate-100 font-medium font-mono truncate">
                {selectedAppName}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          title={t.sidebar.themeLabel}
          aria-label={t.sidebar.themeLabel}
          className="p-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {activeNav !== 'configs' && (
          <button
            type="button"
            onClick={onOpenConfigStudio}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FileCode2 className="w-3.5 h-3.5 shrink-0" />
            <span>{t.header.openConfigs}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenDeployModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>{t.header.deployApp}</span>
        </button>
      </div>
    </header>
  );
}
