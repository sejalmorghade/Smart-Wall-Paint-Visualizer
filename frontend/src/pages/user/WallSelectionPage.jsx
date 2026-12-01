import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Brush, Pentagon, Undo2, Trash2, ArrowRight, ArrowLeft, Plus, Check, HelpCircle } from 'lucide-react';
import { UserLayout } from '../../layouts/UserLayout';
import { HowToUseModal } from '../../components/HowToUseModal';
import { api, extractErrorMessage } from '../../services/api';
import {
  clientToNormalizedPoint,
  computeDisplayDimensions,
  loadCrossOriginImage,
  renderSelectionCanvas,
} from '../../utils/canvasEngine';

function createNextRegionId(existingRegions) {
  let maxNum = 0;
  for (const r of existingRegions) {
    const match = /^region-(\d+)$/.exec(r.regionId);
    if (match) maxNum = Math.max(maxNum, Number(match[1]));
  }
  return `region-${maxNum + 1}`;
}

export function WallSelectionPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('projectId');

  const canvasRef = useRef(null);
  const originalImageRef = useRef(null);
  const isDrawingRef = useRef(false);
  const activeStrokePointsRef = useRef([]);

  const [project, setProject] = useState(null);
  const [regions, setRegions] = useState([]);
  const [activeRegionId, setActiveRegionId] = useState(null);
  const [tool, setTool] = useState('polygon'); // 'brush' | 'polygon'
  const [brushSize, setBrushSize] = useState(0.025);
  const [limits, setLimits] = useState({ minBrushSize: 0.003, maxBrushSize: 0.15 });
  const [draftPolygonPoints, setDraftPolygonPoints] = useState([]);
  const [displayDims, setDisplayDims] = useState({ width: 800, height: 500 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [legacyOwnershipConfirmed, setLegacyOwnershipConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError('');

        let targetId = projectId;
        if (!targetId) {
          const listRes = await api.get('/projects');
          const projects = listRes.data?.data?.projects || [];
          if (projects.length === 0) {
            setLoading(false);
            return;
          }
          targetId = projects[0]._id;
        }

        const [projRes, limitsRes] = await Promise.all([
          api.get(`/projects/${targetId}`),
          api.get('/projects/limits').catch(() => null),
        ]);

        if (!active) return;
        const proj = projRes.data?.data?.project;
        setProject(proj);

        if (limitsRes?.data?.data?.limits) {
          setLimits(limitsRes.data.data.limits);
        }

        const loadedRegions = proj.wallSelection?.regions || [];
        setRegions(loadedRegions);
        setActiveRegionId(loadedRegions[0]?.regionId || null);

        const img = await loadCrossOriginImage(proj.originalImageUrl);
        if (!active) return;
        originalImageRef.current = img;
        setDisplayDims(computeDisplayDimensions(proj.imageWidth, proj.imageHeight, 880, 580));
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load project for wall selection.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [projectId]);

  useEffect(() => {
    renderSelectionCanvas({
      canvas: canvasRef.current,
      originalImage: originalImageRef.current,
      regions,
      activeRegionId,
      draftPolygonPoints,
    });
  }, [regions, activeRegionId, draftPolygonPoints, displayDims, loading]);

  const handlePointerDown = (e) => {
    if (!canvasRef.current || !originalImageRef.current) return;
    setError('');
    setStatusMsg('');
    const pt = clientToNormalizedPoint(e.clientX, e.clientY, canvasRef.current);

    if (tool === 'brush') {
      isDrawingRef.current = true;
      activeStrokePointsRef.current = [pt];
      return;
    }

    if (tool === 'polygon') {
      // If user clicks close to the starting point with >= 3 vertices, complete polygon automatically
      if (draftPolygonPoints.length >= 3) {
        const first = draftPolygonPoints[0];
        const dist = Math.hypot(pt.x - first.x, pt.y - first.y);
        if (dist < 0.022) {
          completePolygon();
          return;
        }
      }
      setDraftPolygonPoints((prev) => [...prev, pt]);
    }
  };

  const handlePointerMove = (e) => {
    if (tool !== 'brush' || !isDrawingRef.current || !canvasRef.current) return;
    const pt = clientToNormalizedPoint(e.clientX, e.clientY, canvasRef.current);
    const pts = activeStrokePointsRef.current;
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 0.004) {
      pts.push(pt);
    }

    // Live draw preview for active brush stroke
    const canvas = canvasRef.current;
    renderSelectionCanvas({
      canvas,
      originalImage: originalImageRef.current,
      regions,
      activeRegionId,
      draftPolygonPoints: [],
    });
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 111, 74, 0.65)';
    ctx.lineWidth = Math.max(2, brushSize * canvas.width);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x * canvas.width, pts[0].y * canvas.height);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x * canvas.width, pts[i].y * canvas.height);
    }
    ctx.stroke();
    ctx.restore();
  };

  const finalizeBrushStroke = () => {
    if (tool !== 'brush' || !isDrawingRef.current) return;
    isDrawingRef.current = false;
    const pts = activeStrokePointsRef.current;
    activeStrokePointsRef.current = [];
    if (pts.length === 0) return;

    const newRegionId = createNextRegionId(regions);
    const newRegion = {
      regionId: newRegionId,
      type: 'brush',
      points: pts,
      brushSize,
      appliedSettings: {
        colorId: null,
        patternId: null,
        opacity: 0.75,
        finish: null,
        brightnessLevel: null,
      },
    };
    setRegions((prev) => [...prev, newRegion]);
    setActiveRegionId(newRegionId);
    setStatusMsg(`Added ${newRegionId} (Brush). You can add more regions or continue to preview.`);
  };

  const completePolygon = () => {
    setError('');
    if (draftPolygonPoints.length < 3) {
      setError('A polygon selection requires at least 3 distinct points around the wall.');
      return;
    }
    const newRegionId = createNextRegionId(regions);
    const newRegion = {
      regionId: newRegionId,
      type: 'polygon',
      points: draftPolygonPoints,
      brushSize: null,
      appliedSettings: {
        colorId: null,
        patternId: null,
        opacity: 0.75,
        finish: null,
        brightnessLevel: null,
      },
    };
    setRegions((prev) => [...prev, newRegion]);
    setActiveRegionId(newRegionId);
    setDraftPolygonPoints([]);
    setStatusMsg(`Completed ${newRegionId} (Polygon).`);
  };

  const handleUndo = () => {
    setError('');
    if (tool === 'polygon' && draftPolygonPoints.length > 0) {
      setDraftPolygonPoints((prev) => prev.slice(0, -1));
      return;
    }
    if (regions.length > 0) {
      const updated = regions.slice(0, -1);
      setRegions(updated);
      setActiveRegionId(updated[updated.length - 1]?.regionId || null);
    }
  };

  const handleDeleteRegion = (regionId) => {
    const updated = regions.filter((r) => r.regionId !== regionId);
    setRegions(updated);
    if (activeRegionId === regionId) {
      setActiveRegionId(updated[0]?.regionId || null);
    }
  };

  const handleClearAll = () => {
    setDraftPolygonPoints([]);
    setRegions([]);
    setActiveRegionId(null);
    setStatusMsg('Cleared all wall selections.');
  };

  const persistSelection = async (goToPreview = false) => {
    if (!project) return;
    setError('');
    setStatusMsg('');

    if (regions.length === 0) {
      setError('Please select at least one wall region using the Brush or Polygon tool.');
      return;
    }
    if (project.ownershipConfirmed !== true && !legacyOwnershipConfirmed) {
      setError('Please confirm that you own or have permission to use this room image before saving changes.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        coordinateVersion: 1,
        regions: regions.map((r) => ({
          regionId: r.regionId,
          type: r.type,
          points: r.points,
          ...(r.type === 'brush' ? { brushSize: r.brushSize } : {}),
          appliedSettings: {
            colorId: r.appliedSettings?.colorId?._id || r.appliedSettings?.colorId || null,
            patternId: r.appliedSettings?.patternId?._id || r.appliedSettings?.patternId || null,
            opacity: r.appliedSettings?.opacity ?? 0.75,
            finish: r.appliedSettings?.finish || null,
            brightnessLevel: null,
          },
        })),
      };
      if (project.ownershipConfirmed !== true) {
        payload.ownershipConfirmed = 'true';
      }

      await api.patch(`/projects/${project._id}/selection`, payload);
      if (goToPreview) {
        navigate(`/preview?projectId=${project._id}`);
      } else {
        setStatusMsg('Wall selection saved.');
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save wall selection.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <UserLayout>
        <p className="form-hint">Loading wall selection workspace...</p>
      </UserLayout>
    );
  }

  if (!project) {
    return (
      <UserLayout>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <h2 style={{ marginBottom: 8 }}>No Room Project Found</h2>
          <p className="form-hint" style={{ marginBottom: 16 }}>
            Upload a room photograph first to mark your walls.
          </p>
          <Link to="/upload" className="btn btn-primary">
            Upload Room Image
          </Link>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <h1>Select Wall Areas</h1>
          <p className="form-hint" style={{ fontSize: 14 }}>
            Project: <strong>{project.projectName}</strong> — Mark one or more wall regions manually (dual-tone supported).
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="alert alert-success" role="status">
            {statusMsg}
          </div>
        )}

        {/* Toolbar */}
        <div className="card" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className={`btn btn-sm ${tool === 'polygon' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTool('polygon')}
          >
            <Pentagon size={15} /> Polygon Tool
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tool === 'brush' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setDraftPolygonPoints([]);
              setTool('brush');
            }}
          >
            <Brush size={15} /> Brush Tool
          </button>

          {tool === 'brush' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              Brush Size:
              <input
                type="range"
                min={limits.minBrushSize}
                max={limits.maxBrushSize}
                step={0.002}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
              />
              <span className="form-hint">{Math.round(brushSize * 1000)}</span>
            </label>
          )}

          {tool === 'polygon' && draftPolygonPoints.length > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={completePolygon}>
              <Check size={15} /> Complete Polygon ({draftPolygonPoints.length} pts)
            </button>
          )}

          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => setShowGuide(true)}
          >
            <HelpCircle size={15} /> How to Use?
          </button>
        </div>

        <div className="workspace-grid">
          <div className="canvas-stage">
            <div className="canvas-frame">
              <canvas
                ref={canvasRef}
                width={displayDims.width}
                height={displayDims.height}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finalizeBrushStroke}
                onPointerLeave={finalizeBrushStroke}
                style={{ cursor: 'crosshair', touchAction: 'none' }}
              />
            </div>
            <p className="form-hint" style={{ marginTop: 10, textAlign: 'center' }}>
              {tool === 'polygon'
                ? 'Click corners around the wall, then click "Complete Polygon" (or click the green start point) to close.'
                : 'Click and drag over a wall area to mark a brush region. Release to finish the region.'}
            </p>
          </div>

          <aside className="card">
            <h2 style={{ fontSize: 17, marginBottom: 6 }}>Selected Wall Regions ({regions.length})</h2>
            <p className="form-hint" style={{ marginBottom: 14 }}>
              Create multiple regions to apply different shades or patterns to separate walls.
            </p>

            {regions.length === 0 ? (
              <div className="card-muted" style={{ textAlign: 'center' }}>
                <p className="form-hint">No wall regions selected yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {regions.map((r) => {
                  const isActive = r.regionId === activeRegionId;
                  return (
                    <div
                      key={r.regionId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: 6,
                        border: isActive ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                        background: isActive ? '#FAF5EE' : 'var(--color-surface)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveRegionId(r.regionId)}
                        style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', flex: 1 }}
                      >
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{r.regionId}</div>
                        <div className="form-hint">
                          {r.type} · {r.points.length} point(s)
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${r.regionId}`}
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDeleteRegion(r.regionId)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="card-muted" style={{ marginTop: 18 }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={14} /> Dual-Tone Tip
              </p>
              <p className="form-hint">
                Mark each accent wall as its own region so you can assign distinct colours or patterns on the next screen.
              </p>
            </div>
          </aside>
        </div>

        {project.ownershipConfirmed !== true && (
          <div className="card" style={{ padding: 14 }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
              <input
                type="checkbox"
                checked={legacyOwnershipConfirmed}
                onChange={(event) => setLegacyOwnershipConfirmed(event.target.checked)}
              />
              <span>I confirm that this existing room image is my own or that I have permission to use it.</span>
            </label>
          </div>
        )}

        <div className="workspace-actions-bar">
          <div className="workspace-actions-group">
            <button type="button" className="btn btn-outline btn-sm" onClick={handleUndo}>
              <Undo2 size={15} /> Undo
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleClearAll}>
              <Trash2 size={15} /> Clear All
            </button>
            <Link to="/upload" className="btn btn-outline btn-sm">
              <ArrowLeft size={15} /> Back to Upload
            </Link>
          </div>

          <div className="workspace-actions-group">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => persistSelection(false)} disabled={saving}>
              Save Selection
            </button>
            <button type="button" className="btn btn-primary" onClick={() => persistSelection(true)} disabled={saving}>
              {saving ? 'Saving...' : 'Choose Paint Colours'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <HowToUseModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
    </UserLayout>
  );
}
