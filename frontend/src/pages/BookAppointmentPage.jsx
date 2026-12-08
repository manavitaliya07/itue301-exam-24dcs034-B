import { useEffect, useMemo, useState } from 'react'
import api, { getApiErrorMessage } from '../services/api'
import { appointmentTimeSlots, calculateAppointmentFee } from '../utils/appointmentHelpers'
const minimumBookingDate = new Date().toISOString().slice(0, 10)

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(true)
  const [doctorsError, setDoctorsError] = useState('')
  const [form, setForm] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    visitType: 'in-person',
  })
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')
  const [appointmentNo, setAppointmentNo] = useState('')

  useEffect(() => {
    let active = true
    api.get('/doctors')
      .then(({ data }) => {
        if (active) setDoctors(data.doctors.filter((doctor) => doctor.isAvailable))
      })
      .catch((requestError) => {
        if (active) setDoctorsError(getApiErrorMessage(requestError, 'Unable to load doctors. Please try again.'))
      })
      .finally(() => {
        if (active) setDoctorsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId)
  const payableFee = useMemo(() => {
    if (!selectedDoctor) return null
    return calculateAppointmentFee(selectedDoctor.consultationFee, form.visitType)
  }, [form.visitType, selectedDoctor])

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setAppointmentNo('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setAppointmentNo('')
    setBooking(true)

    try {
      const { data } = await api.post('/appointments', form)
      setAppointmentNo(data.appointmentNo)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to book this appointment. Please try again.'))
    } finally {
      setBooking(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <p className="eyebrow">Plan your visit</p>
        <h1>Book an appointment</h1>
        <p>Choose an available doctor and a time that works for you.</p>
      </div>
      <div className="booking-layout">
        <form className="panel form-stack" onSubmit={handleSubmit}>
          {error && <div className="message message-error" role="alert">{error}</div>}
          {appointmentNo && (
            <div className="message message-success" role="status">
              Appointment booked. Your appointment number is <strong>{appointmentNo}</strong>.
            </div>
          )}
          {doctorsError && <div className="message message-error" role="alert">{doctorsError}</div>}
          <label>
            Doctor
            <select
              disabled={doctorsLoading || doctors.length === 0}
              name="doctorId"
              onChange={handleChange}
              required
              value={form.doctorId}
            >
              <option value="">{doctorsLoading ? 'Loading doctors…' : 'Select a doctor'}</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} — {doctor.specialization}
                </option>
              ))}
            </select>
          </label>
          {selectedDoctor && (
            <div className="fee-summary">
              <span>Consultation fee</span>
              <strong>₹{selectedDoctor.consultationFee.toLocaleString('en-IN')}</strong>
            </div>
          )}
          <label>
            Date
            <input
              min={minimumBookingDate}
              name="date"
              onChange={handleChange}
              required
              type="date"
              value={form.date}
            />
          </label>
          <label>
            Time slot
            <select name="timeSlot" onChange={handleChange} required value={form.timeSlot}>
              <option value="">Select a time</option>
              {appointmentTimeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
          <fieldset className="visit-fieldset">
            <legend>Visit type</legend>
            <label className="radio-option">
              <input
                checked={form.visitType === 'in-person'}
                name="visitType"
                onChange={handleChange}
                type="radio"
                value="in-person"
              />
              In-person
            </label>
            <label className="radio-option">
              <input
                checked={form.visitType === 'video'}
                name="visitType"
                onChange={handleChange}
                type="radio"
                value="video"
              />
              Video
            </label>
          </fieldset>
          {payableFee !== null && (
            <div className="payable-summary">
              <span>Estimated payable fee</span>
              <strong>₹{payableFee.toLocaleString('en-IN')}</strong>
              <small>Final fee is confirmed by the clinic.</small>
            </div>
          )}
          <button
            className="button button-primary form-submit"
            disabled={booking || doctorsLoading || doctors.length === 0}
            type="submit"
          >
            {booking ? 'Booking…' : 'Confirm appointment'}
          </button>
        </form>
        <aside className="booking-aside">
          <span className="aside-mark" aria-hidden="true">+</span>
          <h2>A little planning goes a long way.</h2>
          <p>Choose a visit type, select an available slot, and keep your appointment number for reference.</p>
          {selectedDoctor && <p className="aside-specialty">Selected: {selectedDoctor.specialization}</p>}
        </aside>
      </div>
    </section>
  )
}

export default BookAppointmentPage
