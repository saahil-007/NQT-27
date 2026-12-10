import { signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  DailyActivityMap,
  PersistedUiState,
  ProblemProgress,
  ProgressMap,
  SheetId,
  SheetProgressStore,
} from '../types/problem';
import { sanitizeUiState } from './storage';

const USER_SHEETS_COL = 'userSheets';
const USER_PREFS_COL = 'userPreferences';

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

function serializeEntries(progress: ProgressMap): Record<string, ProblemProgress> {
  const out: Record<string, ProblemProgress> = {};
  const keys = Object.keys(progress).slice(0, 400);
  for (const k of keys) {
    const item = progress[Number(k)];
    if (!item) continue;
    if (!item.solved && !item.revisit && !item.note?.trim()) continue;
    out[String(k)] = {
      solved: Boolean(item.solved),
      revisit: Boolean(item.revisit),
      note: typeof item.note === 'string' ? item.note.slice(0, 2000) : '',
      ...(item.solvedDate ? { solvedDate: String(item.solvedDate).slice(0, 20) } : {}),
      ...(item.updatedAt ? { updatedAt: String(item.updatedAt).slice(0, 40) } : {}),
    };
  }
  return out;
}

function deserializeEntries(raw: unknown): ProgressMap {
  const out: ProgressMap = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const id = Number(k);
    if (!Number.isFinite(id) || !v || typeof v !== 'object') continue;
    const item = v as Partial<ProblemProgress>;
    out[id] = {
      solved: Boolean(item.solved),
      revisit: Boolean(item.revisit),
      note: typeof item.note === 'string' ? item.note : '',
      solvedDate: typeof item.solvedDate === 'string' ? item.solvedDate : undefined,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : undefined,
    };
  }
  return out;
}

function sanitizeActivity(activity: DailyActivityMap): DailyActivityMap {
  const entries = Object.entries(activity)
    .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 1500);
  const out: DailyActivityMap = {};
  for (const [k, v] of entries) {
    out[k] = Math.round(v);
  }
  return out;
}

function sanitizeBoolMap(
  input: Record<string, boolean>,
  maxEntries: number
): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  const entries = Object.entries(input)
    .filter(([, val]) => Boolean(val))
    .slice(0, maxEntries);
  for (const [k, val] of entries) {
    out[String(k).slice(0, 80)] = Boolean(val);
  }
  return out;
}

export async function fetchUserCloudWorkspace(uid: string): Promise<{
  store: SheetProgressStore;
  activity: DailyActivityMap;
  uiState: PersistedUiState | null;
  existingDocs: { nqt: boolean; placements: boolean; prefs: boolean };
}> {
  const nqtPath = `${USER_SHEETS_COL}/${uid}__nqt-150`;
  const placementsPath = `${USER_SHEETS_COL}/${uid}__placements-250`;
  const prefsPath = `${USER_PREFS_COL}/${uid}`;

  let nqtSnap;
  let placementsSnap;
  let prefsSnap;

  try {
    nqtSnap = await getDoc(doc(db, USER_SHEETS_COL, `${uid}__nqt-150`));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, nqtPath);
  }

  try {
    placementsSnap = await getDoc(doc(db, USER_SHEETS_COL, `${uid}__placements-250`));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, placementsPath);
  }

  try {
    prefsSnap = await getDoc(doc(db, USER_PREFS_COL, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, prefsPath);
  }

  const store: SheetProgressStore = {
    'nqt-150': nqtSnap?.exists() ? deserializeEntries(nqtSnap.data().entries) : {},
    'placements-250': placementsSnap?.exists()
      ? deserializeEntries(placementsSnap.data().entries)
      : {},
  };

  let activity: DailyActivityMap = {};
  let uiState: PersistedUiState | null = null;

  if (prefsSnap?.exists()) {
    const data = prefsSnap.data();
    if (data.dailyActivity && typeof data.dailyActivity === 'object') {
      activity = sanitizeActivity(data.dailyActivity as DailyActivityMap);
    }
    uiState = sanitizeUiState({
      activeSheet: data.activeSheet,
      activeTab: data.activeTab,
      search: data.search,
      selectedTopic: data.selectedTopic,
      difficulty: data.difficulty,
      status: data.status,
      viewMode: data.viewMode,
      collapsedTopics: data.collapsedTopics,
      expandedNotes: data.expandedNotes,
      timerMode: data.timerMode,
      timerSeconds: data.timerSeconds,
      theme: data.theme,
    });
  }

  return {
    store,
    activity,
    uiState,
    existingDocs: {
      nqt: Boolean(nqtSnap?.exists()),
      placements: Boolean(placementsSnap?.exists()),
      prefs: Boolean(prefsSnap?.exists()),
    },
  };
}

