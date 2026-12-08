require('dotenv').config()

const cors = require('cors')
const express = require('express')
const connectDB = require('./config/db')
const models = [
  require('./models/User'),
  require('./models/Doctor'),
  require('./models/Appointment'),
]
const requestLogger = require('./middleware/requestLogger')
const errorHandler = require('./middleware/errorHandler')
require('./listeners/appointmentBookedListener')
const authRoutes = require('./routes/authRoutes')
const doctorRoutes = require('./routes/doctorRoutes')
const appointmentRoutes = require('./routes/appointmentRoutes')
const createHttpError = require('./utils/httpError')

const app = express()
const port = process.env.PORT || 5000

app.use(requestLogger)
app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'MediSlot API is running' })
})

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/doctors', doctorRoutes)
app.use('/api/v1/appointments', appointmentRoutes)

app.use((req, res, next) => {
  next(createHttpError(404, `Route ${req.method} ${req.originalUrl} was not found.`))
})
app.use(errorHandler)

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required before starting the API.')
  }

  await connectDB()
  await Promise.all(models.map((model) => model.init()))

  return app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`)
  })
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start MediSlot API:', error.message)
    process.exit(1)
  })
}

module.exports = { app, startServer }
