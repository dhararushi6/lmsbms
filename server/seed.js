import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { HARD_CIE3_QUIZ_QUESTIONS, EXTRA_CIE3_PROBLEMS } from './practiceData.js';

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
    title: '1. Two Sum',
    topic: 'Arrays & Hashing',
    difficulty: 'Beginner',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nYou can return the answer in any order (for stdin/stdout grading, print the two 0-based indices separated by a space).',
    examples: [
      {
        label: 'Example 1',
        displayInput: 'nums = [2,7,11,15], target = 9',
        displayOutput: '[0,1]',
        input: '4\n2 7 11 15\n9',
        output: '0 1',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        label: 'Example 2',
        displayInput: 'nums = [3,2,4], target = 6',
        displayOutput: '[1,2]',
        input: '3\n3 2 4\n6',
        output: '1 2',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
      'Follow-up: Can you come up with an algorithm that is less than O(n^2) time complexity?',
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
    pass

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

  // TODO: print the two 0-based indices separated by a space
}

solve();
`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    long long target;
    cin >> target;

    // TODO: print the two 0-based indices separated by a space
    return 0;
}
`,
    },
    testCases: [
      { input: '4\n2 7 11 15\n9', expected: '0 1', isSample: true },
      { input: '3\n3 2 4\n6', expected: '1 2', isSample: true },
      { input: '2\n3 3\n6', expected: '0 1', isSample: false },
      { input: '5\n-3 4 3 90 12\n0', expected: '0 2', isSample: false },
      { input: '4\n-10 -3 -7 -1\n-11', expected: '0 3', isSample: false },
    ],
  },
  {
    code: 'B',
    title: '9. Palindrome Number',
    topic: 'Math & Number Logic',
    difficulty: 'Beginner',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.\n\nAn integer is a **palindrome** when it reads the same forward and backward (for example, `121` is a palindrome while `123` is not).',
    examples: [
      {
        label: 'Example 1',
        displayInput: 'x = 121',
        displayOutput: 'true',
        input: '121',
        output: 'true',
        explanation: '121 reads as 121 from left to right and from right to left.',
      },
      {
        label: 'Example 2',
        displayInput: 'x = -121',
        displayOutput: 'false',
        input: '-121',
        output: 'false',
        explanation: 'From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome.',
      },
    ],
    constraints: ['-2^31 <= x <= 2^31 - 1', 'Follow up: Could you solve it without converting the integer to a string?'],
    starterCode: {
      Python: `import sys

def solve():
    s = sys.stdin.read().strip()
    if not s:
        return

    # TODO: print "true" if palindrome else "false"
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const s = fs.readFileSync(0, 'utf8').trim();

  // TODO: print "true" if palindrome else "false"
}

solve();
`,
      'C++': `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;

    // TODO: print "true" if palindrome else "false"
    return 0;
}
`,
    },
    testCases: [
      { input: '121', expected: 'true', isSample: true },
      { input: '-121', expected: 'false', isSample: true },
      { input: '10', expected: 'false', isSample: false },
      { input: '12321', expected: 'true', isSample: false },
      { input: '0', expected: 'true', isSample: false },
    ],
  },
  {
    code: 'C',
    title: '150. Evaluate Reverse Polish Notation',
    topic: 'Stacks & Parsing',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'You are given an array of strings `tokens` that represents an arithmetic expression in a **Reverse Polish Notation**.\n\nEvaluate the expression. Return an integer that represents the value of the expression.\n\nNote that:\n- The valid operators are `+`, `-`, `*`, and `/`.\n- Each operand may be an integer or another expression.\n- The division between two integers always **truncates toward zero**.\n- There will not be any division by zero.\n- Input format: Line 1 = `n` (number of tokens), Line 2 = `n` space-separated tokens.',
    examples: [
      {
        label: 'Example 1',
        displayInput: 'tokens = ["2","1","+","3","*"]',
        displayOutput: '9',
        input: '5\n2 1 + 3 *',
        output: '9',
        explanation: '((2 + 1) * 3) = 9',
      },
      {
        label: 'Example 2',
        displayInput: 'tokens = ["4","13","5","/","+"]',
        displayOutput: '6',
        input: '5\n4 13 5 / +',
        output: '6',
        explanation: '(4 + (13 / 5)) = 6',
      },
    ],
    constraints: [
      '1 <= tokens.length <= 10^4',
      'tokens[i] is either an operator: "+", "-", "*", or "/", or an integer in the range [-200, 200].',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    tokens = data[1:1 + n]

    # TODO: evaluate Reverse Polish Notation and print the integer result
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const tokens = data.slice(1, 1 + n);

  // TODO: evaluate Reverse Polish Notation and print the integer result
}

solve();
`,
      'C++': `#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; i++) cin >> tokens[i];

    // TODO: evaluate Reverse Polish Notation and print the integer result
    return 0;
}
`,
    },
    testCases: [
      { input: '5\n2 1 + 3 *', expected: '9', isSample: true },
      { input: '5\n4 13 5 / +', expected: '6', isSample: true },
      { input: '13\n10 6 9 3 + -11 * / * 17 + 5 +', expected: '22', isSample: false },
      { input: '3\n3 -4 +', expected: '-1', isSample: false },
      { input: '5\n5 1 2 + 4 * +', expected: '17', isSample: false },
    ],
  },
  {
    code: 'D',
    title: '122. Best Time to Buy and Sell Stock II',
    topic: 'Greedy & Stock DP',
    difficulty: 'Intermediate',
    points: 100,
    time_limit_sec: 2,
    memory_limit_mb: 256,
    description:
      'You are given an integer array `prices` where `prices[i]` is the price of a given stock on the `i`-th day.\n\nOn each day, you may decide to buy and/or sell the stock. You can only hold **at most one** share of the stock at any time. However, you can buy it then immediately sell it on the **same day**.\n\nFind and return the **maximum** profit you can achieve.\n\nInput format: Line 1 = `n`, Line 2 = `n` space-separated integers.',
    examples: [
      {
        label: 'Example 1',
        displayInput: 'prices = [7,1,5,3,6,4]',
        displayOutput: '7',
        input: '6\n7 1 5 3 6 4',
        output: '7',
        explanation: 'Buy on day 2 (price = 1) and sell on day 3 (price = 5), profit = 4. Then buy on day 4 (price = 3) and sell on day 5 (price = 6), profit = 3. Total profit = 4 + 3 = 7.',
      },
      {
        label: 'Example 2',
        displayInput: 'prices = [1,2,3,4,5]',
        displayOutput: '4',
        input: '5\n1 2 3 4 5',
        output: '4',
        explanation: 'Buy on day 1 (price = 1) and sell on day 5 (price = 5), profit = 5 - 1 = 4.',
      },
    ],
    constraints: [
      '1 <= prices.length <= 3 * 10^4',
      '0 <= prices[i] <= 10^4',
    ],
    starterCode: {
      Python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    prices = [int(x) for x in data[1:1 + n]]

    # TODO: print the maximum profit achievable
    pass

if __name__ == "__main__":
    solve()
`,
      JavaScript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (!data[0]) return;
  const n = Number(data[0]);
  const prices = data.slice(1, 1 + n).map(Number);

  // TODO: print the maximum profit achievable
}

