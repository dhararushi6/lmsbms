import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { HARD_CIE3_QUIZ_QUESTIONS } from './quizData.js';

export const GOOGLE_ACCOUNTS = [
  {
    name: 'Manshi Kumari',
    email: 'manshikumari.cs24@bmsce.ac.in',
    initials: 'M',
    color: '#D94F1E',
    xp: 6948,
    level: 7,
    rank: 'Engineer',
    streak: 2,
  },
  {
    name: 'Manshi Yadav',
    email: 'manshiyadav367@gmail.com',
    initials: 'M',
    color: '#2E7D32',
    xp: 6948,
    level: 7,
    rank: 'Engineer',
    streak: 2,
  },
  {
    name: 'Anshika Gupta',
    email: 'anshikagupta.cs24@bmsce.ac.in',
    initials: 'A',
    color: '#7E57C2',
    xp: 5420,
    level: 7,
    rank: 'Engineer',
    streak: 4,
  },
  {
    name: 'manshi ydv',
    email: 'manshiydv81@gmail.com',
    initials: 'm',
    color: '#689F38',
    xp: 4890,
    level: 7,
    rank: 'Engineer',
    streak: 3,
  },
  {
    name: 'Lalit Kumar Sureliya',
    email: 'lalitkumar.cs24@bmsce.ac.in',
    initials: 'L',
    color: '#0097A7',
    xp: 5120,
    level: 7,
    rank: 'Engineer',
    streak: 5,
  },
  {
    name: 'Anshika Ramesh',
    email: 'anshikaramesh.cs24@bmsce.ac.in',
    initials: 'A',
    color: '#00796B',
    xp: 4620,
    level: 7,
    rank: 'Engineer',
    streak: 2,
  },
  {
    name: 'Bandita Agrawal',
    email: 'banditaagrawal.cs24@bmsce.ac.in',
    initials: 'B',
    color: '#558B2F',
    xp: 4310,
    level: 7,
    rank: 'Engineer',
    streak: 1,
  },
];

