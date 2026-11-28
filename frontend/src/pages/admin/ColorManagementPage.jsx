import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';

const ALL_FINISHES = ['matte', 'eggshell', 'satin', 'semi-gloss', 'gloss'];

const EMPTY_FORM = {
  name: '',
  hexCode: '#C96F4A',
  brand: 'WallPalette Studio',
  finishes: ['matte', 'eggshell'],
  categories: 'Warm, Accent',
  isActive: true,
};

export function ColorManagementPage() {
  const [colors, setColors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingColor, setEditingColor] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [modalError, setModalError] = useState('');
  const [hexError, setHexError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);

  const loadColors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/colors?includeInactive=true');
      setColors(res.data?.data?.colors || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load paint colours.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColors();
  }, []);

  const openAddModal = () => {
    setEditingColor(null);
    setForm(EMPTY_FORM);
    setModalError('');
    setHexError('');
    setModalOpen(true);
  };

  const openEditModal = (color) => {
    setEditingColor(color);
    setForm({
      name: color.name,
      hexCode: color.hexCode,
      brand: color.brand,
      finishes: color.finishes || ['matte'],
      categories: (color.categories || []).join(', '),
      isActive: color.isActive,
    });
    setModalError('');
    setHexError('');
    setModalOpen(true);
  };

  const toggleFinish = (finish) => {
    setForm((prev) => {
      const exists = prev.finishes.includes(finish);
      const next = exists ? prev.finishes.filter((f) => f !== finish) : [...prev.finishes, finish];
      return { ...prev, finishes: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError('');
    setHexError('');
    setFeedback('');

    if (!form.name.trim() || !form.brand.trim()) {
      setModalError('Colour name and brand are required.');
      return;
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(form.hexCode.trim())) {
      setHexError('HEX code must be in #RRGGBB format.');
      return;
    }
    if (form.finishes.length === 0) {
      setModalError('Please select at least one finish option.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        hexCode: form.hexCode.trim().toUpperCase(),
        brand: form.brand.trim(),
        finishes: form.finishes,
        categories: form.categories
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        isActive: form.isActive,
      };

      if (editingColor) {
        await api.put(`/colors/${editingColor._id}`, payload);
        setFeedback(`Updated "${payload.name}".`);
      } else {
        await api.post('/colors', payload);
        setFeedback(`Added "${payload.name}".`);
      }
      setModalOpen(false);
      await loadColors();
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Failed to save colour.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmTarget) return;
    setError('');
    setFeedback('');
    try {
      const res = await api.delete(`/colors/${confirmTarget._id}`);
      setFeedback(res.data?.message || 'Colour updated.');
      setConfirmTarget(null);
      await loadColors();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to remove colour.'));
      setConfirmTarget(null);
    }
  };

  const filtered = colors.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.hexCode.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Colour Management">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <input
            type="search"
            className="form-input"
            style={{ maxWidth: 320 }}
            placeholder="Search colours by name, HEX, or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} /> Add New Colour
          </button>
        </div>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {feedback && <div className="alert alert-success" role="status">{feedback}</div>}

        {loading ? (
          <p className="form-hint">Loading paint colours...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Swatch</th>
                  <th>Name</th>
                  <th>HEX / RGB</th>
                  <th>Brand</th>
                  <th>Finishes</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((color) => (
                  <tr key={color._id}>
                    <td>
                      <span
                        className="swatch-chip"
                        style={{ display: 'inline-block', backgroundColor: color.hexCode }}
                        title={color.hexCode}
                      />
                    </td>
                    <td>
                      <strong>{color.name}</strong>
                      <div className="form-hint">{(color.categories || []).join(', ')}</div>
                    </td>
                    <td>
                      <code>{color.hexCode}</code>
                      <div className="form-hint">
                        rgb({color.rgb?.r}, {color.rgb?.g}, {color.rgb?.b})
                      </div>
                    </td>
                    <td>{color.brand}</td>
                    <td>{(color.finishes || []).join(', ')}</td>
                    <td>
                      <span className={`badge ${color.isActive ? 'badge-active' : 'badge-inactive'}`}>
                        {color.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditModal(color)}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setConfirmTarget(color)}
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <h2 style={{ marginBottom: 14 }}>{editingColor ? 'Update Paint Colour' : 'Add New Paint Colour'}</h2>
            {modalError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
                {modalError}
              </div>
            )}
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label htmlFor="color-name" className="form-label">Colour Name</label>
                <input
                  id="color-name"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="color-hex" className="form-label">HEX Code</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input
                    type="color"
                    aria-label="Colour picker"
                    value={/^#[0-9A-Fa-f]{6}$/.test(form.hexCode) ? form.hexCode : '#C96F4A'}
                    onChange={(e) => {
                      setHexError('');
                      setForm({ ...form, hexCode: e.target.value.toUpperCase() });
                    }}
                    style={{ width: 46, height: 38, border: '1px solid var(--color-border)', borderRadius: 6 }}
                  />
                  <input
                    id="color-hex"
                    className="form-input"
                    value={form.hexCode}
                    aria-invalid={Boolean(hexError)}
                    onChange={(e) => {
                      setHexError('');
                      setForm({ ...form, hexCode: e.target.value });
                    }}
                    placeholder="#6FA3B8"
                    required
                  />
                </div>
                {hexError && (
                  <span className="form-error" role="alert">
                    {hexError}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="color-brand" className="form-label">Brand / Manufacturer</label>
                <input
                  id="color-brand"
                  className="form-input"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <span className="form-label">Supported Finishes</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  {ALL_FINISHES.map((fin) => (
                    <label key={fin} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={form.finishes.includes(fin)}
                        onChange={() => toggleFinish(fin)}
                      />
                      {fin}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="color-categories" className="form-label">Categories (comma-separated)</label>
                <input
                  id="color-categories"
                  className="form-input"
                  value={form.categories}
                  onChange={(e) => setForm({ ...form, categories: e.target.value })}
                  placeholder="Blue, Cool, Accent"
                />
              </div>

              {editingColor && (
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
                  {saving ? 'Saving...' : 'Save Colour'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Removal Dialog */}
      {confirmTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" style={{ maxWidth: 420 }}>
            <h2 style={{ marginBottom: 8 }}>Remove Paint Colour</h2>
            <p className="form-hint" style={{ fontSize: 14, marginBottom: 18 }}>
              Remove <strong>{confirmTarget.name}</strong>? If this colour is referenced by existing saved designs, it will be safely deactivated instead of deleted.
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
