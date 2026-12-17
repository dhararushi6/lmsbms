export const HARD_CIE3_QUIZ_QUESTIONS = [
  {
    question_number: 1,
    topic: 'Arrays & Hashing',
    difficulty: 'Core',
    question_text:
      'In the Two Sum problem, what is the average time complexity of finding two indices using a Hash Map (dictionary) in a single pass?',
    code_snippet: null,
    options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(1)'],
    correct_index: 2,
    explanation:
      'Each array element is checked and inserted into the hash map in O(1) average time, giving O(n) total time.',
  },
  {
    question_number: 2,
    topic: 'Arrays & Hashing',
    difficulty: 'Core',
    question_text:
      'Given `nums = [2, 7, 11, 15]` and `target = 9`, which pair of 0-based indices adds up to `target`?',
    code_snippet: null,
    options: ['0 1', '1 2', '0 2', '2 3'],
    correct_index: 0,
    explanation: 'nums[0] + nums[1] = 2 + 7 = 9, so the indices are 0 and 1.',
  },
  {
    question_number: 3,
    topic: 'Arrays & Hashing',
    difficulty: 'Core',
    question_text:
      'Why is sorting the input array directly NOT sufficient if you need to return the original 0-based indices in Two Sum?',
    code_snippet: null,
    options: [
      'Sorting changes the element positions, so original indices are lost unless stored separately',
      'Sorting only works for positive numbers',
      'Sorting takes O(2^n) time',
      'Two Sum cannot be solved on sorted arrays',
    ],
    correct_index: 0,
    explanation:
      'Sorting rearranges elements, so you must either store `(value, original_index)` pairs or use a hash map to preserve original indices.',
  },
  {
    question_number: 4,
    topic: 'Arrays & Hashing',
    difficulty: 'Core',
    question_text:
      'What value do we look up in the hash map when visiting `nums[i]` to solve Two Sum?',
    code_snippet: null,
    options: [
      'target + nums[i]',
      'target - nums[i]',
      'nums[i] - target',
      'target * nums[i]',
    ],
    correct_index: 1,
    explanation: 'If `complement = target - nums[i]` is already in the map, then `nums[i] + complement == target`.',
  },
  {
    question_number: 5,
    topic: 'Arrays & Hashing',
    difficulty: 'Core',
    question_text:
      'If an array has `n` elements and we use a brute-force nested loop to check every pair `(i, j)`, what is the time complexity?',
    code_snippet: null,
    options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(n log n)'],
    correct_index: 2,
    explanation: 'Checking all `n * (n - 1) / 2` pairs takes O(n^2) time.',
  },
  {
    question_number: 6,
    topic: 'Stacks & Parsing',
    difficulty: 'Core',
    question_text:
      'Which data structure is best suited for checking whether brackets like `()[]{}` are balanced and properly nested?',
    code_snippet: null,
    options: ['Queue', 'Stack', 'Linked List without tail', 'Binary Heap'],
    correct_index: 1,
    explanation: 'A stack follows LIFO (Last-In, First-Out), matching the most recently opened bracket with the next closing bracket.',
  },
  {
    question_number: 7,
    topic: 'Stacks & Parsing',
    difficulty: 'Core',
    question_text:
      'Which of the following bracket strings is VALID?',
    code_snippet: null,
    options: ['([)]', '((]', '{[()]}', ')(()'],
    correct_index: 2,
    explanation: '`{[()]}` opens `{`, `[`, `(` and closes them in exact reverse order `)`, `]`, `}`.',
  },
  {
    question_number: 8,
    topic: 'Stacks & Parsing',
    difficulty: 'Core',
    question_text:
      'When scanning a bracket string from left to right, what should happen if you see a closing bracket `)` while the stack is empty?',
    code_snippet: null,
    options: [
      'Push `)` onto the stack and continue',
      'Immediately return false (invalid)',
      'Skip the character',
      'Clear the string',
    ],
    correct_index: 1,
    explanation: 'An empty stack means there is no matching opening bracket for `)`, so the string is immediately invalid.',
  },
  {
    question_number: 9,
    topic: 'Stacks & Parsing',
    difficulty: 'Core',
    question_text:
      'After processing all characters of `s` in Valid Parentheses, what condition confirms the string is valid?',
    code_snippet: null,
    options: [
      'The stack has at least 1 element',
      'The stack is empty',
      'The stack size is even',
      'The top of the stack is `(`',
    ],
    correct_index: 1,
    explanation: 'All opening brackets must have been matched and popped, leaving the stack empty.',
  },
  {
    question_number: 10,
    topic: 'Stacks & Parsing',
    difficulty: 'Core',
    question_text:
      'What is the time and space complexity of validating a bracket string of length `n` using a stack?',
    code_snippet: null,
    options: [
      'O(n) time, O(n) space',
      'O(n^2) time, O(1) space',
      'O(log n) time, O(n) space',
      'O(n) time, O(1) space',
    ],
    correct_index: 0,
    explanation: 'Each character is pushed/popped at most once in O(n) time, and in the worst case all `n` opening brackets are on the stack.',
  },
  {
    question_number: 11,
    topic: 'Greedy & Stock DP',
    difficulty: 'Core',
    question_text:
      'In Best Time to Buy and Sell Stock (1 transaction), given `prices = [7, 1, 5, 3, 6, 4]`, what is the maximum profit?',
    code_snippet: null,
    options: ['4', '5', '6', '7'],
    correct_index: 1,
    explanation: 'Buy at price 1 (day 2) and sell at price 6 (day 5) for a profit of 6 - 1 = 5.',
  },
  {
    question_number: 12,
    topic: 'Greedy & Stock DP',
    difficulty: 'Core',
    question_text:
      'If `prices = [7, 6, 4, 3, 1]` (strictly decreasing), what should Best Time to Buy and Sell Stock output?',
    code_snippet: null,
    options: ['-1', '1', '0', '6'],
    correct_index: 2,
    explanation: 'No profitable transaction is possible, so the maximum achievable profit is 0.',
  },
  {
    question_number: 13,
    topic: 'Greedy & Stock DP',
    difficulty: 'Core',
    question_text:
      'In the O(n) single-pass greedy solution for Best Time to Buy and Sell Stock, which two values are tracked as we iterate?',
    code_snippet: null,
    options: [
      'Maximum price seen so far and total sum',
      'Minimum price seen so far and maximum profit so far',
      'First price and last price only',
      'Average price and median price',
    ],
    correct_index: 1,
    explanation: 'At each day `p`, we update `min_price = min(min_price, p)` and `best = max(best, p - min_price)`.',
  },
  {
    question_number: 14,
    topic: 'Greedy & Stock DP',
    difficulty: 'Core',
    question_text:
      'What is the auxiliary space complexity of the optimal single-pass Best Time to Buy and Sell Stock algorithm?',
    code_snippet: null,
    options: ['O(n)', 'O(n log n)', 'O(1)', 'O(n^2)'],
    correct_index: 2,
    explanation: 'Only two scalar variables (`min_price` and `max_profit`) are stored, using O(1) extra space.',
  },
  {
    question_number: 15,
    topic: 'Greedy & Stock DP',
    difficulty: 'Core',
    question_text:
      'Why can’t you buy on day 5 and sell on day 2 in Best Time to Buy and Sell Stock?',
    code_snippet: null,
    options: [
      'You must buy before you sell (sell day > buy day)',
      'Array indices must be even',
      'Prices cannot be compared backwards',
      'Profit would always be 0',
    ],
    correct_index: 0,
    explanation: 'A stock must be purchased on an earlier day before it can be sold on a future day.',
  },
  {
    question_number: 16,
    topic: 'Math & Number Logic',
    difficulty: 'Core',
    question_text:
      'Which of the following integers is a palindrome?',
    code_snippet: null,
    options: ['-121', '10', '12321', '100'],
    correct_index: 2,
    explanation: '12321 reads the same forward and backward. Negative numbers (`-121`) and numbers ending in 0 (`10`, `100`) are not palindromes.',
  },
  {
    question_number: 17,
    topic: 'Math & Number Logic',
    difficulty: 'Core',
    question_text:
      'Why is `-121` NOT considered a palindrome?',
    code_snippet: null,
    options: [
      'It has 3 digits',
      'Reading left-to-right gives `-121`, while right-to-left gives `121-`',
      'Negative numbers are prime',
      '121 is not divisible by 2',
    ],
    correct_index: 1,
    explanation: 'Because of the leading minus sign `-`, the reversed representation `121-` does not match `-121`.',
  },
  {
    question_number: 18,
    topic: 'Math & Number Logic',
    difficulty: 'Core',
    question_text:
      'Which expression extracts the last digit of a positive integer `x`?',
    code_snippet: null,
    options: ['x / 10', 'x % 10', 'x * 10', 'x - 10'],
    correct_index: 1,
    explanation: 'The modulo operator `x % 10` returns the remainder when dividing by 10, which is the last digit.',
  },
  {
    question_number: 19,
    topic: 'Math & Number Logic',
    difficulty: 'Core',
    question_text:
      'If `x = 1234`, what is the value of `x // 10` (integer division by 10)?',
    code_snippet: null,
    options: ['4', '123', '12', '12340'],
    correct_index: 1,
    explanation: 'Integer division by 10 drops the last digit, turning `1234` into `123`.',
  },
  {
    question_number: 20,
    topic: 'Math & Number Logic',
    difficulty: 'Core',
    question_text:
      'What is the time complexity of checking if an integer `x` is a palindrome by reversing its digits?',
    code_snippet: null,
    options: ['O(x)', 'O(log_10(x))', 'O(x^2)', 'O(n!)'],
    correct_index: 1,
    explanation: 'A number `x` has `O(log_10(x))` digits, and we process each digit once.',
  },
];