const EASY_LEETCODE_PROBLEMS = [
  {
    code: 'A',
    title: 'Two Sum',
    topic: 'ALGORITHMIC',
    difficulty: 'Easy',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an array of integers `nums` and an integer `target`, return the 0-based indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nPrint the two indices separated by a space (smaller index first).',
    examples: [
      {
        label: 'Example 1',
        input: '4\n2 7 11 15\n9',
        output: '0 1',
        explanation: 'Because nums[0] + nums[1] == 9, we print 0 1.',
      },
      {
        label: 'Example 2',
        input: '3\n3 2 4\n6',
        output: '1 2',
        explanation: 'Because nums[1] + nums[2] == 6, we print 1 2.',
      },
      {
        label: 'Example 3',
        input: '2\n3 3\n6',
        output: '0 1',
        explanation: 'Because nums[0] + nums[1] == 6, we print 0 1.',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
      'Input format: Line 1 = n, Line 2 = n space-separated integers, Line 3 = target.',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1:1 + n]]
    target = int(data[1 + n])

    # TODO: print the two 0-based indices separated by a space
    seen = {}
    for i, num in enumerate(nums):
        comp = target - num
        if comp in seen:
            print(seen[comp], i)
            return
        seen[num] = i

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const nums = data.slice(1, 1 + n).map(Number);
  const target = Number(data[1 + n]);

  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) {
      console.log(\`\${seen.get(comp)} \${i}\`);
      return;
    }
    seen.set(nums[i], i);
  }
}

solve();
`,
      'C++': `#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    long long target;
    cin >> target;

    unordered_map<long long, int> seen;
    for (int i = 0; i < n; i++) {
        long long comp = target - nums[i];
        if (seen.count(comp)) {
            cout << seen[comp] << " " << i << "\\n";
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}
`,
    },
    testCases: [
      { input: '4\n2 7 11 15\n9', expected: '0 1', isSample: true },
      { input: '3\n3 2 4\n6', expected: '1 2', isSample: true },
      { input: '2\n3 3\n6', expected: '0 1', isSample: true },
      { input: '5\n-3 4 3 90 12\n0', expected: '0 2', isSample: false },
      { input: '4\n-10 -3 -7 -1\n-11', expected: '0 3', isSample: false },
      { input: '6\n1 5 8 10 14 2\n12', expected: '3 5', isSample: false },
      { input: '5\n0 4 3 0 9\n0', expected: '0 3', isSample: false },
    ],
  },
  {
    code: 'B',
    title: 'Valid Parentheses',
    topic: 'DATA STRUCTURE',
    difficulty: 'Easy',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.\n\nPrint `true` if valid, otherwise print `false`.",
    examples: [
      { label: 'Example 1', input: '()', output: 'true', explanation: 'Single matching round bracket pair.' },
      { label: 'Example 2', input: '()[]{}', output: 'true', explanation: 'All pairs are properly matched and closed.' },
      { label: 'Example 3', input: '(]', output: 'false', explanation: 'Opening "(" does not match closing "]".' },
    ],
    constraints: ['1 <= s.length <= 10^4', "s consists of parentheses only '()[]{}'."],
    starterCode: {
      Python: `import sys

def solve():
    s = sys.stdin.read().strip()
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                print("false")
                return
            stack.pop()
        else:
            stack.append(ch)
    print("true" if not stack else "false")

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const s = fs.readFileSync(0, 'utf8').trim();
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (pairs[ch]) {
      if (!stack.length || stack[stack.length - 1] !== pairs[ch]) {
        console.log('false');
        return;
      }
      stack.pop();
    } else {
      stack.push(ch);
    }
  }
  console.log(stack.length === 0 ? 'true' : 'false');
}

solve();
`,
      'C++': `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    stack<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else {
            if (st.empty()) { cout << "false\\n"; return 0; }
            char top = st.top();
            if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{')) {
                cout << "false\\n";
                return 0;
            }
            st.pop();
        }
    }
    cout << (st.empty() ? "true" : "false") << "\\n";
    return 0;
}
`,
    },
    testCases: [
      { input: '()', expected: 'true', isSample: true },
      { input: '()[]{}', expected: 'true', isSample: true },
      { input: '(]', expected: 'false', isSample: true },
      { input: '([{}])', expected: 'true', isSample: false },
      { input: '([)]', expected: 'false', isSample: false },
      { input: '(((', expected: 'false', isSample: false },
      { input: '{[()()]}', expected: 'true', isSample: false },
    ],
  },
  {
    code: 'C',
    title: 'Best Time to Buy and Sell Stock',
    topic: 'ALGORITHMIC',
    difficulty: 'Easy',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'You are given an array `prices` where `prices[i]` is the price of a given stock on the `i`-th day.\n\nYou want to maximize your profit by choosing a **single day** to buy one stock and choosing a **different day in the future** to sell that stock.\n\nPrint the maximum profit you can achieve from this transaction. If you cannot achieve any profit, print `0`.',
    examples: [
      {
        label: 'Example 1',
        input: '6\n7 1 5 3 6 4',
        output: '5',
        explanation: 'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.',
      },
      {
        label: 'Example 2',
        input: '5\n7 6 4 3 1',
        output: '0',
        explanation: 'In this case, no transactions are done and the max profit = 0.',
      },
    ],
    constraints: [
      '1 <= prices.length <= 10^5',
      '0 <= prices[i] <= 10^4',
      'Input format: Line 1 = n, Line 2 = n space-separated integers.',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    prices = [int(x) for x in data[1:1 + n]]

    min_price = float('inf')
    best = 0
    for p in prices:
        min_price = min(min_price, p)
        best = max(best, p - min_price)
    print(best)

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const prices = data.slice(1, 1 + n).map(Number);

  let minPrice = Infinity;
  let best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    if (p - minPrice > best) best = p - minPrice;
  }
  console.log(best);
}

solve();
`,
      'C++': `#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    long long minPrice = numeric_limits<long long>::max();
    long long best = 0;
    for (int i = 0; i < n; i++) {
        long long p;
        cin >> p;
        minPrice = min(minPrice, p);
        best = max(best, p - minPrice);
    }
    cout << best << "\\n";
    return 0;
}
`,
    },
    testCases: [
      { input: '6\n7 1 5 3 6 4', expected: '5', isSample: true },
      { input: '5\n7 6 4 3 1', expected: '0', isSample: true },
      { input: '4\n1 2 3 4', expected: '3', isSample: false },
      { input: '1\n10', expected: '0', isSample: false },
      { input: '5\n3 3 3 3 3', expected: '0', isSample: false },
      { input: '6\n9 2 8 1 5 10', expected: '9', isSample: false },
    ],
  },
  {
    code: 'D',
    title: 'Palindrome Number',
    topic: 'ALGORITHMIC',
    difficulty: 'Easy',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an integer `x`, print `true` if `x` is a palindrome, and `false` otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward (for example, `121` is a palindrome while `-121` and `10` are not).',
    examples: [
      { label: 'Example 1', input: '121', output: 'true', explanation: '121 reads as 121 from left to right and from right to left.' },
      { label: 'Example 2', input: '-121', output: 'false', explanation: 'From left to right it reads -121. From right to left it becomes 121-.' },
      { label: 'Example 3', input: '10', output: 'false', explanation: 'Reads 01 from right to left.' },
    ],
    constraints: ['-2^31 <= x <= 2^31 - 1'],
    starterCode: {
      Python: `import sys

