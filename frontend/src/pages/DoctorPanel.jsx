import { useEffect, useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../context/useAuth'
import api, { getApiErrorMessage } from '../services/api'
import { getNextAppointmentStatus } from '../utils/appointmentHelpers'

const statusButtonText = {
  'checked-in': 'Check in',
  'in-consultation': 'Start consultation',
  completed: 'Complete visit',
}

function DoctorPanel() {
  const { user } = useAuth()
  const doctorId = user?.doctorId
  const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [panelLoading, setPanelLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingId, setUpdatingId] = useState('')
  const [availabilityUpdating, setAvailabilityUpdating] = useState(false)

  useEffect(() => {
    if (!doctorId) return undefined

    let active = true
    Promise.all([api.get('/doctors'), api.get('/appointments/doctor')])
      .then(([doctorResponse, appointmentResponse]) => {
        if (!active) return
        const linkedDoctor = doctorResponse.data.doctors.find((item) => item._id === doctorId)
        if (!linkedDoctor) {
          setError('Your linked doctor profile could not be found.')
          return
        }
        setDoctor(linkedDoctor)
        setAppointments(appointmentResponse.data.appointments)
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Unable to load the doctor panel. Please try again.'))
        }
      })
      .finally(() => {
        if (active) setPanelLoading(false)
      })

    return () => {
      active = false
    }
  }, [doctorId])

  const toggleAvailability = async () => {
    if (!doctor) return
    setActionError('')
    setAvailabilityUpdating(true)
    try {
      const { data } = await api.patch(`/doctors/${doctor._id}`)
      setDoctor(data.doctor)
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Unable to update availability. Please try again.'))
    } finally {
      setAvailabilityUpdating(false)
    }
  }

  const updateStatus = async (appointment) => {
    const status = getNextAppointmentStatus(appointment.status)
    if (!status) return
    setActionError('')
    setUpdatingId(appointment._id)
    try {
      const { data } = await api.patch(`/appointments/${appointment._id}/status`, { status })
      setAppointments((current) => current.map((item) => (
        item._id === appointment._id
          ? { ...item, status: data.appointment.status }
          : item
      )))
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Unable to update appointment status. Please try again.'))
    } finally {
      setUpdatingId('')
    }
  }

  const loading = Boolean(doctorId) && panelLoading
  const panelError = doctorId
    ? error
    : 'Your doctor account is not linked to a doctor profile. Contact the clinic administrator.'

  return (
    <section className="page-section">
      <div className="page-heading">
        <p className="eyebrow">Clinic workspace</p>
        <h1>Doctor panel</h1>
        <p>Review visits linked to your profile and update their progress.</p>
      </div>

      {doctor && (
        <div className="doctor-toolbar panel">
          <div>
            <p className="field-kicker">DOCTOR PROFILE</p>
            <h2>{doctor.name}</h2>
            <p>{doctor.specialization}</p>
          </div>
          <button
            className={`button ${doctor.isAvailable ? 'button-primary' : 'button-outline'}`}
            disabled={availabilityUpdating}
            onClick={toggleAvailability}
            type="button"
          >
            {availabilityUpdating
              ? 'Updating…'
              : doctor.isAvailable ? 'Available · turn off' : 'Unavailable · turn on'}
          </button>
        </div>
      )}

      {actionError && <div className="message message-error" role="alert">{actionError}</div>}
      {loading && <p className="state-message">Loading doctor appointments…</p>}
      {!loading && panelError && <div className="message message-error" role="alert">{panelError}</div>}
      {!loading && !panelError && appointments.length === 0 && (
        <div className="empty-state">
          <span className="empty-mark">+</span>
          <h2>No appointments yet</h2>
          <p>Appointments for your doctor profile will appear here.</p>
        </div>
      )}
      {!loading && !panelError && appointments.length > 0 && (
        <div className="appointment-list">
          {appointments.map((appointment) => (
            <div className="doctor-appointment" key={appointment._id}>
              <AppointmentCard
                appointmentNo={appointment.appointmentNo}
                date={appointment.date}
                doctorName={appointment.doctorId
                  ? `${appointment.doctorId.name} · ${appointment.doctorId.specialization}`
                  : doctor?.name}
                fee={appointment.fee}
                status={appointment.status}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
              />
              <div className="patient-summary">
                <span>Patient</span>
                <strong>{appointment.patientId?.name || 'Patient'}</strong>
                {appointment.patientId?.phone && <span>{appointment.patientId.phone}</span>}
              </div>
              {getNextAppointmentStatus(appointment.status) && (
                <button
                  className="button button-outline button-small"
                  disabled={updatingId === appointment._id}
                  onClick={() => updateStatus(appointment)}
                  type="button"
                >
                  {updatingId === appointment._id
                    ? 'Updating…'
                    : statusButtonText[getNextAppointmentStatus(appointment.status)]}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default DoctorPanel
