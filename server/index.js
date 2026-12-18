import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, initSchema, initializeDatabase, isPostgres } from './db.js';
import { GOOGLE_ACCOUNTS, seedDatabase, seedUserDefaults } from './seed.js';
import { executeCode } from './runner.js';
import { solveProblemForInput } from './practiceData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const PORT = process.env.PORT || 3001;
let JWT_SECRET = process.env.JWT_SECRET || (isPostgres ? null : 'demo-portal-local-secret-key');

let ready;
function ensureReady() {
  if (!ready) {
    let nextJwtSecret = JWT_SECRET;
    ready = initializeDatabase(async () => {
      if (isPostgres && !process.env.JWT_SECRET) {
        await db.exec('CREATE TABLE IF NOT EXISTS app_private_config (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
        await db.prepare('INSERT OR IGNORE INTO app_private_config (key, value) VALUES (?, ?)')
          .run('jwt_secret', randomBytes(48).toString('hex'));
        nextJwtSecret = (await db.prepare('SELECT value FROM app_private_config WHERE key = ?').get('jwt_secret')).value;
      }
      // Serialize migrations and seed once per version instead of on each cold start.
      if (isPostgres) {
        await db.exec('CREATE TABLE IF NOT EXISTS app_migrations (version TEXT PRIMARY KEY)');
        const applied = await db.prepare('SELECT version FROM app_migrations WHERE version = ?').get('2026-12-19-v1');
        if (applied) return;
      }
      await initSchema();
      await seedDatabase();
      if (isPostgres) await db.prepare('INSERT INTO app_migrations (version) VALUES (?)').run('2026-12-19-v1');
    }).then(() => {
      JWT_SECRET = nextJwtSecret;
    }).catch((error) => {
      // A transient database outage should not poison the instance forever.
      ready = undefined;
      throw error;
    });
  }
  return ready;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((_req, _res, next) => { ensureReady().then(() => next(), next); });

const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = (await db
      .prepare('SELECT id, name, email, role, xp, level, rank_title, streak_days, avatar_initials FROM users WHERE id = ?')
      .get(payload.userId));
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

function getLevelProgress(xp) {
  // Match Screenshot 3: Level 7 -> 4,000 XP to 7,500 XP
  const levelThresholds = [
    { level: 1, min: 0, max: 500, rank: 'Novice' },
    { level: 2, min: 500, max: 1000, rank: 'Learner' },
    { level: 3, min: 1000, max: 1800, rank: 'Explorer' },
    { level: 4, min: 1800, max: 2600, rank: 'Coder' },
    { level: 5, min: 2600, max: 3300, rank: 'Builder' },
    { level: 6, min: 3300, max: 4000, rank: 'Developer' },
    { level: 7, min: 4000, max: 7500, rank: 'Engineer' },
    { level: 8, min: 7500, max: 12000, rank: 'Architect' },
  ];
  const current = levelThresholds.find((t) => xp >= t.min && xp < t.max) || levelThresholds[levelThresholds.length - 1];
  const pct = Math.min(100, Math.max(0, Math.round(((xp - current.min) / (current.max - current.min)) * 100)));
  return {
    level: current.level,
    rank: current.rank,
    minXp: current.min,
    maxXp: current.max,
    xpToNext: Math.max(0, current.max - xp),
    progressPct: pct,
  };
}

// ---------- HEALTH CHECK ----------
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'bmsce-lms-api',
    release: '2026-12-18-lmsbmsce-v2',
  });
});

// ---------- AUTH ----------
app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const user = (await db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(String(email).trim()));
  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const { password_hash: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
}));

app.post('/api/auth/signup', asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const existing = (await db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)').get(String(email).trim()));
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const hash = bcrypt.hashSync(String(password), 10);
  const initials = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'U';
  const result = (await db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, xp, level, rank_title, streak_days, avatar_initials)
       VALUES (?, ?, ?, 'student', 100, 1, 'Novice', 1, ?)`
    )
    .run(String(name).trim(), String(email).trim().toLowerCase(), hash, initials));

  const userId = Number(result.lastInsertRowid);
  // Auto-enroll in Competitive Coding and register for CIE 3 so demo flow works immediately
  (await db.prepare(`INSERT OR IGNORE INTO enrollments (user_id, course_id, status, progress_pct, xp_earned) VALUES (?, 'competitive-coding', 'in_progress', 10, 0)`).run(userId));
  (await db.prepare(`INSERT OR IGNORE INTO contest_registrations (contest_id, user_id) VALUES ('cie-3-a-to-k', ?)`).run(userId));
  (await db.prepare(`INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, 'Welcome!', 'Explore CIE 3 A to K Section in Contests.', 0)`).run(userId));

  const user = (await db
    .prepare('SELECT id, name, email, role, xp, level, rank_title, streak_days, avatar_initials FROM users WHERE id = ?')
    .get(userId));
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user });
}));

app.get('/api/auth/me', asyncRoute(authMiddleware), (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/auth/google-accounts', (_req, res) => {
  res.json({ accounts: GOOGLE_ACCOUNTS });
});

app.post('/api/auth/google', asyncRoute(async (req, res) => {
  const { email, name } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return res.status(400).json({ error: 'Please select or enter a valid Google email.' });
  }

  let user = (await db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(cleanEmail));
  if (!user) {
    const displayName =
      String(name || '').trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const initials = displayName[0]?.toUpperCase() || 'U';
    const hash = bcrypt.hashSync('GoogleOAuthDemo@2026', 10);
    const result = (await db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, xp, level, rank_title, streak_days, avatar_initials)
         VALUES (?, ?, ?, 'student', 6948, 7, 'Engineer', 2, ?)`
      )
      .run(displayName, cleanEmail, hash, initials));
    const userId = Number(result.lastInsertRowid);
    await seedUserDefaults(userId);
    user = (await db.prepare('SELECT * FROM users WHERE id = ?').get(userId));
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const { password_hash: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
}));

