import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function Navbar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header app-header">
      <Link className="brand" to="/" aria-label="MediSlot home">
        <span className="brand-mark" aria-hidden="true">+</span>
        <span>MediSlot</span>
      </Link>

      <nav className="main-nav app-nav" aria-label="Main navigation">
        {role === 'patient' && (
          <>
            <NavLink to="/book">Book appointment</NavLink>
            <NavLink to="/appointments">My appointments</NavLink>
          </>
        )}
        {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
        {!user && (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Create account</NavLink>
          </>
        )}
      </nav>

      {user ? (
        <div className="nav-account">
          <span className="nav-user">{user.name}</span>
          <button className="button button-outline button-small" onClick={handleLogout} type="button">
            Log out
          </button>
        </div>
      ) : (
        <Link className="header-cta" to="/login">
          Sign in <span aria-hidden="true">→</span>
        </Link>
      )}
    </header>
  )
}

export default Navbar
