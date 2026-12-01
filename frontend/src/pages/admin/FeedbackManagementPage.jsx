import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Star } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';

export function FeedbackManagementPage() {
  const [feedback, setFeedback] = useState([]);
  const [summary, setSummary] = useState({ averageRating: 0, totalFeedbackCount: 0 });
  const [rating, setRating] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadSequence = useRef(0);

  const loadFeedback = useCallback(async () => {
    const sequence = ++loadSequence.current;
    setLoading(true);
    setError('');
    try {
      const [listRes, summaryRes] = await Promise.all([
        api.get('/admin/feedback', { params: { rating, page, limit: 25 } }),
        api.get('/admin/feedback/summary'),
      ]);
      if (sequence !== loadSequence.current) return;
      setFeedback(listRes.data?.data?.feedback || []);
      setPages(listRes.data?.data?.pagination?.pages || 1);
      setSummary(summaryRes.data?.data || { averageRating: 0, totalFeedbackCount: 0 });
    } catch (err) {
      if (sequence !== loadSequence.current) return;
      setError(extractErrorMessage(err, 'Failed to load user feedback.'));
    } finally {
      if (sequence === loadSequence.current) setLoading(false);
    }
  }, [rating, page]);

  useEffect(() => {
    loadFeedback();
    return () => {
      loadSequence.current += 1;
    };
  }, [loadFeedback]);

  return (
    <AdminLayout title="User Feedback">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p className="form-hint">Feedback ratings and comments submitted by WallPalette users.</p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <div className="kpi-grid">
          <section className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Star size={16} style={{ color: 'var(--color-warning)' }} />
              <span className="form-hint">Average Rating</span>
            </div>
            <strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>
              {summary.totalFeedbackCount ? `${summary.averageRating} / 5` : 'No ratings'}
            </strong>
          </section>
          <section className="card">
            <span className="form-hint">Total Feedback</span>
            <strong style={{ display: 'block', fontSize: 26, marginTop: 6 }}>
              {summary.totalFeedbackCount}
            </strong>
          </section>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
          <label>
            <span className="form-hint" style={{ marginRight: 8 }}>Filter by rating</span>
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: 140 }}
              value={rating}
              onChange={(event) => {
                setPage(1);
                setRating(event.target.value);
              }}
            >
              <option value="all">All ratings</option>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>{value} star{value === 1 ? '' : 's'}</option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadFeedback} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {loading ? (
          <p className="form-hint" role="status">Loading feedback...</p>
        ) : feedback.length === 0 ? (
          <div className="card"><p className="form-hint">No feedback matches this rating.</p></div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Rating</th><th>Comment</th><th>User</th><th>Submitted</th></tr>
                </thead>
                <tbody>
                  {feedback.map((item) => (
                    <tr key={item._id}>
                      <td><strong>{item.rating} / 5</strong></td>
                      <td>{item.comment || <span className="form-hint">No comment</span>}</td>
                      <td>
                        {item.user ? (
                          <>
                            <strong>{item.user.name}</strong>
                            <div className="form-hint">{item.user.email}</div>
                          </>
                        ) : <span className="form-hint">User unavailable</span>}
                      </td>
                      <td>{new Date(item.createdAt).toLocaleString()}</td>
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
    </AdminLayout>
  );
}
