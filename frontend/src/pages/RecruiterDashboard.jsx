
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import './RecruiterDashboard.css'

function RecruiterDashboard() {
  const navigate = useNavigate()

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/companies/dashboard/')
      setDashboard(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to load recruiter dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  const stats = dashboard ? [
    {
      title: 'Total Jobs',
      value: dashboard.total_jobs_posted,
      icon: '💼'
    },
    {
      title: 'Open Jobs',
      value: dashboard.open_jobs,
      icon: '📢'
    },
    {
      title: 'Total Applications',
      value: dashboard.total_applications_received,
      icon: '📄'
    },
    {
      title: 'Shortlisted',
      value: dashboard.shortlisted_candidates,
      icon: '⭐'
    },
    {
      title: 'Selected',
      value: dashboard.selected_candidates,
      icon: '🎉'
    },
    {
      title: 'Upcoming Interviews',
      value: dashboard.upcoming_interviews_count,
      icon: '📅'
    }
  ] : []

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="recruiter-dashboard-message">
        Loading recruiter dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="recruiter-dashboard-message recruiter-dashboard-error">
        <p>{error}</p>
        <button onClick={fetchDashboard}>Try Again</button>
      </div>
    )
  }

  return (
    <div className="recruiter-dashboard">
      <div className="recruiter-dashboard-container">

        <div className="recruiter-dashboard-header">
          <div>
            <p className="recruiter-dashboard-tag">RECRUITER WORKSPACE</p>
            <h1>Recruiter Dashboard</h1>
            <p>Manage your jobs, candidates and recruitment activities.</p>

            <div className="recruiter-navigation-actions">
              <button
                type="button"
                onClick={() => navigate('/company-management')}
              >
                Manage Companies
              </button>

              <button
                type="button"
                onClick={() => navigate('/job-management')}
              >
                Manage Jobs
              </button>

              <button
                type="button"
                onClick={() => navigate('/recruiter-applications')}
              >
                Manage Applications
              </button>

              <button
                type="button"
                onClick={() => navigate('/interview-management')}
              >
                Manage Interviews
              </button>
            </div>
          </div>
        </div>

        <div className="recruiter-stats-grid">
          {stats.map((item) => (
            <div className="recruiter-stat-card" key={item.title}>
              <div className="recruiter-stat-icon">{item.icon}</div>
              <div>
                <p>{item.title}</p>
                <h2>{item.value ?? 0}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="recruiter-dashboard-grid">

          <section className="recruiter-dashboard-section">
            <h2>Job Overview</h2>

            <div className="recruiter-overview-list">
              <div>
                <span>Open Jobs</span>
                <strong>{dashboard.open_jobs}</strong>
              </div>

              <div>
                <span>Closed Jobs</span>
                <strong>{dashboard.closed_jobs}</strong>
              </div>

              <div>
                <span>Draft Jobs</span>
                <strong>{dashboard.draft_jobs}</strong>
              </div>

              <div>
                <span>Pending Approval</span>
                <strong>{dashboard.pending_approval_jobs}</strong>
              </div>

              <div>
                <span>Approved Jobs</span>
                <strong>{dashboard.approved_jobs}</strong>
              </div>

              <div>
                <span>Rejected Jobs</span>
                <strong>{dashboard.rejected_jobs}</strong>
              </div>
            </div>
          </section>

          <section className="recruiter-dashboard-section">
            <h2>Candidate Overview</h2>

            <div className="recruiter-overview-list">
              <div>
                <span>Applied</span>
                <strong>{dashboard.applied_candidates}</strong>
              </div>

              <div>
                <span>Under Review</span>
                <strong>{dashboard.under_review_candidates}</strong>
              </div>

              <div>
                <span>Shortlisted</span>
                <strong>{dashboard.shortlisted_candidates}</strong>
              </div>

              <div>
                <span>Interview Scheduled</span>
                <strong>{dashboard.interview_scheduled_candidates}</strong>
              </div>

              <div>
                <span>Selected</span>
                <strong>{dashboard.selected_candidates}</strong>
              </div>

              <div>
                <span>Rejected</span>
                <strong>{dashboard.rejected_candidates}</strong>
              </div>
            </div>
          </section>

        </div>

        <section className="recruiter-dashboard-section recruiter-interviews-section">
          <div className="recruiter-section-heading">
            <div>
              <h2>Upcoming Interviews</h2>
              <p>Your scheduled candidate interviews.</p>
            </div>

            <span>{dashboard.upcoming_interviews_count} Upcoming</span>
          </div>

          {dashboard.upcoming_interviews?.length > 0 ? (
            <div className="recruiter-interviews-list">
              {dashboard.upcoming_interviews.map((interview) => (
                <div className="recruiter-interview-card" key={interview.id}>
                  <div>
                    <h3>{interview.job_title}</h3>
                    <p>Candidate: {interview.job_seeker_name}</p>
                    <p>Date: {formatDate(interview.interview_date)}</p>
                    <p>Time: {interview.interview_time}</p>
                    <p>Mode: {interview.interview_mode}</p>
                    <p>Status: {interview.status}</p>

                    {interview.location && (
                      <p>Location: {interview.location}</p>
                    )}
                  </div>

                  {interview.meeting_link && (
                    <a
                      href={interview.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join Meeting ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="recruiter-no-interviews">
              No upcoming interviews scheduled.
            </div>
          )}
        </section>

      </div>
    </div>
  )
}

export default RecruiterDashboard
