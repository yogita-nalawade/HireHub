
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation
} from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import JobSeekerDashboard from './pages/JobSeekerDashboard'
import Profile from './pages/Profile'
import Education from './pages/Education'
import Skills from './pages/Skills'
import WorkExperience from './pages/WorkExperience'
import Jobs from './pages/Jobs'
import MyApplications from './pages/MyApplications'
import MyInterviews from './pages/MyInterviews'
import AdminDashboard from './pages/AdminDashboard'
import AdminUserManagement from './pages/AdminUserManagement'
import AdminCompanyManagement from './pages/AdminCompanyManagement'
import AdminJobManagement from './pages/AdminJobManagement'
import RecruiterDashboard from './pages/RecruiterDashboard'
import CompanyManagement from './pages/CompanyManagement'
import JobManagement from './pages/JobManagement'
import RecruiterApplications from './pages/RecruiterApplications'
import InterviewManagement from './pages/InterviewManagement'

import './App.css'

// Common Back to Dashboard and Logout buttons
function DashboardNavigation() {
  const navigate = useNavigate()
  const location = useLocation()

  const path = location.pathname

  const dashboardRoutes = {
    // Job Seeker pages
    '/profile': '/jobseeker-dashboard',
    '/education': '/jobseeker-dashboard',
    '/skills': '/jobseeker-dashboard',
    '/work-experience': '/jobseeker-dashboard',
    '/jobs': '/jobseeker-dashboard',
    '/my-applications': '/jobseeker-dashboard',
    '/my-interviews': '/jobseeker-dashboard',

    // Admin pages
    '/admin-users': '/admin-dashboard',
    '/admin-companies': '/admin-dashboard',
    '/admin-jobs': '/admin-dashboard',

    // Recruiter pages
    '/company-management': '/recruiter-dashboard',
    '/job-management': '/recruiter-dashboard',
    '/recruiter-applications': '/recruiter-dashboard',
    '/interview-management': '/recruiter-dashboard',
  }

  const dashboardPages = [
    '/admin-dashboard',
    '/recruiter-dashboard',
    '/jobseeker-dashboard',
  ]

  const dashboardPath = dashboardRoutes[path]
  const isDashboard = dashboardPages.includes(path)

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')

    window.location.replace('/login')
  }

  if (!dashboardPath && !isDashboard) {
    return null
  }

  const buttonStyle = {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '15px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
      }}
    >
      {dashboardPath && (
        <button
          type="button"
          style={{
            ...buttonStyle,
            backgroundColor: '#1e3a8a',
            color: '#ffffff',
          }}
          onClick={() => navigate(dashboardPath)}
        >
          ← Back to Dashboard
        </button>
      )}

      {isDashboard && (
        <button
          type="button"
          style={{
            ...buttonStyle,
            backgroundColor: '#dc2626',
            color: '#ffffff',
          }}
          onClick={handleLogout}
        >
          Logout
        </button>
      )}
    </div>
  )
}

