import { Hono } from 'hono'
import { D1Database } from 'hono/d1'

const app = new Hono()

// Health check endpoint
app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

// Serve the React app / SPA from public directory
app.get('/', (c) => {
  return c.file('./public/index.html')
})

// Serve other static assets
app.get('/assets/*', (c) => c.file('./public/$1'))

export default app
