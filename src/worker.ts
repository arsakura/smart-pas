import { Hono } from 'hono'
import { D1Database } from 'hono/d1'
import { Context } from 'hono/context'

const app = new Hono()

// Health check endpoint
app.get('/', (c) => c.json({ message: 'SMART PAS API Running' }))

// Initialize D1 database tables on scheduled worker trigger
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

// Serve React app for all other routes (SPA routing)
app.all('/', async (c) => {
  // Return simple HTML that loads the React app
  const html = `
    <!DOCTYPE html>
    <html lang="id" data-theme="dark">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SMART PAS - Interactive Digital Assessment System</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <link href="https://unpkg.com/lucide-react@0.293.0/dist/lucide-web.js" rel="stylesheet">
      <style>
        :root {
          --background: #0a0a0f;
          --foreground: #e8e8ec;
          --muted-foreground: #71717a;
          --accent: #00d4aa;
          --border: #2a2a3a;
          --card: #14141f;
        }
        * {
          box-sizing: border-box;
        }
        body {
          font-family: system-ui, -apple-system, sans-serif;
          background: var(--background);
          color: var(--foreground);
          margin: 0;
          min-height: 100vh;
        }
        .container {
          max-width: 1920px;
          margin: 0 auto;
          padding: 2rem;
        }
        .btn {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          margin: 0.25rem;
        }
        .btn-primary {
          background: var(--accent);
          color: #0a0a0f;
        }
        .btn-secondary {
          background: transparent;
          color: var(--foreground);
          border: 1px solid var(--border);
        }
        .btn:hover {
          opacity: 0.9;
        }
        .panel {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 2rem;
          margin: 1.5rem 0;
        }
        .timer {
          font-size: 48px;
          font-weight: bold;
          color: var(--accent);
          margin: 1rem 0;
        }
        .fullscreen-btn {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 1000;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>SMART PAS</h1>
        <p>Interactive Digital Assessment System</p>
        <div class="panel">
          <h2>Welcome, Guru</h2>
          <p>Aplikasi Penilaian Akhir Semester Interaktif</p>
          
          <div style="margin: 2rem 0;">
            <button class="btn btn-primary" onclick="startExam()">Mulai Ujian</button>
            <button class="btn btn-secondary" onclick="showSettings()">Pengaturan</button>
          </div>
          
          <div id="examInfo" style="margin: 1rem 0; display: none;">
            <p>Mata Pelajaran: <span id="subject"></span></p>
            <p>Kelas: <span id="grade"></span></p>
            <p>Jumlah Soal: <span id="questionCount"></span></p>
          </div>
        </div>
        
        <div class="panel" style="display: none;" id="timerPanel">
          <div>Timer: <span class="timer" id="countdown">00:00</span></div>
          <button class="btn btn-primary" onclick="finishExam()">Selesai</button>
        </div>
        
        <div class="panel" style="display: none;" id="questionPanel">
          <h3>Soal <span id="questionNumber">1</span> dari <span id="totalQuestions">0</span></h3>
          <div id="questionContent"></div>
          <div style="margin-top: 2rem;">
            <button class="btn btn-secondary" onclick="nextQuestion()">Soal Selanjutnya</button>
          </div>
        </div>
      </div>

      <div class="fullscreen-btn">
        <button class="btn btn-primary" onclick="toggleFullscreen()">Layar Penuh</button>
      </div>

      <script>
        // Check if running on Cloudflare Workers
        const isWorkerd = navigator.userAgent.includes('workerd');
        
        // Initialize Lucide icons
        lucide.createIcons();
        
        // Exam state
        let currentExam = null;
        let currentQuestionIndex = 0;
        let timerInterval = null;
        let timeRemaining = 0;
        let isFullscreen = false;
        
        // Sample exam data - in production, fetch from API
        const sampleExams = [
          { id: 1, name: "Ujian Matematika", subject: "Matematika", grade: "X", semester: "Ganjil", questions: 20 }
        ];
        
        // Start exam
        function startExam() {
          // Show exam selection or use sample
          currentExam = sampleExams[0];
          document.getElementById('examInfo').style.display = 'block';
          document.getElementById('subject').textContent = currentExam.subject;
          document.getElementById('grade').textContent = currentExam.grade;
          document.getElementById('questionCount').textContent = currentExam.questions;
          
          startTimer(currentExam.questions * 60); // 60 detik per soal default
          showPanel('timerPanel');
          hidePanel('questionPanel');
        }
        
        // Start countdown timer
        function startTimer(totalSeconds) {
          timeRemaining = totalSeconds;
          updateTimerDisplay();
          
          if (timerInterval) {
            clearInterval(timerInterval);
          }
          
          timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            
            // Warning at 10, 5, 3 seconds
            if (timeRemaining <= 10 && timeRemaining > 0) {
              document.getElementById('countdown').style.color = '#f87171';
            }
            if (timeRemaining <= 5 && timeRemaining > 0) {
              document.getElementById('countdown').style.color = '#f97316';
            }
            if (timeRemaining <= 3 && timeRemaining > 0) {
              document.getElementById('countdown').style.color = '#ef4444';
              // Visual warning - flash red
              document.getElementById('countdown').style.textShadow = '0 0 10px #ef4444';
            }
            
            // Auto advance when time reaches 0
            if (timeRemaining <= 0) {
              clearInterval(timerInterval);
              nextQuestion();
            }
          }, 1000);
        }
        
        function updateTimerDisplay() {
          const minutes = Math.floor(timeRemaining / 60);
          const seconds = timeRemaining % 60;
          document.getElementById('countdown').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // Show/hide panels
        function showPanel(panelId) {
          document.getElementById('timerPanel').style.display = panelId === 'timerPanel' ? 'block' : 'none';
          document.getElementById('questionPanel').style.display = panelId === 'questionPanel' ? 'block' : 'none';
          document.getElementById('examInfo').style.display = panelId === 'examInfo' && !currentExam ? 'block' : panelId === 'examInfo' ? 'none' : 'block';
        }
        
        function hidePanel(panelId) {
          document.getElementById(panelId).style.display = 'none';
        }
        
        // Next question
        function nextQuestion() {
          currentQuestionIndex++;
          if (currentQuestionIndex >= currentExam.questions) {
            finishExam();
            return;
          }
          loadQuestion(currentQuestionIndex + 1);
        }
        
        // Load question (mock - in production fetch from API)
        function loadQuestion(number) {
          document.getElementById('questionNumber').textContent = number;
          const questionText = `Soal Nomor ${number}\n\nIni adalah soal contoh. Pada aplikasi lengkap, soal akan dimuat dari database SMART PAS dengan gambar, rumus, dan tabel yang sesuai dengan dokumen yang diunggah guru.";
          document.getElementById('questionContent').innerHTML = `
            <p><strong>Soal ${number}:</strong> ${questionText}</p>
            <p><strong>Waktu tersisa:</strong> <span class="timer" style="font-size: 24px; margin-left: 1rem;" id="qTimer">60</span> detik</p>
          `;
          
          // Start sub-timer for this question
          let qTime = 60;
          document.getElementById('qTimer').textContent = qTime;
          const qTimerInterval = setInterval(() => {
            qTime--;
            document.getElementById('qTimer').textContent = qTime;
            if (qTime <= 10) {
              document.getElementById('qTimer').style.color = '#ef4444';
            }
            if (qTime <= 0) {
              clearInterval(qTimerInterval);
              nextQuestion();
            }
          }, 1000);
        }
        
        // Finish exam
        function finishExam() {
          clearInterval(timerInterval);
          if (confirm('Apakah Anda ingin mengakhiri ujian sekarang?')) {
            alert('Ujian telah selesai. Terima kasih telah menggunakan SMART PAS.');
            showPanel('examInfo');
            hidePanel('timerPanel');
            hidePanel('questionPanel');
            currentQuestionIndex = 0;
          }
        }
        
        // Toggle fullscreen
        function toggleFullscreen() {
          if (!isFullscreen) {
            if (document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen();
              isFullscreen = true;
            }
          } else {
            if (document.exitFullscreen) {
              document.exitFullscreen();
              isFullscreen = false;
            }
          }
        }
      </script>
    </body>
    </html>
  `;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  })
})

export default app
