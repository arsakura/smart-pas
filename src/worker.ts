import { Hono } from 'hono'
import { D1Database } from 'hono/d1'

const app = new Hono()

const htmlPage = '<!DOCTYPE html><html lang=\"id\" data-theme=\"dark\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"><title>SMART PAS - Interactive Digital Assessment System</title><script src=\"https://cdn.tailwindcss.com\"></script><style>:root{--background:#0a0a0f;--foreground:#e8e8ec;--accent:#00d4aa;--border:#2a2a3a;--card:#14141f}body{font-family:system-ui,sans-serif;background:var(--background);color:var(--foreground);margin:0;padding:2rem}.container{max-width:1200px;margin:0 auto}.btn{padding:0.75rem 1.5rem;border-radius:6px;font-weight:500;cursor:pointer;border:none;margin:0.25rem}.btn-primary{background:var(--accent);color:#0a0a0f}.panel{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:2rem;margin:1.5rem 0}.timer{font-size:48px;font-weight:bold;color:var(--accent)}</style></head><body><div class=\"container\"><h1>SMART PAS</h1><p>Interactive Digital Assessment System</p><div class=\"panel\"><h2>Dashboard Guru</h2><p>Penilaian Akhir Semester Ganjil</p><button class=\"btn btn-primary\" onclick=\"alert(\'Ujian Dimulai!\')\">Mulai Ujian</button></div></div></body></html>'

app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

app.get('*', (c) => {
  return c.html(htmlPage)
})

export default app
