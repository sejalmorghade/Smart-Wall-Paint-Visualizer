import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Image, BookmarkCheck, Clock, Star } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { api, extractErrorMessage } from '../../services/api';

function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0 min';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} sec`;
  return `${mins}m ${secs}s`;
}

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const requestInFlight = useRef(false);

  const fetchStats = useCallback(async (background = false) => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    if (background) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard');
      setStats(res.data?.data || null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
      requestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <AdminLayout title="Admin Dashboard">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2>KPI Overview</h2>
            <p className="form-hint">Approved application KPIs calculated from stored MongoDB records.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="form-hint" aria-live="polite">
              {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : 'Not updated yet'}
              {refreshing ? ' · Refreshing...' : ''}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fetchStats(true)} disabled={loading || refreshing}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading && !stats ? (
          <p className="form-hint">Loading KPI summary...</p>
        ) : (
          <div className="kpi-grid">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-hint">Room Images Uploaded</span>
                <Image size={18} style={{ color: 'var(--color-primary)' }} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                {stats?.totalRoomImagesUploaded ?? 0}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-hint">Designs Saved</span>
                <BookmarkCheck size={18} style={{ color: 'var(--color-success)' }} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                {stats?.totalDesignsSaved ?? 0}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-hint">Avg. Session Duration</span>
                <Clock size={18} style={{ color: 'var(--color-accent)' }} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                {formatDuration(stats?.averageSessionDurationSeconds ?? 0)}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="form-hint">User Satisfaction</span>
                <Star size={18} style={{ color: 'var(--color-warning)' }} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                {stats?.totalFeedbackSubmissions
                  ? `${stats.averageSatisfactionRating} / 5`
                  : 'No ratings'}
              </div>
              <span className="form-hint">{stats?.totalFeedbackSubmissions ?? 0} submission(s)</span>
            </div>
          </div>
        )}

        <section className="card">
          <h2 style={{ marginBottom: 12 }}>Management Overview</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link to="/admin/colours" className="btn btn-secondary btn-sm">
              Manage Paint Colours
            </Link>
            <Link to="/admin/designs" className="btn btn-secondary btn-sm">
              Manage Patterns &amp; Designs
            </Link>
            <Link to="/admin/activity" className="btn btn-outline btn-sm">
              View User Activity
            </Link>
            <Link to="/admin/saved-designs" className="btn btn-outline btn-sm">
              View Saved Designs Overview
            </Link>
            <Link to="/admin/configurations" className="btn btn-outline btn-sm">
              System Configurations
            </Link>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
