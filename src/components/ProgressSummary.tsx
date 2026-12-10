import { Flame, Pause, Play, RotateCcw } from 'lucide-react';
import { CodingProblem, DailyActivityMap, ProgressMap, TimerMode } from '../types/problem';
import { computeStreakStats } from '../utils/storage';

interface ProgressSummaryProps {
  sheetName: string;
  problems: CodingProblem[];
  progress: ProgressMap;
  dailyActivity: DailyActivityMap;
  timerMode: TimerMode;
  timerSeconds: number;
  timerRunning: boolean;
  timerProblemTitle: string | null;
  onSelectTimerMode: (mode: TimerMode) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onFilterRevisit: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const NEXT_TIMER_MODE: Record<TimerMode, TimerMode> = {
  '25m': '45m',
  '45m': 'stopwatch',
  stopwatch: '25m',
};

const TIMER_MODE_LABEL: Record<TimerMode, string> = {
  '25m': '25m',
  '45m': '45m',
  stopwatch: 'Up',
};

export function ProgressSummary({
  sheetName,
  problems,
  progress,
  dailyActivity,
  timerMode,
  timerSeconds,
  timerRunning,
  timerProblemTitle,
  onSelectTimerMode,
  onToggleTimer,
  onResetTimer,
  onFilterRevisit,
}: ProgressSummaryProps) {
  const total = problems.length;
  const solvedCount = problems.filter((p) => progress[p.id]?.solved).length;
  const revisitCount = problems.filter((p) => progress[p.id]?.revisit).length;
  const pct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  const byDifficulty = (diff: 'Easy' | 'Medium' | 'Hard') => {
    const subset = problems.filter((p) => p.difficulty === diff);
    const done = subset.filter((p) => progress[p.id]?.solved).length;
    return { done, total: subset.length };
  };

  const easy = byDifficulty('Easy');
  const medium = byDifficulty('Medium');
  const hard = byDifficulty('Hard');
  const streak = computeStreakStats(dailyActivity);

  return (
    <section
      aria-label="Study progress, streak, and practice timer"
      className="surface-card flex flex-col justify-between rounded-xl border p-5 shadow-xs lg:col-span-5"
    >
      {/* Header & Completion Bar */}
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {sheetName}
          </p>
          {revisitCount > 0 && (
            <button
              type="button"
              onClick={onFilterRevisit}
              className="text-xs font-medium text-indigo-600 hover:underline whitespace-nowrap dark:text-indigo-400"
            >
              Revisit ({revisitCount})
            </button>
          )}
        </div>

        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
            {solvedCount} / {total}
          </span>
          <span className="font-mono text-sm font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
            {pct}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Active sheet completion percentage"
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Difficulty Breakdown */}
        <div className="mt-4 grid grid-cols-3 gap-3 border-y border-slate-100 py-3 dark:border-slate-800/80">
          <div>
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              Easy
            </span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {easy.done}
              <span className="text-xs font-normal text-slate-400">/{easy.total}</span>
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              Medium
            </span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {medium.done}
              <span className="text-xs font-normal text-slate-400">/{medium.total}</span>
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium text-rose-700 dark:text-rose-400">
              Hard
            </span>
            <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {hard.done}
              <span className="text-xs font-normal text-slate-400">/{hard.total}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: Streak & Compact Timer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Flame
            className={`h-4 w-4 ${
              streak.currentStreak > 0
                ? 'text-amber-500 dark:text-amber-400'
                : 'text-slate-300 dark:text-slate-700'
            }`}
            aria-hidden="true"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {streak.currentStreak}d streak
            </span>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              · {streak.todayCount} today
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {timerProblemTitle && (
            <span
              className="hidden sm:inline max-w-[110px] truncate text-[11px] text-slate-500 dark:text-slate-400"
              title={timerProblemTitle}
            >
              {timerProblemTitle}
            </span>
          )}
          <button
            type="button"
            onClick={() => onSelectTimerMode(NEXT_TIMER_MODE[timerMode])}
            title="Click to cycle timer mode (25m / 45m / Stopwatch)"
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {TIMER_MODE_LABEL[timerMode]}
          </button>
          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100 px-1">
            {formatDuration(timerSeconds)}
          </span>
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white transition-colors hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {timerRunning ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onResetTimer}
            aria-label="Reset timer"
            title="Reset timer"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
