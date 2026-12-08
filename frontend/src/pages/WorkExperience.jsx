
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import './WorkExperience.css'

const emptyForm = {
  company_name: '',
  job_title: '',
  employment_type: 'full_time',
  location: '',
  start_date: '',
  end_date: '',
  currently_working: false,
  job_description: '',
}

const employmentLabels = {
  full_time: 'Full-Time',
  part_time: 'Part-Time',
  internship: 'Internship',
  contract: 'Contract',
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (!data) {
    return 'Something went wrong. Please try again.'
  }

  if (data.message) return data.message
  if (data.detail) return data.detail

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(', ')
        : String(messages)

      return `${field}: ${message}`
    })
    .join(' | ')
}

function WorkExperience() {
  const [experiences, setExperiences] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // GET: Fetch work experience records
  const fetchExperiences = async () => {
    try {
      setError('')

      const response = await api.get('profiles/work-experience/')
      setExperiences(response.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExperiences()
  }, [])

  // Handle form changes
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'currently_working' && checked
        ? { end_date: '' }
        : {}),
    }))
  }

  // Open Add Experience form
  const handleAdd = () => {
    setFormData(emptyForm)
    setEditingId(null)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // Open Edit Experience form
  const handleEdit = (experience) => {
    setFormData({
      company_name: experience.company_name || '',
      job_title: experience.job_title || '',
      employment_type: experience.employment_type || 'full_time',
      location: experience.location || '',
      start_date: experience.start_date || '',
      end_date: experience.end_date || '',
      currently_working: experience.currently_working || false,
      job_description: experience.job_description || '',
    })

    setEditingId(experience.id)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // POST / PATCH: Save work experience
  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      ...formData,
      end_date: formData.currently_working
        ? null
        : formData.end_date || null,
    }

    try {
      if (editingId) {
        await api.patch(
          `profiles/work-experience/${editingId}/`,
          payload
        )

        setSuccess('Work experience updated successfully.')
      } else {
        await api.post('profiles/work-experience/', payload)

        setSuccess('Work experience added successfully.')
      }

      setFormData(emptyForm)
      setEditingId(null)
      setFormOpen(false)

      await fetchExperiences()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // Cancel form
  const handleCancel = () => {
    setFormOpen(false)
    setEditingId(null)
    setFormData(emptyForm)
    setError('')
  }

  // DELETE: Remove work experience
  const handleDelete = async (experienceId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this work experience?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await api.delete(
        `profiles/work-experience/${experienceId}/`
      )

      setSuccess('Work experience deleted successfully.')

      setExperiences((previous) =>
        previous.filter((item) => item.id !== experienceId)
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="workexp-page">

      {/* SIDEBAR */}
      <aside className="workexp-sidebar">
        <h2>HireHub</h2>

        <nav>
          <Link to="/jobseeker-dashboard">
            Dashboard
          </Link>

          <Link to="/profile">
            My Profile
          </Link>

          <Link to="/education">
            Education
          </Link>

          <Link to="/skills">
            Skills
          </Link>

          <Link to="/work-experience" className="active">
            Work Experience
          </Link>

          <Link to="/jobs">
            Find Jobs
          </Link>

          <Link to="/my-applications">
            My Applications
          </Link>

          <Link to="/my-interviews">
            My Interviews
          </Link>
        </nav>

        <Link to="/" className="workexp-home">
          Back to Home
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="workexp-main">

        <header className="workexp-header">
          <div>
            <h1>My Work Experience</h1>
            <p>
              Manage your professional experience and employment history.
            </p>
          </div>

          {!formOpen && (
            <button
              type="button"
              className="workexp-add-btn"
              onClick={handleAdd}
            >
              + Add Experience
            </button>
          )}
        </header>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="workexp-message workexp-success">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="workexp-message workexp-error">
            {error}
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {formOpen && (
          <section className="workexp-form-card">
            <h2>
              {editingId ? 'Edit Work Experience' : 'Add Work Experience'}
            </h2>

            <form
              className="workexp-form"
              onSubmit={handleSubmit}
            >
              <label>
                Company Name *
                <input
                  type="text"
                  name="company_name"
                  placeholder="Example: ABC Technologies"
                  value={formData.company_name}
                  onChange={handleChange}
                  required
                  maxLength={200}
                />
              </label>

              <label>
                Job Title *
                <input
                  type="text"
                  name="job_title"
                  placeholder="Example: Python Developer"
                  value={formData.job_title}
                  onChange={handleChange}
                  required
                  maxLength={150}
                />
              </label>

              <label>
                Employment Type *
                <select
                  name="employment_type"
                  value={formData.employment_type}
                  onChange={handleChange}
                  required
                >
                  <option value="full_time">Full-Time</option>
                  <option value="part_time">Part-Time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                </select>
              </label>

              <label>
                Location
                <input
                  type="text"
                  name="location"
                  placeholder="Example: Pune"
                  value={formData.location}
                  onChange={handleChange}
                  maxLength={200}
                />
              </label>

              <label>
                Start Date *
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  max={new Date().toISOString().slice(0, 10)}
                  required
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  min={formData.start_date || undefined}
                  max={new Date().toISOString().slice(0, 10)}
                  disabled={formData.currently_working}
                  required={!formData.currently_working}
                />
              </label>

              <div className="workexp-checkbox">
                <input
                  type="checkbox"
                  id="currently_working"
                  name="currently_working"
                  checked={formData.currently_working}
                  onChange={handleChange}
                />

                <label htmlFor="currently_working">
                  I currently work here
                </label>
              </div>

              <label>
                Job Description
                <textarea
                  name="job_description"
                  placeholder="Describe your responsibilities and achievements..."
                  value={formData.job_description}
                  onChange={handleChange}
                />
              </label>

              <div className="workexp-form-actions">
                <button
                  type="submit"
                  className="workexp-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Experience'
                      : 'Save Experience'}
                </button>

                <button
                  type="button"
                  className="workexp-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* WORK EXPERIENCE RECORDS */}
        <section className="workexp-card">
          <h2>Professional Experience</h2>

          {loading ? (
            <div className="workexp-loading">
              Loading work experience...
            </div>
          ) : experiences.length === 0 ? (
            <div className="workexp-empty">
              <h3>No Work Experience Added Yet</h3>
              <p>
                Add your employment history to complete your professional profile.
              </p>
            </div>
          ) : (
            <div className="workexp-list">

              {experiences.map((experience) => (
                <div
                  className="workexp-item"
                  key={experience.id}
                >
                  <h3>{experience.job_title}</h3>

                  <p>
                    <strong>Company:</strong>{' '}
                    {experience.company_name}
                  </p>

                  <p>
                    <strong>Employment Type:</strong>{' '}
                    {employmentLabels[experience.employment_type] ||
                      experience.employment_type}
                  </p>

                  {experience.location && (
                    <p>
                      <strong>Location:</strong>{' '}
                      {experience.location}
                    </p>
                  )}

                  <p>
                    <strong>Duration:</strong>{' '}
                    {experience.start_date}
                    {' - '}
                    {experience.currently_working
                      ? 'Present'
                      : experience.end_date || 'Not specified'}
                  </p>

                  {experience.job_description && (
                    <p>
                      <strong>Description:</strong>{' '}
                      {experience.job_description}
                    </p>
                  )}

                  <div className="workexp-item-actions">
                    <button
                      type="button"
                      className="workexp-edit-btn"
                      onClick={() => handleEdit(experience)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="workexp-delete-btn"
                      onClick={() => handleDelete(experience.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

            </div>
          )}
        </section>

      </main>
    </div>
  )
}

export default WorkExperience
