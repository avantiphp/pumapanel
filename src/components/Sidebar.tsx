import { useState } from 'react';
import {
  Activity,
  Box,
  Database,
  Download,
  FileCode2,
  Layers,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { Language, NavSection, ThemeMode } from '../types/puma';

interface SidebarProps {
  t: Translations;
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  appCount: number;
  dbCount: number;
  panelRamMb: number;
  onExportJson: () => void;
  onResetWorkspace: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  t,
  activeNav,
  onSelectNav,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
  collapsed,
  onToggleCollapse,
  appCount,
  dbCount,
  panelRamMb,
  onExportJson,
  onResetWorkspace,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const navItems: Array<{
    id: NavSection;
    label: string;
    icon: typeof Activity;
    count?: number;
  }> = [
    { id: 'overview', label: t.nav.overview, icon: Activity },
    { id: 'apps', label: t.nav.apps, icon: Box, count: appCount },
    { id: 'databases', label: t.nav.databases, icon: Database, count: dbCount },
    { id: 'templates', label: t.nav.templates, icon: Layers },
    { id: 'configs', label: t.nav.configs, icon: FileCode2 },
  ];

  const ramPercent = Math.min(100, Math.round((panelRamMb / 256) * 100));
  const withinBudget = panelRamMb <= 256;

  const renderContent = (isCompact: boolean) => (
    <div
      className={`flex flex-col h-full bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 select-none transition-[width] duration-200 ${
        isCompact ? 'w-[72px]' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex items-center h-16 border-b border-slate-200 dark:border-slate-800 shrink-0 ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!isCompact ? (
          <button
            type="button"
            onClick={() => {
              onSelectNav('overview');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded min-w-0"
          >
            <span className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-display font-bold text-sm tracking-tight shrink-0">
              P
            </span>
            <span className="font-display font-semibold text-base tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
              {t.brand}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={t.sidebar.expandMenu}
            aria-label={t.sidebar.expandMenu}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {!isCompact && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleCollapse}
              title={t.sidebar.collapseMenu}
              aria-label={t.sidebar.collapseMenu}
              className="hidden lg:inline-flex p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav
        className={`flex-1 py-4 space-y-1 overflow-y-auto ${isCompact ? 'px-2' : 'px-3'}`}
        aria-label="Main navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={isCompact ? item.label : undefined}
              aria-label={item.label}
              onClick={() => {
                onSelectNav(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isCompact ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
              } ${
                active
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
              }`}
            >
              <span className={`flex items-center min-w-0 ${isCompact ? '' : 'gap-2.5'}`}>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                {!isCompact && <span className="truncate">{item.label}</span>}
              </span>
              {!isCompact && typeof item.count === 'number' && (
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 ml-2">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer: Memory Budget, Theme, Language & Workspace Actions */}
      <div
        className={`border-t border-slate-200 dark:border-slate-800 ${
          isCompact ? 'p-2.5 space-y-2.5 flex flex-col items-center' : 'p-4 space-y-3.5'
        }`}
      >
        {!isCompact ? (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {t.sidebar.footprintTitle}
                </span>
                <span
                  className={`font-mono tabular-nums font-medium ${
                    withinBudget
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {panelRamMb} MB
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    withinBudget ? 'bg-blue-600 dark:bg-blue-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${ramPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{t.sidebar.footprintBudget}</span>
                <span>
                  {withinBudget ? t.sidebar.footprintHealthy : t.sidebar.footprintExceeded}
                </span>
              </div>
            </div>

            {/* Theme Switcher (Light / Dark) */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/80">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {t.sidebar.themeLabel}
              </span>
              <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    theme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  <span>{t.sidebar.themeLight}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    theme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  <span>{t.sidebar.themeDark}</span>
                </button>
              </div>
            </div>

            {/* Bilingual Switcher (PT / EN) */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {t.sidebar.languageLabel}
              </span>
              <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('pt')}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    language === 'pt'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  PT
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Workspace Actions */}
            <div className="space-y-1.5 pt-1 border-t border-slate-200 dark:border-slate-800/80">
              <div className="text-[11px] text-slate-500 pt-1">{t.sidebar.localSession}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExportJson}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.sidebar.exportJson}</span>
                </button>
                {confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      onResetWorkspace();
                      setConfirmingReset(false);
                    }}
                    onBlur={() => setConfirmingReset(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800/80 rounded-md hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors whitespace-nowrap"
                  >
                    <span>{t.sidebar.resetConfirm}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    title={t.sidebar.resetDemo}
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.sidebar.resetDemo}</span>
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onChangeTheme(theme === 'dark' ? 'light' : 'dark')}
              title={`${t.sidebar.themeLabel}: ${
                theme === 'dark' ? t.sidebar.themeDark : t.sidebar.themeLight
              }`}
              aria-label={t.sidebar.themeLabel}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage(language === 'pt' ? 'en' : 'pt')}
              title={t.sidebar.languageLabel}
              aria-label={t.sidebar.languageLabel}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {language.toUpperCase()}
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {renderContent(collapsed)}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{renderContent(false)}</div>
        </div>
      )}
    </>
  );
}
