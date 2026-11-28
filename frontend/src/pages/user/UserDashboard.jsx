import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FolderOpen, Star, ArrowRight } from 'lucide-react';
import { UserLayout } from '../../layouts/UserLayout';
import { useAuth } from '../../context/AuthContext';
import { api, extractErrorMessage, resolveMediaUrl } from '../../services/api';

export function UserDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackErr, setFeedbackErr] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get('/projects');
        if (active) setProjects(res.data?.data?.projects || []);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load your room projects.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const allSavedDesigns = projects
    .flatMap((p) =>
      (p.savedDesigns || []).map((d) => ({
        ...d,
        projectId: p._id,
        projectName: p.projectName,
      }))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackErr('');
    setFeedbackMsg('');
    if (!rating) {
      setFeedbackErr('Please select a rating from 1 to 5.');
      return;
    }

    setSubmittingFeedback(true);
    try {
      await api.post('/feedback', { rating, comment: comment.trim() || null });
      setFeedbackMsg('Thank you! Your satisfaction feedback has been recorded.');
      setRating(0);
      setComment('');
    } catch (err) {
      setFeedbackErr(extractErrorMessage(err, 'Unable to submit feedback right now.'));
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <UserLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {/* Welcome Hero */}
        <section className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 20 }}>
          <div>
            <h1>Welcome Back, {user?.name}</h1>
            <p style={{ color: 'var(--color-muted-text)', marginTop: 6 }}>
              Upload a room photo, select your walls manually, and visualize your ideal paint shade before painting.
            </p>
          </div>
          <Link to="/upload" className="btn btn-primary">
            <Upload size={17} /> Start New Visualization
          </Link>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {/* Recent Saved Designs */}
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2>Your Saved Designs</h2>
              <p className="form-hint">Reopen any saved visualization with its preserved wall selections and colours.</p>
            </div>
            <Link to="/saved-designs" className="btn btn-outline btn-sm">
              View All Saved Designs <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="form-hint">Loading your projects and saved designs...</p>
          ) : allSavedDesigns.length === 0 ? (
            <div className="card-muted" style={{ textAlign: 'center', padding: 28 }}>
              <p style={{ fontWeight: 500, marginBottom: 8 }}>Your saved designs will appear here</p>
              <p className="form-hint" style={{ marginBottom: 14 }}>
                Upload a room photo to create your first wall paint visualization.
              </p>
              <Link to="/upload" className="btn btn-primary btn-sm">
                Upload Room Photo
              </Link>
            </div>
          ) : (
            <div className="grid-cards">
              {allSavedDesigns.slice(0, 6).map((item) => (
                <article key={item.designId} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <img
                    src={resolveMediaUrl(item.finalImageUrl)}
                    alt={`${item.designName} visualization`}
                    style={{ width: '100%', height: 165, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                  />
                  <div>
                    <h3 style={{ fontSize: 16 }}>{item.designName}</h3>
                    <p className="form-hint">
                      {item.projectName} · {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Link
                    to={`/preview?projectId=${item.projectId}&designId=${item.designId}`}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 'auto' }}
                  >
                    <FolderOpen size={14} /> Open Design
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Uploaded Room Projects */}
        {projects.length > 0 && (
          <section className="card">
            <h2 style={{ marginBottom: 6 }}>Your Room Projects</h2>
            <p className="form-hint" style={{ marginBottom: 16 }}>
              Continue selecting walls or trying new shades on a previously uploaded room photo.
            </p>
            <div className="grid-cards">
              {projects.slice(0, 4).map((proj) => (
                <article key={proj._id} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <img
                    src={resolveMediaUrl(proj.originalImageUrl)}
                    alt={proj.projectName}
                    style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--color-border)' }}
                  />
                  <div>
                    <h3 style={{ fontSize: 16 }}>{proj.projectName}</h3>
                    <p className="form-hint">
                      {proj.wallSelection?.regions?.length || 0} wall region(s) · {proj.savedDesigns?.length || 0} saved
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    <Link to={`/wall-selection?projectId=${proj._id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                      Edit Walls
                    </Link>
                    <Link to={`/preview?projectId=${proj._id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      Preview
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Optional User Satisfaction Feedback (supports SRS KPI) */}
        <section className="card">
          <h2 style={{ marginBottom: 6 }}>Share Your Feedback (Optional)</h2>
          <p className="form-hint" style={{ marginBottom: 14 }}>
            How satisfied are you with your WallPalette visualization experience?
          </p>

          {feedbackErr && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 12 }}>
              {feedbackErr}
            </div>
          )}
          {feedbackMsg && (
            <div className="alert alert-success" role="status" style={{ marginBottom: 12 }}>
              {feedbackMsg}
            </div>
          )}

          <form onSubmit={handleFeedbackSubmit} style={{ maxWidth: 520 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRating(val)}
                  className={`btn btn-sm ${rating === val ? 'btn-primary' : 'btn-outline'}`}
                  aria-pressed={rating === val}
                >
                  <Star size={14} fill={rating >= val ? 'currentColor' : 'none'} /> {val}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label htmlFor="feedback-comment" className="form-label">
                Comment (Optional)
              </label>
              <textarea
                id="feedback-comment"
                rows={2}
                className="form-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us what worked well or what could be improved..."
                maxLength={1000}
              />
            </div>

            <button type="submit" className="btn btn-secondary btn-sm" disabled={submittingFeedback}>
              {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </section>
      </div>
    </UserLayout>
  );
}
