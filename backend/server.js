require('dotenv').config()

const cors = require('cors')
const express = require('express')
const connectDB = require('./config/db')
const models = [
  require('./models/User'),
  require('./models/Doctor'),
  require('./models/Appointment'),
]

const app = express()
const port = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'MediSlot API is running' })
})

const startServer = async () => {
  await connectDB()
  await Promise.all(models.map((model) => model.init()))

  app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error('Unable to start MediSlot API:', error)
  process.exit(1)
})
