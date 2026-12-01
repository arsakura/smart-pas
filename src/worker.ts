import { Hono } from 'hono'
import { D1Database } from 'hono/d1'
import { Context } from 'hono/context'

const app = new Hono()

// Initialize D1 database tables
app.on('scheduled', async (c, next) => {
  const db: D1Database = c.env.DB
  await db.exec(`
    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      school_name TEXT,
      subject TEXT,
      grade TEXT,
      semester TEXT,
      teacher_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER,
      question_text TEXT,
      image_url TEXT,
      question_order INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    );
    CREATE TABLE IF NOT EXISTS exam_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      finished_at DATETIME,
      student_count INTEGER DEFAULT 0,
      FOREIGN KEY (exam_id) REFERENCES exams(id)
    )
  `)
  console.log('Database tables initialized')
})

// Health check
app.get('/', (c) => c.json({ message: 'SMART PAS API Running' }))

// Exam management
app.post('/api/exams', async (c) => {
  const db: D1Database = c.env.DB
  const body = await c.json()
  const result = await db.prepare(
    'INSERT INTO exams (name, school_name, subject, grade, semester, teacher_name) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(
    body.name,
    body.schoolName,
    body.subject,
    body.grade,
    body.semester,
    body.teacherName
  ).run()
  return c.json({ id: result.results.lastInsertRowid, ...body })
})

app.get('/api/exams', async (c) => {
  const db: D1Database = c.env.DB
  const result = await db.prepare('SELECT * FROM exams').all()
  return c.json(result)
})

// Question management
app.post('/api/questions', async (c) => {
  const db: D1Database = c.env.DB
  const body = await c.json()
  const result = await db.prepare(
    'INSERT INTO questions (exam_id, question_text, image_url, question_order) VALUES (?, ?, ?, ?)'
  ).bind(
    body.examId,
    body.questionText,
    body.imageUrl,
    body.questionOrder
  ).run()
  return c.json({ id: result.results.lastInsertRowid, ...body })
})

app.get('/api/exams/:examId/questions', async (c) => {
  const db: D1Database = c.env.DB
  const examId = c.req.param('examId')
  const result = await db.prepare(
    'SELECT * FROM questions WHERE exam_id = ? ORDER BY question_order'
  ).bind(examId).all()
  return c.json(result)
})

// Exam sessions
app.post('/api/sessions', async (c) => {
  const db: D1Database = c.env.DB
  const body = await c.json()
  const result = await db.prepare(
    'INSERT INTO exam_sessions (exam_id, student_count) VALUES (?, ?)'
  ).bind(body.examId, body.studentCount || 0).run()
  return c.json({ id: result.results.lastInsertRowid, ...body })
})

// Serve the React app for all other routes
app.all('*', async (c) => {
  return c.redirect('/')
})

export default app
