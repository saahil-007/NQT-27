import { useMemo, useState } from 'react';
import { DailyActivityMap } from '../types/problem';
import { computeStreakStats, getLocalDateKey } from '../utils/storage';

interface ActivityHeatmapProps {
  dailyActivity: DailyActivityMap;
}

interface DayCell {
  dateKey: string;
  label: string;
  count: number;
  isFuture: boolean;
}

function getLevelClass(count: number, isFuture: boolean): string {
  if (isFuture) {
    return 'bg-transparent border border-dashed border-slate-200 dark:border-slate-800';
  }
  if (count <= 0) return 'bg-slate-100 dark:bg-slate-800/80';
  if (count <= 2) return 'bg-emerald-200 dark:bg-emerald-950/90';
  if (count <= 4) return 'bg-emerald-400 dark:bg-emerald-700';
  if (count <= 7) return 'bg-emerald-600 dark:bg-emerald-500';
  return 'bg-emerald-700 dark:bg-emerald-400';
}

export function ActivityHeatmap({ dailyActivity }: ActivityHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<DayCell | null>(null);
  const stats = useMemo(() => computeStreakStats(dailyActivity), [dailyActivity]);

  const { weeks, monthLabels } = useMemo(() => {
    const numWeeks = 26;
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayDow = todayStart.getDay();

    const endSaturday = new Date(todayStart);
    endSaturday.setDate(todayStart.getDate() + (6 - todayDow));

    const startSunday = new Date(endSaturday);
    startSunday.setDate(endSaturday.getDate() - (numWeeks * 7 - 1));

    const cols: DayCell[][] = [];
    const labels: { colIndex: number; text: string }[] = [];
    let lastLabeledMonth = -1;

    for (let w = 0; w < numWeeks; w++) {
      const col: DayCell[] = [];
      for (let d = 0; d < 7; d++) {
        const cur = new Date(startSunday);
        cur.setDate(startSunday.getDate() + w * 7 + d);
        const dateKey = getLocalDateKey(cur);
        const isFuture = cur.getTime() > todayStart.getTime();
        const count = isFuture ? 0 : dailyActivity[dateKey] || 0;

        col.push({
          dateKey,
          label: cur.toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          count,
          isFuture,
        });

        if ((d === 0 || cur.getDate() === 1) && cur.getMonth() !== lastLabeledMonth) {
          labels.push({
            colIndex: w,
            text: cur.toLocaleDateString(undefined, { month: 'short' }),
          });
          lastLabeledMonth = cur.getMonth();
        }
      }
      cols.push(col);
    }

    return { weeks: cols, monthLabels: labels };
  }, [dailyActivity]);

  return (
    <section
      aria-label="Daily problem-solving consistency heatmap"
      className="surface-card flex flex-col justify-between rounded-xl border p-5 shadow-xs lg:col-span-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          6-Month Activity
        </h2>

        <div className="flex flex-wrap items-center gap-3.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          <span>
            Active <strong className="text-slate-900 dark:text-slate-100">{stats.activeDays}d</strong>
          </span>
          <span>
            Best <strong className="text-slate-900 dark:text-slate-100">{stats.longestStreak}d</strong>
          </span>
          <span>
            Solves{' '}
            <strong className="text-slate-900 dark:text-slate-100">{stats.totalLoggedSolves}</strong>
          </span>
        </div>
      </div>

      {/* Responsive Calendar Grid */}
      <div className="mt-3 overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col gap-1">
          <div className="flex items-center pl-7">
            <div
              className="grid w-full gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(11px, 1fr))` }}
            >
              {weeks.map((_, colIdx) => {
                const match = monthLabels.find((m) => m.colIndex === colIdx);
                return (
                  <div
                    key={colIdx}
                    className="font-mono text-[10px] leading-none text-slate-400 dark:text-slate-500"
                  >
                    {match ? match.text : ''}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <div className="grid w-5 shrink-0 grid-rows-7 gap-[3px] font-mono text-[10px] leading-[12px] text-slate-400 dark:text-slate-500">
              <span className="h-[12px]" aria-hidden="true" />
              <span className="h-[12px]">M</span>
              <span className="h-[12px]" aria-hidden="true" />
              <span className="h-[12px]">W</span>
              <span className="h-[12px]" aria-hidden="true" />
              <span className="h-[12px]">F</span>
              <span className="h-[12px]" aria-hidden="true" />
            </div>

            <div
              role="grid"
              aria-label="Daily solve calendar"
              className="grid flex-1 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(11px, 1fr))` }}
            >
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                  {week.map((day) => (
                    <div
                      key={day.dateKey}
                      onMouseEnter={() => !day.isFuture && setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      aria-label={
                        day.isFuture
                          ? `${day.label}: upcoming`
                          : `${day.label}: ${day.count} solved`
                      }
                      title={
                        day.isFuture
                          ? `${day.label}: upcoming`
                          : `${day.label} — ${day.count} solved`
                      }
                      className={`aspect-square w-full min-w-[11px] max-w-[15px] rounded-[3px] transition-colors ${getLevelClass(
                        day.count,
                        day.isFuture
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Readout */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-mono">
          {hoveredDay ? (
            <>
              <strong className="text-slate-900 dark:text-slate-100">{hoveredDay.label}</strong>:{' '}
              {hoveredDay.count} {hoveredDay.count === 1 ? 'solved' : 'solved'}
            </>
          ) : (
            'Combined daily solves across both sheets'
          )}
        </span>

        <div className="flex items-center gap-1 font-mono text-[10px]">
          <span>Less</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-100 dark:bg-slate-800/80" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-200 dark:bg-emerald-950/90" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400 dark:bg-emerald-700" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-600 dark:bg-emerald-500" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-700 dark:bg-emerald-400" />
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