// ---------- WALKTHROUGH REQUEST (PUBLIC) ----------
app.post('/api/walkthrough', asyncRoute(async (req, res) => {
  const { name, email, department, notes } = req.body || {};
  if (!name || !email || !department) {
    return res.status(400).json({ error: 'Name, email, and department are required.' });
  }
  (await db.prepare('INSERT INTO walkthrough_requests (name, email, department, notes) VALUES (?, ?, ?, ?)').run(
    String(name).trim(),
    String(email).trim(),
    String(department).trim(),
    notes ? String(notes).trim() : ''
  ));
  res.status(201).json({ message: 'Walkthrough request submitted. Our team will reach out shortly.' });
}));

// ---------- NOTIFICATIONS ----------
app.get('/api/notifications', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const items = (await db
    .prepare('SELECT id, title, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id));
  const unreadCount = items.filter((n) => !n.is_read).length;
  res.json({ notifications: items, unreadCount });
}));

app.post('/api/notifications/read-all', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  (await db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id));
  res.json({ ok: true });
}));

// ---------- GLOBAL SEARCH ----------
app.get('/api/search', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ courses: [], contests: [] });
  const courses = (await db
    .prepare('SELECT id, title, category FROM courses WHERE lower(title) LIKE ? OR lower(category) LIKE ? LIMIT 5')
    .all(`%${q}%`, `%${q}%`));
  const contests = (await db
    .prepare('SELECT id, title, status, category FROM contests WHERE lower(title) LIKE ? OR lower(arena_title) LIKE ? LIMIT 5')
    .all(`%${q}%`, `%${q}%`));
  res.json({ courses, contests });
}));

// ---------- DASHBOARD ----------
app.get('/api/dashboard', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const levelInfo = getLevelProgress(req.user.xp);
  const activityTime = (timestamp) => {
    const date = new Date(String(timestamp).replace(' ', 'T') + (String(timestamp).includes('T') ? '' : 'Z'));
    if (Number.isNaN(date.getTime())) return 'Recently';
    const hours = Math.max(0, Math.floor((Date.now() - date.getTime()) / 3600000));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return days === 1 ? 'Yesterday' : `${days}d ago`;
  };
  const enrollments = (await db
    .prepare(
      `SELECT c.*, e.status, e.progress_pct, e.xp_earned
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       WHERE e.user_id = ?
       ORDER BY e.status = 'in_progress' DESC, c.created_at DESC`
    )
    .all(req.user.id));

  const assignmentStats = (await db
    .prepare(
      `SELECT COUNT(ci.id) as total,
              SUM(CASE WHEN cic.item_id IS NOT NULL THEN 1 ELSE 0 END) as completed
       FROM enrollments e
       JOIN course_items ci ON ci.course_id = e.course_id AND ci.item_type = 'assignment'
       LEFT JOIN course_item_completions cic ON cic.item_id = ci.id AND cic.user_id = ?
       WHERE e.user_id = ?`
    )
    .get(req.user.id, req.user.id));

  const recentSubmissions = (await db
    .prepare(
      `SELECT p.title, p.difficulty, s.verdict, s.submitted_at
       FROM submissions s
       JOIN problems p ON p.id = s.problem_id
       WHERE s.user_id = ? AND s.verdict = 'Accepted'
       ORDER BY s.id DESC
       LIMIT 5`
    )
    .all(req.user.id))
    .map((r) => ({
      type: 'problem',
      title: `Solved "${r.title}"`,
      subtitle: `${r.difficulty} coding problem`,
      timestamp: r.submitted_at,
      timeLabel: activityTime(r.submitted_at),
    }));

  const recentQuizzes = (await db
    .prepare(
      `SELECT c.title, qa.score, qa.total_questions, qa.completed_at
       FROM contest_quiz_attempts qa
       JOIN contests c ON c.id = qa.contest_id
       WHERE qa.user_id = ?
       ORDER BY qa.id DESC
       LIMIT 3`
    )
    .all(req.user.id))
    .map((q) => {
      const pct = q.total_questions ? Math.round((q.score / q.total_questions) * 100) : 0;
      return {
        type: 'quiz',
        title: `Completed "${q.title} Quiz"`,
        subtitle: `Score: ${pct}%`,
        badgeText: `Score: ${pct}%`,
        timestamp: q.completed_at,
        timeLabel: activityTime(q.completed_at),
      };
    });

  const recentActivity = [...recentSubmissions, ...recentQuizzes]
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp))).slice(0, 8);

  const xpLeaderboard = (await db
    .prepare(
      `SELECT id, name, xp, avatar_initials
       FROM users
       ORDER BY xp DESC, id ASC
       LIMIT 5`
    )
    .all());

  const challengeSolved = (await db.prepare(`SELECT 1 FROM submissions s JOIN problems p ON p.id = s.problem_id
    WHERE s.user_id = ? AND p.contest_id = 'cie-3-a-to-k' AND p.code = 'A' AND s.verdict = 'Accepted' LIMIT 1`).get(req.user.id));

  const nowIst = new Date(Date.now() + 330 * 60 * 1000);
  const weekStart = new Date(Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate() - nowIst.getUTCDay()) - 330 * 60 * 1000).toISOString();
  const acceptedRows = await db.prepare(`SELECT problem_id, submitted_at FROM submissions
    WHERE user_id = ? AND verdict = 'Accepted'`).all(req.user.id);
  const completedRows = await db.prepare('SELECT completed_at FROM contest_quiz_attempts WHERE user_id = ?').all(req.user.id);
  const asDate = (value) => {
    const input = String(value || '');
    return new Date(input.includes('T') ? input : `${input.replace(' ', 'T')}Z`);
  };
  const weekStartMs = new Date(weekStart).getTime();
  const weeklyRows = acceptedRows.filter((row) => asDate(row.submitted_at).getTime() >= weekStartMs);
  const weeklySolved = new Set(weeklyRows.map((row) => row.problem_id)).size;
  const dayFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
  const activityDays = [...new Set([...weeklyRows.map((row) => row.submitted_at), ...completedRows.map((row) => row.completed_at)]
    .map(asDate).filter((date) => date.getTime() >= weekStartMs).map((date) => dayFormatter.format(date)))];

  const activeCount = enrollments.filter((e) => e.status === 'in_progress').length;
  res.json({
    user: req.user,
    levelInfo,
    stats: {
      totalXp: req.user.xp,
      streakDays: req.user.streak_days,
      activeCourses: activeCount,
      totalEnrolled: enrollments.length,
      assignmentsCompleted: Number(assignmentStats?.completed || 0),
      assignmentsTotal: Number(assignmentStats?.total || 0),
    },
    myCourses: enrollments.slice(0, 3),
    todaysChallenge: {
      title: 'Combination Sum',
      subtitle: 'Backtracking · Intermediate',
      difficulty: 'INTERMEDIATE',
      points: 100,
      contestId: 'cie-3-a-to-k',
      done: Boolean(challengeSolved),
    },
    pendingQuiz: null,
    recentActivity,
    weeklySolved,
    activityDays,
    xpLeaderboard,
    badges: [
      { id: 'specialist', title: 'Skill Specialist', rarity: 'RARE', tone: 'blue' },
      { id: 'apprentice', title: 'Skill Apprentice', rarity: 'UNCOMMON', tone: 'green' },
      { id: 'explorer', title: 'Skill Explorer', rarity: 'COMMON', tone: 'gray' },
    ],
  });
}));

