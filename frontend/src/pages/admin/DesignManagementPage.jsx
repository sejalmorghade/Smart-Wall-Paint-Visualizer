import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage, resolveMediaUrl } from '../../services/api';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Geometric',
  scale: 1,
  repeat: 'repeat',
  isActive: true,
};

export function DesignManagementPage() {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPattern, setEditingPattern] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [modalError, setModalError] = useState('');
  const [imageError, setImageError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadPatterns = async () => {
    setLoading(true);
    try {
      const res = await api.get('/patterns?includeInactive=true');
      setPatterns(res.data?.data?.patterns || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load available patterns.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatterns();
  }, []);

  const openAddModal = () => {
    setEditingPattern(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setModalError('');
    setImageError('');
    setModalOpen(true);
  };

  const openEditModal = (pat) => {
    setEditingPattern(pat);
    setForm({
      name: pat.name,
      description: pat.description || '',
      category: pat.category,
      scale: pat.scalingInfo?.scale ?? 1,
      repeat: pat.scalingInfo?.repeat || 'repeat',
      isActive: pat.isActive,
    });
    setImageFile(null);
    setModalError('');
    setImageError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError('');
    setImageError('');
    setFeedback('');

    if (!form.name.trim() || !form.category.trim()) {
      setModalError('Pattern name and category are required.');
      return;
    }
    if (!editingPattern && !imageFile) {
      setImageError('A JPG or PNG pattern image is required.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('description', form.description.trim());
      fd.append('category', form.category.trim());
      fd.append('scalingInfo', JSON.stringify({ scale: Number(form.scale), repeat: form.repeat }));
      fd.append('isActive', String(form.isActive));
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingPattern) {
        await api.put(`/patterns/${editingPattern._id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setFeedback(`Updated "${form.name.trim()}".`);
      } else {
        await api.post('/patterns', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setFeedback(`Added "${form.name.trim()}".`);
      }

      setModalOpen(false);
      await loadPatterns();
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Failed to save pattern.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmTarget) return;
    setError('');
    setFeedback('');
    try {
      const res = await api.delete(`/patterns/${confirmTarget._id}`);
      setFeedback(res.data?.message || 'Pattern updated.');
      setConfirmTarget(null);
      await loadPatterns();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to remove pattern.'));
      setConfirmTarget(null);
    }
  };

  return (
    <AdminLayout title="Design & Pattern Management">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <p className="form-hint">Central design/pattern catalogue available for user wall visualizations.</p>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} /> Add New Design
          </button>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {feedback && <div className="alert alert-success" role="status">{feedback}</div>}

        {loading ? (
          <p className="form-hint">Loading designs...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Name &amp; Description</th>
                  <th>Category</th>
                  <th>Dimensions / Scale</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patterns.map((pat) => (
                  <tr key={pat._id}>
                    <td>
                      <img
                        src={resolveMediaUrl(pat.imageUrl)}
                        alt={pat.name}
                        style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                      />
                    </td>
                    <td>
                      <strong>{pat.name}</strong>
                      <div className="form-hint">{pat.description}</div>
                    </td>
                    <td>{pat.category}</td>
                    <td>
                      {pat.dimensions?.width}×{pat.dimensions?.height}px
                      <div className="form-hint">
                        Scale {pat.scalingInfo?.scale ?? 1} · {pat.scalingInfo?.repeat || 'repeat'}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${pat.isActive ? 'badge-active' : 'badge-inactive'}`}>
                        {pat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditModal(pat)}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmTarget(pat)}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <h2 style={{ marginBottom: 14 }}>{editingPattern ? 'Update Pattern' : 'Add New Pattern'}</h2>
            {modalError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
                {modalError}
              </div>
            )}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label htmlFor="pat-name" className="form-label">Design Name</label>
                <input
                  id="pat-name"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="pat-desc" className="form-label">Description</label>
                <textarea
                  id="pat-desc"
                  rows={2}
                  className="form-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="pat-cat" className="form-label">Category / Style</label>
                <input
                  id="pat-cat"
                  className="form-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Geometric, Floral..."
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label htmlFor="pat-scale" className="form-label">Scale (0.1 – 10)</label>
                  <input
                    id="pat-scale"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="10"
                    className="form-input"
                    value={form.scale}
                    onChange={(e) => setForm({ ...form, scale: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="pat-repeat" className="form-label">Repeat Mode</label>
                  <select
                    id="pat-repeat"
                    className="form-select"
                    value={form.repeat}
                    onChange={(e) => setForm({ ...form, repeat: e.target.value })}
                  >
                    <option value="repeat">repeat</option>
                    <option value="repeat-x">repeat-x</option>
                    <option value="repeat-y">repeat-y</option>
                    <option value="no-repeat">no-repeat</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="pat-image" className="form-label">
                  Pattern Image (JPG / PNG) {editingPattern ? '(Optional to replace)' : ''}
                </label>
                <input
                  id="pat-image"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={(e) => {
                    setImageError('');
                    setImageFile(e.target.files?.[0] || null);
                  }}
                />
                {imageError && (
                  <span className="form-error" role="alert">
                    {imageError}
                  </span>
                )}
              </div>

              {editingPattern && (
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    Active (available for new user selections)
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Design'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 420 }}>
            <h2 style={{ marginBottom: 8 }}>Remove Pattern</h2>
            <p className="form-hint" style={{ fontSize: 14, marginBottom: 18 }}>
              Remove <strong>{confirmTarget.name}</strong>? If referenced by saved designs, it will be deactivated instead of deleted.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleConfirmRemove}>
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
