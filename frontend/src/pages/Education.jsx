
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import './Education.css'

const emptyForm = {
  qualification: '',
  institution: '',
  field_of_study: '',
  start_year: '',
  end_year: '',
  grade: '',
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

function Education() {
  const [educations, setEducations] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // GET: Fetch education records
  const fetchEducations = async () => {
    try {
      setError('')

      const response = await api.get('profiles/education/')
      setEducations(response.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEducations()
  }, [])

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Open Add Education form
  const handleAdd = () => {
    setFormData(emptyForm)
    setEditingId(null)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // Open Edit Education form
  const handleEdit = (education) => {
    setFormData({
      qualification: education.qualification || '',
      institution: education.institution || '',
      field_of_study: education.field_of_study || '',
      start_year: education.start_year ?? '',
      end_year: education.end_year ?? '',
      grade: education.grade || '',
    })

    setEditingId(education.id)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // POST / PATCH: Save education record
  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      ...formData,
      start_year: formData.start_year
        ? Number(formData.start_year)
        : null,
      end_year: formData.end_year
        ? Number(formData.end_year)
        : null,
    }

    try {
      if (editingId) {
        await api.patch(
          `profiles/education/${editingId}/`,
          payload
        )

        setSuccess('Education details updated successfully.')
      } else {
        await api.post('profiles/education/', payload)

        setSuccess('Education details added successfully.')
      }

      setFormData(emptyForm)
      setEditingId(null)
      setFormOpen(false)

      await fetchEducations()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // Cancel Add / Edit form
  const handleCancel = () => {
    setFormOpen(false)
    setEditingId(null)
    setFormData(emptyForm)
    setError('')
  }

  // DELETE: Remove education record
  const handleDelete = async (educationId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this education record?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await api.delete(`profiles/education/${educationId}/`)

      setSuccess('Education record deleted successfully.')

      setEducations((previous) =>
        previous.filter((item) => item.id !== educationId)
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="education-page">

      {/* SIDEBAR */}
      <aside className="education-sidebar">
        <h2>HireHub</h2>

        <nav>
          <Link to="/jobseeker-dashboard">
            Dashboard
          </Link>

          <Link to="/profile">
            My Profile
          </Link>

          <Link to="/education" className="active">
            Education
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

        <Link to="/" className="education-home">
          Back to Home
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="education-main">

        <header className="education-header">
          <div>
            <h1>My Education</h1>
            <p>
              Manage your academic qualifications and education details.
            </p>
          </div>

          {!formOpen && (
            <button
              className="education-add-btn"
              onClick={handleAdd}
              type="button"
            >
              + Add Education
            </button>
          )}
        </header>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="education-message education-success">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="education-message education-error">
            {error}
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {formOpen && (
          <section className="education-form-card">
            <h2>
              {editingId ? 'Edit Education' : 'Add Education'}
            </h2>

            <form
              className="education-form"
              onSubmit={handleSubmit}
            >
              <label>
                Qualification *
                <input
                  type="text"
                  name="qualification"
                  placeholder="Example: B.Sc Computer Science"
                  value={formData.qualification}
                  onChange={handleChange}
                  required
                  maxLength={150}
                />
              </label>

              <label>
                Institution *
                <input
                  type="text"
                  name="institution"
                  placeholder="Example: ABC College"
                  value={formData.institution}
                  onChange={handleChange}
                  required
                  maxLength={200}
                />
              </label>

              <label>
                Field of Study
                <input
                  type="text"
                  name="field_of_study"
                  placeholder="Example: Computer Science"
                  value={formData.field_of_study}
                  onChange={handleChange}
                  maxLength={150}
                />
              </label>

              <label>
                Start Year
                <input
                  type="number"
                  name="start_year"
                  placeholder="Example: 2022"
                  value={formData.start_year}
                  onChange={handleChange}
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </label>

              <label>
                End Year
                <input
                  type="number"
                  name="end_year"
                  placeholder="Example: 2025"
                  value={formData.end_year}
                  onChange={handleChange}
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </label>

              <label>
                Grade / CGPA / Percentage
                <input
                  type="text"
                  name="grade"
                  placeholder="Example: 9.36 CGPA"
                  value={formData.grade}
                  onChange={handleChange}
                  maxLength={50}
                />
              </label>

              <div className="education-form-actions">
                <button
                  type="submit"
                  className="education-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Education'
                      : 'Save Education'}
                </button>

                <button
                  type="button"
                  className="education-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* EDUCATION RECORDS */}
        <section className="education-card">
          <h2>Education Details</h2>

          {loading ? (
            <div className="education-loading">
              Loading education details...
            </div>
          ) : educations.length === 0 ? (
            <div className="education-empty">
              <h3>No Education Details Added Yet</h3>
              <p>
                Add your academic qualifications to complete your profile.
              </p>
            </div>
          ) : (
            <div className="education-list">

              {educations.map((education) => (
                <div
                  className="education-item"
                  key={education.id}
                >
                  <h3>{education.qualification}</h3>

                  <p>
                    <strong>Institution:</strong>{' '}
                    {education.institution}
                  </p>

                  {education.field_of_study && (
                    <p>
                      <strong>Field of Study:</strong>{' '}
                      {education.field_of_study}
                    </p>
                  )}

                  <p>
                    <strong>Duration:</strong>{' '}
                    {education.start_year || 'Not specified'}
                    {' - '}
                    {education.end_year || 'Not specified'}
                  </p>

                  {education.grade && (
                    <p>
                      <strong>Grade:</strong>{' '}
                      {education.grade}
                    </p>
                  )}

                  <div className="education-item-actions">
                    <button
                      type="button"
                      className="education-edit-btn"
                      onClick={() => handleEdit(education)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="education-delete-btn"
                      onClick={() => handleDelete(education.id)}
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

export default Education
