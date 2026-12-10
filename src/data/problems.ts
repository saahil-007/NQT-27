import { CodingProblem, SheetId, SheetMetadata, TopicName } from '../types/problem';
import { PROBLEMS_PART_1 } from './problemsPart1';
import { PROBLEMS_PART_2 } from './problemsPart2';
import { PLACEMENTS_PART_1 } from './placementsPart1';
import { PLACEMENTS_PART_2 } from './placementsPart2';

export const ALL_PROBLEMS: CodingProblem[] = [
  ...PROBLEMS_PART_1,
  ...PROBLEMS_PART_2,
];

export const PLACEMENTS_PROBLEMS: CodingProblem[] = [
  ...PLACEMENTS_PART_1,
  ...PLACEMENTS_PART_2,
];

export const TOPIC_ORDER: TopicName[] = [
  'Number System & Math',
  'Bit Manipulation',
  'Arrays',
  'Strings',
  'Searching & Sorting',
  'Sliding Window & Two Pointers',
  'Matrix',
  'Simulation & Parsing',
  'Stack & Parentheses',
  'Greedy & Intervals',
  'Dynamic Programming',
  'Recursion & Backtracking',
  'Graphs',
];

export const PLACEMENTS_TOPIC_ORDER: TopicName[] = [
  'Array',
  'Searching',
  'Recursion',
  'String',
  'Stack',
  'Queue',
  'Linked List',
  'Tree',
  'Graph',
];

export const SHEETS: Record<SheetId, SheetMetadata> = {
  'nqt-150': {
    id: 'nqt-150',
    name: 'TCS NQT 150 Sheet',
    shortName: 'TCS NQT 150',
    subtitle: '144 curated NQT coding questions with verified LeetCode, CodeChef & Codeforces equivalents.',
    topics: TOPIC_ORDER,
    problems: ALL_PROBLEMS,
  },
  'placements-250': {
    id: 'placements-250',
    name: 'Placements 250+ (Refined)',
    shortName: 'Placements 250+ Refined',
    subtitle: '183 unique deduplicated placement problems audited from your PDF with real verified LC, CC & CF links.',
    topics: PLACEMENTS_TOPIC_ORDER,
    problems: PLACEMENTS_PROBLEMS,
  },
};
