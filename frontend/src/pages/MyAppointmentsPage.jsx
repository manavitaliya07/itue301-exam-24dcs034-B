import { useEffect, useMemo, useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import api, { getApiErrorMessage } from '../services/api'
import { filterAppointments } from '../utils/appointmentHelpers'

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [visitTypeFilter, setVisitTypeFilter] = useState('all')
  const [cancellingId, setCancellingId] = useState('')

  useEffect(() => {
    let active = true
    api.get('/appointments/my')
      .then(({ data }) => {
        if (active) setAppointments(data.appointments)
      })
      .catch(() => {
        if (active) setError('Unable to load your appointments. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredAppointments = useMemo(
    () => filterAppointments(appointments, statusFilter, visitTypeFilter),
    [appointments, statusFilter, visitTypeFilter],
  )

  const cancelAppointment = async (appointment) => {
    setActionError('')
    setCancellingId(appointment._id)

    try {
      const { data } = await api.patch(`/appointments/${appointment._id}/cancel`)
      setAppointments((current) => current.map((item) => (
        item._id === appointment._id ? { ...item, status: data.appointment.status } : item
      )))
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Unable to cancel this appointment. Please try again.'))
    } finally {
      setCancellingId('')
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <p className="eyebrow">Your care, organized</p>
        <h1>My appointments</h1>
        <p>Review upcoming visits and keep your appointment details close.</p>
      </div>

      <div className="filter-bar panel">
        <label>
          Status
          <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
            <option value="all">All statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked in</option>
            <option value="in-consultation">In consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>
          Visit type
          <select onChange={(event) => setVisitTypeFilter(event.target.value)} value={visitTypeFilter}>
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {actionError && <div className="message message-error" role="alert">{actionError}</div>}
      {loading && <p className="state-message">Loading your appointments…</p>}
      {!loading && error && <div className="message message-error" role="alert">{error}</div>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">
          <span className="empty-mark">+</span>
          <h2>No appointments found</h2>
          <p>Try adjusting the filters or book a new appointment.</p>
        </div>
      )}
      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              appointmentNo={appointment.appointmentNo}
              date={appointment.date}
              doctorName={appointment.doctorId
                ? `${appointment.doctorId.name} · ${appointment.doctorId.specialization}`
                : 'Doctor unavailable'}
              fee={appointment.fee}
              key={appointment._id}
              onCancel={appointment.status === 'booked'
                ? () => cancelAppointment(appointment)
                : undefined}
              status={appointment.status}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
            />
          ))}
        </div>
      )}
      {cancellingId && <p className="state-message">Cancelling appointment…</p>}
    </section>
  )
}

export default MyAppointmentsPage
