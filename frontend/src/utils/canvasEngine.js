import { resolveMediaUrl } from '../services/api';

/**
 * Uses credentials for private local project media and anonymous CORS for public providers.
 */
export function loadCrossOriginImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const mediaUrl = resolveMediaUrl(url);
    img.crossOrigin = /\/uploads\/(rooms|designs)\//.test(mediaUrl)
      ? 'use-credentials'
      : 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = mediaUrl;
  });
}

/**
 * Converts pointer client coordinates into normalized (0..1) image coordinates.
 */
export function clientToNormalizedPoint(clientX, clientY, canvasEl) {
  const rect = canvasEl.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return { x: 0, y: 0 };
  }
  const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
  return {
    x: Number(x.toFixed(5)),
    y: Number(y.toFixed(5)),
  };
}

/**
 * Computes a fitted display canvas size preserving original aspect ratio.
 */
export function computeDisplayDimensions(origWidth, origHeight, maxWidth = 900, maxHeight = 620) {
  if (!origWidth || !origHeight) return { width: 800, height: 500 };
  const ratio = Math.min(maxWidth / origWidth, maxHeight / origHeight, 1);
  return {
    width: Math.max(1, Math.round(origWidth * ratio)),
    height: Math.max(1, Math.round(origHeight * ratio)),
  };
}

/**
 * Renders a single region's selection mask onto an offscreen canvas.
 * White pixels represent the selected wall region; transparent pixels remain unselected.
 */
export function renderRegionMask(region, width, height) {
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const ctx = maskCanvas.getContext('2d');
  if (!ctx || !region?.points?.length) return maskCanvas;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';

  if (region.type === 'brush') {
    const brushPx = Math.max(2, (region.brushSize || 0.02) * width);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushPx;

    ctx.beginPath();
    const first = region.points[0];
    ctx.moveTo(first.x * width, first.y * height);

    if (region.points.length === 1) {
      ctx.lineTo(first.x * width + 0.01, first.y * height + 0.01);
    } else {
      for (let i = 1; i < region.points.length; i++) {
        ctx.lineTo(region.points[i].x * width, region.points[i].y * height);
      }
    }
    ctx.stroke();
  } else if (region.type === 'polygon' && region.points.length >= 3) {
    ctx.beginPath();
    ctx.moveTo(region.points[0].x * width, region.points[0].y * height);
    for (let i = 1; i < region.points.length; i++) {
      ctx.lineTo(region.points[i].x * width, region.points[i].y * height);
    }
    ctx.closePath();
    ctx.fill();
  }

  return maskCanvas;
}

/**
 * Draws the Selection Workspace canvas:
 * Layer 1: Unchanged original image
 * Layer 2: Semi-transparent visual selection overlays & outlines per region
 * Layer 3: In-progress polygon vertices/lines if drawing a polygon
 */
