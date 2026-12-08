
import { useEffect, useState } from 'react'
import api from '../api'
import './AdminUserManagement.css'

function AdminUserManagement() {
  const [users, setUsers] = useState([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [accessDenied, setAccessDenied] = useState(false)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')
      setAccessDenied(false)

      const response = await api.get('/users/admin/users/')

      setUsers(response.data.users || [])
      setTotalUsers(response.data.total_users || 0)
    } catch (err) {
      if (err.response?.status === 403) {
        setAccessDenied(true)
        return
      }

      setError(
        err.response?.data?.message ||
        'Unable to load users. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const updateUser = async (userId, data) => {
    try {
      setUpdatingId(userId)
      setError('')
      setMessage('')

      const response = await api.patch(
        `/users/admin/users/${userId}/`,
        data
      )

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId
            ? { ...user, ...response.data.user }
            : user
        )
      )

      setMessage(response.data.message || 'User updated successfully!')
    } catch (err) {
      if (err.response?.status === 403) {
        setAccessDenied(true)
        return
      }

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to update user.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      user.username?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText) ||
      user.first_name?.toLowerCase().includes(searchText) ||
      user.last_name?.toLowerCase().includes(searchText)

    const matchesRole =
      roleFilter === 'all' || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  const getFullName = (user) => {
    const name = `${user.first_name || ''} ${user.last_name || ''}`.trim()
    return name || user.username
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  if (accessDenied) {
    return (
      <div className="admin-users-page">
        <div className="admin-users-access-denied">
          <div className="admin-users-access-icon">
            <span>!</span>
          </div>

          <h1>Access Denied</h1>

          <p>
            You do not have permission to access this page.
            Only administrators can manage users.
          </p>

          <a href="/login" className="admin-users-login-link">
            Go to Login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-users-page">
      <div className="admin-users-container">

        <div className="admin-users-header">
          <div>
            <span className="admin-users-label">ADMIN PANEL</span>
            <h1>User Management</h1>
            <p>View and manage registered users on HireHub.</p>
          </div>

          <button
            className="admin-users-refresh"
            onClick={fetchUsers}
            disabled={loading}
          >
            Refresh Users
          </button>
        </div>

        <div className="admin-users-summary">
          <div className="admin-users-summary-card">
            <span>Total Registered Users</span>
            <h2>{totalUsers}</h2>
            <p>Users registered on HireHub</p>
          </div>

          <div className="admin-users-summary-card">
            <span>Job Seekers</span>
            <h2>
              {users.filter((user) => user.role === 'job_seeker').length}
            </h2>
            <p>Candidate accounts</p>
          </div>

          <div className="admin-users-summary-card">
            <span>Recruiters</span>
            <h2>
              {users.filter((user) => user.role === 'recruiter').length}
            </h2>
            <p>Recruiter accounts</p>
          </div>

          <div className="admin-users-summary-card">
            <span>Active Users</span>
            <h2>
              {users.filter((user) => user.is_active).length}
            </h2>
            <p>Currently active accounts</p>
          </div>
        </div>

        {message && (
          <div className="admin-users-success">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-users-error">
            {error}
          </div>
        )}

        <div className="admin-users-content">

          <div className="admin-users-section-header">
            <div>
              <h2>Registered Users</h2>
              <p>Manage user roles and account status.</p>
            </div>

            <span className="admin-users-count">
              {filteredUsers.length} Users
            </span>
          </div>

          <div className="admin-users-filters">
            <input
              type="text"
              placeholder="Search by name, username or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="job_seeker">Job Seeker</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {loading ? (
            <div className="admin-users-empty">
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="admin-users-empty">
              <h3>No Users Found</h3>
              <p>No users match your search or selected filter.</p>
            </div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="admin-user-info">
                          <strong>{getFullName(user)}</strong>
                          <span>@{user.username}</span>
                          <small>ID: {user.id}</small>
                        </div>
                      </td>

                      <td>{user.email || 'Not provided'}</td>

                      <td>
                        <select
                          className="admin-user-role-select"
                          value={user.role}
                          disabled={updatingId === user.id}
                          onChange={(e) =>
                            updateUser(user.id, {
                              role: e.target.value,
                            })
                          }
                        >
                          <option value="job_seeker">Job Seeker</option>
                          <option value="recruiter">Recruiter</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className={`admin-user-status ${
                            user.is_active ? 'active' : 'inactive'
                          }`}
                          disabled={updatingId === user.id}
                          onClick={() =>
                            updateUser(user.id, {
                              is_active: !user.is_active,
                            })
                          }
                        >
                          {user.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </td>

                      <td>{formatDate(user.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default AdminUserManagement