export async function saveSheetToCloud(
  uid: string,
  sheetId: SheetId,
  progress: ProgressMap,
  docExists: boolean
): Promise<boolean> {
  const docKey = `${uid}__${sheetId}`;
  const path = `${USER_SHEETS_COL}/${docKey}`;
  const docRef = doc(db, USER_SHEETS_COL, docKey);
  const entries = serializeEntries(progress);

  try {
    let exists = docExists;
    if (!exists) {
      const snap = await getDoc(docRef);
      exists = snap.exists();
    }

    if (!exists) {
      await setDoc(docRef, {
        ownerId: uid,
        sheetId,
        entries,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        entries,
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, docExists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function savePreferencesToCloud(
  uid: string,
  dailyActivity: DailyActivityMap,
  uiState: PersistedUiState,
  docExists: boolean
): Promise<boolean> {
  const path = `${USER_PREFS_COL}/${uid}`;
  const docRef = doc(db, USER_PREFS_COL, uid);
  const cleanUi = sanitizeUiState(uiState);
  const cleanActivity = sanitizeActivity(dailyActivity);
  const cleanCollapsed = sanitizeBoolMap(cleanUi.collapsedTopics, 100);
  const cleanExpanded = sanitizeBoolMap(cleanUi.expandedNotes, 500);

  const mutableFields = {
    dailyActivity: cleanActivity,
    activeSheet: cleanUi.activeSheet,
    activeTab: cleanUi.activeTab,
    search: cleanUi.search.slice(0, 120),
    selectedTopic: String(cleanUi.selectedTopic).slice(0, 64),
    difficulty: cleanUi.difficulty,
    status: cleanUi.status,
    viewMode: cleanUi.viewMode,
    collapsedTopics: cleanCollapsed,
    expandedNotes: cleanExpanded,
    timerMode: cleanUi.timerMode,
    timerSeconds: Math.max(0, Math.min(86400, Math.round(cleanUi.timerSeconds))),
    theme: cleanUi.theme,
    updatedAt: serverTimestamp(),
  };

  try {
    let exists = docExists;
    if (!exists) {
      const snap = await getDoc(docRef);
      exists = snap.exists();
    }

    if (!exists) {
      await setDoc(docRef, {
        ownerId: uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, mutableFields);
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, docExists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export function subscribeToCloudWorkspace(
  uid: string,
  callbacks: {
    onSheetSnapshot: (sheetId: SheetId, entries: ProgressMap) => void;
    onPrefsSnapshot: (activity: DailyActivityMap, uiState: PersistedUiState) => void;
  }
): () => void {
  const nqtPath = `${USER_SHEETS_COL}/${uid}__nqt-150`;
  const placementsPath = `${USER_SHEETS_COL}/${uid}__placements-250`;
  const prefsPath = `${USER_PREFS_COL}/${uid}`;

  const unsubNqt = onSnapshot(
    doc(db, USER_SHEETS_COL, `${uid}__nqt-150`),
    (snap) => {
      if (snap.exists() && !snap.metadata.hasPendingWrites) {
        callbacks.onSheetSnapshot('nqt-150', deserializeEntries(snap.data().entries));
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, nqtPath)
  );

  const unsubPlacements = onSnapshot(
    doc(db, USER_SHEETS_COL, `${uid}__placements-250`),
    (snap) => {
      if (snap.exists() && !snap.metadata.hasPendingWrites) {
        callbacks.onSheetSnapshot('placements-250', deserializeEntries(snap.data().entries));
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, placementsPath)
  );

  const unsubPrefs = onSnapshot(
    doc(db, USER_PREFS_COL, uid),
    (snap) => {
      if (snap.exists() && !snap.metadata.hasPendingWrites) {
        const data = snap.data();
        const act = sanitizeActivity((data.dailyActivity || {}) as DailyActivityMap);
        const ui = sanitizeUiState({
          activeSheet: data.activeSheet,
          activeTab: data.activeTab,
          search: data.search,
          selectedTopic: data.selectedTopic,
          difficulty: data.difficulty,
          status: data.status,
          viewMode: data.viewMode,
          collapsedTopics: data.collapsedTopics,
          expandedNotes: data.expandedNotes,
          timerMode: data.timerMode,
          timerSeconds: data.timerSeconds,
          theme: data.theme,
        });
        callbacks.onPrefsSnapshot(act, ui);
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, prefsPath)
  );

  return () => {
    unsubNqt();
    unsubPlacements();
    unsubPrefs();
  };
}
