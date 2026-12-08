const specialties = [
  {
    number: '01',
    name: 'Cardiology',
    description: 'Heart health and preventive care',
    color: 'coral',
  },
  {
    number: '02',
    name: 'Dermatology',
    description: 'Care for skin, hair, and nails',
    color: 'blue',
  },
  {
    number: '03',
    name: 'Pediatrics',
    description: 'Thoughtful care for growing families',
    color: 'green',
  },
]

const steps = [
  {
    number: '01',
    title: 'Choose your care',
    description: 'Start with the specialty that best fits your needs.',
  },
  {
    number: '02',
    title: 'Find a convenient time',
    description: 'Explore appointment options that work with your day.',
  },
  {
    number: '03',
    title: 'Get ready for your visit',
    description: 'Keep your appointment details close and easy to find.',
  },
]

function Brand({ footer = false }) {
  return (
    <a className={`brand${footer ? ' brand-footer' : ''}`} href="#top">
      <span className="brand-mark" aria-hidden="true">+</span>
      <span>MediSlot</span>
    </a>
  )
}

function App() {
  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <Brand />
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#specialties">Specialties</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <a className="header-cta" href="#specialties">
          Explore care <span aria-hidden="true">→</span>
        </a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              A clearer way to plan your care
            </p>
            <h1>
              Make time for
              <br />
              <span>your health.</span>
            </h1>
            <p className="hero-description">
              Find the care you need and make your next clinic visit easier to
              plan. MediSlot brings your appointment journey into one simple
              place.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#specialties">
                Explore specialties <span aria-hidden="true">→</span>
              </a>
              <a className="text-link" href="#how-it-works">
                See how it works
              </a>
            </div>
            <div className="hero-note">
              <span className="note-icon" aria-hidden="true">+</span>
              <p>Thoughtful care starts with a plan that works for you.</p>
            </div>
          </div>

          <div className="hero-art" aria-label="Appointment planning preview">
            <div className="art-shape art-shape-large" />
            <div className="art-shape art-shape-small" />
            <div className="preview-card">
              <div className="preview-top">
                <span className="preview-icon" aria-hidden="true">+</span>
                <span className="preview-label">YOUR CARE, IN ONE PLACE</span>
                <span className="preview-menu" aria-hidden="true">•••</span>
              </div>
              <p className="preview-greeting">A little more peace of mind</p>
              <h2>Plan your next visit</h2>
              <p className="preview-description">
                A few simple steps can make getting care feel easier.
              </p>
              <div className="preview-divider" />
              <div className="preview-step">
                <span className="step-icon step-icon-coral" aria-hidden="true">01</span>
                <span>
                  <strong>Choose a specialty</strong>
                  <small>Start with the care you need</small>
                </span>
                <span className="step-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="preview-step">
                <span className="step-icon step-icon-blue" aria-hidden="true">02</span>
                <span>
                  <strong>Find a time</strong>
                  <small>Plan around your schedule</small>
                </span>
                <span className="step-arrow" aria-hidden="true">↗</span>
              </div>
              <div className="preview-footer">
                <span className="footer-check" aria-hidden="true">✓</span>
                Your visit, thoughtfully planned
              </div>
            </div>
            <div className="floating-note">
              <span className="floating-note-mark" aria-hidden="true">+</span>
              <span>
                <strong>Care made clearer</strong>
                <small>One step at a time</small>
              </span>
            </div>
          </div>
        </section>

        <section className="specialties section-wrap" id="specialties">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Explore your options</p>
              <h2>Care for what matters.</h2>
            </div>
            <p className="section-intro">
              Start with a specialty and take the next step toward the care you
              need.
            </p>
          </div>
          <div className="specialty-grid">
            {specialties.map((specialty) => (
              <article className="specialty-card" key={specialty.number}>
                <div className={`specialty-symbol ${specialty.color}`} aria-hidden="true">
                  {specialty.number}
                </div>
                <p className="card-kicker">SPECIALTY {specialty.number}</p>
                <h3>{specialty.name}</h3>
                <p className="specialty-description">{specialty.description}</p>
                <a className="card-link" href="#how-it-works">
                  Learn how to get started <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="how-it-works" id="how-it-works">
          <div className="section-wrap">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Simple by design</p>
                <h2>A smoother path to your visit.</h2>
              </div>
              <p className="section-intro">
                Small steps make it easier to focus on what matters: feeling
                your best.
              </p>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="journey-step" key={step.number}>
                  <span className="journey-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <Brand footer />
        <p>Making space for better care.</p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  )
}

export default App
