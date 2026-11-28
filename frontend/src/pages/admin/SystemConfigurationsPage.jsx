import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';

export function SystemConfigurationsPage() {
  const [configs, setConfigs] = useState([]);
  const [draftValues, setDraftValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/configurations');
      const list = res.data?.data?.configurations || [];
      setConfigs(list);
      setDraftValues(Object.fromEntries(list.map((c) => [c._id, String(c.value)])));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load system configurations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  const handleSave = async (cfg) => {
    setError('');
    setFeedback('');
    setSavingId(cfg._id);
    try {
      const res = await api.patch(`/admin/configurations/${cfg._id}`, {
        value: Number(draftValues[cfg._id]),
      });
      setFeedback(`Updated "${cfg.key}" to ${res.data?.data?.configuration?.value}.`);
      await loadConfigs();
    } catch (err) {
      setError(extractErrorMessage(err, `Failed to update ${cfg.key}.`));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminLayout title="System Configurations">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 820 }}>
        <p className="form-hint">
          Manage permitted non-secret application settings. Database, JWT, and media provider credentials remain in protected environment variables.
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {feedback && <div className="alert alert-success" role="status">{feedback}</div>}

        {loading ? (
          <p className="form-hint">Loading configurations...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {configs.map((cfg) => (
              <div key={cfg._id} className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
                <div style={{ flex: '1 1 280px' }}>
                  <div style={{ fontWeight: 600 }}>{cfg.key}</div>
                  <p className="form-hint">{cfg.description}</p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="number"
                    step="any"
                    aria-label={cfg.key}
                    className="form-input"
                    style={{ width: 130 }}
                    value={draftValues[cfg._id] ?? ''}
                    onChange={(e) => setDraftValues({ ...draftValues, [cfg._id]: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleSave(cfg)}
                    disabled={savingId === cfg._id}
                  >
                    <Save size={14} /> {savingId === cfg._id ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
