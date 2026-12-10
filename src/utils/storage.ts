import {
  DailyActivityMap,
  PersistedUiState,
  ProblemProgress,
  ProgressMap,
  SheetId,
  SheetProgressStore,
  ThemeMode,
} from '../types/problem';

const PROGRESS_V2_KEY = 'nqt-sheet-progress-v2';
const LEGACY_V1_KEY = 'nqt-sheet-progress-v1';
const ACTIVITY_KEY = 'nqt-daily-activity-v1';
const THEME_KEY = 'nqt-sheet-theme';
const ACTIVE_SHEET_KEY = 'nqt-active-sheet-v1';
const UI_STATE_KEY = 'nqt-ui-state-v1';

const IDB_NAME = 'dsa-prep-ledger-db';
const IDB_STORE = 'kv';
const IDB_KEY_PROGRESS = 'sheet-progress-v2';
const IDB_KEY_ACTIVITY = 'daily-activity-v1';
const IDB_KEY_UI = 'ui-state-v1';

export const SYNC_CHANNEL_NAME = 'dsa-prep-ledger-sync';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    const rawUi = localStorage.getItem(UI_STATE_KEY);
    if (rawUi) {
      const parsed = JSON.parse(rawUi);
      if (parsed?.theme === 'dark' || parsed?.theme === 'light') return parsed.theme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function getDefaultUiState(): PersistedUiState {
  let legacySheet: SheetId = 'nqt-150';
  try {
    const savedSheet = localStorage.getItem(ACTIVE_SHEET_KEY);
    if (savedSheet === 'nqt-150' || savedSheet === 'placements-250') {
      legacySheet = savedSheet;
    }
  } catch {
    // Ignore
  }

  return {
    activeSheet: legacySheet,
    activeTab: 'sheet',
    search: '',
    selectedTopic: 'All',
    difficulty: 'All',
    status: 'all',
    viewMode: 'grouped',
    collapsedTopics: {},
    expandedNotes: {},
    timerMode: '25m',
    timerSeconds: 25 * 60,
    theme: getInitialTheme(),
  };
}

export function sanitizeUiState(raw: Partial<PersistedUiState> | null | undefined): PersistedUiState {
  const base = getDefaultUiState();
  if (!raw || typeof raw !== 'object') return base;

  const activeSheet: SheetId =
    raw.activeSheet === 'nqt-150' || raw.activeSheet === 'placements-250'
      ? raw.activeSheet
      : base.activeSheet;
  const activeTab =
    raw.activeTab === 'sheet' ||
    raw.activeTab === 'topics' ||
    raw.activeTab === 'revision' ||
    raw.activeTab === 'export' ||
    raw.activeTab === 'deploy'
      ? raw.activeTab
      : base.activeTab;
  const difficulty =
    raw.difficulty === 'All' ||
    raw.difficulty === 'Easy' ||
    raw.difficulty === 'Medium' ||
    raw.difficulty === 'Hard'
      ? raw.difficulty
      : base.difficulty;
  const status =
    raw.status === 'all' ||
    raw.status === 'todo' ||
    raw.status === 'solved' ||
    raw.status === 'revisit'
      ? raw.status
      : base.status;
  const viewMode =
    raw.viewMode === 'grouped' || raw.viewMode === 'flat' ? raw.viewMode : base.viewMode;
  const timerMode =
    raw.timerMode === '25m' || raw.timerMode === '45m' || raw.timerMode === 'stopwatch'
      ? raw.timerMode
      : base.timerMode;
  const timerSeconds =
    typeof raw.timerSeconds === 'number' && Number.isFinite(raw.timerSeconds)
      ? Math.max(0, Math.min(86400, Math.round(raw.timerSeconds)))
      : base.timerSeconds;
  const theme: ThemeMode =
    raw.theme === 'dark' || raw.theme === 'light' ? raw.theme : base.theme;

  return {
    activeSheet,
    activeTab,
    search: typeof raw.search === 'string' ? raw.search.slice(0, 120) : '',
    selectedTopic:
      typeof raw.selectedTopic === 'string' && raw.selectedTopic.length > 0
        ? (raw.selectedTopic.slice(0, 64) as PersistedUiState['selectedTopic'])
        : 'All',
    difficulty,
    status,
    viewMode,
    collapsedTopics:
      raw.collapsedTopics && typeof raw.collapsedTopics === 'object'
        ? { ...raw.collapsedTopics }
        : {},
    expandedNotes:
      raw.expandedNotes && typeof raw.expandedNotes === 'object'
        ? { ...raw.expandedNotes }
        : {},
    timerMode,
    timerSeconds,
    theme,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export function loadUiState(): PersistedUiState {
  try {
    const raw = localStorage.getItem(UI_STATE_KEY);
    if (raw) {
      return sanitizeUiState(JSON.parse(raw));
    }
  } catch {
    // Ignore storage errors
  }
  return getDefaultUiState();
}

export function saveUiState(uiState: PersistedUiState): void {
  const sanitized = sanitizeUiState(uiState);
  try {
    localStorage.setItem(UI_STATE_KEY, JSON.stringify(sanitized));
    localStorage.setItem(ACTIVE_SHEET_KEY, sanitized.activeSheet);
    localStorage.setItem(THEME_KEY, sanitized.theme);
  } catch {
    // Ignore quota errors
  }
  void idbSet(IDB_KEY_UI, sanitized);
}

export function loadSheetStore(): SheetProgressStore {
  const empty: SheetProgressStore = {
    'nqt-150': {},
    'placements-250': {},
  };

  try {
    const rawV2 = localStorage.getItem(PROGRESS_V2_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object') {
        return {
          'nqt-150': parsed['nqt-150'] || {},
          'placements-250': parsed['placements-250'] || {},
        };
      }
    }

    const rawV1 = localStorage.getItem(LEGACY_V1_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      if (parsedV1 && typeof parsedV1 === 'object') {
        return {
          'nqt-150': parsedV1,
          'placements-250': {},
        };
      }
    }
  } catch {
    // Ignore storage errors
  }

  return empty;
}

export function saveSheetStore(store: SheetProgressStore): void {
  try {
    localStorage.setItem(PROGRESS_V2_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
  void idbSet(IDB_KEY_PROGRESS, store);
}

export function loadDailyActivity(): DailyActivityMap {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as DailyActivityMap) : {};
  } catch {
    return {};
  }
}

export function saveDailyActivity(activity: DailyActivityMap): void {
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
  } catch {
    // Ignore quota errors
  }
  void idbSet(IDB_KEY_ACTIVITY, activity);
}

// IndexedDB redundant mirror for unproblematic long-term browser persistence
function openLedgerDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openLedgerDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openLedgerDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function restoreFromIndexedDbIfEmpty(): Promise<{
  store?: SheetProgressStore;
  activity?: DailyActivityMap;
  uiState?: PersistedUiState;
} | null> {
  const [idbProgress, idbActivity, idbUi] = await Promise.all([
    idbGet<SheetProgressStore>(IDB_KEY_PROGRESS),
    idbGet<DailyActivityMap>(IDB_KEY_ACTIVITY),
    idbGet<PersistedUiState>(IDB_KEY_UI),
  ]);

  const result: {
    store?: SheetProgressStore;
    activity?: DailyActivityMap;
    uiState?: PersistedUiState;
  } = {};

  if (idbProgress && typeof idbProgress === 'object') {
    const current = loadSheetStore();
    const currentCount =
      Object.keys(current['nqt-150']).length + Object.keys(current['placements-250']).length;
    const idbCount =
      Object.keys(idbProgress['nqt-150'] || {}).length +
      Object.keys(idbProgress['placements-250'] || {}).length;
    if (currentCount === 0 && idbCount > 0) {
      result.store = {
        'nqt-150': idbProgress['nqt-150'] || {},
        'placements-250': idbProgress['placements-250'] || {},
      };
    }
  }

  if (idbActivity && typeof idbActivity === 'object') {
    const currentActivity = loadDailyActivity();
    if (Object.keys(currentActivity).length === 0 && Object.keys(idbActivity).length > 0) {
      result.activity = idbActivity;
    }
  }

  if (idbUi && typeof idbUi === 'object') {
    let hasLocalUi = false;
    try {
      hasLocalUi = Boolean(localStorage.getItem(UI_STATE_KEY));
    } catch {
      hasLocalUi = false;
    }
    if (!hasLocalUi) {
      result.uiState = sanitizeUiState(idbUi);
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}

function mergeProgressEntry(
  a: ProblemProgress | undefined,
  b: ProblemProgress | undefined
): ProblemProgress | undefined {
  if (!a) return b;
  if (!b) return a;
  const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
  const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
  const newer = timeB > timeA ? b : a;
  const older = timeB > timeA ? a : b;

  return {
    solved: newer.solved,
    revisit: newer.revisit,
    note: newer.note?.trim() ? newer.note : older.note || '',
    solvedDate: newer.solved ? newer.solvedDate || older.solvedDate : undefined,
    updatedAt: newer.updatedAt || older.updatedAt,
  };
}

export function mergeProgressMaps(localMap: ProgressMap, remoteMap: ProgressMap): ProgressMap {
  const merged: ProgressMap = {};
  const ids = new Set<number>([
    ...Object.keys(localMap).map(Number),
    ...Object.keys(remoteMap).map(Number),
  ]);
  for (const id of ids) {
    if (!Number.isFinite(id)) continue;
    const item = mergeProgressEntry(localMap[id], remoteMap[id]);
    if (item && (item.solved || item.revisit || item.note?.trim())) {
      merged[id] = item;
    }
  }
  return merged;
}

export function mergeSheetStores(
  localStore: SheetProgressStore,
  remoteStore: SheetProgressStore
): SheetProgressStore {
  return {
    'nqt-150': mergeProgressMaps(localStore['nqt-150'] || {}, remoteStore['nqt-150'] || {}),
    'placements-250': mergeProgressMaps(
      localStore['placements-250'] || {},
      remoteStore['placements-250'] || {}
    ),
  };
}

export function mergeDailyActivity(
  localAct: DailyActivityMap,
  remoteAct: DailyActivityMap
): DailyActivityMap {
  const merged: DailyActivityMap = {};
  const keys = new Set<string>([...Object.keys(localAct), ...Object.keys(remoteAct)]);
  for (const key of keys) {
    const val = Math.max(localAct[key] || 0, remoteAct[key] || 0);
    if (val > 0) merged[key] = val;
  }
  return merged;
}

export function computeStreakStats(activity: DailyActivityMap): {
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  totalLoggedSolves: number;
  todayCount: number;
  last7DaysTotal: number;
  last14Days: { date: string; label: string; count: number }[];
} {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const todayCount = activity[todayKey] || 0;

  let currentStreak = 0;
  const cursor = new Date(today);
  if ((activity[todayKey] || 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while ((activity[getLocalDateKey(cursor)] || 0) > 0) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Compute longest streak and totals across all recorded dates
  const positiveDates = Object.entries(activity)
    .filter(([, count]) => count > 0)
    .map(([dateKey]) => dateKey)
    .sort();

  const activeDays = positiveDates.length;
  const totalLoggedSolves = Object.values(activity).reduce(
    (sum, n) => sum + (n > 0 ? n : 0),
    0
  );

  let longestStreak = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const dateKey of positiveDates) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const utcDay = Date.UTC(y, (m || 1) - 1, d || 1);
    if (prevTime !== null && utcDay - prevTime === 86400000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevTime = utcDay;
  }

  const last14Days: { date: string; label: string; count: number }[] = [];
  let last7DaysTotal = 0;
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateKey(d);
    const count = activity[key] || 0;
    if (i < 7) last7DaysTotal += count;
    last14Days.push({
      date: key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      count,
    });
  }

  return {
    currentStreak,
    longestStreak,
    activeDays,
    totalLoggedSolves,
    todayCount,
    last7DaysTotal,
    last14Days,
  };
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
