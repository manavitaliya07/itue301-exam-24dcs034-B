import { useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getApiErrorMessage } from '../services/api'

function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const { data } = await api.post('/auth/register', form)
      setSuccess(data.message || 'Registration successful. You can now log in.')
      setForm({ name: '', email: '', password: '', phone: '' })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to create your account. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Your care starts here</p>
        <h1>Create a patient account</h1>
        <p className="auth-intro">Register with your details to book and manage clinic visits.</p>
        {error && <div className="message message-error" role="alert">{error}</div>}
        {success && (
          <div className="message message-success" role="status">
            {success} <Link to="/login">Sign in</Link>
          </div>
        )}
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              autoComplete="name"
              name="name"
              onChange={handleChange}
              required
              value={form.name}
            />
          </label>
          <label>
            Email
            <input
              autoComplete="email"
              name="email"
              onChange={handleChange}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              name="password"
              onChange={handleChange}
              required
              type="password"
              value={form.password}
            />
          </label>
          <label>
            Phone number
            <input
              autoComplete="tel"
              inputMode="numeric"
              maxLength={10}
              minLength={10}
              name="phone"
              onChange={handleChange}
              pattern="[0-9]{10}"
              placeholder="10 digits"
              required
              value={form.phone}
            />
          </label>
          <button className="button button-primary form-submit" disabled={submitting} type="submit">
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  )
}

export default RegisterPage
