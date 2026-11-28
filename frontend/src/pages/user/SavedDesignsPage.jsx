import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, Upload } from 'lucide-react';
import { UserLayout } from '../../layouts/UserLayout';
import { api, extractErrorMessage, resolveMediaUrl } from '../../services/api';

export function SavedDesignsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/projects');
        if (active) setProjects(res.data?.data?.projects || []);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load your saved designs.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const savedItems = projects
    .flatMap((p) =>
      (p.savedDesigns || []).map((d) => ({
        ...d,
        projectId: p._id,
        projectName: p.projectName,
      }))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <UserLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>My Saved Designs</h1>
            <p className="form-hint" style={{ fontSize: 14 }}>
              Your saved room visualizations with preserved wall selections and paint settings.
            </p>
          </div>
          <Link to="/upload" className="btn btn-primary">
            <Upload size={16} /> Start New Visualization
          </Link>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <p className="form-hint">Loading saved designs...</p>
        ) : savedItems.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <h2 style={{ marginBottom: 8 }}>Your saved designs will appear here</h2>
            <p className="form-hint" style={{ marginBottom: 18 }}>
              You haven&apos;t saved any room visualizations yet.
            </p>
            <Link to="/upload" className="btn btn-primary">
              Start New Visualization
            </Link>
          </div>
        ) : (
          <div className="grid-cards">
            {savedItems.map((item) => (
              <article key={item.designId} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <img
                  src={resolveMediaUrl(item.finalImageUrl)}
                  alt={item.designName}
                  style={{ width: '100%', height: 185, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                />
                <div>
                  <h2 style={{ fontSize: 17 }}>{item.designName}</h2>
                  <p className="form-hint">
                    Room: {item.projectName}
                  </p>
                  <p className="form-hint">
                    Saved: {new Date(item.createdAt).toLocaleString()} · {item.wallSelection?.regions?.length || 0} region(s)
                  </p>
                </div>
                <Link
                  to={`/preview?projectId=${item.projectId}&designId=${item.designId}`}
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 'auto' }}
                >
                  <FolderOpen size={15} /> Open Saved Visualization
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}
