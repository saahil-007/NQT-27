import { ArrowRight } from 'lucide-react';
import { CodingProblem, ProgressMap, TopicName } from '../types/problem';

interface TopicsViewProps {
  sheetName: string;
  problems: CodingProblem[];
  topics: TopicName[];
  progress: ProgressMap;
  onSelectTopic: (topic: TopicName) => void;
}

export function TopicsView({
  sheetName,
  problems,
  topics,
  progress,
  onSelectTopic,
}: TopicsViewProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {sheetName} · Topic Mastery
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Select any topic to jump straight to its filtered problems inside the tracking sheet.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic, index) => {
          const items = problems.filter((p) => p.topic === topic);
          const solved = items.filter((p) => progress[p.id]?.solved).length;
          const revisit = items.filter((p) => progress[p.id]?.revisit).length;
          const pct = items.length > 0 ? Math.round((solved / items.length) * 100) : 0;

          const easyCount = items.filter((p) => p.difficulty === 'Easy').length;
          const medCount = items.filter((p) => p.difficulty === 'Medium').length;
          const hardCount = items.filter((p) => p.difficulty === 'Hard').length;

          return (
            <button
              key={topic}
              type="button"
              onClick={() => onSelectTopic(topic)}
              className="surface-card group flex flex-col justify-between rounded-xl border p-5 text-left shadow-xs transition-colors hover:border-indigo-500/60 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:border-indigo-400/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono tabular-nums">
                    {solved} / {items.length} solved
                  </span>
                </div>

                <h2 className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                  {topic}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{easyCount} Easy</span>
                  <span aria-hidden="true">·</span>
                  <span>{medCount} Medium</span>
                  {hardCount > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{hardCount} Hard</span>
                    </>
                  )}
                  {revisit > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-amber-600 dark:text-amber-400">
                        {revisit} Revisit
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-medium text-slate-700 tabular-nums dark:text-slate-300">
                    {pct}%
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400">
                    <span>Open</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
