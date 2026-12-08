
import { useEffect, useState } from 'react'
import api from '../api'
import './InterviewManagement.css'

function InterviewManagement() {
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    application: '',
    interview_date: '',
    interview_time: '',
    interview_mode: 'online',
    meeting_link: '',
    location: '',
    recruiter_notes: '',
  })

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [applicationResponse, interviewResponse] = await Promise.all([
        api.get('applications/recruiter-applications/'),
        api.get('interviews/recruiter-interviews/'),
      ])

      setApplications(applicationResponse.data)
      setInterviews(interviewResponse.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to load interview information.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSchedule = async (e) => {
    e.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      setMessage('')

      const payload = {
        ...form,
        application: Number(form.application),
        meeting_link:
          form.interview_mode === 'online' ? form.meeting_link : '',
        location:
          form.interview_mode === 'offline' ? form.location : '',
      }

      await api.post('interviews/schedule/', payload)

      setMessage('Interview scheduled successfully!')

      setForm({
        application: '',
        interview_date: '',
        interview_time: '',
        interview_mode: 'online',
        meeting_link: '',
        location: '',
        recruiter_notes: '',
      })

      await fetchData()
    } catch (err) {
      setError(
        JSON.stringify(err.response?.data) ||
        'Unable to schedule interview.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const updateStatus = async (interviewId, newStatus) => {
    try {
      setError('')
      setMessage('')

      await api.patch(
        `interviews/update-status/${interviewId}/`,
        { status: newStatus }
      )

      setMessage('Interview status updated successfully!')
      await fetchData()
    } catch (err) {
      setError(
        JSON.stringify(err.response?.data) ||
        'Unable to update interview status.'
      )
    }
  }

  const statusLabels = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
    rescheduled: 'Rescheduled',
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(`${date}T00:00:00`).toLocaleDateString()
  }

  return (
    <div className="interview-management-page">
      <div className="interview-management-header">
        <div>
          <span className="interview-eyebrow">RECRUITER WORKSPACE</span>
          <h1>Interview Management</h1>
          <p>Schedule interviews and manage candidate meetings.</p>
        </div>

        <button type="button" onClick={fetchData}>
          Refresh Interviews
        </button>
      </div>

      {message && (
        <div className="interview-success-message">{message}</div>
      )}

      {error && (
        <div className="interview-error-message">{error}</div>
      )}

      <section className="interview-form-card">
        <h2>Schedule a New Interview</h2>
        <p>Enter the candidate and interview details below.</p>

        <form onSubmit={handleSchedule}>
          <div className="interview-form-grid">
            <div className="interview-form-group">
              <label htmlFor="application">Candidate Application *</label>
              <select
                id="application"
                name="application"
                value={form.application}
                onChange={handleChange}
                required
              >
                <option value="">Select Candidate</option>

                {applications.map((application) => (
                  <option
                    key={application.id}
                    value={application.id}
                  >
                    {application.candidate_full_name ||
                      application.job_seeker_name} - {application.job_title}
                    {' (Application #'}
                    {application.id}
                    {')'}
                  </option>
                ))}
              </select>
            </div>

            <div className="interview-form-group">
              <label htmlFor="interview_date">Interview Date *</label>
              <input
                id="interview_date"
                type="date"
                name="interview_date"
                min={new Date().toLocaleDateString('en-CA')}
                value={form.interview_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="interview-form-group">
              <label htmlFor="interview_time">Interview Time *</label>
              <input
                id="interview_time"
                type="time"
                name="interview_time"
                value={form.interview_time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="interview-form-group">
              <label htmlFor="interview_mode">Interview Mode *</label>
              <select
                id="interview_mode"
                name="interview_mode"
                value={form.interview_mode}
                onChange={handleChange}
                required
              >
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </div>

            {form.interview_mode === 'online' && (
              <div className="interview-form-group interview-full-width">
                <label htmlFor="meeting_link">Meeting Link *</label>
                <input
                  id="meeting_link"
                  type="url"
                  name="meeting_link"
                  placeholder="https://meet.google.com/..."
                  value={form.meeting_link}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            {form.interview_mode === 'offline' && (
              <div className="interview-form-group interview-full-width">
                <label htmlFor="location">Interview Location *</label>
                <input
                  id="location"
                  type="text"
                  name="location"
                  placeholder="Enter interview venue"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="interview-form-group interview-full-width">
              <label htmlFor="recruiter_notes">Recruiter Notes</label>
              <textarea
                id="recruiter_notes"
                name="recruiter_notes"
                rows="4"
                placeholder="Enter interview instructions or notes..."
                value={form.recruiter_notes}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || applications.length === 0}
          >
            {submitting ? 'Scheduling...' : 'Schedule Interview'}
          </button>

          {applications.length === 0 && !loading && (
            <p className="interview-helper-text">
              No candidate applications are available to schedule.
            </p>
          )}
        </form>
      </section>

      <section className="interview-list-section">
        <div className="interview-list-heading">
          <div>
            <h2>Scheduled Interviews</h2>
            <p>View and manage your candidate interviews.</p>
          </div>

          <span>{interviews.length} Interviews</span>
        </div>

        {loading ? (
          <p>Loading interviews...</p>
        ) : interviews.length === 0 ? (
          <div className="interview-empty-state">
            <h3>No Interviews Found</h3>
            <p>Scheduled candidate interviews will appear here.</p>
          </div>
        ) : (
          <div className="interview-list">
            {interviews.map((interview) => (
              <article
                className="interview-card"
                key={interview.id}
              >
                <div className="interview-card-heading">
                  <div>
                    <h3>{interview.job_seeker_name}</h3>
                    <p>{interview.job_title}</p>
                  </div>

                  <span className={`interview-status status-${interview.status}`}>
                    {statusLabels[interview.status] || interview.status}
                  </span>
                </div>

                <div className="interview-details-grid">
                  <div>
                    <span>Date</span>
                    <p>{formatDate(interview.interview_date)}</p>
                  </div>

                  <div>
                    <span>Time</span>
                    <p>{interview.interview_time}</p>
                  </div>

                  <div>
                    <span>Mode</span>
                    <p>{interview.interview_mode}</p>
                  </div>

                  <div>
                    <span>Application ID</span>
                    <p>#{interview.application}</p>
                  </div>
                </div>

                {interview.meeting_link && (
                  <p>
                    <strong>Meeting Link: </strong>
                    <a
                      href={interview.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join Meeting
                    </a>
                  </p>
                )}

                {interview.location && (
                  <p>
                    <strong>Location: </strong>
                    {interview.location}
                  </p>
                )}

                {interview.recruiter_notes && (
                  <p>
                    <strong>Notes: </strong>
                    {interview.recruiter_notes}
                  </p>
                )}

                {['scheduled', 'rescheduled'].includes(interview.status) && (
                  <div className="interview-card-actions">
                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(interview.id, 'completed')
                      }
                    >
                      Mark Completed
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(interview.id, 'cancelled')
                      }
                    >
                      Cancel Interview
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(interview.id, 'rescheduled')
                      }
                    >
                      Mark Rescheduled
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default InterviewManagement
