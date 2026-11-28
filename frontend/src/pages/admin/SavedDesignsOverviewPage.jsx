import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage, resolveMediaUrl } from '../../services/api';

export function SavedDesignsOverviewPage() {
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/admin/saved-designs');
        if (active) setSavedDesigns(res.data?.data?.savedDesigns || []);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load saved designs overview.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout title="Saved Designs Overview">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p className="form-hint">
          Read-only overview of visualizations saved by users across the platform.
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        {loading ? (
          <p className="form-hint">Loading saved designs...</p>
        ) : savedDesigns.length === 0 ? (
          <div className="card">
            <p className="form-hint">No user visualizations have been saved yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Design Name</th>
                  <th>Owner</th>
                  <th>Regions</th>
                  <th>Saved Date</th>
                </tr>
              </thead>
              <tbody>
                {savedDesigns.map((item) => (
                  <tr key={`${item.projectId}-${item.designId}`}>
                    <td>
                      <img
                        src={resolveMediaUrl(item.finalImageUrl)}
                        alt={item.designName}
                        style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                      />
                    </td>
                    <td>
                      <strong>{item.designName}</strong>
                      <div className="form-hint">Project: {item.projectName}</div>
                    </td>
                    <td>
                      <strong>{item.ownerName}</strong>
                      <div className="form-hint">{item.ownerEmail}</div>
                    </td>
                    <td>{item.regionCount} region(s)</td>
                    <td>{new Date(item.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
