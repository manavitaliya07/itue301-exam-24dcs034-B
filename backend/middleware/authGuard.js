const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')

const authGuard = (req, res, next) => {
  const authorization = req.get('Authorization')
  const bearerMatch = authorization && authorization.match(/^Bearer\s+(\S+)$/i)

  if (!bearerMatch) {
    return res.status(401).json({
      success: false,
      message: 'A valid Bearer token is required.',
    })
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is required to verify access tokens.'))
  }

  try {
    const payload = jwt.verify(bearerMatch[1], process.env.JWT_SECRET)

    if (
      typeof payload === 'string' ||
      !payload.id ||
      !mongoose.isValidObjectId(payload.id) ||
      !['patient', 'doctor', 'admin'].includes(payload.role)
    ) {
      return res.status(401).json({
        success: false,
        message: 'The access token is invalid or expired.',
      })
    }

    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'The access token is invalid or expired.',
    })
  }
}

module.exports = authGuard
