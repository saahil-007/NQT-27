export type SheetId = 'nqt-150' | 'placements-250';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Platform = 'leetcode' | 'codechef' | 'codeforces';

export interface ProblemLink {
  platform: Platform;
  label: string;
  url: string;
  exact?: boolean;
}

export type TopicName =
  | 'Number System & Math'
  | 'Bit Manipulation'
  | 'Arrays'
  | 'Strings'
  | 'Searching & Sorting'
  | 'Sliding Window & Two Pointers'
  | 'Matrix'
  | 'Simulation & Parsing'
  | 'Stack & Parentheses'
  | 'Greedy & Intervals'
  | 'Dynamic Programming'
  | 'Recursion & Backtracking'
  | 'Graphs'
  | 'Array'
  | 'Searching'
  | 'Recursion'
  | 'String'
  | 'Stack'
  | 'Queue'
  | 'Linked List'
  | 'Tree'
  | 'Graph';

export interface CodingProblem {
  id: number;
  title: string;
  topic: TopicName;
  difficulty: Difficulty;
  pattern: string;
  hint?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  links: ProblemLink[];
}

export interface ProblemProgress {
  solved: boolean;
  revisit: boolean;
  note: string;
  updatedAt?: string;
  solvedDate?: string;
}

export type ProgressMap = Record<number, ProblemProgress>;

export type SheetProgressStore = Record<SheetId, ProgressMap>;

export type DailyActivityMap = Record<string, number>;

export type ActiveTab = 'sheet' | 'topics' | 'revision' | 'export' | 'deploy';
export type StatusFilter = 'all' | 'todo' | 'solved' | 'revisit';
export type DifficultyFilter = 'All' | Difficulty;
export type ViewMode = 'grouped' | 'flat';
export type TimerMode = '25m' | '45m' | 'stopwatch';
export type ThemeMode = 'light' | 'dark';

export interface PersistedUiState {
  activeSheet: SheetId;
  activeTab: ActiveTab;
  search: string;
  selectedTopic: TopicName | 'All';
  difficulty: DifficultyFilter;
  status: StatusFilter;
  viewMode: ViewMode;
  collapsedTopics: Record<string, boolean>;
  expandedNotes: Record<string, boolean>;
  timerMode: TimerMode;
  timerSeconds: number;
  theme: ThemeMode;
  updatedAt?: string;
}

export interface SheetMetadata {
  id: SheetId;
  name: string;
  shortName: string;
  subtitle: string;
  topics: TopicName[];
  problems: CodingProblem[];
}
