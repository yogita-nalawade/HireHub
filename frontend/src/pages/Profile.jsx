
import './Profile.css'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [formData, setFormData] = useState({})
  const [resumeFile, setResumeFile] = useState(null)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('profiles/profile/')
      setProfile(response.data)

      setFormData({
        full_name: response.data.full_name || '',
        date_of_birth: response.data.date_of_birth || '',
        gender: response.data.gender || '',
        address: response.data.address || '',
        city: response.data.city || '',
        highest_qualification: response.data.highest_qualification || '',
        college_name: response.data.college_name || '',
        experience_years: response.data.experience_years ?? 0,
        skills: response.data.skills || '',
      })
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Unable to load profile information.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleEdit = () => {
    setSuccess('')
    setError('')
    setResumeFile(null)

    setFormData({
      full_name: profile.full_name || '',
      date_of_birth: profile.date_of_birth || '',
      gender: profile.gender || '',
      address: profile.address || '',
      city: profile.city || '',
      highest_qualification: profile.highest_qualification || '',
      college_name: profile.college_name || '',
      experience_years: profile.experience_years ?? 0,
      skills: profile.skills || '',
    })

    setEditing(true)
  }

  const handleCancel = () => {
    setEditing(false)
    setError('')
    setResumeFile(null)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const data = new FormData()

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value)
      })

      if (resumeFile) {
        data.append('resume', resumeFile)
      }

      const response = await api.patch('profiles/profile/', data)

      setProfile(response.data)
      setEditing(false)
      setResumeFile(null)
      setSuccess('Profile updated successfully!')
    } catch (err) {
      const errors = err.response?.data

      if (errors && typeof errors === 'object') {
        const messages = Object.entries(errors)
          .map(([field, value]) =>
            `${field}: ${Array.isArray(value) ? value.join(', ') : value}`
          )
          .join(' | ')

        setError(messages || 'Unable to update profile.')
      } else {
        setError('Unable to update profile. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="profile-loading">Loading Profile...</div>
  }

  if (error && !profile) {
    return <div className="profile-error">{error}</div>
  }

  if (!profile) {
    return (
      <div className="profile-loading">
        No profile information found.
      </div>
    )
  }

  const details = [
    { label: 'Full Name', value: profile.full_name },
    { label: 'Date of Birth', value: profile.date_of_birth },
    { label: 'Gender', value: profile.gender },
    { label: 'Address', value: profile.address },
    { label: 'City', value: profile.city },
    { label: 'Highest Qualification', value: profile.highest_qualification },
    { label: 'College Name', value: profile.college_name },
    { label: 'Experience', value: `${profile.experience_years ?? 0} Years` },
    { label: 'Skills', value: profile.skills },
  ]

  return (
    <div className="profile-page">
      <aside className="profile-sidebar">
        <h2>HireHub</h2>

        <nav>
          <Link to="/jobseeker-dashboard">Dashboard</Link>
          <Link to="/profile" className="active">My Profile</Link>
          <Link to="/education">Education</Link>
          <Link to="/skills">Skills</Link>
          <Link to="/work-experience">Work Experience</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/my-applications">My Applications</Link>
          <Link to="/my-interviews">My Interviews</Link>
        </nav>

        <Link to="/" className="profile-home">Back to Home</Link>
      </aside>

      <main className="profile-main">
        <header className="profile-header">
          <div>
            <h1>My Profile</h1>
            <p>Manage your personal and professional information.</p>
          </div>
        </header>

        {success && (
          <div className="profile-success">{success}</div>
        )}

        {error && profile && (
          <div className="profile-error">{error}</div>
        )}

        <section className="profile-card">
          <div className="profile-card-heading">
            <div>
              <h2>Personal & Professional Details</h2>
              <p>Your profile information</p>
            </div>

            {!editing && (
              <button
                type="button"
                className="edit-profile-btn"
                onClick={handleEdit}
              >
                Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form className="edit-profile-form" onSubmit={handleSave}>
              <label>
                Full Name
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Date of Birth
                <input
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth || ''}
                  onChange={handleChange}
                />
              </label>

              <label>
                Gender
                <input
                  type="text"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  placeholder="Enter gender"
                />
              </label>

              <label>
                Address
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                />
              </label>

              <label>
                City
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </label>

              <label>
                Highest Qualification
                <input
                  type="text"
                  name="highest_qualification"
                  value={formData.highest_qualification}
                  onChange={handleChange}
                  placeholder="e.g. B.Sc Computer Science"
                />
              </label>

              <label>
                College Name
                <input
                  type="text"
                  name="college_name"
                  value={formData.college_name}
                  onChange={handleChange}
                  placeholder="Enter college name"
                />
              </label>

              <label>
                Experience (Years)
                <input
                  type="number"
                  name="experience_years"
                  min="0"
                  value={formData.experience_years}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Skills
                <textarea
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="e.g. Python, Django, SQL, React"
                />
              </label>

              <label>
                Upload Resume (PDF, Maximum 5 MB)
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) =>
                    setResumeFile(e.target.files?.[0] || null)
                  }
                />
              </label>

              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="profile-details">
              {details.map((item) => (
                <div className="profile-detail-item" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value || 'Not added yet'}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="profile-card resume-card">
          <h2>My Resume</h2>

          {profile.resume ? (
            <a
              href={
                profile.resume.startsWith('http')
                  ? profile.resume
                  : `http://127.0.0.1:8000${profile.resume}`
              }
              target="_blank"
              rel="noreferrer"
            >
              View Uploaded Resume
            </a>
          ) : (
            <p>No resume uploaded yet.</p>
          )}
        </section>
      </main>
    </div>
  )
}

export default Profile
