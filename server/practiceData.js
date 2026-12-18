const questions = [
  ['Dynamic Programming', 'Which two properties must a problem satisfy for Dynamic Programming to be effective?', null, ['Greedy choice and sorting', 'Optimal substructure and overlapping subproblems', 'Divide and conquer without memoization', 'Only constant space complexity'], 1, 'Dynamic Programming reuses solutions to overlapping subproblems built from optimal substructures.'],
  ['Backtracking', 'What is printed by this recursive function?', 'def count(n):\n    if n == 0:\n        return 1\n    return count(n - 1) + count(n - 1)\n\nprint(count(3))', ['3', '6', '8', '9'], 2, 'Each call branches twice, producing 2^3 = 8 base cases.'],
  ['Backtracking', 'How many subsets does a set of 4 distinct elements have?', null, ['8', '12', '16', '24'], 2, 'Each element can be included or excluded, giving 2^4 = 16 subsets.'],
  ['Algorithms', 'In Kruskal’s Minimum Spanning Tree algorithm with E edges and V vertices, what is its typical time complexity?', null, ['O(V^2)', 'O(E log E)', 'O(V + E)', 'O(E^2)'], 1, 'Sorting the E edges takes O(E log E) time, dominating the Disjoint Set operations.'],
  ['Backtracking', 'Why do we pop or undo the last choice right after the recursive call in backtracking?', 'path.append(choice)\nbacktrack(path)\npath.pop()', ['To sort the path in ascending order', 'To restore the state for the next candidate branch', 'To terminate recursion early', 'To avoid using a base case'], 1, 'Undoing the choice restores `path` so sibling branches start cleanly.'],
  ['Dynamic Programming', 'How many distinct ways can you climb 4 steps if you can take 1 or 2 steps at a time?', null, ['3', '4', '5', '8'], 2, 'The Fibonacci ways are 1, 1, 2, 3, 5 for steps 0..4.'],
  ['Dynamic Programming', 'What does this bottom-up DP snippet print?', 'dp = [0, 1, 0, 0, 0]\nfor i in range(2, 5):\n    dp[i] = dp[i - 1] + dp[i - 2]\nprint(dp[4])', ['2', '3', '4', '5'], 1, 'The values computed are dp[2]=1, dp[3]=2, dp[4]=3.'],
  ['Dynamic Programming', 'What is the time complexity of solving the 0/1 Knapsack problem with N items and capacity W using a 2D DP table?', null, ['O(N + W)', 'O(N log W)', 'O(N × W)', 'O(2^N)'], 2, 'The table has N rows and W+1 columns, each cell filled in O(1) time.'],
  ['Backtracking', 'What does this guard prevent when generating permutations?', 'if candidate in used:\n    continue', ['Reusing an element already placed in the current permutation', 'Checking the base case', 'Generating any output', 'Returning from the function'], 0, 'Skipping already-used elements ensures each element appears at most once per permutation.'],
  ['Dynamic Programming', 'In top-down Dynamic Programming, what is memoization?', null, ['Sorting all subproblems before recursion', 'Caching computed subproblem results to avoid redundant work', 'Pruning invalid branches without storing state', 'Replacing iteration with binary search'], 1, 'Memoization stores subproblem outputs so repeated calls return in O(1).'],
];
export const HARD_CIE3_QUIZ_QUESTIONS = questions.map(([topic, question_text, code_snippet, options, correct_index, explanation], index) => ({ question_number: index + 1, topic, difficulty: 'Core', question_text, code_snippet, options, correct_index, explanation }));

