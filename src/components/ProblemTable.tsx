import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  PanelRightOpen,
} from 'lucide-react';
import {
  CodingProblem,
  Difficulty,
  Platform,
  ProblemLink,
  ProgressMap,
  SheetId,
  TopicName,
  ViewMode,
} from '../types/problem';

interface ProblemTableProps {
  sheetId: SheetId;
  problems: CodingProblem[];
  topics: TopicName[];
  progress: ProgressMap;
  viewMode: ViewMode;
  highlightedId: number | null;
  hasActiveFilter: boolean;
  collapsedTopics: Record<string, boolean>;
  onToggleTopic: (topicKey: string, currentlyCollapsed: boolean) => void;
  onToggleSolved: (id: number) => void;
  onToggleRevisit: (id: number) => void;
  onOpenDrawer: (problem: CodingProblem) => void;
  onClearFilters: () => void;
}

const DIFFICULTY_TEXT: Record<Difficulty, { text: string; dot: string }> = {
  Easy: {
    text: 'text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  Medium: {
    text: 'text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  Hard: {
    text: 'text-rose-700 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
};

function PlatformLinksCell({
  links,
  platform,
}: {
  links: ProblemLink[];
  platform: Platform;
}) {
  const items = links.filter((l) => l.platform === platform);
  const accentClass =
    platform === 'leetcode'
      ? 'text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-200'
      : platform === 'codechef'
        ? 'text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200'
        : 'text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200';

  return (
    <div className="flex flex-col gap-1">
      {items.map((link) => (
        <a
          key={link.url + link.label}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`group inline-flex items-center gap-1 text-xs font-medium leading-snug transition-colors hover:underline ${accentClass}`}
        >
          <span className="truncate max-w-[175px]" title={link.label}>
            {link.label}
          </span>
          {!link.exact && (
            <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500 shrink-0">
              (sim)
            </span>
          )}
          <ExternalLink
            className="h-3 w-3 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </a>
      ))}
    </div>
  );
}

