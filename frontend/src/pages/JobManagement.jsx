
import { useEffect, useState } from 'react'
import api from '../api'
import './JobManagement.css'

function JobManagement() {
  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [categories, setCategories] = useState([])
  const [companyName, setCompanyName] = useState('')
  const [categoryName, setCategoryName] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const initialForm = {
    company: '',
    title: '',
    description: '',
    category: '',
    required_skills: '',
    experience_years: 0,
    salary_min: '',
    salary_max: '',
    location: '',
    employment_type: 'full_time',
    vacancies: 1,
    application_deadline: '',
    status: 'draft',
  }

  const [formData, setFormData] = useState(initialForm)

  const fetchData = async () => {
    setLoading(true)
    setError('')

    try {
      const [jobsResponse, companiesResponse, categoriesResponse] =
        await Promise.all([
          api.get('jobs/'),
          api.get('companies/'),
          api.get('jobs/categories/'),
        ])

      setJobs(Array.isArray(jobsResponse.data) ? jobsResponse.data : [])
      setCompanies(Array.isArray(companiesResponse.data) ? companiesResponse.data : [])
      setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [])
    } catch (err) {
      console.error('Job Management Fetch Error:', err)
      setError('Unable to load job management information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData(initialForm)
    setCompanyName('')
    setCategoryName('')
    setEditingId(null)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    const selectedCompany = companies.find(
      company =>
        company.company_name.trim().toLowerCase() ===
        companyName.trim().toLowerCase()
    )

    if (!selectedCompany) {
      setError(
        'Please enter an existing company name from your Company Management.'
      )
      return
    }

    const selectedCategory = categories.find(
      category =>
        category.category_name.trim().toLowerCase() ===
        categoryName.trim().toLowerCase()
    )

    if (!selectedCategory) {
      setError(
        'Please enter an existing job category.'
      )
      return
    }

    if (
      formData.salary_min !== '' &&
      formData.salary_max !== '' &&
      Number(formData.salary_max) < Number(formData.salary_min)
    ) {
      setError('Maximum salary cannot be less than minimum salary.')
      return
    }

    const payload = {
      ...formData,
      company: selectedCompany.id,
      category: selectedCategory.id,
      experience_years: Number(formData.experience_years),
      vacancies: Number(formData.vacancies),
      salary_min: formData.salary_min === '' ? null : formData.salary_min,
      salary_max: formData.salary_max === '' ? null : formData.salary_max,
    }

    setSubmitting(true)

    try {
      if (editingId) {
        await api.patch(`jobs/${editingId}/`, payload)
        setMessage('Job updated successfully!')
      } else {
        await api.post('jobs/', payload)
        setMessage('Job created successfully!')
      }

      resetForm()
      await fetchData()
    } catch (err) {
      console.error('Job Save Error:', err)
      const errorData = err.response?.data

      if (errorData && typeof errorData === 'object') {
        const messages = Object.entries(errorData)
          .map(([field, value]) => {
            const detail = Array.isArray(value)
              ? value.join(', ')
              : typeof value === 'object'
                ? JSON.stringify(value)
                : value
            return `${field}: ${detail}`
          })
          .join(' | ')

        setError(messages || 'Unable to save job.')
      } else {
        setError('Unable to save job. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (job) => {
    setEditingId(job.id)

    const company = companies.find(
      item => item.id === Number(job.company)
    )

    const category = categories.find(
      item => item.id === Number(job.category)
    )

    setCompanyName(company?.company_name || '')
    setCategoryName(category?.category_name || '')

    setFormData({
      company: String(job.company),
      title: job.title || '',
      description: job.description || '',
      category: String(job.category),
      required_skills: job.required_skills || '',
      experience_years: job.experience_years ?? 0,
      salary_min: job.salary_min ?? '',
      salary_max: job.salary_max ?? '',
      location: job.location || '',
      employment_type: job.employment_type || 'full_time',
      vacancies: job.vacancies ?? 1,
      application_deadline: job.application_deadline || '',
      status: job.status || 'draft',
    })

    setMessage('')
    setError('')

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (jobId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this job?'
    )

    if (!confirmDelete) return

    setMessage('')
    setError('')

    try {
      await api.delete(`jobs/${jobId}/`)
      setMessage('Job deleted successfully!')

      if (editingId === jobId) resetForm()

      await fetchData()
    } catch (err) {
      console.error('Job Delete Error:', err)
      setError(err.response?.data?.message || 'Unable to delete job.')
    }
  }

  const handleStatusChange = async (job, newStatus) => {
    setMessage('')
    setError('')

    try {
      await api.patch(`jobs/${job.id}/`, { status: newStatus })
      setMessage('Job status updated successfully!')
      await fetchData()
    } catch (err) {
      console.error('Job Status Error:', err)
      setError(err.response?.data?.message || 'Unable to update job status.')
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'all' || job.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getCompanyName = (companyId) => {
    const company = companies.find(
      item => item.id === Number(companyId)
    )
    return company?.company_name || 'Company'
  }

  const getCategoryName = (categoryId) => {
    const category = categories.find(
      item => item.id === Number(categoryId)
    )
    return category?.category_name || 'Category'
  }

  const formatEmploymentType = (type) => {
    const types = {
      full_time: 'Full-Time',
      part_time: 'Part-Time',
      internship: 'Internship',
      work_from_home: 'Work From Home',
    }
    return types[type] || type
  }

  const formatSalary = (min, max) => {
    if (min == null && max == null) return 'Not specified'

    const formatAmount = amount =>
      Number(amount).toLocaleString('en-IN')

    if (min != null && max != null) {
      return `₹${formatAmount(min)} - ₹${formatAmount(max)}`
    }

    if (min != null) return `From ₹${formatAmount(min)}`
    return `Up to ₹${formatAmount(max)}`
  }

  const getStatusClass = (status) => `job-status job-status-${status}`

  if (loading) {
    return (
      <div className="job-management-page">
        <div className="job-loading">Loading Job Management...</div>
      </div>
    )
  }

  return (
    <div className="job-management-page">
      <div className="job-page-header">
        <div>
          <span className="job-page-label">RECRUITER WORKSPACE</span>
          <h1>Job Management</h1>
          <p>Create, manage and track your job opportunities.</p>
        </div>

        <div className="job-header-count">
          <span>Total Jobs</span>
          <strong>{jobs.length}</strong>
        </div>
      </div>

      {message && (
        <div className="job-alert job-alert-success">{message}</div>
      )}

      {error && (
        <div className="job-alert job-alert-error">{error}</div>
      )}

      <section className="job-form-card">
        <div className="job-section-heading">
          <div>
            <h2>{editingId ? 'Update Job Details' : 'Post a New Job'}</h2>
            <p>Enter the information about your job vacancy.</p>
          </div>

          {editingId && (
            <button
              type="button"
              className="job-cancel-btn"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </div>

        {companies.length === 0 ? (
          <div className="job-empty-warning">
            No company found. Please add your company first in Company Management.
          </div>
        ) : categories.length === 0 ? (
          <div className="job-empty-warning">
            No job categories are available. Please contact the administrator to add categories.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="job-form-grid">
              <div className="job-form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  list="recruiter-company-list"
                  placeholder="Type company name..."
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  required
                />
                <datalist id="recruiter-company-list">
                  {companies.map(company => (
                    <option key={company.id} value={company.company_name} />
                  ))}
                </datalist>
              </div>

              <div className="job-form-group">
                <label>Job Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Python Developer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="job-form-group">
                <label>Job Category *</label>
                <input
                  type="text"
                  list="recruiter-category-list"
                  placeholder="Type job category..."
                  value={categoryName}
                  onChange={e => setCategoryName(e.target.value)}
                  required
                />
                <datalist id="recruiter-category-list">
                  {categories.map(category => (
                    <option
                      key={category.id}
                      value={category.category_name}
                    />
                  ))}
                </datalist>
              </div>

              <div className="job-form-group">
                <label>Location *</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Pune"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="job-form-group">
                <label>Employment Type *</label>
                <select
                  name="employment_type"
                  value={formData.employment_type}
                  onChange={handleChange}
                  required
                >
                  <option value="full_time">Full-Time</option>
                  <option value="part_time">Part-Time</option>
                  <option value="internship">Internship</option>
                  <option value="work_from_home">Work From Home</option>
                </select>
              </div>

              <div className="job-form-group">
                <label>Experience Required (Years) *</label>
                <input
                  type="number"
                  name="experience_years"
                  min="0"
                  value={formData.experience_years}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="job-form-group">
                <label>Minimum Salary (₹)</label>
                <input
                  type="number"
                  name="salary_min"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 25000"
                  value={formData.salary_min}
                  onChange={handleChange}
                />
              </div>

              <div className="job-form-group">
                <label>Maximum Salary (₹)</label>
                <input
                  type="number"
                  name="salary_max"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 50000"
                  value={formData.salary_max}
                  onChange={handleChange}
                />
              </div>

              <div className="job-form-group">
                <label>Number of Vacancies *</label>
                <input
                  type="number"
                  name="vacancies"
                  min="1"
                  value={formData.vacancies}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="job-form-group">
                <label>Application Deadline *</label>
                <input
                  type="date"
                  name="application_deadline"
                  value={formData.application_deadline}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString('en-CA')}
                  required
                />
              </div>

              <div className="job-form-group">
                <label>Job Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="draft">Draft</option>
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="job-form-group job-full-width">
              <label>Required Skills *</label>
              <textarea
                name="required_skills"
                rows="3"
                placeholder="e.g. Python, Django, SQL, React"
                value={formData.required_skills}
                onChange={handleChange}
                required
              />
            </div>

            <div className="job-form-group job-full-width">
              <label>Job Description *</label>
              <textarea
                name="description"
                rows="5"
                placeholder="Write complete job description..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="job-form-actions">
              <button
                type="button"
                className="job-reset-btn"
                onClick={resetForm}
              >
                Reset Form
              </button>

              <button
                type="submit"
                className="job-submit-btn"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : editingId ? 'Update Job' : 'Post Job'}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="job-list-card">
        <div className="job-section-heading">
          <div>
            <h2>My Job Postings</h2>
            <p>Manage all jobs posted by your company.</p>
          </div>

          <span className="job-list-count">{filteredJobs.length} Jobs</span>
        </div>

        <div className="job-filter-bar">
          <input
            type="text"
            placeholder="Search by job title or location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="job-empty-state">
            <div className="job-empty-icon">💼</div>
            <h3>No Jobs Found</h3>
            <p>
              No job postings match your search.
              Create a new job to get started.
            </p>
          </div>
        ) : (
          <div className="job-cards-grid">
            {filteredJobs.map(job => (
              <article className="job-card" key={job.id}>
                <div className="job-card-top">
                  <div className="job-company-icon">
                    {getCompanyName(job.company).charAt(0).toUpperCase()}
                  </div>

                  <span className={getStatusClass(job.status)}>
                    {job.status}
                  </span>
                </div>

                <h3>{job.title}</h3>

                <p className="job-company-name">
                  {getCompanyName(job.company)}
                </p>

                <div className="job-card-details">
                  <span><strong>Location:</strong> {job.location}</span>
                  <span><strong>Category:</strong> {getCategoryName(job.category)}</span>
                  <span><strong>Type:</strong> {formatEmploymentType(job.employment_type)}</span>
                  <span><strong>Experience:</strong> {job.experience_years} Years</span>
                  <span><strong>Salary:</strong> {formatSalary(job.salary_min, job.salary_max)}</span>
                  <span><strong>Vacancies:</strong> {job.vacancies}</span>
                  <span><strong>Deadline:</strong> {job.application_deadline}</span>
                  <span><strong>Approval:</strong> {job.approval_status}</span>
                </div>

                <div className="job-card-status-control">
                  <label>Change Status</label>
                  <select
                    value={job.status}
                    onChange={e => handleStatusChange(job, e.target.value)}
                  >
                    <option value="draft">Draft</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="job-card-actions">
                  <button
                    type="button"
                    className="job-edit-btn"
                    onClick={() => handleEdit(job)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="job-delete-btn"
                    onClick={() => handleDelete(job.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default JobManagement
