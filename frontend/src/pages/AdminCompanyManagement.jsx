
import { useEffect, useState } from 'react'
import api from '../api'
import './AdminCompanyManagement.css'

function AdminCompanyManagement() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [accessDenied, setAccessDenied] = useState(false)
  const [search, setSearch] = useState('')
  const [editingCompany, setEditingCompany] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetchCompanies = async () => {
    try {
      setLoading(true)
      setError('')
      setAccessDenied(false)

      const response = await api.get('/companies/admin/')

      setCompanies(response.data.companies || [])
    } catch (err) {
      if (err.response?.status === 403) {
        setAccessDenied(true)
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to load companies. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const handleEdit = (company) => {
    setEditingCompany({
      ...company,
      company_name: company.company_name || '',
      description: company.description || '',
      location: company.location || '',
      website: company.website || '',
    })
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target

    setEditingCompany((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!editingCompany) return

    try {
      setSaving(true)
      setError('')

      const response = await api.patch(
        `/companies/admin/${editingCompany.id}/`,
        {
          company_name: editingCompany.company_name,
          description: editingCompany.description,
          location: editingCompany.location,
          website: editingCompany.website,
        }
      )

      setCompanies((previous) =>
        previous.map((company) =>
          company.id === editingCompany.id
            ? response.data
            : company
        )
      )

      setEditingCompany(null)
      alert('Company details updated successfully!')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update company details.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (company) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${company.company_name}?`
    )

    if (!confirmed) return

    try {
      setError('')

      await api.delete(`/companies/admin/${company.id}/`)

      setCompanies((previous) =>
        previous.filter((item) => item.id !== company.id)
      )

      alert('Company deleted successfully!')
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to delete company.'

      setError(message)
    }
  }

  const filteredCompanies = companies.filter((company) => {
    const searchText = search.toLowerCase()

    return (
      company.company_name?.toLowerCase().includes(searchText) ||
      company.location?.toLowerCase().includes(searchText) ||
      company.recruiter_username?.toLowerCase().includes(searchText) ||
      company.recruiter_email?.toLowerCase().includes(searchText)
    )
  })

  if (loading) {
    return (
      <div className="admin-company-page">
        <div className="company-loading">
          Loading companies...
        </div>
      </div>
    )
  }

  if (accessDenied) {
    return (
      <div className="admin-company-page">
        <div className="company-access-denied">
          <h2>Access Denied</h2>
          <p>
            You do not have permission to access this page.
            Only administrators can manage companies.
          </p>
          <button onClick={() => window.location.href = '/login'}>
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-company-page">
      <div className="admin-company-header">
        <div>
          <p className="company-page-tag">ADMINISTRATION</p>
          <h1>Company Management</h1>
          <p>View and manage registered companies on HireHub.</p>
        </div>

        <button
          className="company-refresh-btn"
          onClick={fetchCompanies}
        >
          ↻ Refresh Companies
        </button>
      </div>

      {error && (
        <div className="company-error">
          {error}
        </div>
      )}

      <div className="company-stats-grid">
        <div className="company-stat-card">
          <span className="company-stat-icon">🏢</span>
          <div>
            <p>Total Companies</p>
            <h2>{companies.length}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <span className="company-stat-icon">💼</span>
          <div>
            <p>Total Job Postings</p>
            <h2>
              {companies.reduce(
                (total, company) =>
                  total + (company.total_jobs || 0),
                0
              )}
            </h2>
          </div>
        </div>
      </div>

      <div className="company-list-section">
        <div className="company-list-header">
          <div>
            <h2>Registered Companies</h2>
            <p>Manage company information and recruiter details.</p>
          </div>

          <input
            type="text"
            placeholder="Search company, location or recruiter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="company-search-input"
          />
        </div>

        {filteredCompanies.length === 0 ? (
          <div className="company-empty">
            <span>🏢</span>
            <h3>No Companies Found</h3>
            <p>
              {search
                ? 'Try searching with another keyword.'
                : 'No companies have been registered yet.'}
            </p>
          </div>
        ) : (
          <div className="company-cards-grid">
            {filteredCompanies.map((company) => (
              <div className="admin-company-card" key={company.id}>
                <div className="admin-company-card-top">
                  <div className="admin-company-logo">
                    {company.logo ? (
                      <img
                        src={company.logo}
                        alt={company.company_name}
                      />
                    ) : (
                      <span>🏢</span>
                    )}
                  </div>

                  <span className="company-id">
                    ID: #{company.id}
                  </span>
                </div>

                <h3>{company.company_name}</h3>

                <p className="company-description">
                  {company.description || 'No description available.'}
                </p>

                <div className="company-information">
                  <p>
                    <strong>Location:</strong>{' '}
                    {company.location || 'Not provided'}
                  </p>

                  <p>
                    <strong>Recruiter:</strong>{' '}
                    {company.recruiter_username || 'Not available'}
                  </p>

                  <p>
                    <strong>Email:</strong>{' '}
                    {company.recruiter_email || 'Not available'}
                  </p>

                  <p>
                    <strong>Total Jobs:</strong>{' '}
                    {company.total_jobs ?? 0}
                  </p>
                </div>

                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="company-website-link"
                  >
                    Visit Website ↗
                  </a>
                )}

                <div className="company-card-actions">
                  <button
                    className="company-edit-btn"
                    onClick={() => handleEdit(company)}
                  >
                    Edit
                  </button>

                  <button
                    className="company-delete-btn"
                    onClick={() => handleDelete(company)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingCompany && (
        <div className="company-modal-overlay">
          <div className="company-edit-modal">
            <h2>Edit Company Details</h2>
            <p>Update the selected company's information.</p>

            <form onSubmit={handleUpdate}>
              <label>Company Name</label>
              <input
                type="text"
                name="company_name"
                value={editingCompany.company_name}
                onChange={handleEditChange}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={editingCompany.description}
                onChange={handleEditChange}
              />

              <label>Location</label>
              <input
                type="text"
                name="location"
                value={editingCompany.location}
                onChange={handleEditChange}
                required
              />

              <label>Website</label>
              <input
                type="url"
                name="website"
                value={editingCompany.website}
                onChange={handleEditChange}
              />

              <div className="company-modal-actions">
                <button
                  type="button"
                  className="company-cancel-btn"
                  onClick={() => setEditingCompany(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="company-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCompanyManagement
