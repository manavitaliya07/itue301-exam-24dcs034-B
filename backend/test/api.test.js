const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const test = require('node:test')

const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const databaseName = `medislot_commit3_test_${crypto.randomBytes(8).toString('hex')}`
process.env.MONGO_URI = `mongodb://127.0.0.1:27017/${databaseName}`
process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex')
process.env.PORT = '0'

const { startServer } = require('../server')
const User = require('../models/User')
const Doctor = require('../models/Doctor')

const request = async (baseUrl, path, { method = 'GET', token, body } = {}) => {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  return {
    status: response.status,
    body: await response.json(),
  }
}

const futureDate = (daysAhead) => {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + daysAhead)
  return date.toISOString().slice(0, 10)
}

test('REST endpoints enforce authentication, ownership, and appointment workflows', async () => {
  let server

  try {
    server = await startServer()

    const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`
    const ownerPassword = crypto.randomBytes(18).toString('hex')
    const otherPassword = crypto.randomBytes(18).toString('hex')

    const registration = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Patient',
        email: 'PATIENT@EXAMPLE.TEST',
        password: ownerPassword,
        phone: '1234567890',
        role: 'admin',
      },
    })
    assert.equal(registration.status, 201)
    assert.equal(registration.body.user.role, 'patient')
    assert.equal(registration.body.user.email, 'patient@example.test')
    assert.equal(Object.hasOwn(registration.body.user, 'password'), false)

    const invalidRegistration = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: { name: 'Invalid Patient', email: 'invalid@example.test', password: 'x', phone: '123' },
    })
    assert.equal(invalidRegistration.status, 400)
    assert.ok(Array.isArray(invalidRegistration.body.errors))

    const duplicateRegistration = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate Patient',
        email: 'patient@example.test',
        password: ownerPassword,
        phone: '1234567890',
      },
    })
    assert.equal(duplicateRegistration.status, 409)

    const wrongPassword = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'patient@example.test', password: otherPassword },
    })
    assert.equal(wrongPassword.status, 401)

    const ownerLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'patient@example.test', password: ownerPassword },
    })
    assert.equal(ownerLogin.status, 200)
    assert.equal(Object.hasOwn(ownerLogin.body.user, 'password'), false)
    const ownerToken = ownerLogin.body.token
    const ownerClaims = jwt.decode(ownerToken)
    assert.equal(ownerClaims.role, 'patient')
    assert.equal(ownerClaims.exp - ownerClaims.iat, 3600)

    const otherRegistration = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Other Patient',
        email: 'other@example.test',
        password: otherPassword,
        phone: '0987654321',
      },
    })
    assert.equal(otherRegistration.status, 201)
    const otherLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'other@example.test', password: otherPassword },
    })
    assert.equal(otherLogin.status, 200)

    const [availableDoctor, unavailableDoctor] = await Doctor.create([
      {
        name: 'Dr. Available',
        specialization: 'Cardiology',
        consultationFee: 600,
        isAvailable: true,
      },
      {
        name: 'Dr. Unavailable',
        specialization: 'Dermatology',
        consultationFee: 700,
        isAvailable: false,
      },
      {
        name: 'Dr. Another',
        specialization: 'Pediatrics',
        consultationFee: 500,
        isAvailable: true,
      },
    ])

    const doctorPassword = crypto.randomBytes(18).toString('hex')
    await User.create({
      name: 'Test Doctor Account',
      email: 'doctor@example.test',
      password: await bcrypt.hash(doctorPassword, 10),
      phone: '1112223333',
      role: 'doctor',
      doctorId: availableDoctor._id,
    })
    const doctorLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { email: 'doctor@example.test', password: doctorPassword },
    })
    assert.equal(doctorLogin.status, 200)
    assert.equal(doctorLogin.body.user.doctorId, availableDoctor._id.toString())
    const doctorToken = doctorLogin.body.token

    const unlinkedDoctorPassword = crypto.randomBytes(18).toString('hex')
    const unlinkedDoctor = await User.create({
      name: 'Unlinked Doctor Account',
      email: 'unlinked-doctor@example.test',
      password: await bcrypt.hash(unlinkedDoctorPassword, 10),
      phone: '2223334444',
      role: 'doctor',
    })
    const unlinkedDoctorToken = jwt.sign(
      { id: unlinkedDoctor._id.toString(), role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    )
    const unlinkedAppointments = await request(baseUrl, '/appointments/doctor', {
      token: unlinkedDoctorToken,
    })
    assert.equal(unlinkedAppointments.status, 403)

    const anotherDoctorPassword = crypto.randomBytes(18).toString('hex')
    const anotherDoctorUser = await User.create({
      name: 'Another Doctor Account',
      email: 'another-doctor@example.test',
      password: await bcrypt.hash(anotherDoctorPassword, 10),
      phone: '3334445555',
      role: 'doctor',
      doctorId: unavailableDoctor._id,
    })
    const anotherDoctorToken = jwt.sign(
      { id: anotherDoctorUser._id.toString(), role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    )

    const doctorsResponse = await request(baseUrl, '/doctors')
    assert.equal(doctorsResponse.status, 200)
    assert.equal(doctorsResponse.body.doctors.length, 3)
    assert.deepEqual(
      Object.keys(doctorsResponse.body.doctors[0]).sort(),
      ['_id', 'consultationFee', 'isAvailable', 'name', 'specialization'].sort(),
    )

    const missingToken = await request(baseUrl, '/appointments/my')
    assert.equal(missingToken.status, 401)
    const invalidToken = await request(baseUrl, '/appointments/my', { token: 'not-a-valid-token' })
    assert.equal(invalidToken.status, 401)

    const patientDoctorUpdate = await request(baseUrl, `/doctors/${availableDoctor._id}`, {
      method: 'PATCH',
      token: ownerToken,
    })
    assert.equal(patientDoctorUpdate.status, 403)
    const missingDoctorToken = await request(baseUrl, `/doctors/${availableDoctor._id}`, {
      method: 'PATCH',
    })
    assert.equal(missingDoctorToken.status, 401)
    const invalidDoctorId = await request(baseUrl, '/doctors/not-an-object-id', {
      method: 'PATCH',
      token: doctorToken,
    })
    assert.equal(invalidDoctorId.status, 400)

    const unavailableUpdate = await request(baseUrl, `/doctors/${availableDoctor._id}`, {
      method: 'PATCH',
      token: doctorToken,
    })
    assert.equal(unavailableUpdate.status, 200)
    assert.equal(unavailableUpdate.body.doctor.isAvailable, false)

    const unavailableBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: futureDate(2),
        timeSlot: '09:00',
      },
    })
    assert.equal(unavailableBooking.status, 400)

    const availableUpdate = await request(baseUrl, `/doctors/${availableDoctor._id}`, {
      method: 'PATCH',
      token: doctorToken,
    })
    assert.equal(availableUpdate.body.doctor.isAvailable, true)

    const invalidAppointment = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: 'not-an-object-id',
        date: futureDate(2),
        timeSlot: '09:00',
      },
    })
    assert.equal(invalidAppointment.status, 400)

    const invalidSlot = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: futureDate(2),
        timeSlot: '13:00',
        visitType: 'phone',
      },
    })
    assert.equal(invalidSlot.status, 400)

    const pastAppointment = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: futureDate(-1),
        timeSlot: '09:00',
      },
    })
    assert.equal(pastAppointment.status, 400)

    const unavailableDoctorBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: unavailableDoctor._id,
        date: futureDate(2),
        timeSlot: '09:00',
      },
    })
    assert.equal(unavailableDoctorBooking.status, 400)

    const appointmentDate = futureDate(2)
    const inPersonBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: appointmentDate,
        timeSlot: '09:00',
        visitType: 'in-person',
        fee: 1,
      },
    })
    assert.equal(inPersonBooking.status, 201)
    assert.match(inPersonBooking.body.appointmentNo, /^MS\d{13,}\d{6}$/)
    assert.equal(inPersonBooking.body.appointment.fee, 600)
    assert.equal(inPersonBooking.body.appointment.date, `${appointmentDate}T00:00:00.000Z`)
    const appointmentId = inPersonBooking.body.appointment._id

    const duplicateBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: appointmentDate,
        timeSlot: '09:00',
      },
    })
    assert.equal(duplicateBooking.status, 409)

    const videoBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: appointmentDate,
        timeSlot: '09:30',
        visitType: 'video',
      },
    })
    assert.equal(videoBooking.status, 201)
    assert.equal(videoBooking.body.appointment.fee, 480)
    const videoAppointmentId = videoBooking.body.appointment._id

    const appointmentsList = await request(baseUrl, '/appointments/my', { token: ownerToken })
    assert.equal(appointmentsList.status, 200)
    assert.equal(appointmentsList.body.appointments.length, 2)
    assert.equal(appointmentsList.body.appointments[0].doctorId.name, 'Dr. Available')
    assert.equal(appointmentsList.body.appointments[0].doctorId.specialization, 'Cardiology')
    const doctorAppointments = await request(baseUrl, '/appointments/doctor', {
      token: doctorToken,
    })
    assert.equal(doctorAppointments.status, 200)
    assert.equal(doctorAppointments.body.appointments.length, 2)
    assert.equal(doctorAppointments.body.appointments[0].patientId.name, 'Test Patient')
    const anotherDoctorsAppointments = await request(baseUrl, '/appointments/doctor', {
      token: anotherDoctorToken,
    })
    assert.equal(anotherDoctorsAppointments.status, 200)
    assert.equal(anotherDoctorsAppointments.body.appointments.length, 0)
    const otherPatientAppointments = await request(baseUrl, '/appointments/my', {
      token: otherLogin.body.token,
    })
    assert.equal(otherPatientAppointments.status, 200)
    assert.equal(otherPatientAppointments.body.appointments.length, 0)

    const otherPatientCancellation = await request(
      baseUrl,
      `/appointments/${appointmentId}/cancel`,
      { method: 'PATCH', token: otherLogin.body.token },
    )
    assert.equal(otherPatientCancellation.status, 403)

    const ownerCancellation = await request(
      baseUrl,
      `/appointments/${appointmentId}/cancel`,
      { method: 'PATCH', token: ownerToken },
    )
    assert.equal(ownerCancellation.status, 200)
    assert.equal(ownerCancellation.body.appointment.status, 'cancelled')

    const repeatCancellation = await request(
      baseUrl,
      `/appointments/${appointmentId}/cancel`,
      { method: 'PATCH', token: ownerToken },
    )
    assert.equal(repeatCancellation.status, 400)

    const replacementBooking = await request(baseUrl, '/appointments', {
      method: 'POST',
      token: ownerToken,
      body: {
        doctorId: availableDoctor._id,
        date: appointmentDate,
        timeSlot: '09:00',
      },
    })
    assert.equal(replacementBooking.status, 201)

    const skippedStatus = await request(
      baseUrl,
      `/appointments/${videoAppointmentId}/status`,
      { method: 'PATCH', token: doctorToken, body: { status: 'completed' } },
    )
    assert.equal(skippedStatus.status, 400)
    const anotherDoctorStatusUpdate = await request(
      baseUrl,
      `/appointments/${videoAppointmentId}/status`,
      { method: 'PATCH', token: anotherDoctorToken, body: { status: 'checked-in' } },
    )
    assert.equal(anotherDoctorStatusUpdate.status, 403)

    for (const status of ['checked-in', 'in-consultation', 'completed']) {
      const progression = await request(
        baseUrl,
        `/appointments/${videoAppointmentId}/status`,
        { method: 'PATCH', token: doctorToken, body: { status } },
      )
      assert.equal(progression.status, 200)
      assert.equal(progression.body.appointment.status, status)
    }

    const backwardsStatus = await request(
      baseUrl,
      `/appointments/${videoAppointmentId}/status`,
      { method: 'PATCH', token: doctorToken, body: { status: 'checked-in' } },
    )
    assert.equal(backwardsStatus.status, 400)

    const patientStatusUpdate = await request(
      baseUrl,
      `/appointments/${replacementBooking.body.appointment._id}/status`,
      { method: 'PATCH', token: ownerToken, body: { status: 'checked-in' } },
    )
    assert.equal(patientStatusUpdate.status, 403)

    const missingRoute = await request(baseUrl, '/unknown')
    assert.equal(missingRoute.status, 404)
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase()
      await mongoose.disconnect()
    }
  }
})
