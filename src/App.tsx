import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ActivityHeatmap } from './components/ActivityHeatmap';
import { DeployGuideView } from './components/DeployGuideView';
import { ExportView } from './components/ExportView';
import { FilterToolbar } from './components/FilterToolbar';
import { ProblemDrawer } from './components/ProblemDrawer';
import { ProblemTable } from './components/ProblemTable';
import { ProgressSummary } from './components/ProgressSummary';
import { RevisionView } from './components/RevisionView';
import { CloudSyncStatus, TopBar } from './components/TopBar';
import { TopicsView } from './components/TopicsView';
import { SHEETS } from './data/problems';
import { auth } from './firebase';
import {
  ActiveTab,
  CodingProblem,
  DailyActivityMap,
  DifficultyFilter,
  PersistedUiState,
  SheetId,
  SheetProgressStore,
  StatusFilter,
  TimerMode,
  TopicName,
  ViewMode,
} from './types/problem';
import {
  fetchUserCloudWorkspace,
  savePreferencesToCloud,
  saveSheetToCloud,
  signInWithGoogle,
  signOutUser,
  subscribeToCloudWorkspace,
} from './utils/cloudSync';
import { copyForGoogleDocs } from './utils/exporters';
import {
  applyTheme,
  getLocalDateKey,
  loadDailyActivity,
  loadSheetStore,
  loadUiState,
  mergeDailyActivity,
  mergeProgressMaps,
  mergeSheetStores,
  restoreFromIndexedDbIfEmpty,
  saveDailyActivity,
  saveSheetStore,
  saveUiState,
  SYNC_CHANNEL_NAME,
} from './utils/storage';

const TIMER_INITIAL_SECONDS: Record<TimerMode, number> = {
  '25m': 25 * 60,
  '45m': 45 * 60,
  stopwatch: 0,
};

