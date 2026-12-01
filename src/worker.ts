import { Hono } from 'hono'
import { D1Database } from 'hono/d1'

const app = new Hono()

// Health check endpoint
app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

// Serve static files from public directory
app.get('*', async (c) => {
  const url = new URL(c.req.url)
  const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
  
  try {
    const filePath = `./public/${path}`
    const content = await c.req.header('Range')
    // Try to serve the file
    return c.file(filePath)
  } catch (e) {
    return c.notFound()
  }
})

export default app
