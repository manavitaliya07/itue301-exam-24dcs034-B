const express = require('express')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateAppointment = require('../middleware/validateAppointment')
const {
  createAppointment,
  listMyAppointments,
  listDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController')

const router = express.Router()

router.post('/', authGuard, authorize('patient'), validateAppointment, createAppointment)
router.get('/my', authGuard, authorize('patient'), listMyAppointments)
router.get('/doctor', authGuard, authorize('doctor'), listDoctorAppointments)
router.patch('/:id/cancel', authGuard, cancelAppointment)
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus)

module.exports = router