export const EXTRA_CIE3_PROBLEMS = [
  {
    code: 'A',
    title: 'Combination Sum',
    topic: 'Backtracking',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an array of **distinct** positive integers `candidates` and a target integer `target`, find all unique combinations of `candidates` where the chosen numbers sum to `target`.\n\nThe **same** number may be chosen from `candidates` an **unlimited number of times**. Two combinations are unique if the frequency of at least one of the chosen numbers is different.',
    format: {
      walkthrough:
        'candidates : 2  3  6  7    target = 7\n\n2 + 2 + 3 = 7  →  2 2 3\n7 = 7          →  7',
      task:
        'Print every unique combination whose elements sum to `target`, with numbers in each combination sorted from smallest to largest and all combinations listed in lexicographical order.\nIf no valid combination exists, print `NONE`.',
      inputFormat:
        'Line 1: N and target.\nLine 2: N distinct positive integers (candidates).',
      outputFormat:
        'Print each valid combination on a separate line (space-separated integers), in lexicographical order.\nPrint NONE if no combination sums to target.',
    },
    examples: [
      {
        label: 'Example 1',
        displayInput: '4 7\n2 3 6 7',
        displayOutput: '2 2 3\n7',
        input: '4 7\n2 3 6 7',
        output: '2 2 3\n7',
        explanation: '2 and 3 can be used multiple times: 2 + 2 + 3 = 7, and 7 = 7. These are the only two unique combinations.',
      },
      {
        label: 'Example 2',
        displayInput: '3 8\n2 3 5',
        displayOutput: '2 2 2 2\n2 3 3\n3 5',
        input: '3 8\n2 3 5',
        output: '2 2 2 2\n2 3 3\n3 5',
        explanation: 'The three combinations summing to 8 are [2,2,2,2], [2,3,3], and [3,5].',
      },
    ],
    constraints: [
      '1 ≤ n ≤ 30',
      '2 ≤ candidates[i] ≤ 40 (all elements are distinct)',
      '1 ≤ target ≤ 40',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    candidates = [int(x) for x in data[2:2 + n]]

    # TODO: print all unique combinations summing to target in lexicographical order, or NONE
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const target = Number(data[1]);
  const candidates = data.slice(2, 2 + n).map(Number);

  // TODO: print all unique combinations summing to target in lexicographical order, or NONE
}

solve();
`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> candidates(n);
    for (int i = 0; i < n; i++) cin >> candidates[i];

    // TODO: print all unique combinations summing to target in lexicographical order, or NONE
    return 0;
}
`,
    },
    testCases: [
      { input: '4 7\n2 3 6 7', expected: '2 2 3\n7', isSample: true },
      { input: '3 8\n2 3 5', expected: '2 2 2 2\n2 3 3\n3 5', isSample: true },
      { input: '1 1\n2', expected: 'NONE', isSample: false },
      { input: '3 6\n1 2 3', expected: '1 1 1 1 1 1\n1 1 1 1 2\n1 1 1 3\n1 1 2 2\n1 2 3\n2 2 2\n3 3', isSample: false },
      { input: '2 5\n2 4', expected: 'NONE', isSample: false },
    ],
  },
  {
    code: 'B',
    title: 'Generate Balanced Parentheses',
    topic: 'Backtracking',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an integer `n` representing pairs of parentheses, generate all combinations of **well-formed (balanced) parentheses** consisting of exactly `n` opening brackets `(` and `n` closing brackets `)`.\n\nA string of parentheses is well-formed if every opening bracket has a matching closing bracket and at no prefix does the number of closing brackets exceed the number of opening brackets.',
    format: {
      walkthrough:
        'n = 2 pairs (length 4)\n\nopen, open, close, close  →  (())\nopen, close, open, close  →  ()()',
      task:
        'Print every valid balanced parentheses string of `n` pairs on a separate line in lexicographical order (note that `(` comes before `)`).',
      inputFormat: 'Line 1: N (number of pairs).',
      outputFormat:
        'Print each valid parentheses string on a separate line in lexicographical order.',
    },
    examples: [
      {
        label: 'Example 1',
        displayInput: '2',
        displayOutput: '(())\n()()',
        input: '2',
        output: '(())\n()()',
        explanation: 'For 2 pairs, there are two valid balanced strings: "(())" and "()()".',
      },
      {
        label: 'Example 2',
        displayInput: '3',
        displayOutput: '((()))\n(()())\n(())()\n()(())\n()()()',
        input: '3',
        output: '((()))\n(()())\n(())()\n()(())\n()()()',
        explanation: 'There are 5 valid balanced parentheses strings of length 6, listed in lexicographical order.',
      },
    ],
    constraints: [
      '1 ≤ n ≤ 8',
      'Each valid string must appear once on its own line in lexicographical order.',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])

    # TODO: print each balanced parentheses string of n pairs on a new line
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);

  // TODO: print each balanced parentheses string of n pairs on a new line
}