function Home() {
  const navigate = useNavigate()

  const openJobs = () => {
    navigate('/jobs')
  }

  const handleCardKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openJobs()
    }
  }

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">H</span>
          Hire<span>Hub</span>
        </a>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#jobs">Find Jobs</a>
          <a href="#companies">Companies</a>
          <a href="#about">About Us</a>
        </div>

        <div className="nav-actions">
          <button
            className="login-btn"
            onClick={() => navigate('/login')}
          >
            Login
          </button>

          <button
            className="register-btn"
            onClick={() => navigate('/register')}
          >
            Register
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="home-hero-section">
        <div className="home-hero-content">
          <div className="home-hero-tag">
            <span className="home-tag-dot"></span>
            YOUR CAREER STARTS HERE
          </div>

          <h1>
            Find a job that matches
            <span> your passion.</span>
          </h1>

          <p className="home-hero-description">
            Discover exciting career opportunities and connect with
            companies that match your skills and ambitions.
          </p>

          <div className="home-hero-search">
            <div className="home-search-field">
              <span className="home-search-icon">⌕</span>
              <input
                type="text"
                placeholder="Job title or keyword"
                aria-label="Job title or keyword"
              />
            </div>

            <div className="home-search-divider"></div>

            <div className="home-search-field">
              <span className="home-search-icon">⌖</span>
              <input
                type="text"
                placeholder="Location"
                aria-label="Location"
              />
            </div>

            <button onClick={openJobs}>
              Search Jobs <span>→</span>
            </button>
          </div>

          <p className="home-search-note">
            Explore opportunities and take the next step in your career.
          </p>

          <div className="home-dream-card">
            <div className="home-dream-icon">🚀</div>

            <div className="home-dream-text">
              <span className="home-dream-label">
                YOUR NEXT BIG OPPORTUNITY
              </span>
              <h2>Your Dream Job</h2>
              <p>Start your professional journey with HireHub.</p>
            </div>

            <div className="home-dream-arrow">↗</div>
          </div>
        </div>
      </section>

      {/* Popular Job Categories */}
      <section className="categories-section" id="jobs">
        <h2>Popular Job Categories</h2>
        <p>Explore opportunities across different industries.</p>

        <div className="category-grid">
          <div
            className="category-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Technology jobs"
          >
            💻
            <h3>Technology</h3>
          </div>

          <div
            className="category-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Business jobs"
          >
            📊
            <h3>Business</h3>
          </div>

          <div
            className="category-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Design jobs"
          >
            🎨
            <h3>Design</h3>
          </div>

          <div
            className="category-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Marketing jobs"
          >
            📢
            <h3>Marketing</h3>
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="featured-section" id="featured">
        <h2>Featured Opportunities</h2>
        <p>Find your next opportunity.</p>

        <div className="job-grid">
          <div
            className="job-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Python Developer jobs"
          >
            <h3>Python Developer</h3>
            <p>Software Development</p>
            <span>Full Time</span>
          </div>

          <div
            className="job-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Frontend Developer jobs"
          >
            <h3>Frontend Developer</h3>
            <p>Web Development</p>
            <span>Full Time</span>
          </div>

          <div
            className="job-card"
            onClick={openJobs}
            onKeyDown={handleCardKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Explore Java Developer jobs"
          >
            <h3>Java Developer</h3>
            <p>IT Services</p>
            <span>Internship</span>
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="featured-section" id="companies">
        <h2>For Companies</h2>
        <p>
          Find talented professionals and build your team with HireHub.
        </p>

        <div className="job-grid">
          <div className="job-card">
            <div className="job-icon">🏢</div>
            <h3>Create Company Profile</h3>
            <p>
              Showcase your company details, website and company logo.
            </p>
          </div>

          <div className="job-card">
            <div className="job-icon">📢</div>
            <h3>Post Job Opportunities</h3>
            <p>
              Publish job openings and connect with suitable candidates.
            </p>
          </div>

          <div className="job-card">
            <div className="job-icon">👥</div>
            <h3>Manage Applications</h3>
            <p>
              Review candidate profiles and manage recruitment progress.
            </p>
          </div>
        </div>

        <button
          className="register-btn"
          style={{ marginTop: '35px' }}
          onClick={() => navigate('/register')}
        >
          Join as a Recruiter
        </button>
      </section>

      {/* About Us */}
      <section className="cta-section" id="about">
        <h2>About HireHub</h2>
        <p>
          HireHub is a job portal designed to connect job seekers
          with recruiters and companies. Our platform makes it easier
          to discover opportunities, manage applications and simplify
          the recruitment process.
        </p>

        <button onClick={() => navigate('/register')}>
          Get Started
        </button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>HireHub</h2>
        <p>Connecting Talent With Opportunity.</p>
        <p>© 2026 HireHub. All Rights Reserved.</p>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <DashboardNavigation />

      <Routes>
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Job Seeker Pages */}
        <Route
          path="/jobseeker-dashboard"
          element={<JobSeekerDashboard />}
        />

        <Route path="/profile" element={<Profile />} />
        <Route path="/education" element={<Education />} />
        <Route path="/skills" element={<Skills />} />

        <Route
          path="/work-experience"
          element={<WorkExperience />}
        />

        <Route path="/jobs" element={<Jobs />} />

        <Route
          path="/my-applications"
          element={<MyApplications />}
        />

        <Route
          path="/my-interviews"
          element={<MyInterviews />}
        />

        {/* Admin Pages */}
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin-users"
          element={<AdminUserManagement />}
        />

        <Route
          path="/admin-companies"
          element={<AdminCompanyManagement />}
        />

        <Route
          path="/admin-jobs"
          element={<AdminJobManagement />}
        />

        {/* Recruiter Pages */}
        <Route
          path="/recruiter-dashboard"
          element={<RecruiterDashboard />}
        />

        <Route
          path="/company-management"
          element={<CompanyManagement />}
        />

        <Route
          path="/job-management"
          element={<JobManagement />}
        />

        <Route
          path="/recruiter-applications"
          element={<RecruiterApplications />}
        />

        <Route
          path="/interview-management"
          element={<InterviewManagement />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