def solve():
    s = sys.stdin.read().strip()
    if not s:
        return
    print("true" if s == s[::-1] else "false")

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const s = fs.readFileSync(0, 'utf8').trim();
  const rev = s.split('').reverse().join('');
  console.log(s === rev ? 'true' : 'false');
}

solve();
`,
      'C++': `#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    string rev = s;
    reverse(rev.begin(), rev.end());
    cout << (s == rev ? "true" : "false") << "\\n";
    return 0;
}
`,
    },
    testCases: [
      { input: '121', expected: 'true', isSample: true },
      { input: '-121', expected: 'false', isSample: true },
      { input: '10', expected: 'false', isSample: true },
      { input: '12321', expected: 'true', isSample: false },
      { input: '0', expected: 'true', isSample: false },
      { input: '1000021', expected: 'false', isSample: false },
      { input: '123454321', expected: 'true', isSample: false },
    ],
  },
];

export function seedUserDefaults(userId) {
  const insertEnrollment = db.prepare(`
    INSERT OR IGNORE INTO enrollments (user_id, course_id, status, progress_pct, xp_earned)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertEnrollment.run(userId, 'placement-readiness-2028', 'completed', 100, 1000);
  insertEnrollment.run(userId, 'competitive-coding', 'in_progress', 99, 0);
  insertEnrollment.run(userId, 'environmental-studies', 'in_progress', 88, 0);

  const notifCount = db.prepare('SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ?').get(userId);
  if (!notifCount || notifCount.cnt === 0) {
    const insertNotif = db.prepare(`
      INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, ?)
    `);
    insertNotif.run(userId, 'CIE 3 for C Section (12 PM – 2 PM) is LIVE', 'Enter the Arena now. 2 hours remaining on the contest clock.', 0);
    insertNotif.run(userId, 'Competitive Coding: 99% Complete', 'Finish the final module to claim your 100 XP bonus.', 0);
    insertNotif.run(userId, "Today's Challenge: Signal Grid", 'Solve today’s featured problem to earn +100 pts.', 0);
  }

  db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-3-c-section', ?)`).run(userId);
  db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-3-a-to-k', ?)`).run(userId);
  db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-2-a-to-k', ?)`).run(userId);
}

