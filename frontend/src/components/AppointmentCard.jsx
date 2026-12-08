import { formatAppointmentDate } from '../utils/appointmentHelpers'

const statusLabels = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="field-kicker">APPOINTMENT</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
      </div>
      <div className="appointment-card-details">
        <div>
          <span className="detail-label">Doctor</span>
          <strong>{doctorName || 'Doctor'}</strong>
        </div>
        <div>
          <span className="detail-label">Date &amp; time</span>
          <strong>{formatAppointmentDate(date)} · {timeSlot}</strong>
        </div>
        <div>
          <span className="detail-label">Visit type</span>
          <strong>
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
            {visitType === 'video' ? 'Video consultation' : 'In-person'}
          </strong>
        </div>
        <div>
          <span className="detail-label">Fee</span>
          <strong>₹{Number(fee).toLocaleString('en-IN')}</strong>
        </div>
      </div>
      {status === 'booked' && onCancel && (
        <div className="appointment-card-actions">
          <button className="button button-outline button-small" onClick={onCancel} type="button">
            Cancel appointment
          </button>
        </div>
      )}
    </article>
  )
}

export default AppointmentCard
