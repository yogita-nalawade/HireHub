
import { useEffect, useState } from 'react'
import api from '../api'
import './AdminDashboard.css'

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/users/dashboard/')
      setDashboard(response.data)
    } catch (err) {
      console.error('Admin dashboard error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load dashboard statistics. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const statistics = dashboard
    ? [
        {
          title: 'Total Users',
          value: dashboard.total_users,
          icon: '👥',
          description: 'Registered platform users',
          color: 'blue',
        },
        {
          title: 'Job Seekers',
          value: dashboard.total_job_seekers,
          icon: '👨‍💻',
          description: 'Registered candidates',
          color: 'purple',
        },
        {
          title: 'Recruiters',
          value: dashboard.total_recruiters,
          icon: '🏢',
          description: 'Recruiter accounts',
          color: 'orange',
        },
        {
          title: 'Total Companies',
          value: dashboard.total_companies,
          icon: '🏬',
          description: 'Registered companies',
          color: 'green',
        },
        {
          title: 'Total Jobs',
          value: dashboard.total_jobs,
          icon: '💼',
          description: 'All posted jobs',
          color: 'blue',
        },
        {
          title: 'Applications',
          value: dashboard.total_applications,
          icon: '📄',
          description: 'Received applications',
          color: 'purple',
        },
        {
          title: 'Interviews',
          value: dashboard.total_interviews,
          icon: '📅',
          description: 'Scheduled interviews',
          color: 'orange',
        },
      ]
    : []

  if (loading) {
    return (
      <div className="admin-dashboard-page">
        <div className="admin-dashboard-message">
          Loading Admin Dashboard...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-dashboard-page">
        <div className="admin-dashboard-error">
          <h2>Dashboard Error</h2>
          <p>{error}</p>
          <button onClick={fetchDashboard}>Try Again</button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-dashboard-tag">ADMINISTRATOR WORKSPACE</p>
          <h1>Admin Dashboard</h1>
          <p>Monitor and manage the HireHub recruitment platform.</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="admin-refresh-btn"
            onClick={() => window.location.href = '/admin-users'}
          >
            User Management
          </button>

          <button
            className="admin-refresh-btn"
            onClick={() => window.location.href = '/admin-companies'}
          >
            Company Management
          </button>

          <button
            className="admin-refresh-btn"
            onClick={() => window.location.href = '/admin-jobs'}
          >
            Job Management
          </button>

          <button
            className="admin-refresh-btn"
            onClick={fetchDashboard}
            disabled={loading}
          >
            ↻ Refresh Dashboard
          </button>
        </div>
      </header>

      <section className="admin-welcome-card">
        <div>
          <span>Welcome, Administrator!</span>
          <h2>Platform Overview</h2>
          <p>
            Track users, companies, job postings, applications and interviews
            from one place.
          </p>
        </div>
        <div className="admin-welcome-icon">📊</div>
      </section>

      <section className="admin-stats-section">
        <div className="admin-section-heading">
          <div>
            <h2>Platform Statistics</h2>
            <p>Current platform activity and records.</p>
          </div>
        </div>

        <div className="admin-stats-grid">
          {statistics.map((item) => (
            <div
              className={`admin-stat-card ${item.color}`}
              key={item.title}
            >
              <div className="admin-stat-top">
                <div className="admin-stat-icon">{item.icon}</div>
                <span>{item.title}</span>
              </div>

              <h3>{item.value ?? 0}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-details-grid">
        <div className="admin-detail-card">
          <div className="admin-detail-heading">
            <h2>User Overview</h2>
            <span>Accounts</span>
          </div>

          <div className="admin-overview-row">
            <span>Active Users</span>
            <strong className="admin-success">
              {dashboard.active_users}
            </strong>
          </div>

          <div className="admin-overview-row">
            <span>Inactive Users</span>
            <strong className="admin-danger">
              {dashboard.inactive_users}
            </strong>
          </div>

          <div className="admin-overview-row">
            <span>Total Job Seekers</span>
            <strong>{dashboard.total_job_seekers}</strong>
          </div>

          <div className="admin-overview-row">
            <span>Total Recruiters</span>
            <strong>{dashboard.total_recruiters}</strong>
          </div>
        </div>

        <div className="admin-detail-card">
          <div className="admin-detail-heading">
            <h2>Job Approval Overview</h2>
            <span>Job Postings</span>
          </div>

          <div className="admin-overview-row">
            <span>Pending Approval</span>
            <strong className="admin-warning">
              {dashboard.pending_approval_jobs}
            </strong>
          </div>

          <div className="admin-overview-row">
            <span>Approved Jobs</span>
            <strong className="admin-success">
              {dashboard.approved_jobs}
            </strong>
          </div>

          <div className="admin-overview-row">
            <span>Rejected Jobs</span>
            <strong className="admin-danger">
              {dashboard.rejected_jobs}
            </strong>
          </div>

          <div className="admin-overview-row">
            <span>Total Jobs</span>
            <strong>{dashboard.total_jobs}</strong>
          </div>
        </div>
      </section>

      <footer className="admin-dashboard-footer">
        <p>HireHub Administration Panel</p>
        <span>Connecting Talent With Opportunity.</span>
      </footer>
    </div>
  )
}

export default AdminDashboard