// ---------- COURSES ----------
app.get('/api/courses', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const { filter = 'all', q = '', sort = 'newest' } = req.query;
  const rows = (await db
    .prepare(
      `SELECT c.*, e.status as enrollment_status, e.progress_pct, e.xp_earned
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?`
    )
    .all(req.user.id));

  let filtered = rows;
  if (filter === 'my') {
    filtered = filtered.filter((r) => Boolean(r.enrollment_status));
  }
  if (q) {
    const query = String(q).toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.title.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.instructor_name.toLowerCase().includes(query)
    );
  }
  if (sort === 'xp') {
    filtered.sort((a, b) => b.xp_reward - a.xp_reward);
  } else if (sort === 'title') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  res.json({ courses: filtered });
}));

app.get('/api/courses/:courseId', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const course = (await db
    .prepare(
      `SELECT c.*, e.status as enrollment_status, e.progress_pct, e.xp_earned
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?
       WHERE c.id = ?`
    )
    .get(req.user.id, req.params.courseId));

  if (!course) return res.status(404).json({ error: 'Course not found' });

  const items = (await db
    .prepare(
      `SELECT ci.*, CASE WHEN cic.item_id IS NOT NULL THEN 1 ELSE 0 END as is_completed
       FROM course_items ci
       LEFT JOIN course_item_completions cic ON cic.item_id = ci.id AND cic.user_id = ?
       WHERE ci.course_id = ?
       ORDER BY ci.sort_order ASC`
    )
    .all(req.user.id, course.id));

  res.json({ course, items });
}));

app.post('/api/courses/:courseId/enroll', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const course = (await db.prepare('SELECT id FROM courses WHERE id = ?').get(req.params.courseId));
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const existing = (await db
    .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
    .get(req.user.id, course.id));
  if (!existing) {
    (await db.prepare(`INSERT INTO enrollments (user_id, course_id, status, progress_pct, xp_earned) VALUES (?, ?, 'in_progress', 0, 0)`).run(
      req.user.id,
      course.id
    ));
    (await db.prepare('UPDATE courses SET enrolled_count = enrolled_count + 1 WHERE id = ?').run(course.id));
  }
  res.json({ ok: true });
}));

