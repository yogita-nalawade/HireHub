
import { useEffect, useState } from 'react'
import api from '../api'
import './MyApplications.css'

function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/applications/my-applications/')

      const data = response.data
      setApplications(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to load your applications.'
      )
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatusClass = (status) => {
    return status ? status.toLowerCase().replaceAll('_', '-') : 'applied'
  }

  return (
    <div className="applications-page">
      <div className="applications-container">

        <div className="applications-header">
          <div>
            <p className="applications-subtitle">YOUR CAREER JOURNEY</p>
            <h1>My Applications</h1>
            <p className="applications-description">
              Track and manage all your job applications in one place.
            </p>
          </div>

          <div className="applications-count">
            <span>{applications.length}</span>
            <p>Total Applications</p>
          </div>
        </div>

        {loading && (
          <div className="applications-message">
            Loading your applications...
          </div>
        )}

        {!loading && error && (
          <div className="applications-error">
            {error}
            <button onClick={fetchApplications}>Try Again</button>
          </div>
        )}

        {!loading && !error && applications.length === 0 && (
          <div className="applications-empty">
            <h2>No Applications Yet</h2>
            <p>
              You haven't applied for any jobs yet.
              Explore available opportunities and start your journey!
            </p>
          </div>
        )}

        {!loading && !error && applications.length > 0 && (
          <div className="applications-list">
            {applications.map((application) => (
              <div className="application-card" key={application.id}>

                <div className="application-card-top">
                  <div>
                    <span className="application-label">
                      APPLICATION #{application.id}
                    </span>

                    <h2>{application.job_title || 'Job Position'}</h2>

                    <p className="application-date">
                      Applied on {formatDate(application.applied_at)}
                    </p>
                  </div>

                  <span
                    className={`application-status ${getStatusClass(application.status)}`}
                  >
                    {(application.status || 'applied')
                      .replaceAll('_', ' ')
                      .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                  </span>
                </div>

                {application.cover_letter && (
                  <div className="application-cover-letter">
                    <h4>Cover Letter</h4>
                    <p>{application.cover_letter}</p>
                  </div>
                )}

                <div className="application-card-footer">
                  <span>Resume Submitted</span>

                  {application.resume ? (
                    <a
                      href={application.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="application-resume-link"
                    >
                      View Resume ↗
                    </a>
                  ) : (
                    <span>Not available</span>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default MyApplications
