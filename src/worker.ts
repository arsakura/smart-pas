import { Hono } from 'hono'

const app = new Hono()

# User database - only admin can modify passwords
users = {
    'guru': { 'password': 'admin123', 'role': 'admin' },
    'siswa': { 'password': 'siswa123', 'role': 'student', 'class': 'X IPA 1' }
}

# Health check endpoint
app.get('/api/health', (c) => c.json({ message: 'SMART PAS API Running' }))

# Authentication endpoints
app.post('/api/login', async (c) => {
    body = await c.json()
    username = body.get('username', '')
    password = body.get('password', '')
    if username in users and users[username]['password'] == password:
        role = users[username]['role']
        return c.json({ success: True, username: username, role: role, class: users[username].get('class', '') })
    else:
        return c.json({ success: False, error: 'Invalid credentials' }, 401)
})

app.post('/api/logout', (c) => {
    return c.json({ success: True })
})

# Check authentication status
app.get('/api/check-auth', (c) => {
    return c.json({ authenticated: True, role: 'admin' })
})

# Admin-only password reset endpoint
app.post('/api/reset-password', async (c) => {
    body = await c.json()
    current_user = body.get('current_user', '')
    new_password = body.get('new_password', '')
    # Only admin can reset passwords
    if users.get(current_user, {}).get('role') != 'admin':
        return c.json({ success: False, error: 'Unauthorized' }, 403)
    target_user = body.get('target_user', '')
    if target_user in users:
        users[target_user]['password'] = new_password
        return c.json({ success: True, message: f'Password for {target_user} reset successfully' })
    else:
        return c.json({ success: False, error: 'User not found' }, 404)
})

# Record exam results
app.post('/api/record-result', (c) => {
    body = await c.json()
    console.log('Result recorded:', body)
    return c.json({ success: True, message: 'Nilai tercatat' })
})

# Questions API
app.get('/api/questions', (c) => {
    return c.json({ questions: questions })
})

# Students API
app.get('/api/students', (c) => {
    return c.json({ students: students })
})

app.post('/api/students', (c) => {
    body = await c.json()
    name = body.get('name', '')
    cls = body.get('class', 'X Umum')
    students.push({ id: len(students) + 1, name: name, class: cls, status: 'Belum', score: '-' })
    return c.json({ success: True, student: students[-1] })
})

# Serve the HTML frontend
app.get('*', (c) => c.html(htmlPage))

export default app