export function seedDatabase() {
  const passwordHash = bcrypt.hashSync('Demo@1234', 10);

  // Courses (idempotent)
  const insertCourse = db.prepare(`
    INSERT OR IGNORE INTO courses (id, title, category, description, instructor_name, instructor_initials, xp_reward, lesson_count, duration_minutes, enrolled_count, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCourse.run(
    'placement-readiness-2028',
    'Placement Readiness System -2024-2028 BATCH',
    'Quantitative Aptitude & Reasoning',
    'Structured quantitative aptitude, logical reasoning, and technical interview preparation for campus placements.',
    'Manjunath D R',
    'MD',
    1000,
    3,
    180,
    3347,
    '2026-10-01T09:00:00Z'
  );
  insertCourse.run(
    'competitive-coding',
    'Competitive Coding',
    'Data Structures',
    'Introduction: Build mastery over algorithmic problem solving, arrays, stacks, hash maps, and greedy paradigms through timed contests.',
    'Shravya A R',
    'S',
    100,
    1,
    90,
    1476,
    '2026-11-15T09:00:00Z'
  );
  insertCourse.run(
    'environmental-studies',
    'Environmental Studies',
    'General Studies',
    'An interdisciplinary study of environmental systems, resource management, and global sustainability frameworks.',
    'Dr.Manjunath S V',
    'D',
    0,
    4,
    240,
    3365,
    '2026-10-20T09:00:00Z'
  );

  // Course items (if none exist)
  const existingItem = db.prepare('SELECT id FROM course_items LIMIT 1').get();
  if (!existingItem) {
    const insertItem = db.prepare(`
      INSERT INTO course_items (course_id, title, item_type, duration_minutes, points, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertItem.run('competitive-coding', 'Introduction to Time & Space Complexity', 'lesson', 35, 25, 1);
    insertItem.run('competitive-coding', 'Hash Maps & Two-Pointer Patterns', 'lesson', 40, 25, 2);
    insertItem.run('competitive-coding', 'CIE 3 Practice Set: Arrays & Stacks', 'assignment', 60, 50, 3);
    insertItem.run('placement-readiness-2028', 'Number Systems & Percentages', 'lesson', 50, 300, 1);
    insertItem.run('placement-readiness-2028', 'Permutations & Probability', 'lesson', 60, 350, 2);
    insertItem.run('placement-readiness-2028', 'Mock Placement Assessment 1', 'assignment', 70, 350, 3);
    insertItem.run('environmental-studies', 'Ecosystems & Biodiversity', 'lesson', 45, 0, 1);
    insertItem.run('environmental-studies', 'Renewable Energy Systems', 'lesson', 60, 0, 2);
    insertItem.run('environmental-studies', 'Water Resource Policy', 'lesson', 55, 0, 3);
    insertItem.run('environmental-studies', 'Sustainability Case Study', 'assignment', 80, 0, 4);
  }

  // Contests (matches Image 6 + user's requested CIE 3 for C Section 12 PM to 2 PM + CIE 3 A to K Section)
  const upsertContest = db.prepare(`
    INSERT INTO contests (id, title, arena_title, subtitle, category, scoring_type, status, access_type, is_proctored, has_code_tag, duration_seconds, participant_count, starts_at, ends_at, display_date, overview_text, requires_quiz)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      arena_title = excluded.arena_title,
      subtitle = excluded.subtitle,
      status = excluded.status,
      starts_at = excluded.starts_at,
      ends_at = excluded.ends_at,
      display_date = excluded.display_date,
      requires_quiz = excluded.requires_quiz
  `);

  upsertContest.run(
    'cie-3-c-section',
    'CIE 3 for C Section',
    'CIE 3 for C Section',
    'CIE 3 for C Section · 12:00 PM to 02:00 PM',
    'Competitive Coding',
    'ICPC',
    'live',
    'Course',
    1,
    0,
    7200,
    721,
    '2026-12-08T12:00:00+05:30',
    '2026-12-08T14:00:00+05:30',
    '08-Dec-2026 · 12:00 PM - 02:00 PM',
    'Continuous Internal Evaluation (CIE 3) for C Section scheduled from 12:00 PM to 02:00 PM. Complete the 20-question Hard MCQ qualifier first, then solve all 4 problems within the 2-hour proctored window.',
    1
  );

  upsertContest.run(
    'cie-2-a-to-k',
    'CIE 2 A to K Section December 2026',
    'CIE 3 A to K Section',
    'CIE 2 A to K Section December 2026',
    'Competitive Coding',
    'ICPC',
    'ended',
    'Course',
    1,
    0,
    7200,
    753,
    '2026-12-05T09:00:00+05:30',
    '2026-12-05T11:00:00+05:30',
    '05-Dec-2026 at 09:00 AM',
    'CIE 2 assessment for Sections A to K covering algorithmic and data structure problems.',
    0
  );

  upsertContest.run(
    'cie-1-5c-5p',
    'CIE 1 5C 5P 4th NOV 2026',
    'CIE 1 5C 5P 4th NOV 2026',
    'CIE 1 5C 5P 4th NOV 2026',
    'Competitive Coding',
    'ICPC',
    'ended',
    'Course',
    1,
    0,
    6600,
    134,
    '2026-11-04T12:10:00+05:30',
    '2026-11-04T14:00:00+05:30',
    '04-Nov-2026 at 12:10 PM',
    'CIE 1 lab evaluation for 5C and 5P sections.',
    0
  );

  upsertContest.run(
    'cie-1-dummy',
    'CIE 1 Dummy',
    'CIE 1 Dummy',
    'CIE 1 CCO',
    'Competitive Coding',
    'ICPC',
    'archived',
    'Course',
    1,
    1,
    7200,
    0,
    '2026-10-22T09:50:00+05:30',
    '2026-10-22T11:50:00+05:30',
    '22-Oct-2026 at 09:50 AM',
    'Practice warm-up contest environment check for CIE 1.',
    0
  );

  upsertContest.run(
    'cie-3-a-to-k',
    'CIE 3 A to K Section December 2026',
    'CIE 3 A to K Section',
    'CIE 3 A to K Section December 2026',
    'Competitive Coding',
    'ICPC',
    'live',
    'Course',
    1,
    0,
    7200,
    753,
    '2026-12-08T12:00:00+05:30',
    '2026-12-08T14:00:00+05:30',
    '08-Dec-2026 · 12:00 PM - 02:00 PM',
    'Continuous Internal Evaluation (CIE 3) for Sections A to K. Complete the 20-question Hard MCQ qualifier before entering the Arena.',
    1
  );

  // Seed problems for all CIE 3 & CIE 2 contests
  const upsertProblem = db.prepare(`
    INSERT INTO problems (contest_id, code, title, topic, difficulty, points, time_limit_sec, memory_limit_mb, description, examples_json, constraints_json, starter_code_json, test_cases_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(contest_id, code) DO UPDATE SET
      starter_code_json = excluded.starter_code_json,
      test_cases_json = excluded.test_cases_json
  `);

  for (const contestId of ['cie-3-c-section', 'cie-3-a-to-k', 'cie-2-a-to-k']) {
    for (const p of EASY_LEETCODE_PROBLEMS) {
      upsertProblem.run(
        contestId,
        p.code,
        p.title,
        p.topic,
        p.difficulty,
        p.points,
        p.time_limit_sec,
        p.memory_limit_mb,
        p.description,
        JSON.stringify(p.examples),
        JSON.stringify(p.constraints),
        JSON.stringify(p.starterCode),
        JSON.stringify(p.testCases)
      );
    }
  }

  // Seed 20 Hard MCQ questions for CIE 3 contests
  const upsertQuizQ = db.prepare(`
    INSERT INTO contest_quiz_questions (contest_id, question_number, topic, difficulty, question_text, code_snippet, options_json, correct_index, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(contest_id, question_number) DO UPDATE SET
      topic = excluded.topic,
      difficulty = excluded.difficulty,
      question_text = excluded.question_text,
      code_snippet = excluded.code_snippet,
      options_json = excluded.options_json,
      correct_index = excluded.correct_index,
      explanation = excluded.explanation
  `);

  for (const contestId of ['cie-3-c-section', 'cie-3-a-to-k']) {
    for (const q of HARD_CIE3_QUIZ_QUESTIONS) {
      upsertQuizQ.run(
        contestId,
        q.question_number,
        q.topic,
        q.difficulty,
        q.question_text,
        q.code_snippet,
        JSON.stringify(q.options),
        q.correct_index,
        q.explanation
      );
    }
  }

  // Seed Google accounts + legacy demo accounts idempotently
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password_hash, role, xp, level, rank_title, streak_days, avatar_initials)
    VALUES (?, ?, ?, 'student', ?, ?, ?, ?, ?)
  `);

  for (const acc of GOOGLE_ACCOUNTS) {
    insertUser.run(acc.name, acc.email, passwordHash, acc.xp, acc.level, acc.rank, acc.streak, acc.initials);
    const u = db.prepare('SELECT id FROM users WHERE email = ?').get(acc.email);
    if (u) seedUserDefaults(u.id);
  }

  // Also ensure manshi@example.com works if used
  insertUser.run('Manshi', 'manshi@example.com', passwordHash, 6948, 7, 'Engineer', 2, 'M');
  const legacyUser = db.prepare('SELECT id FROM users WHERE email = ?').get('manshi@example.com');
  if (legacyUser) seedUserDefaults(legacyUser.id);
}
