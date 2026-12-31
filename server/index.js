import 'dotenv/config'
import http from 'http'
import express from 'express'
import cors from 'cors'
import { Server } from 'socket.io'
import { initDb, pool } from './db.js'
import { fetchOrgActivity } from './services/github.js'
import authRoutes, { verifyToken } from './routes/auth.js'

const app = express()
const httpServer = http.createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
})

const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use('/api/auth', authRoutes)

app.get('/', (req, res) => {
  res.json({
    name: 'ContriRadar API',
    endpoints: [
      '/api/health',
      '/api/github/:org',
      '/api/auth/register',
      '/api/auth/login',
    ],
  })
})

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ContriRadar API is running!',
  })
})

app.get('/api/github/:org', async (req, res) => {
  const { org } = req.params

  try {
    const activity = await fetchOrgActivity(org)
    res.json(activity)
  } catch (err) {
    console.error(err.message)
    res.status(502).json({
      error: 'Could not fetch GitHub activity for this organization.',
      details: err.message,
    })
  }
})

// Socket.io auth guard: only logged-in users with a valid JWT can enter
io.use((socket, next) => {
  const token = socket.handshake.auth?.token
  if (!token) {
    return next(new Error('Unauthorized'))
  }

  try {
    socket.user = verifyToken(token)
    return next()
  } catch {
    return next(new Error('Unauthorized'))
  }
})

io.on('connection', async (socket) => {
  io.emit('chat:online', io.engine.clientsCount)

  // Send the last 50 saved messages from PostgreSQL
  try {
    const history = await pool.query(
      `SELECT id, user_id, username, content, created_at
       FROM messages
       ORDER BY created_at DESC
       LIMIT 50`
    )
    socket.emit('chat:history', history.rows.reverse())
  } catch (err) {
    console.error('History load error:', err.message)
  }

  // Listen for a new message, save it to Postgres, broadcast to everyone
  socket.on('chat:send', async (rawContent) => {
    const content = String(rawContent || '').trim()
    if (!content || content.length > 500) return

    try {
      const saved = await pool.query(
        `INSERT INTO messages (user_id, username, content)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, username, content, created_at`,
        [socket.user.userId, socket.user.username, content]
      )
      io.emit('chat:new', saved.rows[0])
    } catch (err) {
      console.error('Message save error:', err.message)
    }
  })

  socket.on('disconnect', () => {
    io.emit('chat:online', io.engine.clientsCount)
  })
})

async function startServer() {
  try {
    await initDb()
    httpServer.listen(PORT, () => {
      console.log(`ContriRadar server running on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Failed to initialize database:', err.message)
    process.exit(1)
  }
}

startServer()