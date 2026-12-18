import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createPostgresAdapter } from './postgres.js';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'data.sqlite');
const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NETLIFY_DB_URL;
export const isPostgres = Boolean(databaseUrl);
let database;
let postgresPool;
if (isPostgres) {
  pg.types.setTypeParser(20, (value) => Number(value));
  postgresPool = new pg.Pool({ connectionString: databaseUrl, max: 2, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 });
  database = createPostgresAdapter(postgresPool);
} else {
  if (process.env.NETLIFY || process.env.VERCEL) throw new Error('A persistent PostgreSQL database is required. Set DATABASE_URL or POSTGRES_URL.');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  database = new DatabaseSync(dbPath);
}
export const db = database;

export async function initializeDatabase(initialize) {
  if (!postgresPool) return initialize();
  const client = await postgresPool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [638201]);
    database.useClient(client);
    await initialize();
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    database.useClient(null);
    client.release();
  }
}

export async function initSchema() {
  await db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      xp INTEGER NOT NULL DEFAULT 0,
      level INTEGER NOT NULL DEFAULT 1,
      rank_title TEXT NOT NULL DEFAULT 'Apprentice',
      streak_days INTEGER NOT NULL DEFAULT 0,
      avatar_initials TEXT NOT NULL DEFAULT 'U',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      instructor_name TEXT NOT NULL,
      instructor_initials TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 100,
      lesson_count INTEGER NOT NULL DEFAULT 0,
      duration_minutes INTEGER NOT NULL DEFAULT 0,
      enrolled_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      course_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_progress',
      progress_pct INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      UNIQUE(user_id, course_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS course_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id TEXT NOT NULL,
      title TEXT NOT NULL,
      item_type TEXT NOT NULL DEFAULT 'lesson',
      duration_minutes INTEGER NOT NULL DEFAULT 15,
      points INTEGER NOT NULL DEFAULT 25,
      sort_order INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS course_item_completions (
      user_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES course_items(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      arena_title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      category TEXT NOT NULL,
      scoring_type TEXT NOT NULL DEFAULT 'ICPC',
      status TEXT NOT NULL DEFAULT 'live',
      access_type TEXT NOT NULL DEFAULT 'Course',
      is_proctored INTEGER NOT NULL DEFAULT 1,
      has_code_tag INTEGER NOT NULL DEFAULT 0,
      duration_seconds INTEGER NOT NULL DEFAULT 7200,
      participant_count INTEGER NOT NULL DEFAULT 0,
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      display_date TEXT NOT NULL,
      overview_text TEXT NOT NULL,
      requires_quiz INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS contest_quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contest_id TEXT NOT NULL,
      question_number INTEGER NOT NULL,
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'Hard',
      question_text TEXT NOT NULL,
      code_snippet TEXT,
      options_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT NOT NULL,
      UNIQUE(contest_id, question_number),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contest_quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contest_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      total_questions INTEGER NOT NULL DEFAULT 20,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(contest_id, user_id),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contest_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contest_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      started_at TEXT,
      ends_at TEXT,
      finished_at TEXT,
      tab_switches INTEGER NOT NULL DEFAULT 0,
      window_blurs INTEGER NOT NULL DEFAULT 0,
      paste_attempts INTEGER NOT NULL DEFAULT 0,
      fullscreen_exits INTEGER NOT NULL DEFAULT 0,
      integrity_score INTEGER NOT NULL DEFAULT 100,
      activity_log_json TEXT NOT NULL DEFAULT '[]',
      UNIQUE(contest_id, user_id),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contest_id TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'ALGORITHMIC',
      difficulty TEXT NOT NULL DEFAULT 'Easy',
      points INTEGER NOT NULL DEFAULT 100,
      time_limit_sec INTEGER NOT NULL DEFAULT 2,
      memory_limit_mb INTEGER NOT NULL DEFAULT 256,
      description TEXT NOT NULL,
      examples_json TEXT NOT NULL,
      constraints_json TEXT NOT NULL,
      starter_code_json TEXT NOT NULL,
      test_cases_json TEXT NOT NULL,
      format_json TEXT,
      UNIQUE(contest_id, code),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      contest_id TEXT NOT NULL,
      problem_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      source_code TEXT NOT NULL,
      verdict TEXT NOT NULL,
      passed_tests INTEGER NOT NULL DEFAULT 0,
      total_tests INTEGER NOT NULL DEFAULT 0,
      runtime_ms INTEGER NOT NULL DEFAULT 0,
      output_text TEXT NOT NULL DEFAULT '',
      submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS walkthrough_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      department TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe migration for existing database files.
  if (isPostgres) {
    await db.exec('ALTER TABLE contests ADD COLUMN IF NOT EXISTS requires_quiz INTEGER NOT NULL DEFAULT 0');
    await db.exec('ALTER TABLE problems ADD COLUMN IF NOT EXISTS format_json TEXT');
    return;
  }
  try {
    await db.exec('ALTER TABLE contests ADD COLUMN requires_quiz INTEGER NOT NULL DEFAULT 0');
  } catch {
    // column already exists
  }
  try {
    await db.exec('ALTER TABLE problems ADD COLUMN format_json TEXT');
  } catch {
    // column already exists
  }
}

