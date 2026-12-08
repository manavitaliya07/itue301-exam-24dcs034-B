import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/useAuth'
import BookAppointmentPage from './pages/BookAppointmentPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import RegisterPage from './pages/RegisterPage'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))

function App() {
  const { role } = useAuth()

  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-content">
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route element={<LoginPage />} path="/login" />
          <Route element={<RegisterPage />} path="/register" />

          <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
            <Route element={<BookAppointmentPage />} path="/book" />
            <Route element={<MyAppointmentsPage />} path="/appointments" />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
            <Route
              element={(
                <Suspense fallback={<p className="state-message">Loading doctor panel…</p>}>
                  <DoctorPanel />
                </Suspense>
              )}
              path="/doctor"
            />
          </Route>

          <Route element={<Navigate replace to={role === 'patient' ? '/book' : '/'} />} path="*" />
        </Routes>
      </div>
      <footer className="app-footer">
        <span>MediSlot Clinic Appointment Booking System</span>
        <span>Making space for better care.</span>
      </footer>
    </div>
  )
}

export default App
