
import { useEffect, useState } from 'react'
import api from '../api'
import './Jobs.css'

function Jobs() {
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [experience, setExperience] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [minSalary, setMinSalary] = useState('')
  const [maxSalary, setMaxSalary] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedJobId, setSelectedJobId] = useState(null)
  const [resumeFile, setResumeFile] = useState(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [applying, setApplying] = useState(false)
  const [applyMessage, setApplyMessage] = useState(null)
  const [appliedJobIds, setAppliedJobIds] = useState([])

  useEffect(() => {
    fetchCategories()
    fetchJobs()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await api.get('/jobs/categories/')
      setCategories(response.data)
    } catch (err) {
      console.error('Category loading error:', err)
    }
  }

  const fetchJobs = async (filters = {}) => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/jobs/search/', {
        params: filters
      })

      setJobs(response.data)
    } catch (err) {
      console.error('Job loading error:', err)

      setError(
        err.response?.data?.detail ||
        'Unable to load jobs. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()

    const filters = {}

    if (search.trim()) filters.search = search.trim()
    if (category) filters.category = category
    if (experience !== '') filters.experience = experience
    if (employmentType) filters.employment_type = employmentType
    if (minSalary !== '') filters.min_salary = minSalary
    if (maxSalary !== '') filters.max_salary = maxSalary

    fetchJobs(filters)
  }

  const handleReset = () => {
    setSearch('')
    setCategory('')
    setExperience('')
    setEmploymentType('')
    setMinSalary('')
    setMaxSalary('')

    fetchJobs()
  }

  const handleApplyClick = (jobId) => {
    setApplyMessage(null)
    setResumeFile(null)
    setCoverLetter('')
    setSelectedJobId(
      selectedJobId === jobId ? null : jobId
    )
  }

  const handleApply = async (e, jobId) => {
    e.preventDefault()

    if (!resumeFile) {
      setApplyMessage({
        jobId,
        type: 'error',
        text: 'Please upload your resume PDF.'
      })
      return
    }

    if (!resumeFile.name.toLowerCase().endsWith('.pdf')) {
      setApplyMessage({
        jobId,
        type: 'error',
        text: 'Please select a PDF resume file.'
      })
      return
    }

    const formData = new FormData()
    formData.append('job', jobId)
    formData.append('resume', resumeFile)

    if (coverLetter.trim()) {
      formData.append('cover_letter', coverLetter.trim())
    }

    setApplying(true)
    setApplyMessage(null)

    try {
      await api.post('/applications/apply/', formData)

      setAppliedJobIds((previous) => [...previous, jobId])

      setApplyMessage({
        jobId,
        type: 'success',
        text: 'Application submitted successfully!'
      })

      setSelectedJobId(null)
      setResumeFile(null)
      setCoverLetter('')

    } catch (err) {
      console.error('Application error:', err)

      const responseData = err.response?.data

      const errorMessage =
        responseData?.message ||
        responseData?.detail ||
        responseData?.resume?.[0] ||
        'Unable to submit application. Please try again.'

      setApplyMessage({
        jobId,
        type: 'error',
        text: errorMessage
      })

    } finally {
      setApplying(false)
    }
  }

  const formatSalary = (min, max) => {
    const format = (value) =>
      Number(value).toLocaleString('en-IN', {
        maximumFractionDigits: 0
      })

    if (min == null && max == null) return 'Not disclosed'
    if (min == null) return `Up to ₹${format(max)}`
    if (max == null) return `From ₹${format(min)}`

    return `₹${format(min)} - ₹${format(max)}`
  }

  const formatEmploymentType = (value) => {
    const labels = {
      full_time: 'Full-Time',
      part_time: 'Part-Time',
      internship: 'Internship',
      work_from_home: 'Work From Home'
    }

    return labels[value] || value
  }

  return (
    <div className="jobs-page">

      <aside className="jobs-sidebar">
        <div className="jobs-brand">
          <span className="jobs-brand-icon">H</span>
          <span>Hire<span>Hub</span></span>
        </div>

        <h3>Job Seeker</h3>

        <nav className="jobs-navigation">
          <a href="/jobseeker-dashboard">Dashboard</a>
          <a href="/profile">My Profile</a>
          <a href="/education">Education</a>
          <a href="/skills">Skills</a>
          <a href="/work-experience">Work Experience</a>
          <a href="/jobs" className="active">Find Jobs</a>
        </nav>
      </aside>

      <main className="jobs-main">

        <header className="jobs-header">
          <div>
            <h1>Find Your Dream Job</h1>
            <p>Discover opportunities that match your skills and career goals.</p>
          </div>
        </header>

        <section className="jobs-search-card">
          <h2>Search Jobs</h2>

          <form onSubmit={handleSearch} className="jobs-search-form">
            <input
              type="text"
              placeholder="Job title, company or location"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search Jobs</button>
          </form>
        </section>

        <section className="jobs-filter-card">
          <h2>Filter Jobs</h2>

          <form onSubmit={handleSearch} className="jobs-filter-form">

            <div>
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Experience (Years)</label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 1"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              />
            </div>

            <div>
              <label>Employment Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="full_time">Full-Time</option>
                <option value="part_time">Part-Time</option>
                <option value="internship">Internship</option>
                <option value="work_from_home">Work From Home</option>
              </select>
            </div>

            <div>
              <label>Minimum Salary</label>
              <input
                type="number"
                min="0"
                placeholder="Minimum salary"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
              />
            </div>

            <div>
              <label>Maximum Salary</label>
              <input
                type="number"
                min="0"
                placeholder="Maximum salary"
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
              />
            </div>

            <div className="jobs-filter-actions">
              <button type="submit">Apply Filters</button>
              <button type="button" onClick={handleReset}>
                Reset
              </button>
            </div>

          </form>
        </section>

        <section className="jobs-results">
          <div className="jobs-results-heading">
            <h2>Available Jobs</h2>
            {!loading && <span>{jobs.length} jobs found</span>}
          </div>

          {loading ? (
            <div className="jobs-loading">
              Loading jobs...
            </div>
          ) : error ? (
            <div className="jobs-message">
              {error}
            </div>
          ) : jobs.length === 0 ? (
            <div className="jobs-empty">
              <h3>No Jobs Found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <article className="jobs-job-card" key={job.id}>

                  <div className="jobs-job-info">
                    <h3>{job.title}</h3>
                    <p className="jobs-company-name">
                      {job.company_details?.company_name || 'Company'}
                    </p>
                  </div>

                  <div className="jobs-job-tags">
                    <span>{job.location}</span>
                    <span>{formatEmploymentType(job.employment_type)}</span>
                    <span>
                      {job.experience_years} years experience
                    </span>
                  </div>

                  <div className="jobs-job-description">
                    <p>{job.description}</p>
                  </div>

                  <div className="jobs-job-details">
                    <p>
                      <strong>Category:</strong>{' '}
                      {job.category_details?.category_name || 'Not specified'}
                    </p>

                    <p>
                      <strong>Salary:</strong>{' '}
                      {formatSalary(job.salary_min, job.salary_max)}
                    </p>

                    <p>
                      <strong>Vacancies:</strong> {job.vacancies}
                    </p>

                    <p>
                      <strong>Deadline:</strong> {job.application_deadline}
                    </p>
                  </div>

                  <div className="jobs-required-skills">
                    <strong>Required Skills:</strong>
                    <p>{job.required_skills || 'Not specified'}</p>
                  </div>

                  <div className="jobs-apply-area">

                    {appliedJobIds.includes(job.id) ? (
                      <button
                        type="button"
                        className="jobs-apply-btn"
                        disabled
                      >
                        Applied
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="jobs-apply-btn"
                        onClick={() => handleApplyClick(job.id)}
                      >
                        {selectedJobId === job.id ? 'Cancel' : 'Apply Now'}
                      </button>
                    )}

                    {applyMessage?.jobId === job.id && (
                      <p className={`jobs-apply-message ${applyMessage.type}`}>
                        {applyMessage.text}
                      </p>
                    )}

                    {selectedJobId === job.id && (
                      <form
                        className="jobs-apply-form"
                        onSubmit={(e) => handleApply(e, job.id)}
                      >
                        <h4>Apply for {job.title}</h4>

                        <div className="jobs-apply-field">
                          <label>Upload Resume (PDF) *</label>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) =>
                              setResumeFile(e.target.files[0] || null)
                            }
                            required
                          />
                        </div>

                        <div className="jobs-apply-field">
                          <label>Cover Letter (Optional)</label>
                          <textarea
                            rows="4"
                            placeholder="Write a short cover letter..."
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                          />
                        </div>

                        <button
                          type="submit"
                          className="jobs-apply-submit"
                          disabled={applying}
                        >
                          {applying ? 'Submitting...' : 'Submit Application'}
                        </button>
                      </form>
                    )}

                  </div>

                </article>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  )
}

export default Jobs