export default function App() {
  const [store, setStore] = useState<SheetProgressStore>(() => loadSheetStore());
  const [dailyActivity, setDailyActivity] = useState<DailyActivityMap>(() =>
    loadDailyActivity()
  );
  const [uiState, setUiState] = useState<PersistedUiState>(() => loadUiState());

  const [drawerProblemId, setDrawerProblemId] = useState<number | null>(null);
  const [docsCopied, setDocsCopied] = useState(false);

  const [timerRunning, setTimerRunning] = useState(false);
  const [timerProblemTitle, setTimerProblemTitle] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('offline');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const cloudDocsExistRef = useRef<{ nqt: boolean; placements: boolean; prefs: boolean }>({
    nqt: false,
    placements: false,
    prefs: false,
  });
  const cloudHydratedRef = useRef(false);
  const suppressCloudSaveRef = useRef(false);
  const lastSavedHashesRef = useRef<{ nqt: string; placements: string; prefs: string }>({
    nqt: '',
    placements: '',
    prefs: '',
  });
  const latestStateRef = useRef({ store, dailyActivity, uiState });
  latestStateRef.current = { store, dailyActivity, uiState };

  const activeSheet = uiState.activeSheet;
  const activeTab = uiState.activeTab;
  const search = uiState.search;
  const selectedTopic = uiState.selectedTopic;
  const difficulty = uiState.difficulty;
  const status = uiState.status;
  const viewMode = uiState.viewMode;
  const collapsedTopics = uiState.collapsedTopics;
  const timerMode = uiState.timerMode;
  const timerSeconds = uiState.timerSeconds;
  const theme = uiState.theme;

  const sheetMeta = SHEETS[activeSheet];
  const problems = sheetMeta.problems;
  const topics = sheetMeta.topics;
  const progress = store[activeSheet];

  const updateUi = useCallback((patch: Partial<PersistedUiState>) => {
    setUiState((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  useEffect(() => {
    let active = true;
    void restoreFromIndexedDbIfEmpty().then((recovered) => {
      if (!active || !recovered) return;
      if (recovered.store) setStore(recovered.store);
      if (recovered.activity) setDailyActivity(recovered.activity);
      if (recovered.uiState) setUiState(recovered.uiState);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveSheetStore(store);
  }, [store]);

  useEffect(() => {
    saveDailyActivity(dailyActivity);
  }, [dailyActivity]);

  useEffect(() => {
    saveUiState(uiState);
    applyTheme(uiState.theme);
  }, [uiState]);

  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        channel.onmessage = (event) => {
          const msg = event.data;
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'store' && msg.payload) setStore(msg.payload);
          if (msg.type === 'activity' && msg.payload) setDailyActivity(msg.payload);
        };
      }
    } catch {
      channel = null;
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'nqt-sheet-progress-v2' && e.newValue) {
        setStore(loadSheetStore());
      } else if (e.key === 'nqt-daily-activity-v1' && e.newValue) {
        setDailyActivity(loadDailyActivity());
      } else if (e.key === 'nqt-ui-state-v1' && e.newValue) {
        setUiState(loadUiState());
      }
    };

    const flushOnHide = () => {
      const { store: s, dailyActivity: a, uiState: u } = latestStateRef.current;
      saveSheetStore(s);
      saveDailyActivity(a);
      saveUiState(u);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('pagehide', flushOnHide);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pagehide', flushOnHide);
      channel?.close();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setUiState((prev) => {
        if (prev.timerMode === 'stopwatch') {
          return { ...prev, timerSeconds: Math.min(86400, prev.timerSeconds + 1) };
        }
        if (prev.timerSeconds <= 1) {
          setTimerRunning(false);
          return { ...prev, timerSeconds: 0 };
        }
        return { ...prev, timerSeconds: prev.timerSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    let unsubSnapshots: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      unsubSnapshots?.();
      unsubSnapshots = null;
      cloudHydratedRef.current = false;

      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setSyncStatus('offline');
        cloudDocsExistRef.current = { nqt: false, placements: false, prefs: false };
        return;
      }

      setSyncStatus('syncing');
      setAuthMessage(null);

      try {
        const remote = await fetchUserCloudWorkspace(nextUser.uid);
        cloudDocsExistRef.current = remote.existingDocs;

        const current = latestStateRef.current;
        const mergedStore = mergeSheetStores(current.store, remote.store);
        const mergedActivity = mergeDailyActivity(current.dailyActivity, remote.activity);
        const mergedUi: PersistedUiState = remote.uiState
          ? {
              ...remote.uiState,
              collapsedTopics: {
                ...remote.uiState.collapsedTopics,
                ...current.uiState.collapsedTopics,
              },
              expandedNotes: {
                ...remote.uiState.expandedNotes,
                ...current.uiState.expandedNotes,
              },
            }
          : current.uiState;

        suppressCloudSaveRef.current = true;
        setStore(mergedStore);
        setDailyActivity(mergedActivity);
        if (remote.uiState) {
          setUiState(mergedUi);
        }

        await Promise.all([
          saveSheetToCloud(
            nextUser.uid,
            'nqt-150',
            mergedStore['nqt-150'],
            remote.existingDocs.nqt
          ),
          saveSheetToCloud(
            nextUser.uid,
            'placements-250',
            mergedStore['placements-250'],
            remote.existingDocs.placements
          ),
          savePreferencesToCloud(
            nextUser.uid,
            mergedActivity,
            mergedUi,
            remote.existingDocs.prefs
          ),
        ]);

        cloudDocsExistRef.current = { nqt: true, placements: true, prefs: true };
        lastSavedHashesRef.current = {
          nqt: JSON.stringify(mergedStore['nqt-150']),
          placements: JSON.stringify(mergedStore['placements-250']),
          prefs: JSON.stringify({ activity: mergedActivity, ui: mergedUi }),
        };
        cloudHydratedRef.current = true;
        setSyncStatus('synced');

        setTimeout(() => {
          suppressCloudSaveRef.current = false;
        }, 300);

        unsubSnapshots = subscribeToCloudWorkspace(nextUser.uid, {
          onSheetSnapshot: (sheetId, entries) => {
            suppressCloudSaveRef.current = true;
            setStore((prev) => {
              const merged = mergeProgressMaps(prev[sheetId], entries);
              lastSavedHashesRef.current[sheetId === 'nqt-150' ? 'nqt' : 'placements'] =
                JSON.stringify(merged);
              return { ...prev, [sheetId]: merged };
            });
            setTimeout(() => {
              suppressCloudSaveRef.current = false;
            }, 250);
          },
          onPrefsSnapshot: (act, remoteUi) => {
            suppressCloudSaveRef.current = true;
            setDailyActivity((prev) => {
              const mergedAct = mergeDailyActivity(prev, act);
              setUiState((prevUi) => {
                const nextUi = {
                  ...remoteUi,
                  timerSeconds: timerRunning ? prevUi.timerSeconds : remoteUi.timerSeconds,
                };
                lastSavedHashesRef.current.prefs = JSON.stringify({
                  activity: mergedAct,
                  ui: {
                    ...nextUi,
                    timerSeconds: timerRunning
                      ? TIMER_INITIAL_SECONDS[nextUi.timerMode]
                      : nextUi.timerSeconds,
                  },
                });
                return nextUi;
              });
              return mergedAct;
            });
            setTimeout(() => {
              suppressCloudSaveRef.current = false;
            }, 250);
          },
        });
      } catch (err) {
        console.error('Cloud workspace sync error:', err);
        setSyncStatus('error');
        setAuthMessage(
          'Could not reach Firestore. Local browser progress remains active and safe.'
        );
      }
    });

    return () => {
      unsubSnapshots?.();
      unsubAuth();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user || !cloudHydratedRef.current || suppressCloudSaveRef.current) return;

    const nqtHash = JSON.stringify(store['nqt-150']);
    const placeHash = JSON.stringify(store['placements-250']);
    const nqtDirty = nqtHash !== lastSavedHashesRef.current.nqt;
    const placeDirty = placeHash !== lastSavedHashesRef.current.placements;

    if (!nqtDirty && !placeDirty) return;

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        if (nqtDirty) {
          await saveSheetToCloud(
            user.uid,
            'nqt-150',
            store['nqt-150'],
            cloudDocsExistRef.current.nqt
          );
          cloudDocsExistRef.current.nqt = true;
          lastSavedHashesRef.current.nqt = nqtHash;
        }
        if (placeDirty) {
          await saveSheetToCloud(
            user.uid,
            'placements-250',
            store['placements-250'],
            cloudDocsExistRef.current.placements
          );
          cloudDocsExistRef.current.placements = true;
          lastSavedHashesRef.current.placements = placeHash;
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed saving sheet to cloud:', err);
        setSyncStatus('error');
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, user, store]);

  const syncableUiSnapshot = useMemo(
    () => ({
      ...uiState,
      timerSeconds: timerRunning ? TIMER_INITIAL_SECONDS[uiState.timerMode] : uiState.timerSeconds,
    }),
    [
      uiState.activeSheet,
      uiState.activeTab,
      uiState.search,
      uiState.selectedTopic,
      uiState.difficulty,
      uiState.status,
      uiState.viewMode,
      uiState.collapsedTopics,
      uiState.expandedNotes,
      uiState.timerMode,
      uiState.theme,
      timerRunning,
      uiState.timerSeconds,
    ]
  );

  useEffect(() => {
    if (!authReady || !user || !cloudHydratedRef.current || suppressCloudSaveRef.current) return;
    if (timerRunning) return;

    const prefsHash = JSON.stringify({ activity: dailyActivity, ui: syncableUiSnapshot });
    if (prefsHash === lastSavedHashesRef.current.prefs) return;

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        await savePreferencesToCloud(
          user.uid,
          dailyActivity,
          syncableUiSnapshot,
          cloudDocsExistRef.current.prefs
        );
        cloudDocsExistRef.current.prefs = true;
        lastSavedHashesRef.current.prefs = prefsHash;
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed saving preferences to cloud:', err);
        setSyncStatus('error');
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, user, dailyActivity, syncableUiSnapshot, timerRunning]);

  const handleSignIn = async () => {
    setAuthMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in cancelled or blocked.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthMessage(
          'Google Sign-In failed. If on a custom domain, add it under Firebase Auth Authorized Domains.'
        );
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore
    }
  };

  const handleSelectSheet = (sheet: SheetId) => {
    if (sheet === activeSheet) return;
    updateUi({ activeSheet: sheet, selectedTopic: 'All' });
    setDrawerProblemId(null);
  };

  const toggleSolved = (id: number) => {
    const todayKey = getLocalDateKey();
    const wasSolved = Boolean(store[activeSheet][id]?.solved);
    const prevDate = store[activeSheet][id]?.solvedDate;

    setStore((prev) => {
      const sheetMap = prev[activeSheet];
      const curr = sheetMap[id] || { solved: false, revisit: false, note: '' };
      return {
        ...prev,
        [activeSheet]: {
          ...sheetMap,
          [id]: {
            ...curr,
            solved: !wasSolved,
            solvedDate: !wasSolved ? todayKey : undefined,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });

    setDailyActivity((prev) => {
      if (!wasSolved) {
        return { ...prev, [todayKey]: (prev[todayKey] || 0) + 1 };
      }
      if (prevDate && prev[prevDate]) {
        return { ...prev, [prevDate]: Math.max(0, prev[prevDate] - 1) };
      }
      return prev;
    });
  };

  const toggleRevisit = (id: number) => {
    setStore((prev) => {
      const sheetMap = prev[activeSheet];
      const curr = sheetMap[id] || { solved: false, revisit: false, note: '' };
      return {
        ...prev,
        [activeSheet]: {
          ...sheetMap,
          [id]: {
            ...curr,
            revisit: !curr.revisit,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const updateNote = (id: number, note: string) => {
    setStore((prev) => {
      const sheetMap = prev[activeSheet];
      const curr = sheetMap[id] || { solved: false, revisit: false, note: '' };
      return {
        ...prev,
        [activeSheet]: {
          ...sheetMap,
          [id]: {
            ...curr,
            note,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedTopic !== 'All' && p.topic !== selectedTopic) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;

      const state = progress[p.id];
      if (status === 'solved' && !state?.solved) return false;
      if (status === 'todo' && state?.solved) return false;
      if (status === 'revisit' && !state?.revisit) return false;

      if (q) {
        const matchesTitle = p.title.toLowerCase().includes(q);
        const matchesTopic = p.topic.toLowerCase().includes(q);
        const matchesPattern = p.pattern.toLowerCase().includes(q);
        const matchesLinks = p.links.some(
          (l) =>
            l.label.toLowerCase().includes(q) || l.url.toLowerCase().includes(q)
        );
        const matchesId = String(p.id) === q;
        if (
          !matchesTitle &&
          !matchesTopic &&
          !matchesPattern &&
          !matchesLinks &&
          !matchesId
        ) {
          return false;
        }
      }
      return true;
    });
  }, [problems, search, selectedTopic, difficulty, status, progress]);

  const clearFilters = () => {
    updateUi({
      search: '',
      selectedTopic: 'All',
      difficulty: 'All',
      status: 'all',
    });
  };

  const handleCopyForDocs = async () => {
    const ok = await copyForGoogleDocs(problems, progress, sheetMeta.name);
    if (ok) {
      setDocsCopied(true);
      setTimeout(() => setDocsCopied(false), 2200);
    }
  };

  const handleSelectTimerMode = (mode: TimerMode) => {
    setTimerRunning(false);
    updateUi({ timerMode: mode, timerSeconds: TIMER_INITIAL_SECONDS[mode] });
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    updateUi({ timerSeconds: TIMER_INITIAL_SECONDS[timerMode] });
    setTimerProblemTitle(null);
  };

  const handleStartTimerForProblem = (problem: CodingProblem) => {
    updateUi({ timerMode: '25m', timerSeconds: 25 * 60 });
    setTimerProblemTitle(problem.title);
    setTimerRunning(true);
  };

  const handleToggleTopicCollapse = (
    collapseKey: string,
    currentlyCollapsed: boolean
  ) => {
    updateUi({
      collapsedTopics: {
        ...collapsedTopics,
        [collapseKey]: !currentlyCollapsed,
      },
    });
  };

  const drawerIndex =
    drawerProblemId === null
      ? -1
      : filteredProblems.findIndex((p) => p.id === drawerProblemId);
  const drawerProblem =
    drawerProblemId === null
      ? null
      : problems.find((p) => p.id === drawerProblemId) || null;

  return (
    <div className="app-canvas min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab: ActiveTab) => updateUi({ activeTab: tab })}
        theme={theme}
        onToggleTheme={() =>
          updateUi({ theme: theme === 'dark' ? 'light' : 'dark' })
        }
        userEmail={user?.email || null}
        authReady={authReady}
        syncStatus={syncStatus}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6">
        {authMessage && (
          <div
            role="status"
            className="surface-card flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs text-slate-600 shadow-xs dark:text-slate-300"
          >
            <span>{authMessage}</span>
            <button
              type="button"
              onClick={() => setAuthMessage(null)}
              className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Dismiss
            </button>
          </div>
        )}

        {(activeTab === 'sheet' || activeTab === 'topics') && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <ProgressSummary
              sheetName={sheetMeta.name}
              problems={problems}
              progress={progress}
              dailyActivity={dailyActivity}
              timerMode={timerMode}
              timerSeconds={timerSeconds}
              timerRunning={timerRunning}
              timerProblemTitle={timerProblemTitle}
              onSelectTimerMode={handleSelectTimerMode}
              onToggleTimer={() => setTimerRunning((prev) => !prev)}
              onResetTimer={handleResetTimer}
              onFilterRevisit={() => updateUi({ activeTab: 'revision' })}
            />
            <ActivityHeatmap dailyActivity={dailyActivity} />
          </div>
        )}

        {activeTab === 'sheet' && (
          <>
            <FilterToolbar
              activeSheet={activeSheet}
              onSelectSheet={handleSelectSheet}
              nqtCount={SHEETS['nqt-150'].problems.length}
              placementsCount={SHEETS['placements-250'].problems.length}
              search={search}
              onSearchChange={(val) => updateUi({ search: val })}
              selectedTopic={selectedTopic}
              onTopicChange={(topic: TopicName | 'All') => updateUi({ selectedTopic: topic })}
              topics={topics}
              difficulty={difficulty}
              onDifficultyChange={(diff: DifficultyFilter) => updateUi({ difficulty: diff })}
              status={status}
              onStatusChange={(st: StatusFilter) => updateUi({ status: st })}
              viewMode={viewMode}
              onViewModeChange={(mode: ViewMode) => updateUi({ viewMode: mode })}
              filteredCount={filteredProblems.length}
              totalCount={problems.length}
            />

            <ProblemTable
              sheetId={activeSheet}
              problems={filteredProblems}
              topics={topics}
              progress={progress}
              viewMode={viewMode}
              highlightedId={null}
              hasActiveFilter={
                Boolean(search.trim()) ||
                selectedTopic !== 'All' ||
                difficulty !== 'All' ||
                status !== 'all'
              }
              collapsedTopics={collapsedTopics}
              onToggleTopic={handleToggleTopicCollapse}
              onToggleSolved={toggleSolved}
              onToggleRevisit={toggleRevisit}
              onOpenDrawer={(p) => setDrawerProblemId(p.id)}
              onClearFilters={clearFilters}
            />
          </>
        )}

        {activeTab === 'topics' && (
          <TopicsView
            sheetName={sheetMeta.shortName}
            problems={problems}
            topics={topics}
            progress={progress}
            onSelectTopic={(topic) => {
              updateUi({ selectedTopic: topic, activeTab: 'sheet' });
            }}
          />
        )}

        {activeTab === 'revision' && (
          <RevisionView
            sheetName={sheetMeta.shortName}
            problems={problems}
            progress={progress}
            onToggleSolved={toggleSolved}
            onToggleRevisit={toggleRevisit}
            onUpdateNote={updateNote}
            onOpenDrawer={(p) => setDrawerProblemId(p.id)}
            onOpenSheet={() => updateUi({ activeTab: 'sheet' })}
          />
        )}

        {activeTab === 'export' && (
          <ExportView
            sheetId={activeSheet}
            sheetName={sheetMeta.shortName}
            problems={problems}
            progress={progress}
            fullStore={store}
            dailyActivity={dailyActivity}
            userEmail={user?.email || null}
            onSignIn={handleSignIn}
            onCopyForDocs={handleCopyForDocs}
            docsCopied={docsCopied}
            onImportBackup={(newStore, newActivity) => {
              setStore(newStore);
              if (newActivity) setDailyActivity(newActivity);
            }}
            onResetActiveSheet={() =>
              setStore((prev) => ({ ...prev, [activeSheet]: {} }))
            }
          />
        )}

        {activeTab === 'deploy' && <DeployGuideView />}
      </main>

      <ProblemDrawer
        problem={drawerProblem}
        progress={drawerProblem ? progress[drawerProblem.id] : undefined}
        hasPrev={drawerIndex > 0}
        hasNext={drawerIndex >= 0 && drawerIndex < filteredProblems.length - 1}
        onClose={() => setDrawerProblemId(null)}
        onPrev={() => {
          if (drawerIndex > 0) {
            setDrawerProblemId(filteredProblems[drawerIndex - 1].id);
          }
        }}
        onNext={() => {
          if (drawerIndex >= 0 && drawerIndex < filteredProblems.length - 1) {
            setDrawerProblemId(filteredProblems[drawerIndex + 1].id);
          }
        }}
        onToggleSolved={toggleSolved}
        onToggleRevisit={toggleRevisit}
        onUpdateNote={updateNote}
        onStartTimerForProblem={handleStartTimerForProblem}
      />

      <footer className="border-t border-slate-200 bg-white py-4 dark:border-slate-800 dark:bg-[#111827]">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <span>
            {sheetMeta.name} · {problems.length} problems across LeetCode, CodeChef &amp; Codeforces
          </span>
          <span>
            {user?.email
              ? `Cloud synced (${user.email}) + local browser backup`
              : 'Saved automatically in browser · Cloudflare Pages ready'}
          </span>
        </div>
      </footer>
    </div>
  );
}
