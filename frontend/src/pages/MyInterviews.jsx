
import { useEffect, useState } from 'react'
import api from '../api'
import './MyInterviews.css'

function MyInterviews() {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchInterviews = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/interviews/my-interviews/')

      const data = response.data

      setInterviews(
        Array.isArray(data) ? data : data.results || data.interviews || []
      )
    } catch (err) {
      console.error('Error fetching interviews:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load your interviews. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInterviews()
  }, [])

  return (
    <div className="my-interviews-page">
      <div className="my-interviews-header">
        <div>
          <p className="my-interviews-tag">JOB SEEKER WORKSPACE</p>
          <h1>My Interviews</h1>
          <p>View your scheduled interviews and meeting details.</p>
        </div>

        <button onClick={fetchInterviews} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh Interviews'}
        </button>
      </div>

      <div className="my-interviews-summary">
        <div className="my-interviews-summary-card">
          <span>Total Interviews</span>
          <h2>{interviews.length}</h2>
        </div>
      </div>

      {loading ? (
        <div className="my-interviews-message">
          Loading your interviews...
        </div>
      ) : error ? (
        <div className="my-interviews-error">
          {error}
        </div>
      ) : interviews.length === 0 ? (
        <div className="my-interviews-empty">
          <div className="my-interviews-empty-icon">📅</div>
          <h2>No Interviews Found</h2>
          <p>
            You don't have any scheduled interviews yet.
            When a recruiter schedules an interview, it will appear here.
          </p>
        </div>
      ) : (
        <div className="my-interviews-list">
          {interviews.map((interview) => (
            <div className="my-interview-card" key={interview.id}>
              <div className="my-interview-card-header">
                <div>
                  <span className="my-interview-label">JOB POSITION</span>
                  <h2>{interview.job_title || 'Job Interview'}</h2>
                </div>

                <span className={`my-interview-status ${interview.status}`}>
                  {interview.status?.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="my-interview-details">
                <div>
                  <span>Date</span>
                  <strong>{interview.interview_date || 'Not available'}</strong>
                </div>

                <div>
                  <span>Time</span>
                  <strong>{interview.interview_time || 'Not available'}</strong>
                </div>

                <div>
                  <span>Interview Mode</span>
                  <strong>{interview.interview_mode || 'Not available'}</strong>
                </div>

                <div>
                  <span>Application ID</span>
                  <strong>
                    {typeof interview.application === 'object'
                      ? interview.application?.id
                      : interview.application || 'Not available'}
                  </strong>
                </div>
              </div>

              {interview.interview_mode === 'online' && interview.meeting_link && (
                <div className="my-interview-extra">
                  <span>Meeting Link</span>
                  <a
                    href={interview.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Join Interview
                  </a>
                </div>
              )}

              {interview.interview_mode === 'offline' && interview.location && (
                <div className="my-interview-extra">
                  <span>Interview Location</span>
                  <strong>{interview.location}</strong>
                </div>
              )}

              {interview.recruiter_notes && (
                <div className="my-interview-notes">
                  <span>Recruiter Notes</span>
                  <p>{interview.recruiter_notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyInterviews
