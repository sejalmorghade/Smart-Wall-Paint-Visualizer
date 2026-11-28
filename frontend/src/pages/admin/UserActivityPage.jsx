import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';

export function UserActivityPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/admin/activity');
        if (active) setActivities(res.data?.data?.activities || []);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load recorded user activity.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout title="User Activity">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p className="form-hint">
          Application activity recorded for administration and analytics (sessions, uploads, saved designs, and feedback).
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        {loading ? (
          <p className="form-hint">Loading recorded activity...</p>
        ) : activities.length === 0 ? (
          <div className="card">
            <p className="form-hint">No recorded user activity yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Activity</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.userName}</strong>
                      <div className="form-hint">{item.userEmail}</div>
                    </td>
                    <td>{item.description}</td>
                    <td>{new Date(item.timestamp).toLocaleString()}</td>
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
