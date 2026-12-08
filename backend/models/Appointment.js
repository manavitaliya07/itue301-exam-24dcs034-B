const mongoose = require('mongoose')

const timeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: [true, 'Appointment number is required.'],
      unique: true,
      trim: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient is required.'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor is required.'],
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required.'],
    },
    timeSlot: {
      type: String,
      required: [true, 'Appointment time slot is required.'],
      enum: {
        values: timeSlots,
        message: 'Time slot must be a valid clinic appointment slot.',
      },
    },
    visitType: {
      type: String,
      enum: {
        values: ['in-person', 'video'],
        message: 'Visit type must be in-person or video.',
      },
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: [true, 'Appointment fee is required.'],
      min: [0, 'Appointment fee cannot be negative.'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
        message: 'Status must be a valid appointment status.',
      },
      default: 'booked',
    },
  },
  {
    timestamps: true,
  },
)

appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 })
appointmentSchema.index({ patientId: 1, date: -1 })

module.exports = mongoose.model('Appointment', appointmentSchema, 'Appointment')
