const Doctor = require('../models/Doctor')
const createHttpError = require('../utils/httpError')

const listDoctors = async (req, res) => {
  const doctors = await Doctor.find()
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })

  return res.status(200).json({ success: true, doctors })
}

const toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)

  if (!doctor) {
    throw createHttpError(404, 'Doctor not found.')
  }

  doctor.isAvailable = !doctor.isAvailable
  await doctor.save()

  return res.status(200).json({ success: true, doctor })
}

module.exports = { listDoctors, toggleAvailability }
