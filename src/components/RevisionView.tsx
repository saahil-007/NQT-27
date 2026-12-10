import { Bookmark, Check, ExternalLink, PanelRightOpen } from 'lucide-react';
import { CodingProblem, ProgressMap } from '../types/problem';

interface RevisionViewProps {
  sheetName: string;
  problems: CodingProblem[];
  progress: ProgressMap;
  onToggleSolved: (id: number) => void;
  onToggleRevisit: (id: number) => void;
  onUpdateNote: (id: number, note: string) => void;
  onOpenDrawer: (problem: CodingProblem) => void;
  onOpenSheet: () => void;
}

export function RevisionView({
  sheetName,
  problems,
  progress,
  onToggleSolved,
  onToggleRevisit,
  onUpdateNote,
  onOpenDrawer,
  onOpenSheet,
}: RevisionViewProps) {
  const revisitProblems = problems.filter((p) => progress[p.id]?.revisit);
  const notedProblems = problems.filter(
    (p) => !progress[p.id]?.revisit && Boolean(progress[p.id]?.note?.trim())
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {sheetName} · Revision Queue
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Bookmarked problems and personal notes gathered for rapid pre-interview review.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {revisitProblems.length} bookmarked · {notedProblems.length} notes
        </span>
      </div>

      {revisitProblems.length === 0 ? (
        <div className="surface-card rounded-xl border px-6 py-14 text-center shadow-xs">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No problems flagged for revisit in {sheetName}
          </p>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Click the bookmark icon on any problem row or inside the detail drawer to queue it here.
          </p>
          <button
            type="button"
            onClick={onOpenSheet}
            className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Browse Sheet
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {revisitProblems.map((problem) => {
            const state = progress[problem.id];
            const isSolved = Boolean(state?.solved);
            return (
              <article
                key={problem.id}
                className="surface-card rounded-xl border p-4 shadow-xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSolved}
                      aria-label={`Mark ${problem.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                      onClick={() => onToggleSolved(problem.id)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        isSolved
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                          : 'border-slate-300 bg-white hover:border-indigo-600 dark:border-slate-600 dark:bg-slate-950'
                      }`}
                    >
                      {isSolved && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                          #{String(problem.id).padStart(3, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenDrawer(problem)}
                          className="text-left font-display text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                        >
                          {problem.title}
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {problem.topic} · {problem.pattern} · {problem.difficulty}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start">
                    <button
                      type="button"
                      onClick={() => onOpenDrawer(problem)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hints</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleRevisit(problem.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300"
                    >
                      <Bookmark className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                  {problem.links.map((link) => (
                    <a
                      key={link.url + link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </a>
                  ))}
                </div>

                <div className="mt-3">
                  <textarea
                    rows={2}
                    value={state?.note || ''}
                    onChange={(e) => onUpdateNote(problem.id, e.target.value)}
                    placeholder="Add revision notes, pitfalls, or complexity..."
                    aria-label={`Revision notes for ${problem.title}`}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {notedProblems.length > 0 && (
        <section className="flex flex-col gap-3 pt-2">
          <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
            Other Problems With Saved Notes ({notedProblems.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {notedProblems.map((p) => (
              <div
                key={p.id}
                className="surface-card rounded-xl border p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDrawer(p)}
                    className="text-left text-sm font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                  >
                    #{String(p.id).padStart(3, '0')} {p.title}
                  </button>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {p.difficulty}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                  {progress[p.id]?.note}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
