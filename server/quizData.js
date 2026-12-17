export const HARD_CIE3_QUIZ_QUESTIONS = [
  {
    question_number: 1,
    topic: 'Arrays & Hashing',
    difficulty: 'Hard',
    question_text:
      'In a standard hash-map Two Sum implementation, what is the true worst-case time complexity if an adversary crafts keys that all collide into the same bucket (hash flooding), and how does a balanced BST (e.g., std::map) compare?',
    code_snippet: null,
    options: [
      'Hash map O(1), Balanced BST O(log n) per lookup',
      'Hash map O(n^2) total, Balanced BST O(n log n) total',
      'Hash map O(n log n) total, Balanced BST O(n^2) total',
      'Both are strictly O(n) total regardless of input distribution',
    ],
    correct_index: 1,
    explanation:
      'Under adversarial hash collisions, n lookups in an unrandomized chaining/probing hash table degrade to O(n) per lookup (O(n^2) total), whereas a balanced BST guarantees O(log n) per lookup (O(n log n) total).',
  },
  {
    question_number: 2,
    topic: 'Arrays & Hashing',
    difficulty: 'Hard',
    question_text:
      'When extending Two Sum to Three Sum (unique triplets summing to 0) on a sorted array, which duplicate-skipping condition preserves all valid unique triplets without dropping valid ones like [-1, -1, 2]?',
    code_snippet:
      'nums.sort()\nfor i in range(len(nums)):\n    if ???:\n        continue',
    options: [
      'i < len(nums) - 1 and nums[i] == nums[i + 1]',
      'i > 0 and nums[i] == nums[i - 1]',
      'nums[i] == nums[0]',
      'i > 0 and nums[i] + nums[i - 1] == 0',
    ],
    correct_index: 1,
    explanation:
      'Skipping when i > 0 and nums[i] == nums[i - 1] processes the first occurrence of -1 (allowing [-1, -1, 2]) and only skips subsequent identical starting values.',
  },
  {
    question_number: 3,
    topic: 'Arrays & Hashing',
    difficulty: 'Hard',
    question_text:
      'You need to count all contiguous subarrays summing to target K in an array containing negative, zero, and positive integers. Why does a two-pointer sliding window fail while prefix-sum + hash map succeeds?',
    code_snippet: null,
    options: [
      'Sliding window cannot handle arrays larger than 10^4 elements',
      'Prefix sums are non-monotonic when negative numbers exist, breaking window shrink invariants',
      'Hash maps sort the prefix sums automatically in O(1)',
      'Sliding window only works when K == 0',
    ],
    correct_index: 1,
    explanation:
      'With negative numbers, expanding or shrinking the window does not monotonically increase or decrease the sum. Tracking freq[prefix_sum - K] in a hash map handles arbitrary negative values in O(n) time.',
  },
  {
    question_number: 4,
    topic: 'Arrays & Hashing',
    difficulty: 'Hard',
    question_text:
      'Consider 4Sum (a + b + c + d = target) on n = 1000 integers using meet-in-the-middle pair-sum hashing. What is the dominant bottleneck and tightest asymptotic space complexity?',
    code_snippet: null,
    options: [
      'O(n) space, O(n^2) time',
      'O(n^2) space for storing all pair sums, O(n^2) average time if duplicate index pairs are filtered',
      'O(n^3) space, O(n^3) time',
      'O(1) space, O(n^2 log n) time',
    ],
    correct_index: 1,
    explanation:
      'There are n*(n-1)/2 = O(n^2) unordered pairs. Hashing pair sums uses O(n^2) space and achieves O(n^2) average time (or O(n^2 log n) worst-case when deduplicating quadruplets).',
  },
  {
    question_number: 5,
    topic: 'Arrays & Hashing',
    difficulty: 'Hard',
    question_text:
      'Suppose Two Sum allows returning indices of ANY pair summing to target, and you use a single-pass hash map on [3, 3] with target = 6. What breaks if you pre-populate `seen[num] = i` for all elements before the lookup loop?',
    code_snippet:
      'seen = {num: i for i, num in enumerate(nums)}\nfor i, num in enumerate(nums):\n    if target - num in seen:\n        return [i, seen[target - num]]',
    options: [
      'It fails when nums has negative integers',
      'Dictionary comprehension overwrites index 0 with 1, and without checking seen[comp] != i it could return [1, 1] for unique elements',
      'It raises a KeyError on sorted arrays',
      'It uses O(n^2) memory',
    ],
    correct_index: 1,
    explanation:
      'Without checking `seen[target - num] != i`, an element equal to target/2 (e.g., 3 for target 6) matches itself and returns `[i, i]`. A single-pass check before insertion avoids self-matching naturally.',
  },
  {
    question_number: 6,
    topic: 'Stacks & Parsing',
    difficulty: 'Hard',
    question_text:
      'How many distinct valid parentheses strings of length 2n (for n = 5, i.e., 10 characters) exist?',
    code_snippet: null,
    options: ['32', '42', '120', '132'],
    correct_index: 1,
    explanation:
      'The count of valid parentheses strings of n pairs is the n-th Catalan number: C_5 = C(10, 5) / 6 = 252 / 6 = 42.',
  },
  {
    question_number: 7,
    topic: 'Stacks & Parsing',
    difficulty: 'Hard',
    question_text:
      'In the O(n) single-stack algorithm for "Longest Valid Parentheses", why is the stack initialized with `[-1]` and updated with `stack.append(i)` when a `)` makes the stack empty?',
    code_snippet:
      'stack = [-1]\nfor i, ch in enumerate(s):\n    if ch == "(": stack.append(i)\n    else:\n        stack.pop()\n        if not stack: stack.append(i)\n        else: ans = max(ans, i - stack[-1])',
    options: [
      'To ensure the stack always stores characters rather than indices',
      'The top of the stack always represents the index of the last unmatched ")" (the boundary right before the current valid substring)',
      'To convert 0-based indexing into 1-based indexing for DP',
      'To prevent popping more than two elements in a row',
    ],
    correct_index: 1,
    explanation:
      'Initializing with -1 and pushing the index of an unmatched `)` sets a base boundary so `i - stack[-1]` gives the exact length of the longest valid contiguous substring ending at `i`.',
  },
  {
    question_number: 8,
    topic: 'Stacks & Parsing',
    difficulty: 'Hard',
    question_text:
      'Consider a monotonic stack algorithm that has a `while stack and stack[-1] < cur: stack.pop()` loop inside a `for` loop over n elements. Why is the overall time complexity O(n) instead of O(n^2)?',
    code_snippet: null,
    options: [
      'Because the while loop can execute at most log(n) times per iteration',
      'By potential/aggregate analysis, each of the n elements is pushed at most once and popped at most once across the entire run',
      'Because stack.pop() runs in O(1/n) amortized time',
      'Only when the input array is nearly sorted',
    ],
    correct_index: 1,
    explanation:
      'Each element enters the stack once and leaves at most once. Total pop operations across all n iterations cannot exceed n, giving <= 2n stack operations = O(n).',
  },
  {
    question_number: 9,
    topic: 'Stacks & Parsing',
    difficulty: 'Hard',
    question_text:
      'When decoding nested expressions like `2[a3[b]c]`, what state pair must be pushed onto the stack when encountering `[`?',
    code_snippet: null,
    options: [
      'Only the current character',
      'The accumulated prefix string before `[` and the parsed repeat multiplier `k`',
      'Only the closing bracket index',
      'The sorted frequency map of characters inside `[`',
    ],
    correct_index: 1,
    explanation:
      'On `[`, you save `(prev_string, k)` and reset `cur_string = ""`, `k = 0`. On `]`, you compute `prev_string + cur_string * k`.',
  },
  {
    question_number: 10,
    topic: 'Stacks & Parsing',
    difficulty: 'Hard',
    question_text:
      'A string contains `(`, `)`, and wildcard `*` (which can be `(`, `)`, or empty). What greedy range `[low, high]` invariant tracks the minimum and maximum possible unmatched open brackets in O(n) time and O(1) space?',
    code_snippet: null,
    options: [
      'Track low = count("("), high = count("*") and return low == high',
      'Update low/high per character, clamp `low = max(low, 0)`, fail immediately if `high < 0`, and check `low == 0` at the end',
      'Replace every `*` with empty string and run standard stack validation',
      'Sort the string and verify equal counts',
    ],
    correct_index: 1,
    explanation:
      'Maintaining `[low, high]` open-parenthesis balance clamps `low` at 0 (since empty-choice `*` avoids negative balance unless forced), fails if `high < 0` (too many `)`), and succeeds iff `low == 0`.',
  },
  {
    question_number: 11,
    topic: 'Greedy & Stock DP',
    difficulty: 'Hard',
    question_text:
      'If `diff[i] = prices[i] - prices[i - 1]` for `i >= 1`, how does single-transaction Best Time to Buy and Sell Stock relate to Kadane’s Maximum Subarray algorithm?',
    code_snippet: null,
    options: [
      'It equals the minimum element in `diff`',
      'Buying on day `l` and selling on day `r` yields profit `sum(diff[l+1..r])`, so max profit equals max(0, max subarray sum of `diff`)',
      'It equals the sum of all positive elements in `diff` even for 1 transaction',
      'Kadane’s algorithm fails if `prices` has plateaus',
    ],
    correct_index: 1,
    explanation:
      'By telescoping sums, `prices[r] - prices[l] = sum_{k=l+1}^{r} (prices[k] - prices[k-1])`. Maximizing over `l < r` is identically maximum subarray sum on `diff` (clamped at 0).',
  },
  {
    question_number: 12,
    topic: 'Greedy & Stock DP',
    difficulty: 'Hard',
    question_text:
      'In Best Time to Buy and Sell Stock with Cooldown (1-day mandatory rest after selling), which 3-state transition correctly updates `hold`, `sold`, and `rest` on day `i` with price `p`?',
    code_snippet: null,
    options: [
      'hold = max(hold, sold - p); sold = hold + p; rest = max(rest, sold)',
      'prev_sold = sold; sold = hold + p; hold = max(hold, rest - p); rest = max(rest, prev_sold)',
      'hold = min(hold, p); sold = max(sold, p - hold); rest = 0',
      'sold = max(sold, rest + p); hold = sold - p; rest = hold',
    ],
    correct_index: 1,
    explanation:
      'You can only buy from `rest` (not directly from `sold` due to cooldown). Thus `hold = max(hold, rest - p)`, `sold = hold_prev + p`, and `rest = max(rest, sold_prev)`.',
  },
  {
    question_number: 13,
    topic: 'Greedy & Stock DP',
    difficulty: 'Hard',
    question_text:
      'In Best Time to Buy and Sell Stock III (at most 2 transactions) using O(1) space state compression (`buy1, sell1, buy2, sell2`), why is updating `buy2 = min(buy2, price - sell1)` valid within the same day loop?',
    code_snippet:
      'buy1 = min(buy1, p)\nsell1 = max(sell1, p - buy1)\nbuy2 = min(buy2, p - sell1)\nsell2 = max(sell2, p - buy2)',
    options: [
      'Because buying and selling on the same day yields 0 net change, folding 1-transaction profit cleanly into 2-transaction state',
      'Because the array must be strictly increasing',
      'Because `sell1` is always negative',
      'It is actually a bug unless `p` is processed in reverse',
    ],
    correct_index: 0,
    explanation:
      'Buying and selling on the same day adds `+p - p = 0` profit, so allowing same-day transition from `sell1` to `buy2` preserves optimality for "at most 2" transactions.',
  },
  {
    question_number: 14,
    topic: 'Greedy & Stock DP',
    difficulty: 'Hard',
    question_text:
      'Suppose you are allowed at most `k` transactions on `n` days where `k >= n / 2`. What is the optimal time and space complexity?',
    code_snippet: null,
    options: [
      'O(n * k) time and O(n * k) space is mandatory',
      'O(n) time and O(1) space, because at most floor(n/2) disjoint profitable transactions can exist',
      'O(n log k) time and O(k) space',
      'O(k^2) time and O(1) space',
    ],
    correct_index: 1,
    explanation:
      'Each transaction needs at least 2 distinct days (buy then sell), so `k >= n // 2` is equivalent to unlimited transactions, solvable greedily in O(n) time and O(1) space.',
  },
  {
    question_number: 15,
    topic: 'Greedy & Stock DP',
    difficulty: 'Hard',
    question_text:
      'Given daily prices `[100, 80, 60, 70, 60, 75, 85]`, what is the online Stock Span output (consecutive prior days including today with price <= today) for day index 6 (`price = 85`)?',
    code_snippet: null,
    options: ['2', '4', '5', '6'],
    correct_index: 3,
    explanation:
      'Looking backwards from 85: 85, 75, 60, 70, 60, 80 are all <= 85 (6 consecutive days), stopping at index 0 (100 > 85).',
  },
  {
    question_number: 16,
    topic: 'Math & Overflow Traps',
    difficulty: 'Hard',
    question_text:
      'When reversing a signed 32-bit integer (`INT_MAX = 2147483647`) without using 64-bit types, which pre-check before `rev = rev * 10 + pop` prevents signed overflow?',
    code_snippet: null,
    options: [
      'if rev >= INT_MAX // 10: return 0',
      'if rev > INT_MAX // 10 or (rev == INT_MAX // 10 and pop > 7): return 0',
      'if rev * 10 > INT_MAX: return 0',
      'if pop > 8: return 0',
    ],
    correct_index: 1,
    explanation:
      'Checking `rev * 10 > INT_MAX` already overflows in 32-bit signed arithmetic! Since `INT_MAX % 10 == 7`, checking `rev > INT_MAX // 10` or `(rev == INT_MAX // 10 and pop > 7)` safely guards before multiplication.',
  },
  {
    question_number: 17,
    topic: 'Math & Overflow Traps',
    difficulty: 'Hard',
    question_text:
      'In the O(1)-space half-reversal Palindrome Number algorithm (`while x > rev: rev = rev * 10 + x % 10; x //= 10`), why MUST we reject `x > 0 and x % 10 == 0` up front?',
    code_snippet: null,
    options: [
      'Because numbers divisible by 10 overflow 32-bit integers',
      'Because for x = 10, the loop produces x = 0, rev = 1, wait—for x = 100 it produces x = 0, rev = 1, wait: for x = 1010, leading zeros vanish so x = 1, rev = 1 (false positive!)',
      'Because `x % 10` is undefined for multiples of 10',
      'It is only an optimization, not needed for correctness',
    ],
    correct_index: 1,
    explanation:
      'For `x = 10` (or `1010`), dropping the trailing `0` gives `x = 1, rev = 1` (`x == rev // 10` or `x == rev`!). Rejecting `x != 0 and x % 10 == 0` prevents false positives caused by stripped leading zeros in `rev`.',
  },
  {
    question_number: 18,
    topic: 'Math & Overflow Traps',
    difficulty: 'Hard',
    question_text:
      'In C/C++/Java, what happens if you implement `myPow(x, n)` for `n = -2^31` (`INT_MIN`) by naively writing `if (n < 0) { x = 1/x; n = -n; }` using 32-bit signed `int n`?',
    code_snippet: null,
    options: [
      'n becomes 2^31 and works normally',
      'Negating INT_MIN (-2147483648) overflows signed 32-bit int back to -2147483648 (undefined behavior / infinite loop)',
      'x becomes NaN immediately',
      'The compiler automatically promotes n to 64-bit',
    ],
    correct_index: 1,
    explanation:
      'Because two’s complement 32-bit int range is `[-2^31, 2^31 - 1]`, `-INT_MIN` cannot be represented in `int32` and overflows. Promote `n` to `int64` (`long long`) before negating.',
  },
  {
    question_number: 19,
    topic: 'Math & Overflow Traps',
    difficulty: 'Hard',
    question_text:
      'What is the exact time and auxiliary space complexity of the half-reversal Palindrome Number algorithm on an integer `x`?',
    code_snippet: null,
    options: [
      'O(x) time, O(1) space',
      'O(log_10(x)) time, O(1) space',
      'O(log_2(x)) time, O(log_2(x)) space',
      'O(1) time, O(log_10(x)) space',
    ],
    correct_index: 1,
    explanation:
      'The loop divides `x` by 10 each step until `x <= rev`, executing roughly `ceil(log_10(x) / 2)` iterations = O(log_10(x)) time, using only constant O(1) integer variables.',
  },
  {
    question_number: 20,
    topic: 'Math & Overflow Traps',
    difficulty: 'Hard',
    question_text:
      'In Python vs C++, what is the result of `(-123) % 10` and `(-123) // 10` (Python) compared to `(-123) % 10` and `(-123) / 10` (C++17)?',
    code_snippet: null,
    options: [
      'Python: 7 and -13 | C++17: -3 and -12',
      'Python: -3 and -12 | C++17: 7 and -13',
      'Both evaluate to -3 and -12',
      'Both evaluate to 7 and -12',
    ],
    correct_index: 0,
    explanation:
      'Python uses floor division (`-123 // 10 == -13`, remainder `7` matching divisor sign), whereas C++17 truncates toward zero (`-123 / 10 == -12`, remainder `-3`). Digit-extraction algorithms on negatives must account for this!',
  },
];

