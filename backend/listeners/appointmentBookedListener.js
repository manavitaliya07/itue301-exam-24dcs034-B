const {
  APPOINTMENT_BOOKED_EVENT,
  appointmentEvents,
} = require('../events/appointmentEvents')

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

const sendSmsReminder = async (appointment) => {
  await wait(2000)

  const startedAt = new Date().toISOString()
  console.log(
    `[REMINDER] start at ${startedAt} for ${appointment.appointmentNo}`,
  )

  try {
    console.log(
      `[SMS reminder] simulated for ${appointment.doctorName} on ${appointment.date} at ${appointment.timeSlot}`,
    )
    console.log(
      `[REMINDER] done at ${new Date().toISOString()} for ${appointment.appointmentNo}`,
    )
  } catch (error) {
    console.error(
      `[REMINDER] failed at ${new Date().toISOString()} for ${appointment.appointmentNo}:`,
      error,
    )
  }
}

appointmentEvents.on(APPOINTMENT_BOOKED_EVENT, (appointment) => {
  sendSmsReminder(appointment).catch((error) => {
    console.error(
      `[REMINDER] listener error at ${new Date().toISOString()} for ${appointment.appointmentNo}:`,
      error,
    )
  })
})
