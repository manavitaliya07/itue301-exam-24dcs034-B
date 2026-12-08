const EventEmitter = require('node:events')

const APPOINTMENT_BOOKED_EVENT = 'appointment-booked'

class MediSlotEventEmitter extends EventEmitter {
  emitAppointmentBooked(appointment) {
    try {
      return this.emit(APPOINTMENT_BOOKED_EVENT, appointment)
    } catch (error) {
      console.error(
        `[EventEmitter] appointment-booked listener failed at ${new Date().toISOString()}:`,
        error,
      )
      return false
    }
  }
}

const appointmentEvents = new MediSlotEventEmitter()

module.exports = { APPOINTMENT_BOOKED_EVENT, MediSlotEventEmitter, appointmentEvents }