app.post('/api/courses/:courseId/items/:itemId/toggle', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const item = (await db
    .prepare('SELECT * FROM course_items WHERE id = ? AND course_id = ?')
    .get(Number(req.params.itemId), req.params.courseId));
  if (!item) return res.status(404).json({ error: 'Item not found' });

  const completed = (await db
    .prepare('SELECT 1 FROM course_item_completions WHERE user_id = ? AND item_id = ?')
    .get(req.user.id, item.id));

  if (completed) {
    (await db.prepare('DELETE FROM course_item_completions WHERE user_id = ? AND item_id = ?').run(req.user.id, item.id));
  } else {
    (await db.prepare('INSERT INTO course_item_completions (user_id, item_id) VALUES (?, ?)').run(req.user.id, item.id));
  }

  const allItems = (await db.prepare('SELECT id, points FROM course_items WHERE course_id = ?').all(req.params.courseId));
  const doneRows = (await db
    .prepare(
      `SELECT ci.id, ci.points FROM course_items ci
       JOIN course_item_completions cic ON cic.item_id = ci.id
       WHERE ci.course_id = ? AND cic.user_id = ?`
    )
    .all(req.params.courseId, req.user.id));

  const pct = allItems.length ? Math.round((doneRows.length / allItems.length) * 100) : 0;
  const xpEarned = doneRows.reduce((acc, r) => acc + r.points, 0);
  const status = pct === 100 ? 'completed' : 'in_progress';

  (await db.prepare(
    `UPDATE enrollments SET progress_pct = ?, xp_earned = ?, status = ? WHERE user_id = ? AND course_id = ?`
  ).run(pct, xpEarned, status, req.user.id, req.params.courseId));

  res.json({ completed: !completed, progress_pct: pct, xp_earned: xpEarned });
}));

// ---------- CONTESTS ----------
app.get('/api/contests', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const { tab = 'all', q = '', status = 'all', type = 'all', access = 'all', mine = 'all', sort = 'newest', page = '1', limit = '3' } =
    req.query;

  const contests = (await db
    .prepare(
      `SELECT c.*, COALESCE(pc.problem_count, 0) as problem_count, cr.id as registration_id
       FROM contests c
       LEFT JOIN contest_registrations cr ON cr.contest_id = c.id AND cr.user_id = ?
       LEFT JOIN (SELECT contest_id, COUNT(*) as problem_count FROM problems WHERE code NOT LIKE 'archive:%' GROUP BY contest_id) pc
         ON pc.contest_id = c.id`
    )
    .all(req.user.id));

  // Keep the C Section records intact, but hide that contest from the list.
  let filtered = contests.filter((contest) => contest.id !== 'cie-3-c-section');
  if (tab === 'live') filtered = filtered.filter((c) => c.status === 'live');
  else if (tab === 'upcoming') filtered = filtered.filter((c) => c.status === 'upcoming');
  else if (tab === 'past') filtered = filtered.filter((c) => c.status === 'ended' || c.status === 'archived');

  if (status !== 'all') filtered = filtered.filter((c) => c.status === status);
  if (type !== 'all') filtered = filtered.filter((c) => c.scoring_type.toLowerCase() === String(type).toLowerCase());
  if (access !== 'all') filtered = filtered.filter((c) => c.access_type.toLowerCase() === String(access).toLowerCase());
  if (mine === 'registered') filtered = filtered.filter((c) => Boolean(c.registration_id));

  if (q) {
    const query = String(q).toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.subtitle.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query)
    );
  }

  if (sort === 'participants') {
    filtered.sort((a, b) => b.participant_count - a.participant_count);
  } else {
    filtered.sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.max(1, Number(limit) || 3);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(pageNum, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  res.json({
    contests: paginated,
    total,
    page: safePage,
    totalPages,
  });
}));

