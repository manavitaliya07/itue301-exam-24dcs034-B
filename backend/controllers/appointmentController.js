const crypto = require('node:crypto')
const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')
const createHttpError = require('../utils/httpError')

const createAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.validatedAppointment
  const doctor = await Doctor.findById(doctorId)

  if (!doctor || !doctor.isAvailable) {
    throw createHttpError(400, 'Doctor does not exist or is unavailable.')
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $ne: 'cancelled' },
  })

  if (existingAppointment) {
    throw createHttpError(409, 'This appointment slot is already booked.')
  }

  const fee = visitType === 'video'
    ? Math.round(doctor.consultationFee * 0.8)
    : doctor.consultationFee
  const appointmentNo = `MS${Date.now()}${crypto.randomInt(100000, 1000000)}`

  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  })

  return res.status(201).json({
    success: true,
    appointmentNo: appointment.appointmentNo,
    appointment,
  })
}

const listMyAppointments = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, createdAt: -1 })
    .populate('doctorId', 'name specialization')

  return res.status(200).json({ success: true, appointments })
}

const cancelAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)

  if (!appointment) {
    throw createHttpError(404, 'Appointment not found.')
  }

  if (
    req.user.role !== 'patient' ||
    appointment.patientId.toString() !== req.user.id
  ) {
    throw createHttpError(403, 'You can only cancel your own appointments.')
  }

  if (appointment.status !== 'booked') {
    throw createHttpError(400, 'Only booked appointments can be cancelled.')
  }

  appointment.status = 'cancelled'
  await appointment.save()

  return res.status(200).json({ success: true, appointment })
}

const updateAppointmentStatus = async (req, res) => {
  const nextStatusByCurrentStatus = {
    booked: 'checked-in',
    'checked-in': 'in-consultation',
    'in-consultation': 'completed',
  }
  const appointment = await Appointment.findById(req.params.id)

  if (!appointment) {
    throw createHttpError(404, 'Appointment not found.')
  }

  if (nextStatusByCurrentStatus[appointment.status] !== req.body?.status) {
    throw createHttpError(400, 'Appointment status must move forward one step at a time.')
  }

  appointment.status = req.body.status
  await appointment.save()

  return res.status(200).json({ success: true, appointment })
}

module.exports = {
  createAppointment,
  listMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
}
