export const appointmentTimeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]

const nextStatuses = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
}

export const calculateAppointmentFee = (consultationFee, visitType) => (
  visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee
)

export const filterAppointments = (appointments, status, visitType) => (
  appointments.filter((appointment) => (
    (status === 'all' || appointment.status === status) &&
    (visitType === 'all' || appointment.visitType === visitType)
  ))
)

export const formatAppointmentDate = (value) => {
  if (!value) return '—'
  const datePart = String(value).slice(0, 10)
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : 'Invalid date'
}

export const getNextAppointmentStatus = (status) => nextStatuses[status] || null
