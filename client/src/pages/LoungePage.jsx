import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function LoungePage() {
  const [token, setToken] = useState(() => localStorage.getItem('cr_token') || '')
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cr_user')
    return saved ? JSON.parse(saved) : null
  })

  // Auth form state
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  // Chat state
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [onlineCount, setOnlineCount] = useState(0)
  const [connected, setConnected] = useState(false)

  const socketRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!token) return

    const socket = io(API_BASE, { auth: { token } })
    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('chat:online', (count) => setOnlineCount(count))
    socket.on('chat:history', (history) => setMessages(history))
    socket.on('chat:new', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    socket.on('connect_error', (err) => {
      if (err.message === 'Unauthorized') {
        handleLogout()
      }
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [token])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleLogout() {
    localStorage.removeItem('cr_token')
    localStorage.removeItem('cr_user')
    setToken('')
    setUser(null)
    setMessages([])
    setConnected(false)
  }

  async function handleAuthSubmit(e) {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)

    try {
      const res = await fetch(`${API_BASE}/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.')
        return
      }

      localStorage.setItem('cr_token', data.token)
      localStorage.setItem('cr_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      setUsername('')
      setPassword('')
    } catch {
      setAuthError('Could not reach server. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  function handleSendMessage(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !socketRef.current) return

    socketRef.current.emit('chat:send', text)
    setDraft('')
  }

  if (!token || !user) {
    return (
      <main className="container">
        <section className="auth-card">
          <h1>Aspirants Lounge</h1>
          <p className="subtitle">
            One shared room for open-source beginners to ask questions, share
            tips, and help each other. <strong>No email, no phone number</strong>{' '}
            — just a username.
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={`filter-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login')
                setAuthError('')
              }}
            >
              Log in
            </button>
            <button
              type="button"
              className={`filter-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register')
                setAuthError('')
              }}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="auth-form">
            <label className="form-label">
              Username
              <input
                type="text"
                className="search-input"
                placeholder="e.g. open_source_dev"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>

            <label className="form-label">
              Password
              <input
                type="password"
                className="search-input"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {authError && <div className="state-box error-box">{authError}</div>}

            <button
              type="submit"
              className="cta-btn"
              disabled={authLoading}
            >
              {authLoading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Enter Lounge'
                  : 'Create & Enter Lounge'}
            </button>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="container">
      <section className="lounge-shell">
        <header className="lounge-header">
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Aspirants Lounge</h1>
            <div className="lounge-meta">
              <span className="live-pill">
                ● {connected ? `${onlineCount} online` : 'Connecting...'}
              </span>
              <span className="lounge-user">
                Signed in as <strong>@{user.username}</strong>
              </span>
            </div>
          </div>

          <button type="button" className="github-btn" onClick={handleLogout}>
            Log out
          </button>
        </header>

        <div className="messages-area">
          {messages.length === 0 ? (
            <p className="empty-chat">
              No messages yet. Say hello and start the conversation!
            </p>
          ) : (
            messages.map((msg) => {
              const isMine = msg.username === user.username
              return (
                <div
                  key={msg.id}
                  className={`msg-bubble ${isMine ? 'msg-mine' : 'msg-other'}`}
                >
                  <div className="msg-top">
                    <span className="msg-author">@{msg.username}</span>
                    <span className="msg-time">
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="msg-text">{msg.content}</p>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSendMessage} className="chat-form">
          <input
            type="text"
            className="search-input chat-input"
            placeholder="Share a tip or ask a question... (max 500 chars)"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
          />
          <button type="submit" className="cta-btn">
            Send
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoungePage