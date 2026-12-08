const mongoose = require('mongoose')
const Doctor = require('../models/Doctor')
const User = require('../models/User')
const { cache, DOCTORS_CACHE_KEY } = require('../config/cache')
const createHttpError = require('../utils/httpError')

const listDoctors = async (req, res) => {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY)
  if (cachedDoctors !== undefined) {
    res.set('X-Cache', 'HIT')
    return res.status(200).json({ success: true, doctors: cachedDoctors })
  }

  const doctors = await Doctor.find()
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })
    .lean()

  cache.set(DOCTORS_CACHE_KEY, doctors)
  res.set('X-Cache', 'MISS')
  return res.status(200).json({ success: true, doctors })
}

const toggleAvailability = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw createHttpError(400, 'Doctor ID must be a valid MongoDB ObjectId.')
  }

  const user = await User.findById(req.user.id).select('doctorId')

  if (!user || !user.doctorId || user.doctorId.toString() !== req.params.id) {
    throw createHttpError(403, 'Your account is not linked to this doctor profile.')
  }

  const doctor = await Doctor.findById(req.params.id)

  if (!doctor) {
    throw createHttpError(404, 'Doctor not found.')
  }

  doctor.isAvailable = !doctor.isAvailable
  await doctor.save()

  return res.status(200).json({ success: true, doctor })
}

module.exports = { listDoctors, toggleAvailability }
