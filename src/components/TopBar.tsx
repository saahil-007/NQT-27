import { Cloud, Code2, LogOut, Moon, Sun } from 'lucide-react';
import { ActiveTab, ThemeMode } from '../types/problem';

export type CloudSyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  userEmail: string | null;
  authReady: boolean;
  syncStatus: CloudSyncStatus;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'sheet', label: 'Sheet' },
  { id: 'topics', label: 'Topics' },
  { id: 'revision', label: 'Revision' },
  { id: 'export', label: 'Export' },
  { id: 'deploy', label: 'Deploy' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  userEmail,
  authReady,
  syncStatus,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  const shortAccount = userEmail ? userEmail.split('@')[0] : '';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/90">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('sheet')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 dark:text-slate-100"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500">
            <Code2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden xs:inline sm:inline">DSA Prep</span>
        </button>

        {/* Zone 2: Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3.5 sm:gap-6 overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-4 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme + Cloud Sync */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {authReady && !userEmail && (
            <button
              type="button"
              onClick={onSignIn}
              title="Sign in with Google to sync progress across devices"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Cloud Sync</span>
              <span className="sm:hidden">Sync</span>
            </button>
          )}

          {authReady && userEmail && (
            <div className="flex items-center gap-1">
              <span
                title={`Synced to ${userEmail}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
              >
                <Cloud
                  className={`h-3.5 w-3.5 ${
                    syncStatus === 'error'
                      ? 'text-rose-600 dark:text-rose-400'
                      : syncStatus === 'syncing'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden md:inline max-w-[100px] truncate">{shortAccount}</span>
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out of Cloud Sync"
                title="Sign out"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
