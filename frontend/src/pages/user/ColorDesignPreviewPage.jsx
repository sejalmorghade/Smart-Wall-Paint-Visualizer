import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Save, Pencil, RotateCcw, Columns2, Eye } from 'lucide-react';
import { UserLayout } from '../../layouts/UserLayout';
import { DisclaimerBanner } from '../../components/DisclaimerBanner';
import { api, extractErrorMessage, resolveMediaUrl } from '../../services/api';
import {
  computeDisplayDimensions,
  exportOriginalResolutionBlob,
  loadCrossOriginImage,
  renderPaintedComposite,
} from '../../utils/canvasEngine';

export function ColorDesignPreviewPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('projectId');
  const designId = searchParams.get('designId');

  const afterCanvasRef = useRef(null);
  const originalImageRef = useRef(null);
  const patternImagesRef = useRef({});

  const [project, setProject] = useState(null);
  const [regions, setRegions] = useState([]);
  const [activeRegionId, setActiveRegionId] = useState(null);
  const [colors, setColors] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [historicalRefs, setHistoricalRefs] = useState({ colorsById: {}, patternsById: {} });
  const [colorSearch, setColorSearch] = useState('');
  const [compareMode, setCompareMode] = useState('after'); // 'after' | 'before' | 'split'
  const [displayDims, setDisplayDims] = useState({ width: 800, height: 500 });
  const [patternsLoadedTick, setPatternsLoadedTick] = useState(0);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [designName, setDesignName] = useState('');
  const [legacyOwnershipConfirmed, setLegacyOwnershipConfirmed] = useState(false);
  const [savingDesign, setSavingDesign] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError('');

        let targetProjectId = projectId;
        if (!targetProjectId) {
          const listRes = await api.get('/projects');
          const list = listRes.data?.data?.projects || [];
          if (list.length === 0) {
            setLoading(false);
            return;
          }
          targetProjectId = list[0]._id;
        }

        const [colorsRes, patternsRes, targetRes] = await Promise.all([
          api.get('/colors'),
          api.get('/patterns'),
          designId
            ? api.get(`/projects/${targetProjectId}/designs/${designId}`)
            : api.get(`/projects/${targetProjectId}`),
        ]);

        if (!active) return;

        const activeColors = colorsRes.data?.data?.colors || [];
        const activePatterns = patternsRes.data?.data?.patterns || [];
        setColors(activeColors);
        setPatterns(activePatterns);

        const loadedProject = targetRes.data?.data?.project;
        const refs = targetRes.data?.data?.catalogRefs || { colorsById: {}, patternsById: {} };
        setHistoricalRefs(refs);
        setProject(loadedProject);

        const loadedRegions = designId
          ? targetRes.data?.data?.savedDesign?.wallSelection?.regions || []
          : loadedProject?.wallSelection?.regions || [];

        setRegions(loadedRegions);
        setActiveRegionId(loadedRegions[0]?.regionId || null);

        if (designId && targetRes.data?.data?.savedDesign) {
          setDesignName(`${targetRes.data.data.savedDesign.designName} (Trial)`);
        }

        const img = await loadCrossOriginImage(loadedProject.originalImageUrl);
        if (!active) return;
        originalImageRef.current = img;
        setDisplayDims(computeDisplayDimensions(loadedProject.imageWidth, loadedProject.imageHeight, 840, 560));

        // Preload active and referenced patterns for Canvas createPattern()
        const allPatternsToLoad = [
          ...activePatterns,
          ...Object.values(refs.patternsById || {}),
        ];
        const uniquePatterns = new Map(allPatternsToLoad.map((p) => [String(p._id), p]));
        await Promise.all(
          [...uniquePatterns.values()].map(async (pat) => {
            try {
              const pImg = await loadCrossOriginImage(pat.imageUrl);
              patternImagesRef.current[String(pat._id)] = pImg;
            } catch {
              // ignore individual pattern load failures
            }
          })
        );
        if (active) setPatternsLoadedTick((t) => t + 1);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Unable to load preview workspace.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [projectId, designId]);

  const colorsById = useMemo(() => {
    const map = { ...(historicalRefs.colorsById || {}) };
    for (const c of colors) map[String(c._id)] = c;
    return map;
  }, [colors, historicalRefs]);

  const patternsById = useMemo(() => {
    const map = { ...(historicalRefs.patternsById || {}) };
    for (const p of patterns) map[String(p._id)] = p;
    return map;
  }, [patterns, historicalRefs]);

  useEffect(() => {
    if (!afterCanvasRef.current || !originalImageRef.current) return;
    if (compareMode === 'before') return;

    renderPaintedComposite({
      canvas: afterCanvasRef.current,
      originalImage: originalImageRef.current,
      regions,
      colorsById,
      patternsById,
      patternImagesById: patternImagesRef.current,
      activeRegionId,
      showActiveOutline: compareMode === 'after',
    });
  }, [regions, colorsById, patternsById, activeRegionId, compareMode, displayDims, patternsLoadedTick, loading]);

  const activeRegion = regions.find((r) => r.regionId === activeRegionId) || null;
  const activeSettings = activeRegion?.appliedSettings || {
    colorId: null,
    patternId: null,
    opacity: 0.75,
    finish: null,
    brightnessLevel: null,
  };
  const selectedColorId = activeSettings.colorId?._id || activeSettings.colorId || null;
  const selectedPatternId = activeSettings.patternId?._id || activeSettings.patternId || null;
  const activeColorObj = selectedColorId ? colorsById[String(selectedColorId)] : null;

  const updateActiveRegionSettings = async (nextSettings) => {
    if (!project || !activeRegionId) return;
    setError('');
    setSuccessMsg('');

    const normalizedNext = {
      colorId: nextSettings.colorId || null,
      patternId: nextSettings.patternId || null,
      opacity: typeof nextSettings.opacity === 'number' ? nextSettings.opacity : 0.75,
      finish: nextSettings.finish || null,
      brightnessLevel: null,
    };

    setRegions((prev) =>
      prev.map((r) =>
        r.regionId === activeRegionId ? { ...r, appliedSettings: normalizedNext } : r
      )
    );

    try {
      await api.patch(`/projects/${project._id}/regions/${activeRegionId}/settings`, normalizedNext);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save region paint settings.'));
    }
  };

  const handleSelectColor = (color) => {
    const finish =
      activeSettings.finish && color.finishes.includes(activeSettings.finish)
        ? activeSettings.finish
        : color.finishes[0] || 'matte';

    updateActiveRegionSettings({
      colorId: color._id,
      patternId: null,
      opacity: activeSettings.opacity ?? 0.75,
      finish,
    });
  };

  const handleSelectPattern = (pattern) => {
    updateActiveRegionSettings({
      colorId: null,
      patternId: pattern._id,
      opacity: activeSettings.opacity ?? 0.75,
      finish: null,
    });
  };

  const handleTryAnother = () => {
    setRegions((prev) =>
      prev.map((r) => ({
        ...r,
        appliedSettings: {
          colorId: null,
          patternId: null,
          opacity: 0.75,
          finish: null,
          brightnessLevel: null,
        },
      }))
    );
    setSuccessMsg('Preview cleared for a new trial. Original image remains unchanged.');
  };

  const handleDownload = async () => {
    if (!project || !originalImageRef.current) return;
    setError('');
    setExporting(true);
    try {
      const blob = await exportOriginalResolutionBlob({
        originalImage: originalImageRef.current,
        imageWidth: project.imageWidth,
        imageHeight: project.imageHeight,
        regions,
        colorsById,
        patternsById,
        patternImagesById: patternImagesRef.current,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(project.projectName || 'wallpalette-design').replace(/\s+/g, '-').toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSuccessMsg('Final painted image downloaded at original resolution.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to export image. Please check CORS/image loading.'));
    } finally {
      setExporting(false);
    }
  };

  const handleSaveDesign = async (e) => {
    e.preventDefault();
    if (!project || !originalImageRef.current) return;
    if (!designName.trim()) {
      setError('Please enter a name for your saved design.');
      return;
    }
    if (project.ownershipConfirmed !== true && !legacyOwnershipConfirmed) {
      setError('Please confirm that you own or have permission to use this room image before saving.');
      return;
    }

    setError('');
    setSavingDesign(true);
    try {
      const blob = await exportOriginalResolutionBlob({
        originalImage: originalImageRef.current,
        imageWidth: project.imageWidth,
        imageHeight: project.imageHeight,
        regions,
        colorsById,
        patternsById,
        patternImagesById: patternImagesRef.current,
      });

      const snapshot = {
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

      const formData = new FormData();
      formData.append('image', new File([blob], 'design.png', { type: 'image/png' }));
      formData.append('designName', designName.trim());
      formData.append('wallSelection', JSON.stringify(snapshot));
      if (project.ownershipConfirmed !== true) {
        formData.append('ownershipConfirmed', 'true');
      }

      await api.post(`/projects/${project._id}/designs`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setShowSaveModal(false);
      setSuccessMsg('Your design has been saved!');
      setTimeout(() => navigate('/saved-designs'), 900);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save design.'));
    } finally {
      setSavingDesign(false);
    }
  };

  const filteredColors = colors.filter((c) => {
    const q = colorSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.hexCode.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <UserLayout>
        <p className="form-hint">Loading Colour & Design Preview workspace...</p>
      </UserLayout>
    );
  }

  if (!project) {
    return (
      <UserLayout>
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <h2>No Room Project Selected</h2>
          <p className="form-hint" style={{ margin: '8px 0 16px' }}>
            Upload a room photograph and mark walls before previewing paint colours.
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
          <h1>Colour &amp; Design Preview</h1>
          <p className="form-hint" style={{ fontSize: 14 }}>
            Project: <strong>{project.projectName}</strong> — Choose a shade or pattern for each selected wall region.
          </p>
        </div>

        <DisclaimerBanner />

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="alert alert-success" role="status">
            {successMsg}
          </div>
        )}

        {regions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p style={{ fontWeight: 600, marginBottom: 8 }}>No wall regions have been selected yet</p>
            <Link to={`/wall-selection?projectId=${project._id}`} className="btn btn-primary btn-sm">
              Go to Wall Selection
            </Link>
          </div>
        ) : (
          <>
          <div className="workspace-grid">
            {/* Left: Preview Canvas & Before/After Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card" style={{ padding: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="form-label" style={{ marginRight: 6 }}>Preview Mode:</span>
                <button
                  type="button"
                  className={`btn btn-sm ${compareMode === 'after' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setCompareMode('after')}
                >
                  <Eye size={14} /> Painted Preview
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${compareMode === 'before' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setCompareMode('before')}
                >
                  Original (Before)
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${compareMode === 'split' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setCompareMode('split')}
                >
                  <Columns2 size={14} /> Before / After Side-by-Side
                </button>
              </div>

              <div className="canvas-stage">
                {compareMode === 'before' && (
                  <div className="canvas-frame">
                    <img
                      src={resolveMediaUrl(project.originalImageUrl)}
                      alt="Original room"
                      style={{ maxWidth: '100%', maxHeight: 560, borderRadius: 6 }}
                    />
                  </div>
                )}

                {compareMode === 'after' && (
                  <div className="canvas-frame">
                    <canvas ref={afterCanvasRef} width={displayDims.width} height={displayDims.height} />
                  </div>
                )}

                {compareMode === 'split' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, width: '100%' }}>
                    <div style={{ textAlign: 'center' }}>
                      <p className="form-label" style={{ marginBottom: 6 }}>Before (Original)</p>
                      <img
                        src={resolveMediaUrl(project.originalImageUrl)}
                        alt="Original room"
                        style={{ maxWidth: '100%', borderRadius: 6 }}
                      />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p className="form-label" style={{ marginBottom: 6 }}>After (Painted)</p>
                      <div className="canvas-frame">
                        <canvas ref={afterCanvasRef} width={displayDims.width} height={displayDims.height} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Region Selector, Colours, Finishes, Patterns & Opacity */}
            <aside className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <h2 style={{ fontSize: 16, marginBottom: 8 }}>1. Active Wall Region</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {regions.map((r) => {
                    const isAct = r.regionId === activeRegionId;
                    const regCol = r.appliedSettings?.colorId
                      ? colorsById[String(r.appliedSettings.colorId?._id || r.appliedSettings.colorId)]
                      : null;
                    return (
                      <button
                        key={r.regionId}
                        type="button"
                        onClick={() => setActiveRegionId(r.regionId)}
                        className={`btn btn-sm ${isAct ? 'btn-primary' : 'btn-outline'}`}
                      >
                        {regCol && (
                          <span
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 3,
                              background: regCol.hexCode,
                              border: '1px solid rgba(0,0,0,0.2)',
                            }}
                          />
                        )}
                        {r.regionId}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label htmlFor="opacity-slider" className="form-label" style={{ margin: 0 }}>
                    2. Paint Opacity
                  </label>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    {Math.round((activeSettings.opacity ?? 0.75) * 100)}%
                  </span>
                </div>
                <input
                  id="opacity-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={activeSettings.opacity ?? 0.75}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateActiveRegionSettings({
                      ...activeSettings,
                      colorId: selectedColorId,
                      patternId: selectedPatternId,
                      opacity: val,
                    });
                  }}
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <h2 style={{ fontSize: 16, marginBottom: 8 }}>3. Paint Colours</h2>
                <input
                  type="search"
                  className="form-input"
                  placeholder="Search by shade name, HEX, or brand..."
                  value={colorSearch}
                  onChange={(e) => setColorSearch(e.target.value)}
                  style={{ marginBottom: 10 }}
                />
                <div className="swatch-grid" style={{ maxHeight: 230, overflowY: 'auto', paddingRight: 2 }}>
                  {filteredColors.map((color) => {
                    const isSel = String(selectedColorId) === String(color._id);
                    return (
                      <button
                        key={color._id}
                        type="button"
                        onClick={() => handleSelectColor(color)}
                        className={`swatch-btn ${isSel ? 'selected' : ''}`}
                      >
                        <span className="swatch-chip" style={{ backgroundColor: color.hexCode }} />
                        <span style={{ minWidth: 0 }}>
                          <span style={{ display: 'block', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {color.name}
                          </span>
                          <span className="form-hint" style={{ display: 'block' }}>
                            {color.hexCode}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeColorObj && (
                <div>
                  <label htmlFor="finish-select" className="form-label">
                    Finish for {activeColorObj.name}
                  </label>
                  <select
                    id="finish-select"
                    className="form-select"
                    value={activeSettings.finish || activeColorObj.finishes[0] || 'matte'}
                    onChange={(e) =>
                      updateActiveRegionSettings({
                        ...activeSettings,
                        colorId: selectedColorId,
                        patternId: null,
                        finish: e.target.value,
                      })
                    }
                  >
                    {activeColorObj.finishes.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <h2 style={{ fontSize: 16, marginBottom: 8 }}>4. Basic Patterns</h2>
                <div className="swatch-grid" style={{ maxHeight: 160, overflowY: 'auto' }}>
                  {patterns.map((pat) => {
                    const isSel = String(selectedPatternId) === String(pat._id);
                    return (
                      <button
                        key={pat._id}
                        type="button"
                        onClick={() => handleSelectPattern(pat)}
                        className={`swatch-btn ${isSel ? 'selected' : ''}`}
                      >
                        <img
                          src={resolveMediaUrl(pat.imageUrl)}
                          alt={pat.name}
                          className="swatch-chip"
                          style={{ objectFit: 'cover' }}
                        />
                        <span style={{ minWidth: 0 }}>
                          <span style={{ display: 'block', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {pat.name}
                          </span>
                          <span className="form-hint">{pat.category}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>

          <div className="workspace-actions-bar">
            <div className="workspace-actions-group">
              <Link to={`/wall-selection?projectId=${project._id}`} className="btn btn-outline btn-sm">
                <Pencil size={14} /> Edit Wall Selection
              </Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleTryAnother}>
                <RotateCcw size={14} /> Try Another
              </button>
            </div>

            <div className="workspace-actions-group">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleDownload}
                disabled={exporting || regions.length === 0}
              >
                <Download size={14} /> {exporting ? 'Exporting...' : 'Download'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (!designName) setDesignName(`${project.projectName} Design`);
                  setShowSaveModal(true);
                }}
                disabled={regions.length === 0}
              >
                <Save size={15} /> Save Design
              </button>
            </div>
          </div>
          </>
        )}
      </div>

      {/* Save Design Modal */}
      {showSaveModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="save-design-title">
          <div className="modal-panel">
            <h2 id="save-design-title" style={{ marginBottom: 8 }}>Save Your Design</h2>
            <p className="form-hint" style={{ marginBottom: 16 }}>
              Saves an independent version with your current wall selections and region settings.
            </p>
            <form onSubmit={handleSaveDesign}>
              <div className="form-group">
                <label htmlFor="design-name-input" className="form-label">
                  Design Name
                </label>
                <input
                  id="design-name-input"
                  type="text"
                  className="form-input"
                  value={designName}
                  onChange={(e) => setDesignName(e.target.value)}
                  placeholder="e.g., Warm Terracotta Accent Trial"
                  maxLength={100}
                  required
                />
              </div>
              {project.ownershipConfirmed !== true && (
                <div className="form-group">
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
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowSaveModal(false)} disabled={savingDesign}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingDesign}>
                  {savingDesign ? 'Saving Design...' : 'Save Design'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
}
