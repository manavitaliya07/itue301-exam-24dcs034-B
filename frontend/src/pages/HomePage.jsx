import { Link } from 'react-router-dom'

const specialties = [
  { number: '01', name: 'Cardiology', description: 'Heart health and preventive care', color: 'coral' },
  { number: '02', name: 'Dermatology', description: 'Care for skin, hair, and nails', color: 'blue' },
  { number: '03', name: 'Pediatrics', description: 'Thoughtful care for growing families', color: 'green' },
]

function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" />A clearer way to plan your care</p>
          <h1>Make time for<br /><span>your health.</span></h1>
          <p className="hero-description">
            Find the care you need and make your next clinic visit easier to plan.
            MediSlot brings your appointment journey into one simple place.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/register">Get started <span>→</span></Link>
            <Link className="text-link" to="/login">Already have an account?</Link>
          </div>
          <div className="hero-note">
            <span className="note-icon">+</span>
            <p>Thoughtful care starts with a plan that works for you.</p>
          </div>
        </div>
        <div className="hero-art" aria-label="Appointment planning preview">
          <div className="art-shape art-shape-large" />
          <div className="art-shape art-shape-small" />
          <div className="preview-card">
            <div className="preview-top">
              <span className="preview-icon">+</span>
              <span className="preview-label">YOUR CARE, IN ONE PLACE</span>
              <span className="preview-menu">•••</span>
            </div>
            <p className="preview-greeting">A little more peace of mind</p>
            <h2>Plan your next visit</h2>
            <p className="preview-description">A few simple steps can make getting care feel easier.</p>
            <div className="preview-divider" />
            <div className="preview-step">
              <span className="step-icon step-icon-coral">01</span>
              <span><strong>Choose a specialty</strong><small>Start with the care you need</small></span>
              <span className="step-arrow">↗</span>
            </div>
            <div className="preview-step">
              <span className="step-icon step-icon-blue">02</span>
              <span><strong>Find a time</strong><small>Plan around your schedule</small></span>
              <span className="step-arrow">↗</span>
            </div>
            <div className="preview-footer"><span className="footer-check">✓</span>Your visit, thoughtfully planned</div>
          </div>
          <div className="floating-note">
            <span className="floating-note-mark">+</span>
            <span><strong>Care made clearer</strong><small>One step at a time</small></span>
          </div>
        </div>
      </section>

      <section className="specialties section-wrap" id="specialties">
        <div className="section-heading">
          <div><p className="eyebrow">Explore your options</p><h2>Care for what matters.</h2></div>
          <p className="section-intro">Start with a specialty and take the next step toward the care you need.</p>
        </div>
        <div className="specialty-grid">
          {specialties.map((specialty) => (
            <article className="specialty-card" key={specialty.number}>
              <div className={`specialty-symbol ${specialty.color}`}>{specialty.number}</div>
              <p className="card-kicker">SPECIALTY {specialty.number}</p>
              <h3>{specialty.name}</h3>
              <p className="specialty-description">{specialty.description}</p>
              <Link className="card-link" to="/register">Get started <span>→</span></Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default HomePage
