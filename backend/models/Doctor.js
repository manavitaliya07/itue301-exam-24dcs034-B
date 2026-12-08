const mongoose = require('mongoose')
const { invalidateDoctorsCache } = require('../config/cache')

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required.'],
      trim: true,
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required.'],
      min: [100, 'Consultation fee must be at least 100.'],
      max: [5000, 'Consultation fee cannot exceed 5000.'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

doctorSchema.post('save', invalidateDoctorsCache)
doctorSchema.post('updateOne', invalidateDoctorsCache)
doctorSchema.post('updateMany', invalidateDoctorsCache)
doctorSchema.post('findOneAndUpdate', invalidateDoctorsCache)
doctorSchema.post('replaceOne', invalidateDoctorsCache)

module.exports = mongoose.model('Doctor', doctorSchema, 'Doctor')