solve();
`,
      'C++': `#include <iostream>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;

    // TODO: print each balanced parentheses string of n pairs on a new line
    return 0;
}
`,
    },
    testCases: [
      { input: '2', expected: '(())\n()()', isSample: true },
      { input: '3', expected: '((()))\n(()())\n(())()\n()(())\n()()()', isSample: true },
      { input: '1', expected: '()', isSample: false },
      {
        input: '4',
        expected: '(((())))\n((()()))\n((())())\n((()))()\n(()(()))\n(()()())\n(()())()\n(())(())\n(())()()\n()((()))\n()(()())\n()(())()\n()()(())\n()()()()',
        isSample: false,
      },
    ],
  },
  {
    code: 'C',
    title: 'Coin Change — Minimum Coins',
    topic: 'Dynamic Programming',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.\n\nYou may assume that you have an **infinite number** of each kind of coin.',
    format: {
      walkthrough:
        'coins : 1  2  5    amount = 11\n\n5 + 5 + 1 = 11  →  3 coins (minimum)\nNo smaller set of coins sums to 11.',
      task:
        'Print a single integer: the fewest number of coins needed to make up `amount`, or `-1` if that amount cannot be formed by any combination of the given coins.',
      inputFormat:
        'Line 1: N and amount.\nLine 2: N positive integers (coin denominations).',
      outputFormat:
        'One integer: the minimum number of coins required to form amount, or -1 if impossible.',
    },
    examples: [
      {
        label: 'Example 1',
        displayInput: '3 11\n1 2 5',
        displayOutput: '3',
        input: '3 11\n1 2 5',
        output: '3',
        explanation: '11 = 5 + 5 + 1, which uses 3 coins.',
      },
      {
        label: 'Example 2',
        displayInput: '1 3\n2',
        displayOutput: '-1',
        input: '1 3\n2',
        output: '-1',
        explanation: 'It is not possible to make amount 3 using only coins of denomination 2.',
      },
    ],
    constraints: [
      '1 ≤ coins.length ≤ 12',
      '1 ≤ coins[i] ≤ 10^4',
      '0 ≤ amount ≤ 10^4',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    amount = int(data[1])
    coins = [int(x) for x in data[2:2 + n]]

    # TODO: print the minimum number of coins to make amount, or -1 if impossible
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const amount = Number(data[1]);
  const coins = data.slice(2, 2 + n).map(Number);

  // TODO: print the minimum number of coins to make amount, or -1 if impossible
}

solve();
`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, amount;
    if (!(cin >> n >> amount)) return 0;
    vector<int> coins(n);
    for (int i = 0; i < n; i++) cin >> coins[i];

    // TODO: print the minimum number of coins to make amount, or -1 if impossible
    return 0;
}
`,
    },
    testCases: [
      { input: '3 11\n1 2 5', expected: '3', isSample: true },
      { input: '1 3\n2', expected: '-1', isSample: true },
      { input: '3 6\n1 3 4', expected: '2', isSample: false },
      { input: '3 0\n1 2 5', expected: '0', isSample: false },
      { input: '4 27\n2 5 10 1', expected: '4', isSample: false },
    ],
  },
  {
    code: 'D',
    title: '0/1 Knapsack — Maximum Value',
    topic: 'Dynamic Programming',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'You are given `n` items, where the `i`-th item has weight `weights[i]` and value `values[i]`, and a knapsack with maximum weight capacity `W`.\n\nEach item can be picked **at most once** (either included completely or excluded).',
    format: {
      walkthrough:
        'W = 50\nItem 1: weight 10, value 60\nItem 2: weight 20, value 100\nItem 3: weight 30, value 120\n\nPick Item 2 + Item 3  →  weight 50 ≤ 50, total value = 220',
      task:
        'Print the **maximum total value** of items you can place into the knapsack such that the sum of their weights does not exceed `W`.',
      inputFormat:
        'Line 1: N and W (capacity).\nLine 2: N integers (item weights).\nLine 3: N integers (item values).',
      outputFormat:
        'One integer: the maximum achievable value within capacity W.',
    },
    examples: [
      {
        label: 'Example 1',
        displayInput: '3 50\n10 20 30\n60 100 120',
        displayOutput: '220',
        input: '3 50\n10 20 30\n60 100 120',
        output: '220',
        explanation: 'Taking the items with weights 20 and 30 gives total weight 50 and maximum value 100 + 120 = 220.',
      },
      {
        label: 'Example 2',
        displayInput: '4 7\n1 3 4 5\n1 4 5 7',
        displayOutput: '9',
        input: '4 7\n1 3 4 5\n1 4 5 7',
        output: '9',
        explanation: 'Taking the items with weights 3 and 4 gives total weight 7 and maximum value 4 + 5 = 9.',
      },
    ],
    constraints: [
      '1 ≤ n ≤ 100',
      '0 ≤ W ≤ 10^4',
      '1 ≤ weights[i] ≤ 10^4',
      '0 ≤ values[i] ≤ 10^6',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    W = int(data[1])
    weights = [int(x) for x in data[2:2 + n]]
    values = [int(x) for x in data[2 + n:2 + 2 * n]]

    # TODO: print the maximum total value achievable within capacity W
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const W = Number(data[1]);
  const weights = data.slice(2, 2 + n).map(Number);
  const values = data.slice(2 + n, 2 + 2 * n).map(Number);

  // TODO: print the maximum total value achievable within capacity W
}

solve();
`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n, W;
    if (!(cin >> n >> W)) return 0;
    vector<int> weights(n), values(n);
    for (int i = 0; i < n; i++) cin >> weights[i];
    for (int i = 0; i < n; i++) cin >> values[i];

    // TODO: print the maximum total value achievable within capacity W
    return 0;
}
`,
    },
    testCases: [
      { input: '3 50\n10 20 30\n60 100 120', expected: '220', isSample: true },
      { input: '4 7\n1 3 4 5\n1 4 5 7', expected: '9', isSample: true },
      { input: '2 0\n1 2\n10 20', expected: '0', isSample: false },
      { input: '3 10\n6 5 5\n11 6 6', expected: '12', isSample: false },
      { input: '3 4\n5 6 7\n10 20 30', expected: '0', isSample: false },
    ],
  },
];

/**
 * Computes the expected structured stdout for a given problem and custom stdin input.
 * Returns null if the input is empty or cannot be parsed for the problem.
 */
export function solveProblemForInput(problemTitle, rawInput) {
  const tokens = String(rawInput ?? '').trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;

  const title = String(problemTitle || '').toLowerCase();

  if (title.includes('combination sum')) {
    const n = Number(tokens[0]);
    const target = Number(tokens[1]);
    if (!Number.isInteger(n) || !Number.isInteger(target) || n < 0 || tokens.length < 2 + n || target < 0 || target > 200) {
      return null;
    }
    const candidates = [...new Set(tokens.slice(2, 2 + n).map(Number).filter((x) => Number.isInteger(x) && x > 0))].sort((a, b) => a - b);
    const out = [];
    const path = [];
    const dfs = (start, rem) => {
      if (rem === 0) {
        out.push(path.join(' '));
        return;
      }
      for (let i = start; i < candidates.length; i += 1) {
        if (candidates[i] > rem) break;
        path.push(candidates[i]);
        dfs(i, rem - candidates[i]);
        path.pop();
        if (out.length >= 2000) return;
      }
    };
    dfs(0, target);
    return out.length ? out.join('\n') : 'NONE';
  }

  if (title.includes('balanced parentheses')) {
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || n < 1 || n > 8) return null;
    const out = [];
    const dfs = (opened, closed, cur) => {
      if (cur.length === 2 * n) {
        out.push(cur);
        return;
      }
      if (opened < n) dfs(opened + 1, closed, `${cur}(`);
      if (closed < opened) dfs(opened, closed + 1, `${cur})`);
    };
    dfs(0, 0, '');
    return out.join('\n');
  }

  if (title.includes('coin change')) {
    const n = Number(tokens[0]);
    const amount = Number(tokens[1]);
    if (!Number.isInteger(n) || !Number.isInteger(amount) || n < 1 || amount < 0 || amount > 100000 || tokens.length < 2 + n) {
      return null;
    }
    const coins = tokens.slice(2, 2 + n).map(Number).filter((c) => Number.isInteger(c) && c > 0);
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let a = 1; a <= amount; a += 1) {
      for (const c of coins) {
        if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
      }
    }
    return String(Number.isFinite(dp[amount]) ? dp[amount] : -1);
  }

  if (title.includes('knapsack')) {
    const n = Number(tokens[0]);
    const W = Number(tokens[1]);
    if (!Number.isInteger(n) || !Number.isInteger(W) || n < 0 || W < 0 || W > 100000 || tokens.length < 2 + 2 * n) {
      return null;
    }
    const weights = tokens.slice(2, 2 + n).map(Number);
    const values = tokens.slice(2 + n, 2 + 2 * n).map(Number);
    const dp = new Array(W + 1).fill(0);
    for (let i = 0; i < n; i += 1) {
      const w = weights[i];
      const v = values[i];
      if (!Number.isFinite(w) || !Number.isFinite(v) || w < 0) continue;
      for (let cap = W; cap >= w; cap -= 1) {
        if (dp[cap - w] + v > dp[cap]) dp[cap] = dp[cap - w] + v;
      }
    }
    return String(dp[W]);
  }

  if (title.includes('two sum')) {
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || tokens.length < 2 + n) return null;
    const nums = tokens.slice(1, 1 + n).map(Number);
    const target = Number(tokens[1 + n]);
    const seen = new Map();
    for (let i = 0; i < nums.length; i += 1) {
      const need = target - nums[i];
      if (seen.has(need)) return `${seen.get(need)} ${i}`;
      seen.set(nums[i], i);
    }
    return 'NONE';
  }

  if (title.includes('palindrome number')) {
    const s = tokens[0];
    if (!/^-?\d+$/.test(s)) return null;
    if (s.startsWith('-')) return 'false';
    return s === s.split('').reverse().join('') ? 'true' : 'false';
  }

  if (title.includes('reverse polish')) {
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || tokens.length < 1 + n) return null;
    const stack = [];
    for (const tok of tokens.slice(1, 1 + n)) {
      if (tok === '+' || tok === '-' || tok === '*' || tok === '/') {
        const b = stack.pop();
        const a = stack.pop();
        if (a === undefined || b === undefined) return null;
        if (tok === '+') stack.push(a + b);
        else if (tok === '-') stack.push(a - b);
        else if (tok === '*') stack.push(a * b);
        else stack.push(Math.trunc(a / b));
      } else {
        stack.push(Number(tok));
      }
    }
    return stack.length ? String(stack[stack.length - 1]) : null;
  }

  if (title.includes('buy and sell stock')) {
    const n = Number(tokens[0]);
    if (!Number.isInteger(n) || tokens.length < 1 + n) return null;
    const prices = tokens.slice(1, 1 + n).map(Number);
    let profit = 0;
    for (let i = 1; i < prices.length; i += 1) {
      if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
    }
    return String(profit);
  }

  return null;
}