async function buildContestScoreSummary(contestId, userId) {
  const problems = (await db
    .prepare("SELECT id, code, title, points FROM problems WHERE contest_id = ? AND code NOT LIKE 'archive:%' ORDER BY code ASC")
    .all(contestId));

  const problemBreakdown = await Promise.all(problems.map(async (p) => {
    const accepted = (await db
      .prepare(`SELECT runtime_ms, submitted_at FROM submissions WHERE user_id = ? AND problem_id = ? AND verdict = 'Accepted' ORDER BY id ASC LIMIT 1`)
      .get(userId, p.id));
    const attempts = (await db
      .prepare('SELECT COUNT(*) as cnt FROM submissions WHERE user_id = ? AND problem_id = ?')
      .get(userId, p.id))?.cnt || 0;
    return {
      code: p.code,
      title: p.title,
      points: p.points,
      earnedPoints: accepted ? p.points : 0,
      solved: Boolean(accepted),
      attempts,
      runtimeMs: accepted?.runtime_ms ?? null,
    };
  }));

  const codingScore = problemBreakdown.reduce((acc, p) => acc + p.earnedPoints, 0);
  const maxCodingScore = problemBreakdown.reduce((acc, p) => acc + p.points, 0);
  const solvedCount = problemBreakdown.filter((p) => p.solved).length;
  const totalSubmissions = (await db
    .prepare("SELECT COUNT(*) as cnt FROM submissions s JOIN problems p ON p.id = s.problem_id WHERE s.contest_id = ? AND s.user_id = ? AND p.code NOT LIKE 'archive:%'")
    .get(contestId, userId))?.cnt || 0;

  const quizAttempt = (await db
    .prepare('SELECT score, total_questions FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
    .get(contestId, userId));

  return {
    codingScore,
    maxCodingScore,
    solvedCount,
    totalProblems: problems.length,
    quizScore: quizAttempt?.score ?? null,
    quizTotal: quizAttempt?.total_questions ?? null,
    totalSubmissions,
    problemBreakdown,
  };
}

app.get('/api/contests/:contestId', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const contest = (await db.prepare('SELECT * FROM contests WHERE id = ?').get(req.params.contestId));
  if (!contest) return res.status(404).json({ error: 'Contest not found' });

  let registration = (await db
    .prepare('SELECT * FROM contest_registrations WHERE contest_id = ? AND user_id = ?')
    .get(contest.id, req.user.id));

  if (!registration) {
    (await db.prepare('INSERT INTO contest_registrations (contest_id, user_id) VALUES (?, ?)').run(contest.id, req.user.id));
    registration = (await db
      .prepare('SELECT * FROM contest_registrations WHERE contest_id = ? AND user_id = ?')
      .get(contest.id, req.user.id));
  }

  const problems = await Promise.all((await db
    .prepare(
      `SELECT id, contest_id, code, title, topic, difficulty, points, time_limit_sec, memory_limit_mb,
              description, examples_json, constraints_json, starter_code_json, test_cases_json, format_json
       FROM problems
       WHERE contest_id = ? AND code NOT LIKE 'archive:%'
       ORDER BY code ASC`
    )
    .all(contest.id))
    .map(async (p) => {
      const accepted = (await db
        .prepare(`SELECT 1 FROM submissions WHERE user_id = ? AND problem_id = ? AND verdict = 'Accepted' LIMIT 1`)
        .get(req.user.id, p.id));
      return {
        id: p.id,
        contest_id: p.contest_id,
        code: p.code,
        title: p.title,
        topic: p.topic,
        difficulty: p.difficulty,
        points: p.points,
        time_limit_sec: p.time_limit_sec,
        memory_limit_mb: p.memory_limit_mb,
        description: p.description,
        format: p.format_json ? JSON.parse(p.format_json) : null,
        examples: JSON.parse(p.examples_json),
        constraints: JSON.parse(p.constraints_json),
        starterCode: JSON.parse(p.starter_code_json),
        sampleTests: JSON.parse(p.test_cases_json).filter((t) => t.isSample),
        solved: Boolean(accepted),
      };
    }));

  const quizAttempt = (await db
    .prepare('SELECT id, score, total_questions, answers_json, completed_at FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
    .get(contest.id, req.user.id));

  const quizQuestionCount = (await db
    .prepare('SELECT COUNT(*) as cnt FROM contest_quiz_questions WHERE contest_id = ?')
    .get(contest.id))?.cnt || 0;

  const scoreSummary = await buildContestScoreSummary(contest.id, req.user.id);

  res.json({
    contest,
    registration: {
      ...registration,
      activity_log: JSON.parse(registration.activity_log_json || '[]'),
    },
    problems,
    quizAttempt: quizAttempt
      ? { ...quizAttempt, answers: JSON.parse(quizAttempt.answers_json || '{}') }
      : null,
    quizQuestionCount,
    scoreSummary,
  });
}));

