const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const createHttpError = require('../utils/httpError')

const getUserDetails = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  ...(user.doctorId ? { doctorId: user.doctorId } : {}),
})

const register = async (req, res) => {
  const { name, email, password, phone } = req.body || {}
  const missingFields = []

  if (typeof name !== 'string' || !name.trim()) missingFields.push('name')
  if (typeof email !== 'string' || !email.trim()) missingFields.push('email')
  if (typeof password !== 'string' || !password) missingFields.push('password')
  if (typeof phone !== 'string' || !phone.trim()) missingFields.push('phone')

  if (missingFields.length > 0) {
    throw createHttpError(400, 'Name, email, password, and phone are required.', missingFields)
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await User.create({
    name,
    email,
    password: passwordHash,
    phone,
    role: 'patient',
  })

  return res.status(201).json({
    success: true,
    message: 'Patient registered successfully.',
    user: getUserDetails(user),
  })
}

const login = async (req, res) => {
  const { email, password } = req.body || {}

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    throw createHttpError(400, 'Email and password are required.')
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  const passwordMatches = user && await bcrypt.compare(password, user.password)

  if (!passwordMatches) {
    throw createHttpError(401, 'Invalid email or password.')
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required to issue access tokens.')
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  )

  return res.status(200).json({
    success: true,
    token,
    user: getUserDetails(user),
  })
}

module.exports = { register, login }
