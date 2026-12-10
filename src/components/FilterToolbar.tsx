import { LayoutList, Layers, Search, X } from 'lucide-react';
import {
  DifficultyFilter,
  SheetId,
  StatusFilter,
  TopicName,
  ViewMode,
} from '../types/problem';

interface FilterToolbarProps {
  activeSheet: SheetId;
  onSelectSheet: (sheet: SheetId) => void;
  nqtCount: number;
  placementsCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  selectedTopic: TopicName | 'All';
  onTopicChange: (topic: TopicName | 'All') => void;
  topics: TopicName[];
  difficulty: DifficultyFilter;
  onDifficultyChange: (diff: DifficultyFilter) => void;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  filteredCount: number;
  totalCount: number;
}

export function FilterToolbar({
  activeSheet,
  onSelectSheet,
  nqtCount,
  placementsCount,
  search,
  onSearchChange,
  selectedTopic,
  onTopicChange,
  topics,
  difficulty,
  onDifficultyChange,
  status,
  onStatusChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
}: FilterToolbarProps) {
  return (
    <section
      aria-label="Sheet selector and problem filters"
      className="surface-card flex flex-col gap-3 rounded-xl border p-3.5 sm:p-4 shadow-xs"
    >
      {/* Row 1: Dual Sheet Tabs + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-3 dark:border-slate-800/80">
        <div
          role="group"
          aria-label="Select coding sheet"
          className="inline-flex w-full sm:w-auto items-center rounded-lg bg-slate-100 p-1 dark:bg-slate-950"
        >
          <button
            type="button"
            onClick={() => onSelectSheet('nqt-150')}
            className={`flex-1 sm:flex-initial rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeSheet === 'nqt-150'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            TCS NQT 150 ({nqtCount})
          </button>
          <button
            type="button"
            onClick={() => onSelectSheet('placements-250')}
            className={`flex-1 sm:flex-initial rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeSheet === 'placements-250'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Placements 250+ ({placementsCount})
          </button>
        </div>

        <div className="flex items-center justify-between w-full sm:w-auto gap-3">
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Showing {filteredCount}/{totalCount}
          </span>

          <div
            role="group"
            aria-label="Layout view mode"
            className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-950"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('grouped')}
              title="Group problems by topic"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'grouped'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grouped</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('flat')}
              title="Flat list"
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'flat'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Flat</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Responsive Search + Compact Dropdown Filters */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-6">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search problem, pattern, or LC/CC/CF slug..."
            aria-label="Search coding problems"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="lg:col-span-3">
          <select
            value={selectedTopic}
            onChange={(e) => onTopicChange(e.target.value as TopicName | 'All')}
            aria-label="Filter by topic"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-indigo-400"
          >
            <option value="All">All Topics ({topics.length})</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:col-span-3">
          <select
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value as DifficultyFilter)}
            aria-label="Filter by difficulty"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-indigo-400"
          >
            <option value="All">Difficulty: All</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-indigo-400"
          >
            <option value="all">Status: All</option>
            <option value="todo">Todo</option>
            <option value="solved">Solved</option>
            <option value="revisit">Revisit</option>
          </select>
        </div>
      </div>
    </section>
  );
}