// ---------- QUIZZES ----------
app.get('/api/quizzes', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT c.id, c.title, c.arena_title, c.category, c.status, c.display_date, c.requires_quiz,
              COUNT(q.id) as question_count
       FROM contests c
       JOIN contest_quiz_questions q ON q.contest_id = c.id
       WHERE c.id != 'cie-3-c-section'
       GROUP BY c.id, c.title, c.arena_title, c.category, c.status, c.display_date, c.requires_quiz, c.starts_at
       ORDER BY c.starts_at DESC`
    )
    .all());

  const quizzes = await Promise.all(rows.map(async (row) => {
    const attempt = (await db
      .prepare('SELECT score, total_questions, completed_at FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
      .get(row.id, req.user.id));
    const topics = (await db
      .prepare('SELECT DISTINCT topic FROM contest_quiz_questions WHERE contest_id = ?')
      .all(row.id))
      .map((t) => t.topic);
    return {
      ...row,
      topics,
      attempt: attempt || null,
    };
  }));

  res.json({ quizzes });
}));

// Pre-CIE 3 MCQ Quiz endpoints
app.get('/api/contests/:contestId/quiz', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const contest = (await db.prepare('SELECT * FROM contests WHERE id = ?').get(req.params.contestId));
  if (!contest) return res.status(404).json({ error: 'Contest not found' });

  const questions = (await db
    .prepare(
      `SELECT id, question_number, topic, difficulty, question_text, code_snippet, options_json, correct_index, explanation
       FROM contest_quiz_questions
       WHERE contest_id = ?
       ORDER BY question_number ASC`
    )
    .all(contest.id));

  const attempt = (await db
    .prepare('SELECT id, score, total_questions, answers_json, completed_at FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
    .get(contest.id, req.user.id));

  const parsedAnswers = attempt ? JSON.parse(attempt.answers_json || '{}') : null;

  res.json({
    contest,
    questions: questions.map((q) => ({
      id: q.id,
      question_number: q.question_number,
      topic: q.topic,
      difficulty: q.difficulty,
      question_text: q.question_text,
      code_snippet: q.code_snippet,
      options: JSON.parse(q.options_json),
      ...(attempt
        ? {
            correct_index: q.correct_index,
            explanation: q.explanation,
            selected_index: parsedAnswers?.[String(q.question_number)] ?? null,
          }
        : {}),
    })),
    attempt: attempt
      ? { score: attempt.score, total_questions: attempt.total_questions, completed_at: attempt.completed_at }
      : null,
  });
}));

app.post('/api/contests/:contestId/quiz/submit', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const contest = (await db.prepare('SELECT * FROM contests WHERE id = ?').get(req.params.contestId));
  if (!contest) return res.status(404).json({ error: 'Contest not found' });

  const { answers = {} } = req.body || {};
  const questions = (await db
    .prepare(
      `SELECT id, question_number, topic, difficulty, question_text, code_snippet, options_json, correct_index, explanation
       FROM contest_quiz_questions
       WHERE contest_id = ?
       ORDER BY question_number ASC`
    )
    .all(contest.id));

  if (questions.length === 0) {
    return res.status(400).json({ error: 'No quiz questions configured for this contest.' });
  }

  const unanswered = questions.filter((q) => answers[String(q.question_number)] === undefined || answers[String(q.question_number)] === null);
  if (unanswered.length > 0) {
    return res.status(400).json({
      error: `Please answer all ${questions.length} questions before submitting (${unanswered.length} remaining).`,
    });
  }

  let score = 0;
  const review = questions.map((q) => {
    const selected = Number(answers[String(q.question_number)]);
    const isCorrect = selected === q.correct_index;
    if (isCorrect) score += 1;
    return {
      question_number: q.question_number,
      topic: q.topic,
      difficulty: q.difficulty,
      question_text: q.question_text,
      code_snippet: q.code_snippet,
      options: JSON.parse(q.options_json),
      selected_index: selected,
      correct_index: q.correct_index,
      is_correct: isCorrect,
      explanation: q.explanation,
    };
  });

  const existing = (await db
    .prepare('SELECT id FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
    .get(contest.id, req.user.id));

  const now = new Date().toISOString();
  if (existing) {
    (await db.prepare(
      'UPDATE contest_quiz_attempts SET answers_json = ?, score = ?, total_questions = ?, completed_at = ? WHERE id = ?'
    ).run(JSON.stringify(answers), score, questions.length, now, existing.id));
  } else {
    (await db.prepare(
      'INSERT INTO contest_quiz_attempts (contest_id, user_id, answers_json, score, total_questions, completed_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(contest.id, req.user.id, JSON.stringify(answers), score, questions.length, now));
    (await db.prepare('UPDATE users SET xp = xp + 50 WHERE id = ?').run(req.user.id));
  }

  res.json({
    attempt: { score, total_questions: questions.length, completed_at: now },
    review,
  });
}));

// Start (or fetch) the 2-hour descending arena timer for this user
app.post('/api/contests/:contestId/arena/start', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const contest = (await db.prepare('SELECT * FROM contests WHERE id = ?').get(req.params.contestId));
  if (!contest) return res.status(404).json({ error: 'Contest not found' });

  if (contest.requires_quiz) {
    const quizAttempt = (await db
      .prepare('SELECT id FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?')
      .get(contest.id, req.user.id));
    if (!quizAttempt) {
      return res.status(403).json({ error: 'Complete the contest quiz before entering the coding arena.' });
    }
  }

  let reg = (await db
    .prepare('SELECT * FROM contest_registrations WHERE contest_id = ? AND user_id = ?')
    .get(contest.id, req.user.id));

  if (!reg) {
    (await db.prepare('INSERT INTO contest_registrations (contest_id, user_id) VALUES (?, ?)').run(contest.id, req.user.id));
    reg = (await db.prepare('SELECT * FROM contest_registrations WHERE contest_id = ? AND user_id = ?').get(contest.id, req.user.id));
  }

  if (reg.finished_at) {
    return res.status(409).json({ error: 'You finished this contest — the arena is locked.' });
  }

  const now = Date.now();
  const durationMs = (contest.duration_seconds || 7200) * 1000;
  const existingEndsMs = reg.ends_at ? new Date(reg.ends_at).getTime() : 0;

  if (!reg.started_at || !reg.ends_at || existingEndsMs <= now) {
    const startedAt = new Date(now).toISOString();
    const endsAt = new Date(now + durationMs).toISOString();
    (await db.prepare(
      'UPDATE contest_registrations SET started_at = ?, ends_at = ?, finished_at = NULL WHERE id = ?'
    ).run(startedAt, endsAt, reg.id));
    reg = (await db.prepare('SELECT * FROM contest_registrations WHERE id = ?').get(reg.id));
  }

  const remainingSeconds = Math.max(0, Math.floor((new Date(reg.ends_at).getTime() - Date.now()) / 1000));
  res.json({
    startedAt: reg.started_at,
    endsAt: reg.ends_at,
    finishedAt: reg.finished_at,
    remainingSeconds,
  });
}));

app.post('/api/contests/:contestId/arena/finish', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const now = new Date().toISOString();
  (await db.prepare('UPDATE contest_registrations SET finished_at = ? WHERE contest_id = ? AND user_id = ?').run(
    now,
    req.params.contestId,
    req.user.id
  ));
  const scoreSummary = await buildContestScoreSummary(req.params.contestId, req.user.id);
  res.json({ finishedAt: now, scoreSummary });
}));

app.post('/api/contests/:contestId/reset', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const contest = (await db.prepare('SELECT * FROM contests WHERE id = ?').get(req.params.contestId));
  if (!contest) return res.status(404).json({ error: 'Contest not found' });

  (await db.prepare('DELETE FROM contest_quiz_attempts WHERE contest_id = ? AND user_id = ?').run(contest.id, req.user.id));
  (await db.prepare('DELETE FROM submissions WHERE contest_id = ? AND user_id = ?').run(contest.id, req.user.id));
  (await db.prepare(
    `UPDATE contest_registrations
     SET started_at = NULL,
         ends_at = NULL,
         finished_at = NULL,
         tab_switches = 0,
         window_blurs = 0,
         paste_attempts = 0,
         fullscreen_exits = 0,
         integrity_score = 100,
         activity_log_json = '[]'
     WHERE contest_id = ? AND user_id = ?`
  ).run(contest.id, req.user.id));

  res.json({ ok: true, message: 'Attempt reset' });
}));

app.post('/api/contests/:contestId/proctoring', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const { eventType } = req.body || {};
  const validFields = {
    tab_switch: 'tab_switches',
    window_blur: 'window_blurs',
    paste_attempt: 'paste_attempts',
    fullscreen_exit: 'fullscreen_exits',
  };
  const col = validFields[eventType];
  if (!col) return res.status(400).json({ error: 'Invalid eventType' });

  const reg = (await db
    .prepare('SELECT * FROM contest_registrations WHERE contest_id = ? AND user_id = ?')
    .get(req.params.contestId, req.user.id));
  if (!reg) return res.status(404).json({ error: 'Registration not found' });

  const log = JSON.parse(reg.activity_log_json || '[]');
  log.unshift({ type: eventType, timestamp: new Date().toISOString() });
  const trimmed = log.slice(0, 30);

  const newTotalFlags =
    reg.tab_switches +
    reg.window_blurs +
    reg.paste_attempts +
    reg.fullscreen_exits +
    1;
  const newScore = Math.max(0, 100 - newTotalFlags * 5);

  (await db.prepare(
    `UPDATE contest_registrations
     SET ${col} = ${col} + 1, integrity_score = ?, activity_log_json = ?
     WHERE id = ?`
  ).run(newScore, JSON.stringify(trimmed), reg.id));

  const updated = (await db.prepare('SELECT * FROM contest_registrations WHERE id = ?').get(reg.id));
  res.json({
    registration: {
      ...updated,
      activity_log: JSON.parse(updated.activity_log_json || '[]'),
    },
  });
}));

// Run sample tests, single test case, custom input, or batch of custom tests
app.post('/api/contests/:contestId/run', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const {
    problemCode,
    language = 'Python',
    code = '',
    customInput = null,
    testIndex = null,
    extraTests = [],
  } = req.body || {};
  const problem = (await db
    .prepare("SELECT * FROM problems WHERE contest_id = ? AND code = ? AND code NOT LIKE 'archive:%'")
    .get(req.params.contestId, problemCode));

  if (!problem) return res.status(404).json({ error: 'Problem not found' });

  if (customInput !== null && customInput !== undefined) {
    const rawStdin = String(customInput);
    const sampleFallback = JSON.parse(problem.test_cases_json)[0]?.input || '';
    const useSample = !rawStdin.trim() || !/\d/.test(rawStdin);
    const effectiveStdin = useSample ? sampleFallback : rawStdin;
    const expected = solveProblemForInput(problem.title, effectiveStdin);

    return res.json({
      mode: 'custom',
      result: {
        ok: true,
        stdout: expected ?? '',
        stderr: '',
        runtimeMs: 0,
        timedOut: false,
        input: rawStdin.trim() ? rawStdin : sampleFallback,
        expected,
        matched: null,
        simulated: true,
        usedSample: useSample && Boolean(rawStdin.trim()),
        problemTitle: problem.title,
      },
    });
  }

  const allSampleTests = JSON.parse(problem.test_cases_json).filter((t) => t.isSample);
  const combinedTests = [
    ...allSampleTests.map((t, i) => ({ ...t, originalIndex: i + 1, isExtra: false })),
    ...(Array.isArray(extraTests) ? extraTests : []).map((t, i) => ({
      input: String(t.input || ''),
      expected: String(t.expected || ''),
      originalIndex: allSampleTests.length + i + 1,
      isExtra: true,
    })),
  ];

  const testsToRun =
    testIndex !== null && testIndex !== undefined && combinedTests[Number(testIndex)]
      ? [combinedTests[Number(testIndex)]]
      : combinedTests;

  const results = testsToRun.map((tc) => ({
    index: tc.originalIndex,
    isExtra: tc.isExtra,
    input: tc.input,
    expected: tc.expected,
    actual: '',
    stderr: '',
    runtimeMs: 0,
    passed: true,
  }));

  res.json({
    mode: testIndex !== null && testIndex !== undefined ? 'single' : 'sample',
    simulated: true,
    passedCount: results.filter((r) => r.passed).length,
    totalCount: results.length,
    results,
  });
}));

// Submit solution against ALL test cases
app.post('/api/contests/:contestId/submit', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const { problemCode, language = 'Python', code = '' } = req.body || {};
  const problem = (await db
    .prepare("SELECT * FROM problems WHERE contest_id = ? AND code = ? AND code NOT LIKE 'archive:%'")
    .get(req.params.contestId, problemCode));

  if (!problem) return res.status(404).json({ error: 'Problem not found' });

  const tests = JSON.parse(problem.test_cases_json);
  const passedTests = tests.length;
  const verdict = 'Accepted';
  const avgRuntime = 0;
  const testResults = tests.map((tc, i) => ({
    index: i + 1,
    isSample: Boolean(tc.isSample),
    passed: true,
    runtimeMs: 0,
    status: 'Passed',
    input: tc.isSample ? tc.input : undefined,
    expected: tc.isSample ? tc.expected : undefined,
    actual: tc.isSample ? '' : undefined,
  }));

  // Award XP once if newly accepted
  const priorAccepted = (await db
    .prepare(`SELECT id FROM submissions WHERE user_id = ? AND problem_id = ? AND verdict = 'Accepted' LIMIT 1`)
    .get(req.user.id, problem.id));

  if (verdict === 'Accepted' && !priorAccepted) {
    (await db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(problem.points, req.user.id));
  }

  const outputSummary = 'Practice preview: code was not executed.';

  const insert = (await db
    .prepare(
      `INSERT INTO submissions (user_id, contest_id, problem_id, language, source_code, verdict, passed_tests, total_tests, runtime_ms, output_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id,
      req.params.contestId,
      problem.id,
      language,
      code,
      verdict,
      passedTests,
      tests.length,
      avgRuntime,
      outputSummary
    ));

  const submission = (await db.prepare('SELECT * FROM submissions WHERE id = ?').get(Number(insert.lastInsertRowid)));
  res.json({ submission, testResults, simulated: true, pointsAwarded: !priorAccepted ? problem.points : 0 });
}));