solve();
`,
      'C++': `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> prices(n);
    for (int i = 0; i < n; i++) cin >> prices[i];

    // TODO: print the maximum profit achievable
    return 0;
}
`,
    },
    testCases: [
      { input: '6\n7 1 5 3 6 4', expected: '7', isSample: true },
      { input: '5\n1 2 3 4 5', expected: '4', isSample: true },
      { input: '5\n7 6 4 3 1', expected: '0', isSample: false },
      { input: '1\n5', expected: '0', isSample: false },
      { input: '4\n2 1 4 9', expected: '8', isSample: false },
    ],
  },
];

export async function seedUserDefaults(userId) {
  const insertEnrollment = db.prepare(`
    INSERT OR IGNORE INTO enrollments (user_id, course_id, status, progress_pct, xp_earned)
    VALUES (?, ?, ?, ?, ?)
  `);
  (await insertEnrollment.run(userId, 'placement-readiness-2028', 'completed', 100, 1000));
  (await insertEnrollment.run(userId, 'competitive-coding', 'in_progress', 99, 0));
  (await insertEnrollment.run(userId, 'environmental-studies', 'in_progress', 88, 0));

  const notifCount = (await db.prepare('SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ?').get(userId));
  if (!notifCount || notifCount.cnt === 0) {
    const insertNotif = db.prepare(`
      INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, ?)
    `);
    (await insertNotif.run(userId, 'CIE 3 for C Section (12 PM – 2 PM) is LIVE', 'Enter the Arena now. 2 hours remaining on the contest clock.', 0));
    (await insertNotif.run(userId, 'Competitive Coding: 99% Complete', 'Finish the final module to claim your 100 XP bonus.', 0));
    (await insertNotif.run(userId, "Today's Challenge: Signal Grid", 'Solve today’s featured problem to earn +100 pts.', 0));
  }

  (await db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-3-c-section', ?)`).run(userId));
  (await db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-3-a-to-k', ?)`).run(userId));
  (await db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-2-a-to-k', ?)`).run(userId));
}

export async function seedDatabase() {
  const passwordHash = bcrypt.hashSync('Demo@1234', 10);

  // Courses (idempotent)
  const insertCourse = db.prepare(`
    INSERT OR IGNORE INTO courses (id, title, category, description, instructor_name, instructor_initials, xp_reward, lesson_count, duration_minutes, enrolled_count, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  (await insertCourse.run(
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
  ));
  (await insertCourse.run(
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
  ));
  (await insertCourse.run(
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
  ));

  // Course items (if none exist)
  const existingItem = (await db.prepare('SELECT id FROM course_items LIMIT 1').get());
  if (!existingItem) {
    const insertItem = db.prepare(`
      INSERT INTO course_items (course_id, title, item_type, duration_minutes, points, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    (await insertItem.run('competitive-coding', 'Introduction to Time & Space Complexity', 'lesson', 35, 25, 1));
    (await insertItem.run('competitive-coding', 'Hash Maps & Two-Pointer Patterns', 'lesson', 40, 25, 2));
    (await insertItem.run('competitive-coding', 'CIE 3 Practice Set: Arrays & Stacks', 'assignment', 60, 50, 3));
    (await insertItem.run('placement-readiness-2028', 'Number Systems & Percentages', 'lesson', 50, 300, 1));
    (await insertItem.run('placement-readiness-2028', 'Permutations & Probability', 'lesson', 60, 350, 2));
    (await insertItem.run('placement-readiness-2028', 'Mock Placement Assessment 1', 'assignment', 70, 350, 3));
    (await insertItem.run('environmental-studies', 'Ecosystems & Biodiversity', 'lesson', 45, 0, 1));
    (await insertItem.run('environmental-studies', 'Renewable Energy Systems', 'lesson', 60, 0, 2));
    (await insertItem.run('environmental-studies', 'Water Resource Policy', 'lesson', 55, 0, 3));
    (await insertItem.run('environmental-studies', 'Sustainability Case Study', 'assignment', 80, 0, 4));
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
      overview_text = excluded.overview_text,
      requires_quiz = excluded.requires_quiz
  `);

  (await upsertContest.run(
    'cie-3-c-section',
    'CIE 3 for C Section',
    'CIE 3 for C Section',
    'CIE 3 for C Section · 11:15 AM to 01:15 PM',
    'Competitive Coding',
    'ICPC',
    'live',
    'Course',
    1,
    0,
    7200,
    721,
    '2026-12-19T11:15:00+05:30',
    '2026-12-19T13:15:00+05:30',
    '19-Dec-2026 · 11:15 AM - 01:15 PM',
    'Continuous Internal Evaluation (CIE 3) for C Section scheduled on 19 Dec 2026 from 11:15 AM to 01:15 PM. The 10-question quiz is optional; solve the 4 DP & Backtracking coding problems in the arena.',
    0
  ));

  (await db.prepare('UPDATE contests SET duration_seconds = ? WHERE id = ?').run(7200, 'cie-3-c-section'));

  (await upsertContest.run(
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
  ));

  (await upsertContest.run(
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
  ));

  (await upsertContest.run(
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
  ));

  (await upsertContest.run(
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
    '2026-12-19T11:15:00+05:30',
    '2026-12-19T13:15:00+05:30',
    '19-Dec-2026 · 11:15 AM - 01:15 PM',
    'Continuous Internal Evaluation (CIE 3) for Sections A to K scheduled on 19 Dec 2026 from 11:15 AM to 01:15 PM. The 10-question quiz is optional; solve the 4 DP & Backtracking coding problems in the arena.',
    0
  ));

  // Seed problems for all CIE 3 & CIE 2 contests
  const upsertProblem = db.prepare(`
    INSERT INTO problems (contest_id, code, title, topic, difficulty, points, time_limit_sec, memory_limit_mb, description, examples_json, constraints_json, starter_code_json, test_cases_json, format_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(contest_id, code) DO UPDATE SET
      title = excluded.title,
      topic = excluded.topic,
      difficulty = excluded.difficulty,
      description = excluded.description,
      examples_json = excluded.examples_json,
      constraints_json = excluded.constraints_json,
      starter_code_json = excluded.starter_code_json,
      test_cases_json = excluded.test_cases_json,
      format_json = excluded.format_json
  `);

  for (const contestId of ['cie-3-c-section', 'cie-3-a-to-k', 'cie-2-a-to-k']) {
    const selectedProblems = contestId.startsWith('cie-3-') ? EXTRA_CIE3_PROBLEMS : EASY_LEETCODE_PROBLEMS;
    if (contestId.startsWith('cie-3-')) {
      // Keep old problem rows for historical submissions, but free their codes for the new set.
      const existing = (await db.prepare("SELECT id, code, title FROM problems WHERE contest_id = ? AND code NOT LIKE 'archive:%'").all(contestId));
      const archive = db.prepare('UPDATE problems SET code = ? WHERE id = ?');
      for (const old of existing) {
        const replacement = selectedProblems.find((p) => p.code === old.code);
        if (!replacement || replacement.title !== old.title) (await archive.run(`archive:${old.id}:${old.code}`, old.id));
      }
    }
    for (const p of selectedProblems) {
      (await upsertProblem.run(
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
        JSON.stringify(p.testCases),
        p.format ? JSON.stringify(p.format) : null
      ));
    }
  }

  // Seed the optional 10-question quiz for CIE 3 contests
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
    (await db.prepare('DELETE FROM contest_quiz_questions WHERE contest_id = ? AND question_number > 10').run(contestId));
    for (const q of HARD_CIE3_QUIZ_QUESTIONS.slice(0, 10)) {
      (await upsertQuizQ.run(
        contestId,
        q.question_number,
        q.topic,
        q.difficulty,
        q.question_text,
        q.code_snippet,
        JSON.stringify(q.options),
        q.correct_index,
        q.explanation
      ));
    }
  }

  // Seed Google accounts + legacy demo accounts idempotently
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password_hash, role, xp, level, rank_title, streak_days, avatar_initials)
    VALUES (?, ?, ?, 'student', ?, ?, ?, ?, ?)
  `);

  for (const acc of GOOGLE_ACCOUNTS) {
    (await insertUser.run(acc.name, acc.email, passwordHash, acc.xp, acc.level, acc.rank, acc.streak, acc.initials));
    const u = (await db.prepare('SELECT id FROM users WHERE email = ?').get(acc.email));
    if (u) await seedUserDefaults(u.id);
  }

  // Also ensure manshi@example.com works if used
  (await insertUser.run('Manshi', 'manshi@example.com', passwordHash, 6948, 7, 'Engineer', 2, 'M'));
  const legacyUser = (await db.prepare('SELECT id FROM users WHERE email = ?').get('manshi@example.com'));
  if (legacyUser) await seedUserDefaults(legacyUser.id);
}
