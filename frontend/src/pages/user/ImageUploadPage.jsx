import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Upload, ArrowRight, RefreshCw } from 'lucide-react';
import { UserLayout } from '../../layouts/UserLayout';
import { api, extractErrorMessage } from '../../services/api';

export function ImageUploadPage() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [limits, setLimits] = useState({ maxUploadSizeMB: 10, maxImageWidth: 4096, maxImageHeight: 4096 });
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get('/projects/limits')
      .then((res) => {
        if (res.data?.data?.limits) setLimits(res.data.data.limits);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    setOwnershipConfirmed(false);

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type) || !/\.(jpe?g|png)$/i.test(file.name)) {
      setError('Please upload a valid JPG or PNG image.');
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }

    const maxBytes = (limits.maxUploadSizeMB || 10) * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`Image exceeds the ${limits.maxUploadSizeMB} MB upload limit.`);
      setSelectedFile(null);
      setPreviewUrl('');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!projectName.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').slice(0, 60);
      setProjectName(baseName);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedFile) {
      setError('Please select a JPG or PNG room photo to upload.');
      return;
    }
    if (!ownershipConfirmed) {
      setError('Please confirm that you own or have permission to use this image.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('projectName', projectName.trim() || 'My Room Project');
      formData.append('ownershipConfirmed', 'true');

      const res = await api.post('/projects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const createdProject = res.data?.data?.project;
      navigate(`/wall-selection?projectId=${createdProject._id}`);
    } catch (err) {
      setError(extractErrorMessage(err, 'Image upload failed. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <UserLayout>
      <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h1>Upload Your Room Image</h1>
          <p className="form-hint" style={{ fontSize: 14, marginTop: 4 }}>
            Upload a clear JPG or PNG photograph of your room to get started.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card">
          <div className="form-group">
            <label htmlFor="project-name" className="form-label">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              className="form-input"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Living Room Accent Wall"
              maxLength={100}
            />
          </div>

          <div
            style={{
              border: '2px dashed var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 28,
              textAlign: 'center',
              background: '#FAF8F4',
              marginBottom: 20,
            }}
          >
            <Upload size={28} style={{ color: 'var(--color-primary-hover)', marginBottom: 8 }} />
            <p style={{ fontWeight: 600, marginBottom: 4 }}>Upload a room photo to get started</p>
            <p className="form-hint" style={{ marginBottom: 14 }}>
              JPG or PNG supported · Max {limits.maxUploadSizeMB} MB · Up to {limits.maxImageWidth}×{limits.maxImageHeight}px
            </p>
            <label htmlFor="room-image-input" className="btn btn-secondary">
              {selectedFile ? (
                <>
                  <RefreshCw size={15} /> Replace Selected Image
                </>
              ) : (
                'Browse Files'
              )}
            </label>
            <input
              id="room-image-input"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {selectedFile && (
              <p className="form-hint" style={{ marginTop: 10 }}>
                Selected: <strong>{selectedFile.name}</strong> ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
          </div>

          {previewUrl && (
            <div style={{ marginBottom: 20 }}>
              <p className="form-label" style={{ marginBottom: 8 }}>Image Preview</p>
              <div style={{ background: '#EAE4DA', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <img
                  src={previewUrl}
                  alt="Selected room preview"
                  style={{ maxWidth: '100%', maxHeight: 380, width: 'auto', height: 'auto', borderRadius: 6 }}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
              <input
                type="checkbox"
                checked={ownershipConfirmed}
                onChange={(e) => {
                  setOwnershipConfirmed(e.target.checked);
                  if (e.target.checked) setError('');
                }}
                aria-label="Confirm image ownership or permission"
                aria-required="true"
              />
              <span>
                I confirm that this image is my own or that I have permission to use it.
              </span>
            </label>
            <p className="form-hint">
              Upload only images you own or have permission to use. Avoid images containing sensitive personal information.
              Uploaded images are used for room paint visualization.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/dashboard" className="btn btn-outline">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={uploading || !selectedFile}>
              {uploading ? 'Uploading Room Image...' : 'Continue to Wall Selection'}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </UserLayout>
  );
}