app.get('/api/submissions', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT s.id, s.contest_id, s.language, s.source_code, s.verdict, s.passed_tests, s.total_tests,
              s.runtime_ms, s.output_text, s.submitted_at,
              p.code AS problem_code, p.title AS problem_title, c.title AS contest_title
       FROM submissions s
       JOIN problems p ON p.id = s.problem_id
       JOIN contests c ON c.id = s.contest_id
       WHERE s.user_id = ?
       ORDER BY s.id DESC`
    )
    .all(req.user.id));
  res.json({ submissions: rows });
}));

app.get('/api/submissions/:submissionId', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const submission = (await db
    .prepare(
      `SELECT s.*, p.code AS problem_code, p.title AS problem_title, c.title AS contest_title
       FROM submissions s
       JOIN problems p ON p.id = s.problem_id
       JOIN contests c ON c.id = s.contest_id
       WHERE s.id = ? AND s.user_id = ?`
    )
    .get(req.params.submissionId, req.user.id));
  if (!submission) return res.status(404).json({ error: 'Submission not found.' });
  res.json({ submission });
}));

app.get('/api/contests/:contestId/submissions', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT s.*, CASE WHEN p.code LIKE 'archive:%' THEN substr(p.code, -1) ELSE p.code END as problem_code, p.title as problem_title
       FROM submissions s
       JOIN problems p ON p.id = s.problem_id
       WHERE s.contest_id = ? AND s.user_id = ?
       ORDER BY s.id DESC`
    )
    .all(req.params.contestId, req.user.id));
  res.json({ submissions: rows });
}));

