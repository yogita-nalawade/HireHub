
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

import './Dashboard.css'

function JobSeekerDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('profiles/dashboard/')
        setDashboard(response.data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  if (loading) {
    return <div className="dashboard-loading">Loading Dashboard...</div>
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>
  }

  const statistics = [
    { title: 'Total Applications', value: dashboard.total_applications },
    { title: 'Applied', value: dashboard.applied },
    { title: 'Under Review', value: dashboard.under_review },
    { title: 'Shortlisted', value: dashboard.shortlisted },
    { title: 'Interviews', value: dashboard.interview_scheduled },
    { title: 'Selected', value: dashboard.selected },
    { title: 'Rejected', value: dashboard.rejected },
    { title: 'Withdrawn', value: dashboard.withdrawn },
  ]

  return (
    <div className="dashboard-page">

      <aside className="dashboard-sidebar">
        <h2 className="dashboard-logo">HireHub</h2>

        <nav>
          <Link to="/jobseeker-dashboard" className="active">
            Dashboard
          </Link>

          <Link to="/profile">My Profile</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/my-applications">My Applications</Link>
          <Link to="/my-interviews">My Interviews</Link>
        </nav>

        <Link to="/" className="dashboard-home">
          Back to Home
        </Link>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Job Seeker Dashboard</h1>
            <p>Welcome back, {user.username || 'Job Seeker'}!</p>
          </div>
        </header>

        <section className="dashboard-welcome">
          <h2>Build Your Career with HireHub!</h2>
          <p>
            Track your applications and stay updated with your
            recruitment journey.
          </p>
        </section>

        <section className="dashboard-stats">
          {statistics.map((item) => (
            <div className="stat-card" key={item.title}>
              <h3>{item.title}</h3>
              <strong>{item.value}</strong>
            </div>
          ))}
        </section>

        <section className="interviews-section">
          <div className="interviews-heading">
            <h2>Upcoming Interviews</h2>
            <span>
              {dashboard.upcoming_interviews_count} Upcoming
            </span>
          </div>

          {dashboard.upcoming_interviews.length === 0 ? (
            <div className="empty-interviews">
              <h3>No Upcoming Interviews</h3>
              <p>
                Your scheduled interviews will appear here.
              </p>
            </div>
          ) : (
            <div className="interview-list">
              {dashboard.upcoming_interviews.map((interview) => (
                <div className="interview-card" key={interview.id}>
                  <h3>{interview.job_title}</h3>

                  <p>{interview.company_name}</p>

                  <p>
                    Date: {interview.interview_date}
                  </p>

                  <p>
                    Time: {interview.interview_time}
                  </p>

                  <p>
                    Mode: {interview.interview_mode}
                  </p>

                  <span className="interview-status">
                    {interview.status}
                  </span>

                  {interview.meeting_link && (
                    <a
                      href={interview.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Join Interview
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  )
}

export default JobSeekerDashboard
