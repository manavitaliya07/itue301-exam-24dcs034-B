// Standalone runtime-validation coverage for appointment helpers.
import { describe, expect, it } from 'vitest'
import {
  appointmentTimeSlots,
  calculateAppointmentFee,
  filterAppointments,
  formatAppointmentDate,
  getNextAppointmentStatus,
} from './appointmentHelpers'

describe('appointment helpers', () => {
  it('uses the clinic time slots and calculates rounded video fees', () => {
    expect(appointmentTimeSlots).toEqual([
      '09:00',
      '09:30',
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '12:30',
    ])
    expect(calculateAppointmentFee(701, 'in-person')).toBe(701)
    expect(calculateAppointmentFee(701, 'video')).toBe(561)
  })

  it('applies status and visit type filters together', () => {
    const appointments = [
      { status: 'booked', visitType: 'video' },
      { status: 'booked', visitType: 'in-person' },
      { status: 'completed', visitType: 'video' },
    ]

    expect(filterAppointments(appointments, 'booked', 'video')).toEqual([appointments[0]])
  })

  it('formats UTC appointment dates without shifting the calendar day', () => {
    expect(formatAppointmentDate('2026-12-08T00:00:00.000Z')).toBe('08/12/2026')
  })

  it('returns only the next allowed doctor status', () => {
    expect(getNextAppointmentStatus('booked')).toBe('checked-in')
    expect(getNextAppointmentStatus('checked-in')).toBe('in-consultation')
    expect(getNextAppointmentStatus('in-consultation')).toBe('completed')
    expect(getNextAppointmentStatus('completed')).toBeNull()
    expect(getNextAppointmentStatus('cancelled')).toBeNull()
  })
})
