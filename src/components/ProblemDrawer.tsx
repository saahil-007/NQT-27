import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import { getProblemInsight } from '../data/problemInsights';
import { CodingProblem, Platform, ProblemProgress } from '../types/problem';

interface ProblemDrawerProps {
  problem: CodingProblem | null;
  progress: ProblemProgress | undefined;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSolved: (id: number) => void;
  onToggleRevisit: (id: number) => void;
  onUpdateNote: (id: number, note: string) => void;
  onStartTimerForProblem: (problem: CodingProblem) => void;
}

const PLATFORM_NAMES: { id: Platform; title: string; color: string }[] = [
  {
    id: 'leetcode',
    title: 'LeetCode',
    color: 'text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-200',
  },
  {
    id: 'codechef',
    title: 'CodeChef',
    color: 'text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200',
  },
  {
    id: 'codeforces',
    title: 'Codeforces',
    color: 'text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200',
  },
];

export function ProblemDrawer({
  problem,
  progress,
  hasPrev,
  hasNext,
  onClose,
  onPrev,
  onNext,
  onToggleSolved,
  onToggleRevisit,
  onUpdateNote,
  onStartTimerForProblem,
}: ProblemDrawerProps) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setShowHint(false);
  }, [problem?.id]);

  useEffect(() => {
    if (!problem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [problem, onClose]);

  if (!problem) return null;

  const insight = getProblemInsight(problem);
  const isSolved = Boolean(progress?.solved);
  const isRevisit = Boolean(progress?.revisit);

  const diffColor =
    problem.difficulty === 'Easy'
      ? 'text-emerald-700 dark:text-emerald-400'
      : problem.difficulty === 'Medium'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-problem-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px] transition-opacity dark:bg-slate-950/65"
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                #{String(problem.id).padStart(3, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{problem.topic}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${diffColor}`}>
                {problem.difficulty}
              </span>
            </div>
            <h2
              id="drawer-problem-title"
              className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100"
            >
              {problem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem drawer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onToggleSolved(problem.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isSolved
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500'
                  : 'border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleRevisit(problem.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                isRevisit
                  ? 'border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isRevisit ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isRevisit ? 'Flagged' : 'Revisit'}</span>
            </button>

            <button
              type="button"
              onClick={() => onStartTimerForProblem(problem)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400 dark:hover:bg-slate-800"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>25m Focus</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Target Time
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {insight.timeComplexity}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Target Space
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {insight.spaceComplexity}
              </p>
            </div>
          </div>

          <div className="mt-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Approach Hint
              </h3>
              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {showHint ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reveal</span>
                  </>
                )}
              </button>
            </div>

            {showHint ? (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <p className="mb-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Pattern: {problem.pattern}
                </p>
                <p>{insight.hint}</p>
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-slate-400 dark:text-slate-500">
                Hidden so you can attempt the problem independently first.
              </p>
            )}
          </div>

          <div className="mt-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Practice Links
            </h3>
            <div className="mt-3 flex flex-col gap-2.5">
              {PLATFORM_NAMES.map((plat) => {
                const links = problem.links.filter((l) => l.platform === plat.id);
                return (
                  <div key={plat.id}>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {plat.title}
                    </p>
                    <div className="mt-1 flex flex-col gap-1.5">
                      {links.map((link) => (
                        <a
                          key={link.url + link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800/80 ${plat.color}`}
                        >
                          <span className="truncate">
                            {link.label}
                            <span className="ml-2 text-[11px] font-normal text-slate-400 dark:text-slate-500">
                              {link.exact ? '· Exact' : '· Similar'}
                            </span>
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-65" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="drawer-notes-textarea"
              className="block font-display text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              Personal Notes
            </label>
            <textarea
              id="drawer-notes-textarea"
              rows={4}
              value={progress?.note || ''}
              onChange={(e) => onUpdateNote(problem.id, e.target.value)}
              placeholder="Write down edge cases, dry-run examples, or your solution link..."
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950">
          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}
