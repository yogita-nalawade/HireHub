
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import './Skills.css'

const emptyForm = {
  skill_name: '',
  skill_type: 'technical',
  proficiency_level: 'beginner',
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

function Skills() {
  const [skills, setSkills] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // GET: Fetch skills
  const fetchSkills = async () => {
    try {
      setError('')

      const response = await api.get('profiles/skills/')
      setSkills(response.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSkills()
  }, [])

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Open Add Skill form
  const handleAdd = () => {
    setFormData(emptyForm)
    setEditingId(null)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // Open Edit Skill form
  const handleEdit = (skill) => {
    setFormData({
      skill_name: skill.skill_name || '',
      skill_type: skill.skill_type || 'technical',
      proficiency_level: skill.proficiency_level || 'beginner',
    })

    setEditingId(skill.id)
    setFormOpen(true)
    setError('')
    setSuccess('')
  }

  // POST / PATCH: Save skill
  const handleSubmit = async (event) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingId) {
        await api.patch(
          `profiles/skills/${editingId}/`,
          formData
        )

        setSuccess('Skill updated successfully.')
      } else {
        await api.post('profiles/skills/', formData)

        setSuccess('Skill added successfully.')
      }

      setFormData(emptyForm)
      setEditingId(null)
      setFormOpen(false)

      await fetchSkills()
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

  // DELETE: Remove skill
  const handleDelete = async (skillId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this skill?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await api.delete(`profiles/skills/${skillId}/`)

      setSuccess('Skill deleted successfully.')

      setSkills((previous) =>
        previous.filter((skill) => skill.id !== skillId)
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="skills-page">

      {/* SIDEBAR */}
      <aside className="skills-sidebar">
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

          <Link to="/skills" className="active">
            Skills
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

        <Link to="/" className="skills-home">
          Back to Home
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="skills-main">

        <header className="skills-header">
          <div>
            <h1>My Skills</h1>
            <p>
              Add and manage your technical and professional skills.
            </p>
          </div>

          {!formOpen && (
            <button
              className="skills-add-btn"
              onClick={handleAdd}
              type="button"
            >
              + Add Skill
            </button>
          )}
        </header>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="skills-message skills-success">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="skills-message skills-error">
            {error}
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {formOpen && (
          <section className="skills-form-card">
            <h2>
              {editingId ? 'Edit Skill' : 'Add Skill'}
            </h2>

            <form
              className="skills-form"
              onSubmit={handleSubmit}
            >
              <label>
                Skill Name *
                <input
                  type="text"
                  name="skill_name"
                  placeholder="Example: Python"
                  value={formData.skill_name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                />
              </label>

              <label>
                Skill Type *
                <select
                  name="skill_type"
                  value={formData.skill_type}
                  onChange={handleChange}
                  required
                >
                  <option value="technical">
                    Technical
                  </option>

                  <option value="professional">
                    Professional
                  </option>
                </select>
              </label>

              <label>
                Proficiency Level *
                <select
                  name="proficiency_level"
                  value={formData.proficiency_level}
                  onChange={handleChange}
                  required
                >
                  <option value="beginner">
                    Beginner
                  </option>

                  <option value="intermediate">
                    Intermediate
                  </option>

                  <option value="advanced">
                    Advanced
                  </option>
                </select>
              </label>

              <div className="skills-form-actions">
                <button
                  type="submit"
                  className="skills-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Skill'
                      : 'Save Skill'}
                </button>

                <button
                  type="button"
                  className="skills-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SKILLS RECORDS */}
        <section className="skills-card">
          <h2>My Skill Details</h2>

          {loading ? (
            <div className="skills-loading">
              Loading skills...
            </div>
          ) : skills.length === 0 ? (
            <div className="skills-empty">
              <h3>No Skills Added Yet</h3>
              <p>
                Add your skills to showcase your professional abilities.
              </p>
            </div>
          ) : (
            <div className="skills-list">

              {skills.map((skill) => (
                <div
                  className="skills-item"
                  key={skill.id}
                >
                  <h3>{skill.skill_name}</h3>

                  <p>
                    <strong>Type:</strong>{' '}
                    {skill.skill_type === 'technical'
                      ? 'Technical'
                      : 'Professional'}
                  </p>

                  <p>
                    <strong>Proficiency:</strong>{' '}
                    {skill.proficiency_level
                      ? skill.proficiency_level.charAt(0).toUpperCase() +
                        skill.proficiency_level.slice(1)
                      : 'Not specified'}
                  </p>

                  <div className="skills-item-actions">
                    <button
                      type="button"
                      className="skills-edit-btn"
                      onClick={() => handleEdit(skill)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="skills-delete-btn"
                      onClick={() => handleDelete(skill.id)}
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

export default Skills
