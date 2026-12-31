import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = express.Router()
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured in server environment.')
  }
  return process.env.JWT_SECRET
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id, username: user.username },
    getJwtSecret(),
    { expiresIn: '7d' }
  )
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret())
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const rawUsername = String(req.body?.username || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  if (!USERNAME_PATTERN.test(rawUsername)) {
    return res.status(400).json({
      error:
        'Username must be 3–20 characters (letters, numbers, or underscores only).',
    })
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: 'Password must be at least 6 characters long.',
    })
  }

  try {
    const existing = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [rawUsername]
    )

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username is already taken.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const result = await pool.query(
      `INSERT INTO users (username, password_hash)
       VALUES ($1, $2)
       RETURNING id, username`,
      [rawUsername, passwordHash]
    )

    const user = result.rows[0]
    const token = createToken(user)

    return res.status(201).json({ token, user })
  } catch (err) {
    console.error('Register error:', err.message)
    return res.status(500).json({ error: 'Could not create account.' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const rawUsername = String(req.body?.username || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  if (!rawUsername || !password) {
    return res.status(400).json({ error: 'Username and password are required.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, username, password_hash FROM users WHERE username = $1',
      [rawUsername]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password.' })
    }

    const user = result.rows[0]
    const valid = await bcrypt.compare(password, user.password_hash)

    if (!valid) {
      return res.status(401).json({ error: 'Invalid username or password.' })
    }

    const publicUser = { id: user.id, username: user.username }
    const token = createToken(publicUser)

    return res.json({ token, user: publicUser })
  } catch (err) {
    console.error('Login error:', err.message)
    return res.status(500).json({ error: 'Could not log in.' })
  }
})

export default router