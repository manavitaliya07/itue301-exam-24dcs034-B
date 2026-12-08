const mongoose = require('mongoose')
const createHttpError = require('../utils/httpError')

const timeSlots = new Set([
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
])

const visitTypes = new Set(['in-person', 'video'])

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot } = req.body || {}
  const visitType = req.body && req.body.visitType ? req.body.visitType : 'in-person'
  const errors = []

  if (!mongoose.isValidObjectId(doctorId)) {
    errors.push('Doctor ID must be a valid MongoDB ObjectId.')
  }

  let normalizedDate
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('Date must be provided in YYYY-MM-DD format.')
  } else {
    const parsedDate = new Date(`${date}T00:00:00.000Z`)
    const validDate = !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === date
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)

    if (!validDate) {
      errors.push('Date must be a valid calendar date.')
    } else if (parsedDate < today) {
      errors.push('Appointment date cannot be in the past.')
    } else {
      normalizedDate = parsedDate
    }
  }

  if (!timeSlots.has(timeSlot)) {
    errors.push('Time slot must be one of the available clinic appointment slots.')
  }

  if (!visitTypes.has(visitType)) {
    errors.push('Visit type must be in-person or video.')
  }

  if (errors.length > 0) {
    return next(createHttpError(400, 'Appointment details are invalid.', errors))
  }

  req.validatedAppointment = {
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType,
  }

  return next()
}

module.exports = validateAppointment
