
import { useEffect, useState } from 'react'
import api from '../api'
import './CompanyManagement.css'

function CompanyManagement() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    company_name: '',
    description: '',
    location: '',
    website: '',
    logo: null,
  })

  // Extract a readable error message from backend response
  const getErrorMessage = (err, defaultMessage) => {
    const errorData = err.response?.data

    if (!errorData) {
      return err.message || defaultMessage
    }

    if (typeof errorData === 'string') {
      return errorData
    }

    if (errorData.detail) {
      return errorData.detail
    }

    if (errorData.message) {
      return errorData.message
    }

    if (errorData.error) {
      return errorData.error
    }

    if (typeof errorData === 'object') {
      return Object.entries(errorData)
        .map(([field, messages]) => {
          const readableMessages = Array.isArray(messages)
            ? messages.join(', ')
            : typeof messages === 'object'
              ? JSON.stringify(messages)
              : messages

          return `${field}: ${readableMessages}`
        })
        .join(' | ')
    }

    return defaultMessage
  }

  const fetchCompanies = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/companies/')
      setCompanies(response.data)
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to load company details.')
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const handleChange = (e) => {
    const { name, value, files } = e.target

    if (name === 'logo') {
      setFormData((prev) => ({
        ...prev,
        logo: files[0] || null,
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const resetForm = () => {
    setFormData({
      company_name: '',
      description: '',
      location: '',
      website: '',
      logo: null,
    })

    setEditingId(null)

    const fileInput = document.getElementById('company-logo')
    if (fileInput) fileInput.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    try {
      const data = new FormData()

      data.append('company_name', formData.company_name)
      data.append('description', formData.description)
      data.append('location', formData.location)
      data.append('website', formData.website)

      if (formData.logo) {
        data.append('logo', formData.logo)
      }

      if (editingId) {
        await api.patch(`/companies/${editingId}/`, data)
        setMessage('Company updated successfully!')
      } else {
        await api.post('/companies/', data)
        setMessage('Company added successfully!')
      }

      resetForm()
      await fetchCompanies()
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to save company details.')
      )
    }
  }

  const handleEdit = (company) => {
    setEditingId(company.id)

    setFormData({
      company_name: company.company_name || '',
      description: company.description || '',
      location: company.location || '',
      website: company.website || '',
      logo: null,
    })

    setMessage('')
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleDelete = async (companyId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this company?'
    )

    if (!confirmed) return

    try {
      setError('')
      setMessage('')

      await api.delete(`/companies/${companyId}/`)

      setMessage('Company deleted successfully!')

      if (editingId === companyId) {
        resetForm()
      }

      await fetchCompanies()
    } catch (err) {
      console.error(
        'Company delete error:',
        err.response?.data || err
      )

      setError(
        getErrorMessage(err, 'Unable to delete company.')
      )
    }
  }

  if (loading) {
    return (
      <div className="company-page">
        <div className="company-loading">
          Loading company details...
        </div>
      </div>
    )
  }

  return (
    <div className="company-page">
      <div className="company-container">

        <div className="company-header">
          <p className="company-tag">RECRUITER WORKSPACE</p>
          <h1>Company Management</h1>
          <p>
            Manage your company information and brand identity.
          </p>
        </div>

        {message && (
          <div className="company-message">
            {message}
          </div>
        )}

        {error && (
          <div className="company-error">
            {error}
          </div>
        )}

        <div className="company-form-card">
          <h2>
            {editingId ? 'Update Company' : 'Add New Company'}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="company-form-grid">

              <div className="company-field">
                <label>Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  maxLength={200}
                  required
                />
              </div>

              <div className="company-field">
                <label>Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter company location"
                  maxLength={200}
                  required
                />
              </div>

              <div className="company-field company-full-width">
                <label>Website</label>
                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://www.example.com"
                />
              </div>

              <div className="company-field company-full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us about your company"
                  rows="4"
                />
              </div>

              <div className="company-field company-full-width">
                <label>Company Logo (JPG, JPEG, PNG – Max 2 MB)</label>
                <input
                  id="company-logo"
                  type="file"
                  name="logo"
                  accept=".jpg,.jpeg,.png"
                  onChange={handleChange}
                />
              </div>

            </div>

            <div className="company-form-actions">
              <button type="submit" className="company-submit-btn">
                {editingId ? 'Update Company' : 'Add Company'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="company-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="company-list-header">
          <div>
            <h2>Your Companies</h2>
            <p>View and manage your registered companies.</p>
          </div>

          <span>{companies.length} Companies</span>
        </div>

        {companies.length === 0 ? (
          <div className="company-empty">
            <h3>No companies added yet</h3>
            <p>Add your company details using the form above.</p>
          </div>
        ) : (
          <div className="company-grid">
            {companies.map((company) => (
              <div className="company-card" key={company.id}>

                <div className="company-card-top">
                  {company.logo ? (
                    <img
                      src={
                        company.logo.startsWith('http')
                          ? company.logo
                          : `http://127.0.0.1:8000${company.logo}`
                      }
                      alt={`${company.company_name} logo`}
                      className="company-logo"
                    />
                  ) : (
                    <div className="company-logo-placeholder">
                      {company.company_name?.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div>
                    <h3>{company.company_name}</h3>
                    <p>{company.location}</p>
                  </div>
                </div>

                <p className="company-description">
                  {company.description || 'No description provided.'}
                </p>

                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="company-website"
                  >
                    Visit Website ↗
                  </a>
                )}

                <div className="company-card-actions">
                  <button
                    type="button"
                    className="company-edit-btn"
                    onClick={() => handleEdit(company)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="company-delete-btn"
                    onClick={() => handleDelete(company.id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default CompanyManagement
