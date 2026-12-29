import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fetchOrgActivity } from './services/github.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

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

app.listen(PORT, () => {
  console.log(`ContriRadar server running on http://localhost:${PORT}`)
})