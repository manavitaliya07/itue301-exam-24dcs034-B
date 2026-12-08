const mongoose = require('mongoose')

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode = error.statusCode || 500
  let message = error.statusCode
    ? error.message
    : 'An unexpected server error occurred.'
  let errors

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400
    message = 'Validation failed.'
    errors = Object.values(error.errors).map((validationError) => validationError.message)
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'A record with this value already exists.'
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400
    message = `Invalid value for ${error.path}.`
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
  } else if (statusCode >= 500) {
    statusCode = 500
    message = 'An unexpected server error occurred.'
    console.error('Request failed:', error.message)
  }

  const response = { success: false, message }
  if (errors || error.errors) {
    response.errors = errors || error.errors
  }

  return res.status(statusCode).json(response)
}

module.exports = errorHandler
