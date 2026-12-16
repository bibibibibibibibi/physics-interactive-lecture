import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { chmodSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'

export const now = () => new Date().toISOString()
export const ident = () => randomBytes(12).toString('hex')
const derive = promisify(scrypt)

export async function passwordHash(password) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + (await derive(password, salt, 64)).toString('hex')
}

export async function checkPassword(password, stored) {
  const [salt, encoded] = stored.split(':')
  return timingSafeEqual(Buffer.from(encoded, 'hex'), await derive(password, salt, 64))
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(file)
  if (file !== ':memory:') chmodSync(file, 0o600)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('teacher', 'student')), password TEXT NOT NULL,
      created_by TEXT REFERENCES users(id), temporary INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
      expires_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS classrooms (
      id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL REFERENCES users(id), name TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS semester_plans (
      class_id TEXT PRIMARY KEY REFERENCES classrooms(id) ON DELETE CASCADE,
      draft TEXT NOT NULL, published TEXT, revision TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS enrollments (
      class_id TEXT NOT NULL REFERENCES classrooms(id), user_id TEXT NOT NULL REFERENCES users(id),
      PRIMARY KEY(class_id, user_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classrooms(id),
      title TEXT NOT NULL, chapter TEXT NOT NULL, due_at TEXT, created_at TEXT NOT NULL,
      items TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS assignments_class ON assignments(class_id, created_at);
    CREATE TABLE IF NOT EXISTS custom_topics (
      id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classrooms(id),
      definition TEXT NOT NULL, created_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS custom_topics_class ON custom_topics(class_id, created_at);
    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY, assignment_id TEXT NOT NULL REFERENCES assignments(id),
      student_id TEXT NOT NULL REFERENCES users(id), answers TEXT NOT NULL,
      submitted_at TEXT NOT NULL, grade TEXT, UNIQUE(assignment_id, student_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS submission_attachments (
      id TEXT PRIMARY KEY, submission_id TEXT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
      item_id TEXT, name TEXT NOT NULL, mime TEXT NOT NULL, content BLOB NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS submission_attachments_receipt ON submission_attachments(submission_id);
    CREATE TABLE IF NOT EXISTS conversations (
      class_id TEXT NOT NULL REFERENCES classrooms(id), topic_id TEXT NOT NULL,
      student_id TEXT NOT NULL REFERENCES users(id), messages TEXT NOT NULL,
      signals TEXT NOT NULL, reflection TEXT, updated_at TEXT NOT NULL,
      version INTEGER NOT NULL, PRIMARY KEY(class_id, topic_id, student_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classrooms(id),
      chapter TEXT NOT NULL, text TEXT NOT NULL, created_at TEXT NOT NULL
    ) STRICT;
  `)
  transaction(db, () => {
    const columns = new Set(db.prepare('PRAGMA table_info(assignments)').all().map(column => column.name))
    if (!columns.has('lesson_id')) db.exec('ALTER TABLE assignments ADD COLUMN lesson_id TEXT')
    if (!columns.has('practice')) db.exec('ALTER TABLE assignments ADD COLUMN practice INTEGER NOT NULL DEFAULT 0')
    if (!columns.has('release_at')) db.exec('ALTER TABLE assignments ADD COLUMN release_at TEXT')
    if (!columns.has('allow_late')) db.exec('ALTER TABLE assignments ADD COLUMN allow_late INTEGER NOT NULL DEFAULT 0 CHECK (allow_late IN (0, 1))')
    if (!columns.has('late_until')) db.exec('ALTER TABLE assignments ADD COLUMN late_until TEXT')
    if (!columns.has('batch_number')) db.exec('ALTER TABLE assignments ADD COLUMN batch_number INTEGER CHECK (batch_number > 0)')
    const submissionColumns = new Set(db.prepare('PRAGMA table_info(submissions)').all().map(column => column.name))
    if (!submissionColumns.has('late')) db.exec('ALTER TABLE submissions ADD COLUMN late INTEGER NOT NULL DEFAULT 0 CHECK (late IN (0, 1))')
    db.exec(`
      CREATE INDEX IF NOT EXISTS assignments_lesson ON assignments(class_id, lesson_id, created_at);
      CREATE UNIQUE INDEX IF NOT EXISTS assignments_lesson_practice ON assignments(class_id, lesson_id) WHERE practice = 1;
      CREATE TABLE IF NOT EXISTS assignment_lessons (
        assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
        lesson_id TEXT NOT NULL, position INTEGER NOT NULL CHECK (position >= 0),
        PRIMARY KEY (assignment_id, lesson_id), UNIQUE (assignment_id, position)
      ) STRICT;
      CREATE INDEX IF NOT EXISTS assignment_lessons_lesson ON assignment_lessons(lesson_id, assignment_id);

      INSERT INTO assignment_lessons (assignment_id, lesson_id, position)
        SELECT a.id, a.lesson_id, 0 FROM assignments a
        WHERE a.lesson_id IS NOT NULL AND a.lesson_id <> ''
          AND NOT EXISTS (SELECT 1 FROM assignment_lessons members WHERE members.assignment_id = a.id);

      WITH existing_numbers AS (
        SELECT class_id, max(batch_number) AS last_number
        FROM assignments WHERE batch_number IS NOT NULL GROUP BY class_id
      ), pending AS MATERIALIZED (
        SELECT a.id, coalesce(n.last_number, 0) +
          row_number() OVER (PARTITION BY a.class_id ORDER BY a.created_at, a.rowid) AS batch_number
        FROM assignments a LEFT JOIN existing_numbers n ON n.class_id = a.class_id
        WHERE a.batch_number IS NULL AND a.practice = 0 AND a.lesson_id IS NOT NULL AND a.lesson_id <> ''
      )
      UPDATE assignments
        SET batch_number = (SELECT p.batch_number FROM pending p WHERE p.id = assignments.id)
        WHERE id IN (SELECT id FROM pending);

      CREATE UNIQUE INDEX IF NOT EXISTS assignments_class_batch ON assignments(class_id, batch_number)
        WHERE batch_number IS NOT NULL;
    `)
  })
  return db
}

export function transaction(db, operation) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = operation()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