export function renderSelectionCanvas({
  canvas,
  originalImage,
  regions = [],
  activeRegionId = null,
  draftPolygonPoints = [],
}) {
  if (!canvas || !originalImage) return;
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(originalImage, 0, 0, width, height);

  const regionColors = ['#C96F4A', '#3D805B', '#5A7D9A', '#B47A2D', '#8C5E7B'];

  regions.forEach((region, index) => {
    const isSelected = region.regionId === activeRegionId;
    const tint = regionColors[index % regionColors.length];
    const mask = renderRegionMask(region, width, height);

    const overlayCanvas = document.createElement('canvas');
    overlayCanvas.width = width;
    overlayCanvas.height = height;
    const oCtx = overlayCanvas.getContext('2d');
    oCtx.drawImage(mask, 0, 0);
    oCtx.globalCompositeOperation = 'source-in';
    oCtx.fillStyle = tint;
    oCtx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = isSelected ? 0.45 : 0.3;
    ctx.drawImage(overlayCanvas, 0, 0);
    ctx.restore();

    if (region.type === 'polygon' && region.points.length >= 3) {
      ctx.save();
      ctx.strokeStyle = isSelected ? '#FFFFFF' : tint;
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(region.points[0].x * width, region.points[0].y * height);
      for (let i = 1; i < region.points.length; i++) {
        ctx.lineTo(region.points[i].x * width, region.points[i].y * height);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  });

  if (draftPolygonPoints.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#C96F4A';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(draftPolygonPoints[0].x * width, draftPolygonPoints[0].y * height);
    for (let i = 1; i < draftPolygonPoints.length; i++) {
      ctx.lineTo(draftPolygonPoints[i].x * width, draftPolygonPoints[i].y * height);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    draftPolygonPoints.forEach((pt, idx) => {
      ctx.fillStyle = idx === 0 ? '#3D805B' : '#FFFFFF';
      ctx.strokeStyle = '#292B27';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pt.x * width, pt.y * height, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }
}

/**
 * Generates the painted composite from the unchanged original image + region-wise appliedSettings.
 * Never paints repeatedly over an already-painted output image.
 */
export function renderPaintedComposite({
  canvas,
  originalImage,
  regions = [],
  colorsById = {},
  patternsById = {},
  patternImagesById = {},
  activeRegionId = null,
  showActiveOutline = false,
}) {
  if (!canvas || !originalImage) return;
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);
  // Layer 1: Original Room Image
  ctx.drawImage(originalImage, 0, 0, width, height);

  // Layer 2 & 3: Per-region Mask + Paint/Pattern Layer
  for (const region of regions) {
    const settings = region.appliedSettings || {};
    const colorId = settings.colorId?._id || settings.colorId;
    const patternId = settings.patternId?._id || settings.patternId;
    const opacity = typeof settings.opacity === 'number' ? settings.opacity : 0.75;

    const colorObj = colorId ? colorsById[String(colorId)] : null;
    const patternObj = patternId ? patternsById[String(patternId)] : null;
    const patternImg = patternId ? patternImagesById[String(patternId)] : null;

    if (!colorObj && !(patternObj && patternImg)) {
      continue;
    }

    const maskCanvas = renderRegionMask(region, width, height);
    const paintCanvas = document.createElement('canvas');
    paintCanvas.width = width;
    paintCanvas.height = height;
    const pCtx = paintCanvas.getContext('2d');

    pCtx.drawImage(maskCanvas, 0, 0);
    pCtx.globalCompositeOperation = 'source-in';

    if (colorObj) {
      pCtx.fillStyle = colorObj.hexCode;
      pCtx.fillRect(0, 0, width, height);
    } else if (patternObj && patternImg) {
      const repeatMode = patternObj.scalingInfo?.repeat || 'repeat';
      const scale = Number(patternObj.scalingInfo?.scale || 1);
      const tile = document.createElement('canvas');
      tile.width = Math.max(8, Math.round(patternImg.naturalWidth * scale));
      tile.height = Math.max(8, Math.round(patternImg.naturalHeight * scale));
      const tCtx = tile.getContext('2d');
      tCtx.drawImage(patternImg, 0, 0, tile.width, tile.height);

      const pat = pCtx.createPattern(tile, repeatMode);
      if (pat) {
        pCtx.fillStyle = pat;
        pCtx.fillRect(0, 0, width, height);
      }
    }

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, opacity));
    ctx.drawImage(paintCanvas, 0, 0);
    ctx.restore();
  }

  // Optional active-region outline indicator during interactive editing
  if (showActiveOutline && activeRegionId) {
    const active = regions.find((r) => r.regionId === activeRegionId);
    if (active && active.type === 'polygon' && active.points.length >= 3) {
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(active.points[0].x * width, active.points[0].y * height);
      for (let i = 1; i < active.points.length; i++) {
        ctx.lineTo(active.points[i].x * width, active.points[i].y * height);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * Exports the final painted room image at the original image resolution as a PNG/JPEG Blob.
 */
export async function exportOriginalResolutionBlob({
  originalImage,
  imageWidth,
  imageHeight,
  regions,
  colorsById,
  patternsById,
  patternImagesById,
}) {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = imageWidth || originalImage.naturalWidth;
  exportCanvas.height = imageHeight || originalImage.naturalHeight;

  renderPaintedComposite({
    canvas: exportCanvas,
    originalImage,
    regions,
    colorsById,
    patternsById,
    patternImagesById,
    showActiveOutline: false,
  });

  return new Promise((resolve, reject) => {
    exportCanvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export final image from Canvas'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      0.95
    );
  });
}
