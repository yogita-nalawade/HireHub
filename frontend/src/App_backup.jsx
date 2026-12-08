
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'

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

function Home() {
  const navigate = useNavigate()

  return (
    <div className="app">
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
          <button className="login-btn" onClick={() => navigate('/login')}>
            Login
          </button>

          <button className="register-btn" onClick={() => navigate('/register')}>
            Register
          </button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-tag">YOUR CAREER STARTS HERE</p>

          <h1>Find a job that matches your passion</h1>

          <p>
            Discover exciting career opportunities and connect with
            companies that match your skills and ambitions.
          </p>

          <div className="hero-search">
            <input placeholder="Job title or keyword" />
            <input placeholder="Location" />

            <button onClick={() => navigate('/jobs')}>
              Search Jobs
            </button>
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-card">
            <span>🚀</span>
            <h2>Your Dream Job</h2>
            <p>Start your professional journey with HireHub.</p>
          </div>
        </div>
      </section>

      <section className="categories-section" id="jobs">
        <h2>Popular Job Categories</h2>
        <p>Explore opportunities across different industries.</p>

        <div className="category-grid">
          <div className="category-card">
            💻
            <h3>Technology</h3>
          </div>

          <div className="category-card">
            📊
            <h3>Business</h3>
          </div>

          <div className="category-card">
            🎨
            <h3>Design</h3>
          </div>

          <div className="category-card">
            📢
            <h3>Marketing</h3>
          </div>
        </div>
      </section>

      <section className="featured-section" id="companies">
        <h2>Featured Opportunities</h2>
        <p>Find your next opportunity.</p>

        <div className="job-grid">
          <div className="job-card">
            <h3>Python Developer</h3>
            <p>Software Development</p>
            <span>Full Time</span>
          </div>

          <div className="job-card">
            <h3>Frontend Developer</h3>
            <p>Web Development</p>
            <span>Full Time</span>
          </div>

          <div className="job-card">
            <h3>Java Developer</h3>
            <p>IT Services</p>
            <span>Internship</span>
          </div>
        </div>
      </section>

      <section className="cta-section" id="about">
        <h2>Ready to build your future?</h2>
        <p>Create your account and explore exciting job opportunities.</p>

        <button onClick={() => navigate('/register')}>
          Get Started
        </button>
      </section>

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

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        {/* Admin User Management */}
        <Route
          path="/admin-users"
          element={<AdminUserManagement />}
        />

        {/* Admin Company Management */}
        <Route
          path="/admin-companies"
          element={<AdminCompanyManagement />}
        />

        {/* Admin Job Management */}
        <Route
          path="/admin-jobs"
          element={<AdminJobManagement />}
        />

        {/* Recruiter Dashboard */}
        <Route
          path="/recruiter-dashboard"
          element={<RecruiterDashboard />}
        />

        <Route
          path="/company-management"
          element={<CompanyManagement />}
        />

        {/* Recruiter Job Management */}
        <Route
          path="/job-management"
          element={<JobManagement />}
        />

        {/* Recruiter Application Management */}
        <Route
          path="/recruiter-applications"
          element={<RecruiterApplications />}
        />

        {/* Recruiter Interview Management */}
        <Route
          path="/interview-management"
          element={<InterviewManagement />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