export function ProblemTable({
  sheetId,
  problems,
  topics,
  progress,
  viewMode,
  highlightedId,
  hasActiveFilter,
  collapsedTopics,
  onToggleTopic,
  onToggleSolved,
  onToggleRevisit,
  onOpenDrawer,
  onClearFilters,
}: ProblemTableProps) {
  if (problems.length === 0) {
    return (
      <div className="surface-card rounded-xl border px-6 py-14 text-center shadow-xs">
        <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          No matching problems found
        </p>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Adjust your search query, topic, difficulty, or status filter.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  const renderMobileCards = (rows: CodingProblem[]) => (
    <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800/80">
      {rows.map((problem) => {
        const state = progress[problem.id];
        const isSolved = Boolean(state?.solved);
        const isRevisit = Boolean(state?.revisit);
        const hasNote = Boolean(state?.note?.trim());
        const diffStyle = DIFFICULTY_TEXT[problem.difficulty];

        return (
          <div
            key={problem.id}
            id={`problem-card-${problem.id}`}
            className={`p-4 transition-colors ${
              isSolved ? 'bg-slate-50/70 dark:bg-slate-900/40' : 'bg-white dark:bg-[#111827]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSolved}
                  aria-label={`Mark ${problem.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                  onClick={() => onToggleSolved(problem.id)}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isSolved
                      ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-950'
                  }`}
                >
                  {isSolved && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                </button>

                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenDrawer(problem)}
                    className={`text-left text-sm font-semibold leading-snug ${
                      isSolved
                        ? 'text-slate-400 line-through dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span className="mr-1.5 font-mono text-xs font-normal text-slate-400 tabular-nums">
                      #{String(problem.id).padStart(3, '0')}
                    </span>
                    {problem.title}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`inline-flex items-center gap-1 font-medium ${diffStyle.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${diffStyle.dot}`} aria-hidden="true" />
                      {problem.difficulty}
                    </span>
                    {viewMode === 'flat' && (
                      <>
                        <span>·</span>
                        <span className="truncate">{problem.topic}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleRevisit(problem.id)}
                  aria-pressed={isRevisit}
                  aria-label={isRevisit ? 'Remove revisit flag' : 'Mark for revisit'}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    isRevisit
                      ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                      : 'text-slate-400 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-800'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isRevisit ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDrawer(problem)}
                  aria-label={`Open hints and notes for ${problem.title}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                    hasNote
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                      : 'text-slate-400 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-800'
                  }`}
                >
                  <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1.5 pl-9 sm:grid-cols-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  LeetCode
                </span>
                <PlatformLinksCell links={problem.links} platform="leetcode" />
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  CodeChef
                </span>
                <PlatformLinksCell links={problem.links} platform="codechef" />
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Codeforces
                </span>
                <PlatformLinksCell links={problem.links} platform="codeforces" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderDesktopRows = (rows: CodingProblem[]) =>
    rows.map((problem) => {
      const state = progress[problem.id];
      const isSolved = Boolean(state?.solved);
      const isRevisit = Boolean(state?.revisit);
      const hasNote = Boolean(state?.note?.trim());
      const isHighlighted = highlightedId === problem.id;
      const diffStyle = DIFFICULTY_TEXT[problem.difficulty];

      return (
        <tr
          key={problem.id}
          id={`problem-row-${problem.id}`}
          className={`border-b border-slate-100 transition-colors dark:border-slate-800/80 ${
            isHighlighted
              ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
              : isSolved
                ? 'bg-slate-50/75 hover:bg-slate-100/70 dark:bg-slate-900/45 dark:hover:bg-slate-800/50'
                : 'bg-white hover:bg-slate-50/80 dark:bg-[#111827] dark:hover:bg-slate-800/40'
          }`}
        >
          <td className="w-12 px-3 py-3 align-top">
            <button
              type="button"
              role="checkbox"
              aria-checked={isSolved}
              aria-label={`Mark ${problem.title} as ${isSolved ? 'unsolved' : 'solved'}`}
              onClick={() => onToggleSolved(problem.id)}
              className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isSolved
                  ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                  : 'border-slate-300 bg-white hover:border-indigo-600 dark:border-slate-600 dark:bg-slate-950 dark:hover:border-indigo-400'
              }`}
            >
              {isSolved && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
            </button>
          </td>

          <td className="w-14 px-2 py-3 align-top font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
            {String(problem.id).padStart(3, '0')}
          </td>

          <td className="min-w-[210px] px-3 py-3 align-top">
            <button
              type="button"
              onClick={() => onOpenDrawer(problem)}
              className={`text-left text-sm font-medium leading-snug transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:text-indigo-400 ${
                isSolved
                  ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-600'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {problem.title}
            </button>
            {viewMode === 'flat' && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {problem.topic}
              </p>
            )}
          </td>

          <td className="w-24 px-3 py-3 align-top">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${diffStyle.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${diffStyle.dot}`} aria-hidden="true" />
              {problem.difficulty}
            </span>
          </td>

          <td className="min-w-[165px] px-3 py-3 align-top">
            <PlatformLinksCell links={problem.links} platform="leetcode" />
          </td>

          <td className="min-w-[165px] px-3 py-3 align-top">
            <PlatformLinksCell links={problem.links} platform="codechef" />
          </td>

          <td className="min-w-[165px] px-3 py-3 align-top">
            <PlatformLinksCell links={problem.links} platform="codeforces" />
          </td>

          <td className="w-20 px-3 py-3 align-top text-right">
            <div className="inline-flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => onToggleRevisit(problem.id)}
                aria-pressed={isRevisit}
                aria-label={isRevisit ? 'Remove revisit flag' : 'Mark for revisit'}
                title={isRevisit ? 'Marked for revisit' : 'Flag for revisit'}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isRevisit
                    ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${isRevisit ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onOpenDrawer(problem)}
                aria-label={`Open hints and notes for ${problem.title}`}
                title={hasNote ? 'Saved note · Open hints & notes' : 'Open hints & notes'}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  hasNote
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </td>
        </tr>
      );
    });

  if (viewMode === 'flat') {
    return (
      <div className="surface-card overflow-hidden rounded-xl border shadow-xs">
        {renderMobileCards(problems)}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <th className="w-12 px-3 py-3">Done</th>
                <th className="w-14 px-2 py-3">#</th>
                <th className="px-3 py-3">Problem</th>
                <th className="w-24 px-3 py-3">Difficulty</th>
                <th className="px-3 py-3">LeetCode</th>
                <th className="px-3 py-3">CodeChef</th>
                <th className="px-3 py-3">Codeforces</th>
                <th className="w-20 px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>{renderDesktopRows(problems)}</tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {topics.map((topic) => {
        const groupProblems = problems.filter((p) => p.topic === topic);
        if (groupProblems.length === 0) return null;

        const solvedInGroup = groupProblems.filter((p) => progress[p.id]?.solved).length;
        const collapseKey = `${sheetId}:${topic}`;
        const savedCollapse = collapsedTopics[collapseKey] ?? collapsedTopics[topic];
        const isCollapsed = hasActiveFilter
          ? false
          : savedCollapse !== undefined
            ? Boolean(savedCollapse)
            : true;
        const pct = Math.round((solvedInGroup / groupProblems.length) * 100);

        return (
          <section
            key={topic}
            aria-label={topic}
            className="surface-card overflow-hidden rounded-xl border shadow-xs"
          >
            <button
              type="button"
              onClick={() => onToggleTopic(collapseKey, isCollapsed)}
              aria-expanded={!isCollapsed}
              className={`flex w-full items-center justify-between gap-4 bg-slate-50/90 px-4 py-3 text-left transition-colors hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600 dark:bg-slate-950/90 dark:hover:bg-slate-900 ${
                isCollapsed ? '' : 'border-b border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                )}
                <h2 className="truncate font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {topic}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="hidden sm:block h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-medium text-slate-600 tabular-nums dark:text-slate-400">
                  {solvedInGroup}/{groupProblems.length}
                </span>
              </div>
            </button>

            {!isCollapsed && (
              <>
                {renderMobileCards(groupProblems)}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="w-12 px-3 py-2.5">Done</th>
                        <th className="w-14 px-2 py-2.5">#</th>
                        <th className="px-3 py-2.5">Problem</th>
                        <th className="w-24 px-3 py-2.5">Difficulty</th>
                        <th className="px-3 py-2.5">LeetCode</th>
                        <th className="px-3 py-2.5">CodeChef</th>
                        <th className="px-3 py-2.5">Codeforces</th>
                        <th className="w-20 px-3 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>{renderDesktopRows(groupProblems)}</tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
