import { CodingProblem } from '../types/problem';

export interface ProblemInsight {
  hint: string;
  timeComplexity: string;
  spaceComplexity: string;
}

const TITLE_INSIGHTS: Record<string, ProblemInsight> = {
  'Palindrome Number': {
    hint: 'Reverse only the second half of digits while x > reversed, or convert carefully without overflowing 32-bit integers.',
    timeComplexity: 'O(log10 N)',
    spaceComplexity: 'O(1)',
  },
  'Two Sum': {
    hint: 'Store visited value -> index in a hash map and check whether (target - current) already exists before inserting.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
  'Remove Duplicates from Sorted Array': {
    hint: 'Use a slow write pointer and fast read pointer; advance write only when nums[fast] differs from nums[write].',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  'Best Time to Buy and Sell Stock': {
    hint: 'Track the minimum price seen so far and update maxProfit = max(maxProfit, price - minPrice) at each day.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  'Best time to buy and sell stock': {
    hint: 'Track the minimum price seen so far and update maxProfit = max(maxProfit, price - minPrice) at each day.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  "Kadane's Algorithm": {
    hint: 'Maintain a running sum; whenever running sum drops below 0, reset it to 0 after updating the global maximum.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  'Maximum Subarray': {
    hint: 'Maintain current subarray sum = max(num, currentSum + num) and update the global best at every index.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  'Trapping Rain Water': {
    hint: 'Use two pointers with leftMax and rightMax; water at the smaller side depends solely on its own boundary max.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
  },
  'Median of Two Sorted Arrays': {
    hint: 'Binary search the partition cut on the smaller array so left-half elements are all <= right-half elements.',
    timeComplexity: 'O(log min(M, N))',
    spaceComplexity: 'O(1)',
  },
  'Minimum Window Substring': {
    hint: 'Expand right pointer until all required characters are satisfied, then shrink left pointer to minimize valid window length.',
    timeComplexity: 'O(N + M)',
    spaceComplexity: 'O(K)',
  },
  'Sliding Window Maximum': {
    hint: 'Maintain a monotonic decreasing deque of indices; pop front if outside window and pop back while smaller than incoming.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(K)',
  },
  'LRU Cache': {
    hint: 'Combine a HashMap (key -> node) with a Doubly Linked List so get/put move nodes to head and evict tail in O(1).',
    timeComplexity: 'O(1) avg',
    spaceComplexity: 'O(C)',
  },
  'Largest Rectangle in Histogram': {
    hint: 'Use a monotonic increasing stack of bar indices; pop when a shorter bar arrives and compute width using the new stack top.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
  'Number of Islands': {
    hint: 'Iterate over every cell; when unvisited land ("1") is found, increment count and flood-fill its 4-connected component.',
    timeComplexity: 'O(R × C)',
    spaceComplexity: 'O(R × C)',
  },
  'Longest Increasing Subsequence': {
    hint: 'Maintain a tails array of smallest ending elements per length and binary search (lower_bound) each incoming number.',
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
  },
  'Longest common subsequence': {
    hint: 'If s1[i] == s2[j] take 1 + dp[i-1][j-1], else max(dp[i-1][j], dp[i][j-1]). Space can be compressed to 1D row.',
    timeComplexity: 'O(N × M)',
    spaceComplexity: 'O(min(N, M))',
  },
  '0 and 1 Knapsack': {
    hint: 'Iterate capacity backwards from W down to weight[i] in a 1D DP array so each item is considered at most once.',
    timeComplexity: 'O(N × W)',
    spaceComplexity: 'O(W)',
  },
  'Valid Parentheses': {
    hint: 'Push expected closing brackets onto a stack; on a closing character verify the stack is non-empty and matches top.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
  'Balanced Paranthesis': {
    hint: 'Push opening brackets onto a LIFO stack and verify every closing bracket matches the most recent unclosed opener.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
  },
};

export function getProblemInsight(problem: CodingProblem): ProblemInsight {
  if (problem.hint && problem.timeComplexity && problem.spaceComplexity) {
    return {
      hint: problem.hint,
      timeComplexity: problem.timeComplexity,
      spaceComplexity: problem.spaceComplexity,
    };
  }

  const exact = TITLE_INSIGHTS[problem.title];
  if (exact) return exact;

  const topic = problem.topic;
  const pattern = problem.pattern;

  if (topic === 'Number System & Math') {
    return {
      hint: `Apply ${pattern.toLowerCase()}. Watch for edge cases like 0, negative inputs, and 64-bit integer overflow during intermediate products.`,
      timeComplexity: pattern.toLowerCase().includes('sieve') ? 'O(N log log N)' : 'O(√N) or O(log N)',
      spaceComplexity: pattern.toLowerCase().includes('sieve') ? 'O(N)' : 'O(1)',
    };
  }
  if (topic === 'Bit Manipulation') {
    return {
      hint: `Use ${pattern.toLowerCase()}. Check bit positions with (n >> i) & 1 and remember XOR cancels identical pairs.`,
      timeComplexity: 'O(log N) / O(N)',
      spaceComplexity: 'O(1)',
    };
  }
  if (topic === 'Arrays' || topic === 'Array') {
    return {
      hint: `Leverage ${pattern.toLowerCase()} to avoid quadratic nested loops. Verify single-element, empty, and all-negative edge cases.`,
      timeComplexity: pattern.toLowerCase().includes('sort') ? 'O(N log N)' : 'O(N)',
      spaceComplexity: pattern.toLowerCase().includes('map') || pattern.toLowerCase().includes('set') ? 'O(N)' : 'O(1)',
    };
  }
  if (topic === 'Strings' || topic === 'String') {
    return {
      hint: `Solve using ${pattern.toLowerCase()}. Use fixed-size 26/128 frequency arrays where possible before allocating extra strings.`,
      timeComplexity: pattern.toLowerCase().includes('dp') || pattern.toLowerCase().includes('center') ? 'O(N²)' : 'O(N)',
      spaceComplexity: 'O(1) to O(N)',
    };
  }
  if (topic === 'Searching & Sorting' || topic === 'Searching') {
    return {
      hint: `Identify the monotonic predicate for ${pattern.toLowerCase()}. Guard mid = lo + (hi - lo) / 2 to prevent overflow.`,
      timeComplexity: 'O(N log N) / O(log N)',
      spaceComplexity: 'O(1)',
    };
  }
  if (topic === 'Sliding Window & Two Pointers') {
    return {
      hint: `Maintain window invariants with ${pattern.toLowerCase()}. Expand right step-by-step and shrink left only while the condition breaks.`,
      timeComplexity: 'O(N)',
      spaceComplexity: pattern.toLowerCase().includes('map') ? 'O(K)' : 'O(1)',
    };
  }
  if (topic === 'Matrix') {
    return {
      hint: `Apply ${pattern.toLowerCase()}. Keep strict row/column boundary indices and check 1×N or N×1 degenerate matrices.`,
      timeComplexity: 'O(R × C)',
      spaceComplexity: 'O(1)',
    };
  }
  if (topic === 'Stack & Parentheses' || topic === 'Stack') {
    return {
      hint: `Use ${pattern.toLowerCase()} so each element is pushed and popped at most once in amortized linear time.`,
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(N)',
    };
  }
  if (topic === 'Queue') {
    return {
      hint: `Use ${pattern.toLowerCase()} to preserve FIFO ordering, sliding extrema, or priority-heap scheduling.`,
      timeComplexity: 'O(N log K) / O(1) ops',
      spaceComplexity: 'O(N)',
    };
  }
  if (topic === 'Linked List') {
    return {
      hint: `Use a dummy head node and ${pattern.toLowerCase()} so head-deletion or 1-node edge cases stay uniform.`,
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)',
    };
  }
  if (topic === 'Tree') {
    return {
      hint: `Decompose into left/right subtree return values using ${pattern.toLowerCase()}, handling null base cases cleanly.`,
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(H) recursion stack',
    };
  }
  if (topic === 'Greedy & Intervals') {
    return {
      hint: `Sort intervals/items by the key boundary for ${pattern.toLowerCase()} and prove local choices never block optimal completions.`,
      timeComplexity: 'O(N log N)',
      spaceComplexity: 'O(1) to O(N)',
    };
  }
  if (topic === 'Dynamic Programming') {
    return {
      hint: `Define the DP state & recurrence for ${pattern.toLowerCase()}, verify base cases, then optimize 2D table down to 1D if possible.`,
      timeComplexity: 'O(N × M)',
      spaceComplexity: 'O(M)',
    };
  }
  if (topic === 'Recursion & Backtracking' || topic === 'Recursion') {
    return {
      hint: `Build the state tree via ${pattern.toLowerCase()}; prune invalid branches early and undo choices cleanly on backtrack.`,
      timeComplexity: 'Exponential (pruned)',
      spaceComplexity: 'O(Depth)',
    };
  }
  return {
    hint: `Model entities as nodes/edges and apply ${pattern.toLowerCase()}, tracking visited states to prevent cycles.`,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
  };
}
