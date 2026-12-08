require('dotenv').config()

const mongoose = require('mongoose')
const connectDB = require('../config/db')
const Doctor = require('../models/Doctor')

const doctors = [
  {
    name: 'Dr. Asha Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Shah',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Isha Patel',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false,
  },
]

const seedDoctors = async () => {
  try {
    await connectDB()

    let insertedCount = 0

    for (const doctor of doctors) {
      const result = await Doctor.updateOne(
        { name: doctor.name },
        { $setOnInsert: doctor },
        { upsert: true, runValidators: true },
      )

      insertedCount += result.upsertedCount
    }

    console.log(
      `Doctor seed complete: ${insertedCount} inserted, ${doctors.length - insertedCount} already present.`,
    )
  } finally {
    await mongoose.disconnect()
  }
}

seedDoctors().catch((error) => {
  console.error('Doctor seeding failed:', error)
  process.exitCode = 1
})
