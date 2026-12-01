import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const EMPTY_FORM = { name: '', email: '', role: 'user', password: '' };

function isPasswordValid(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [details, setDetails] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const loadSequence = useRef(0);

  const loadUsers = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/users', {
        params: { search: search.trim(), role, page, limit: 25 },
      });
      if (sequence !== loadSequence.current) return;
      setUsers(res.data?.data?.users || []);
      setPages(res.data?.data?.pagination?.pages || 1);
    } catch (err) {
      if (sequence !== loadSequence.current) return;
      setError(extractErrorMessage(err, 'Failed to load users.'));
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }, [search, role, page]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 250);
    return () => {
      clearTimeout(timer);
      loadSequence.current += 1;
    };
  }, [loadUsers]);

  const openCreateForm = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setError('');
    setFormOpen(true);
  };

  const openEditForm = (user) => {
    setEditingUser(user);
    setForm({ name: user.name, email: user.email, role: user.role, password: '' });
    setError('');
    setFormOpen(true);
  };

  const saveUser = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (form.password && !isPasswordValid(form.password)) {
      setError('Password must be at least 8 characters and include at least one letter and one number.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };
      if (form.password) payload.password = form.password;
      if (editingUser) {
        await api.put(`/admin/users/${editingUser._id}`, payload);
        setMessage(`Updated ${payload.name}.`);
      } else {
        payload.password = form.password;
        await api.post('/admin/users', payload);
        setMessage(`Created ${payload.name}.`);
      }
      setFormOpen(false);
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save user.'));
    } finally {
      setSaving(false);
    }
  };

  const showDetails = async (user) => {
    setError('');
    try {
      const res = await api.get(`/admin/users/${user._id}`);
      setDetails(res.data?.data?.user || null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load user details.'));
    }
  };

  const deleteUser = async () => {
    if (!deleteTarget) return;
    if (String(deleteTarget._id) === String(currentUser?._id)) {
      setError('You cannot delete the currently authenticated admin.');
      setDeleteTarget(null);
      return;
    }
    setError('');
    setMessage('');
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setMessage(`Deleted ${deleteTarget.name}.`);
      setDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to delete user.'));
    }
  };

  return (
    <AdminLayout title="User Management">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p className="form-hint">
          Review registered accounts. Accounts with projects, sessions, feedback, or configuration history cannot be deleted.
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {message && <div className="alert alert-success" role="status">{message}</div>}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <label style={{ position: 'relative', flex: '1 1 260px', maxWidth: 420 }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: 11 }} />
            <input
              type="search"
              className="form-input"
              style={{ paddingLeft: 34 }}
              aria-label="Search users by name or email"
              placeholder="Search users by name or email"
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
            />
          </label>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            aria-label="Filter users by role"
            value={role}
            onChange={(event) => {
              setPage(1);
              setRole(event.target.value);
            }}
          >
            <option value="all">All roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadUsers} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateForm}>
            <Plus size={16} /> Add User
          </button>
        </div>

        {loading ? (
          <p className="form-hint" role="status">Loading users...</p>
        ) : users.length === 0 ? (
          <div className="card"><p className="form-hint">No users match the selected search and role.</p></div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Projects</th>
                    <th>Saved designs</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td><strong>{user.name}</strong></td>
                      <td>{user.email}</td>
                      <td><span className="badge badge-accent">{user.role}</span></td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>{user.projectCount}</td>
                      <td>{user.savedDesignCount}</td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => showDetails(user)}>
                            Details
                          </button>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditForm(user)}>
                            <Pencil size={13} /> Edit
                          </button>
                          {String(user._id) !== String(currentUser?._id) && (
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(user)}>
                              <Trash2 size={13} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10 }}>
              <span className="form-hint">Page {page} of {pages}</span>
              <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                Next
              </button>
            </div>
          </>
        )}
      </div>

      {formOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-form-title">
          <form className="modal-panel" onSubmit={saveUser}>
            <h2 id="user-form-title" style={{ marginBottom: 14 }}>{editingUser ? 'Edit User' : 'Add User'}</h2>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <div className="form-group">
              <label className="form-label" htmlFor="user-name">Name</label>
              <input id="user-name" className="form-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength={2} maxLength={80} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="user-email">Email</label>
              <input id="user-email" type="email" className="form-input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="user-role">Role</label>
              <select id="user-role" className="form-select" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="user-password">{editingUser ? 'New password (optional)' : 'Password'}</label>
              <input
                id="user-password"
                type="password"
                className="form-input"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                minLength={8}
                pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
                autoComplete="new-password"
                required={!editingUser}
              />
              <span className="form-hint">At least 8 characters, including a letter and a number.</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save User'}</button>
            </div>
          </form>
        </div>
      )}

      {details && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-details-title">
          <section className="modal-panel">
            <h2 id="user-details-title" style={{ marginBottom: 14 }}>User Details</h2>
            <p><strong>{details.name}</strong> · {details.role}</p>
            <p className="form-hint" style={{ marginTop: 6 }}>{details.email}</p>
            <p className="form-hint" style={{ marginTop: 12 }}>Joined {new Date(details.createdAt).toLocaleString()}</p>
            <p className="form-hint" style={{ marginTop: 6 }}>
              {details.projectCount} project(s), {details.savedDesignCount} saved design(s), {details.sessionCount} session(s), {details.feedbackCount} feedback submission(s)
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button type="button" className="btn btn-outline" onClick={() => setDetails(null)}>Close</button>
            </div>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-user-title">
          <section className="modal-panel" style={{ maxWidth: 440 }}>
            <h2 id="delete-user-title" style={{ marginBottom: 8 }}>Delete User?</h2>
            <p className="form-hint" style={{ fontSize: 14, marginBottom: 18 }}>
              Delete {deleteTarget.name}? Deletion is blocked if the account has projects, sessions, feedback, or configuration history.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={deleteUser}>Confirm Delete</button>
            </div>
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
