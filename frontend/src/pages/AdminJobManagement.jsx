
import { useEffect, useMemo, useState } from 'react'
import api from '../api'
import './AdminJobManagement.css'

function AdminJobManagement() {
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [search, setSearch] = useState('')
    const [approvalFilter, setApprovalFilter] = useState('all')
    const [processingId, setProcessingId] = useState(null)
    const [accessDenied, setAccessDenied] = useState(false)

    const fetchJobs = async () => {
        try {
            setLoading(true)
            setError('')
            setAccessDenied(false)

            const response = await api.get('jobs/admin/jobs/')
            setJobs(Array.isArray(response.data) ? response.data : [])
        } catch (err) {
            if (err.response?.status === 403) {
                setAccessDenied(true)
                setJobs([])
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to load job postings. Please try again.'
                )
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchJobs()
    }, [])

    const handleApproval = async (jobId, approvalStatus) => {
        const action = approvalStatus === 'approved' ? 'approve' : 'reject'

        if (!window.confirm(`Are you sure you want to ${action} this job?`)) {
            return
        }

        try {
            setProcessingId(jobId)
            setError('')
            setSuccess('')

            const response = await api.patch(
                `jobs/admin/jobs/${jobId}/approval/`,
                { approval_status: approvalStatus }
            )

            setJobs(previousJobs =>
                previousJobs.map(job =>
                    job.id === jobId ? response.data.job : job
                )
            )

            setSuccess(
                response.data.message || `Job ${action}d successfully.`
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.approval_status ||
                `Unable to ${action} this job.`
            )
        } finally {
            setProcessingId(null)
        }
    }

    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            const searchText = search.toLowerCase()

            const matchesSearch =
                job.title?.toLowerCase().includes(searchText) ||
                job.location?.toLowerCase().includes(searchText) ||
                String(job.company || '').includes(searchText) ||
                String(job.recruiter || '').includes(searchText) ||
                String(job.category || '').includes(searchText)

            const matchesApproval =
                approvalFilter === 'all' ||
                job.approval_status === approvalFilter

            return matchesSearch && matchesApproval
        })
    }, [jobs, search, approvalFilter])

    const pendingCount = jobs.filter(
        job => job.approval_status === 'pending'
    ).length

    const approvedCount = jobs.filter(
        job => job.approval_status === 'approved'
    ).length

    const rejectedCount = jobs.filter(
        job => job.approval_status === 'rejected'
    ).length

    const formatSalary = (minimum, maximum) => {
        if (minimum == null && maximum == null) return 'Not specified'

        const format = value =>
            Number(value).toLocaleString('en-IN')

        if (minimum != null && maximum != null) {
            return `₹${format(minimum)} - ₹${format(maximum)}`
        }

        if (minimum != null) return `From ₹${format(minimum)}`
        return `Up to ₹${format(maximum)}`
    }

    // Show Access Denied when a non-admin user tries to access this page.
    if (accessDenied) {
        return (
            <div className="admin-job-page">
                <div className="admin-job-empty">
                    <h1>Access Denied</h1>
                    <p>
                        You do not have permission to access this page.
                        Only administrators can manage job postings.
                    </p>
                </div>
            </div>
        )
    }

    return (
        <div className="admin-job-page">
            <div className="admin-job-header">
                <div>
                    <h1>Job Management</h1>
                    <p>Review, approve and manage job postings on HireHub.</p>
                </div>

                <button
                    className="admin-job-refresh"
                    onClick={fetchJobs}
                    disabled={loading}
                >
                    ↻ Refresh Jobs
                </button>
            </div>

            {error && (
                <div className="admin-job-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-job-alert success">
                    {success}
                </div>
            )}

            <div className="admin-job-stats">
                <div className="admin-job-stat-card">
                    <span>Total Jobs</span>
                    <strong>{jobs.length}</strong>
                </div>

                <div className="admin-job-stat-card">
                    <span>Pending Approval</span>
                    <strong>{pendingCount}</strong>
                </div>

                <div className="admin-job-stat-card">
                    <span>Approved Jobs</span>
                    <strong>{approvedCount}</strong>
                </div>

                <div className="admin-job-stat-card">
                    <span>Rejected Jobs</span>
                    <strong>{rejectedCount}</strong>
                </div>
            </div>

            <div className="admin-job-toolbar">
                <input
                    type="text"
                    placeholder="Search by title, location or ID..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                />

                <select
                    value={approvalFilter}
                    onChange={event => setApprovalFilter(event.target.value)}
                >
                    <option value="all">All Approval Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {loading ? (
                <div className="admin-job-empty">
                    Loading job postings...
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="admin-job-empty">
                    <h3>No Jobs Found</h3>
                    <p>No job postings match your search or filter.</p>
                </div>
            ) : (
                <div className="admin-job-list">
                    {filteredJobs.map(job => (
                        <div className="admin-job-card" key={job.id}>
                            <div className="admin-job-card-top">
                                <div>
                                    <h3>{job.title}</h3>
                                    <p>
                                        Job ID: #{job.id}
                                        {' '} | Company ID: {job.company}
                                    </p>
                                </div>

                                <span
                                    className={`admin-job-status ${job.approval_status}`}
                                >
                                    {job.approval_status}
                                </span>
                            </div>

                            <div className="admin-job-details">
                                <div>
                                    <span>Location</span>
                                    <strong>{job.location || 'Not specified'}</strong>
                                </div>

                                <div>
                                    <span>Category ID</span>
                                    <strong>{job.category}</strong>
                                </div>

                                <div>
                                    <span>Recruiter ID</span>
                                    <strong>{job.recruiter}</strong>
                                </div>

                                <div>
                                    <span>Employment Type</span>
                                    <strong>
                                        {job.employment_type?.replaceAll('_', ' ')}
                                    </strong>
                                </div>

                                <div>
                                    <span>Experience</span>
                                    <strong>{job.experience_years} years</strong>
                                </div>

                                <div>
                                    <span>Vacancies</span>
                                    <strong>{job.vacancies}</strong>
                                </div>

                                <div>
                                    <span>Salary</span>
                                    <strong>
                                        {formatSalary(job.salary_min, job.salary_max)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Job Status</span>
                                    <strong>{job.status}</strong>
                                </div>

                                <div>
                                    <span>Application Deadline</span>
                                    <strong>{job.application_deadline}</strong>
                                </div>
                            </div>

                            <div className="admin-job-description">
                                <span>Description</span>
                                <p>{job.description}</p>
                            </div>

                            <div className="admin-job-skills">
                                <span>Required Skills</span>
                                <p>{job.required_skills || 'Not specified'}</p>
                            </div>

                            {job.approval_status === 'pending' && (
                                <div className="admin-job-actions">
                                    <button
                                        className="admin-job-approve"
                                        onClick={() =>
                                            handleApproval(job.id, 'approved')
                                        }
                                        disabled={processingId === job.id}
                                    >
                                        {processingId === job.id
                                            ? 'Processing...'
                                            : '✓ Approve Job'}
                                    </button>

                                    <button
                                        className="admin-job-reject"
                                        onClick={() =>
                                            handleApproval(job.id, 'rejected')
                                        }
                                        disabled={processingId === job.id}
                                    >
                                        {processingId === job.id
                                            ? 'Processing...'
                                            : '✕ Reject Job'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div className="admin-job-results">
                Showing {filteredJobs.length} of {jobs.length} job postings
            </div>
        </div>
    )
}

export default AdminJobManagement
