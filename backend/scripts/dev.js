const crypto = require('node:crypto')
const { startServer } = require('../server')

if (!process.env.MONGO_URI) {
  process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/medislot'
  console.warn('MONGO_URI is unset; using the local development database.')
}

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex')
  console.warn('JWT_SECRET is unset; using a temporary development secret. Tokens will expire when the server restarts.')
}

startServer().catch((error) => {
  console.error('Unable to start MediSlot API:', error.message)
  process.exit(1)
})