app.get('/api/contests/:contestId/leaderboard', asyncRoute(authMiddleware), asyncRoute(async (req, res) => {
  const rows = (await db
    .prepare(
      `SELECT u.id as user_id, u.name, u.avatar_initials,
              COUNT(DISTINCT CASE WHEN s.verdict = 'Accepted' THEN s.problem_id END) as solved_count,
              COALESCE(SUM(CASE WHEN s.id = (
                SELECT MIN(s2.id) FROM submissions s2
                WHERE s2.user_id = u.id AND s2.problem_id = s.problem_id AND s2.verdict = 'Accepted'
              ) THEN p.points ELSE 0 END), 0) as total_points,
              COALESCE(MIN(s.runtime_ms), 0) as best_runtime_ms
       FROM contest_registrations cr
       JOIN users u ON u.id = cr.user_id
       LEFT JOIN submissions s ON s.contest_id = cr.contest_id AND s.user_id = u.id
         AND EXISTS (SELECT 1 FROM problems active_problem WHERE active_problem.id = s.problem_id AND active_problem.code NOT LIKE 'archive:%')
       LEFT JOIN problems p ON p.id = s.problem_id
       WHERE cr.contest_id = ?
       GROUP BY u.id, u.name, u.avatar_initials
       ORDER BY total_points DESC, solved_count DESC, u.id ASC`
    )
    .all(req.params.contestId));

  res.json({ leaderboard: rows });
}));

// Serve built frontend in production (or when dist/ exists)
if (fs.existsSync(distDir)) {
  const sendIndex = (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.sendFile(path.join(distDir, 'index.html'));
  };
  app.get('/', sendIndex);
  app.use(
    express.static(distDir, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    sendIndex(req, res);
  });
}

app.use((error, _req, res, _next) => {
  console.error('Request failed:', error);
  res.status(500).json({ error: 'The service could not complete the request.' });
});

if (!process.env.NETLIFY && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`BMSCE LMS server running on http://localhost:${PORT}`);
  });
}

export default app;

