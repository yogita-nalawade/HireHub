
import { useEffect, useState } from 'react'
import api from '../api'
import './RecruiterApplications.css'

function RecruiterApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const fetchApplications = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('applications/recruiter-applications/')
      setApplications(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load applications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const updateStatus = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId)

      await api.patch(
        `applications/update-status/${applicationId}/`,
        { status: newStatus }
      )

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      )

      alert('Application status updated successfully!')
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        'Unable to update application status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const statusLabels = {
    applied: 'Applied',
    under_review: 'Under Review',
    shortlisted: 'Shortlisted',
    interview_scheduled: 'Interview Scheduled',
    selected: 'Selected',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
  }

  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase()

    return (
      (application.candidate_full_name || application.job_seeker_name || '')
        .toLowerCase()
        .includes(searchText) ||
      (application.job_title || '').toLowerCase().includes(searchText) ||
      (application.candidate_email || '').toLowerCase().includes(searchText)
    )
  })

  const finalStatuses = ['selected', 'rejected', 'withdrawn']

  return (
    <div className="recruiter-applications-page">
      <div className="recruiter-applications-header">
        <div>
          <span className="recruiter-applications-eyebrow">
            RECRUITER WORKSPACE
          </span>
          <h1>Application Management</h1>
          <p>Review candidates and manage your job applications.</p>
        </div>

        <button
          className="applications-refresh-button"
          onClick={fetchApplications}
        >
          Refresh Applications
        </button>
      </div>

      <div className="applications-summary-card">
        <div>
          <span>Total Applications</span>
          <h2>{applications.length}</h2>
        </div>
        <div className="applications-summary-icon">📄</div>
      </div>

      <div className="applications-content-card">
        <div className="applications-section-heading">
          <div>
            <h2>Received Applications</h2>
            <p>Review candidate information and update application status.</p>
          </div>

          <input
            type="text"
            placeholder="Search candidate, email or job..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="applications-search-input"
          />
        </div>

        {loading ? (
          <p className="applications-message">Loading applications...</p>
        ) : error ? (
          <p className="applications-error">{error}</p>
        ) : filteredApplications.length === 0 ? (
          <div className="applications-empty-state">
            <div>📂</div>
            <h3>No Applications Found</h3>
            <p>
              Applications submitted for your job vacancies will appear here.
            </p>
          </div>
        ) : (
          <div className="applications-list">
            {filteredApplications.map((application) => {
              const isFinal = finalStatuses.includes(application.status)

              return (
                <div
                  className="application-candidate-card"
                  key={application.id}
                >
                  <div className="application-card-top">
                    <div>
                      <h3>
                        {application.candidate_full_name ||
                          application.job_seeker_name}
                      </h3>
                      <p className="application-job-title">
                        {application.job_title}
                      </p>
                    </div>

                    <span
                      className={`application-status status-${application.status}`}
                    >
                      {statusLabels[application.status] || application.status}
                    </span>
                  </div>

                  <div className="application-candidate-details">
                    <div>
                      <span>Email</span>
                      <p>{application.candidate_email || 'Not provided'}</p>
                    </div>

                    <div>
                      <span>Phone</span>
                      <p>{application.candidate_phone || 'Not provided'}</p>
                    </div>

                    <div>
                      <span>Experience</span>
                      <p>
                        {application.candidate_experience_years ?? 0} Years
                      </p>
                    </div>

                    <div>
                      <span>Applied On</span>
                      <p>
                        {application.applied_at
                          ? new Date(application.applied_at).toLocaleDateString()
                          : 'Not available'}
                      </p>
                    </div>
                  </div>

                  <div className="application-skills">
                    <span>Skills</span>
                    <p>{application.candidate_skills || 'Not provided'}</p>
                  </div>

                  <div className="application-cover-letter">
                    <span>Cover Letter</span>
                    <p>
                      {application.cover_letter || 'No cover letter submitted.'}
                    </p>
                  </div>

                  <div className="application-card-actions">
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
                      <span className="application-no-resume">
                        Resume unavailable
                      </span>
                    )}

                    <div className="application-status-control">
                      <label htmlFor={`status-${application.id}`}>
                        Update Status
                      </label>

                      <select
                        id={`status-${application.id}`}
                        value={application.status}
                        disabled={isFinal || updatingId === application.id}
                        onChange={(e) =>
                          updateStatus(application.id, e.target.value)
                        }
                      >
                        <option value="applied">Applied</option>
                        <option value="under_review">Under Review</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interview_scheduled">
                          Interview Scheduled
                        </option>
                        <option value="selected">Selected</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  {isFinal && (
                    <p className="application-final-note">
                      This application has a final status and cannot be changed.
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default RecruiterApplications
