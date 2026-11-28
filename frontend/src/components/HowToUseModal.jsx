import React, { useState } from 'react';
import { X, Pentagon, Brush, Palette } from 'lucide-react';

export function HowToUseModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('polygon');

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-use-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-wide">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div>
            <h2 id="how-to-use-title">How to Use WallPalette</h2>
            <p className="form-hint">Step-by-step guide for selecting walls and previewing paint colours.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose} aria-label="Close guide">
            <X size={16} /> Close
          </button>
        </div>

        <div className="guide-tabs" role="tablist" aria-label="Guide sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'polygon'}
            className={`btn btn-sm ${activeTab === 'polygon' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('polygon')}
          >
            <Pentagon size={14} /> 1. Polygon Tool
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'brush'}
            className={`btn btn-sm ${activeTab === 'brush' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('brush')}
          >
            <Brush size={14} /> 2. Brush Tool
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'workflow'}
            className={`btn btn-sm ${activeTab === 'workflow' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('workflow')}
          >
            <Palette size={14} /> 3. Paint, Preview &amp; Save
          </button>
        </div>

        {activeTab === 'polygon' && (
          <div>
            <h3 style={{ marginBottom: 10 }}>Selecting Straight Walls with the Polygon Tool</h3>
            <div className="guide-diagram">
              <svg viewBox="0 0 420 180" xmlns="http://www.w3.org/2000/svg" aria-label="Polygon selection diagram">
                <rect x="10" y="10" width="400" height="160" rx="8" fill="#EAE4DA" stroke="#E6E0D7" />
                <polygon points="75,30 335,45 335,145 75,145" fill="#C96F4A" fillOpacity="0.24" stroke="#C96F4A" strokeWidth="2.5" strokeDasharray="6 4" />
                <circle cx="75" cy="30" r="7" fill="#3D805B" stroke="#292B27" strokeWidth="2" />
                <circle cx="335" cy="45" r="6" fill="#FFFFFF" stroke="#292B27" strokeWidth="2" />
                <circle cx="335" cy="145" r="6" fill="#FFFFFF" stroke="#292B27" strokeWidth="2" />
                <circle cx="75" cy="145" r="6" fill="#FFFFFF" stroke="#292B27" strokeWidth="2" />
                <text x="52" y="22" fontSize="11" fontWeight="700" fill="#292B27">1 (Start)</text>
                <text x="345" y="48" fontSize="11" fontWeight="700" fill="#292B27">2</text>
                <text x="345" y="150" fontSize="11" fontWeight="700" fill="#292B27">3</text>
                <text x="56" y="152" fontSize="11" fontWeight="700" fill="#292B27">4</text>
              </svg>
              <span className="form-hint">Click corners 1 → 2 → 3 → 4 around the wall, then click the green start dot (1) or &quot;Complete Polygon&quot;.</span>
            </div>

            <ol className="guide-steps">
              <li><strong>What it does:</strong> Traces straight-edged walls accurately by connecting corner points.</li>
              <li><strong>Activate:</strong> Click <strong>Polygon Tool</strong> in the top toolbar (selected by default).</li>
              <li><strong>Mark the first corner:</strong> Click one corner of the wall on your room image — a <strong>green circle</strong> appears.</li>
              <li><strong>Add remaining corners:</strong> Click each next corner along the wall edge one by one — <strong>white circles</strong> with a dashed outline appear.</li>
              <li><strong>Close &amp; complete:</strong> After placing at least <strong>3 corners</strong>, click the <strong>green starting circle</strong> or click <strong>Complete Polygon</strong> in the toolbar.</li>
              <li><strong>Fix mistakes:</strong> Click <strong>Undo</strong> to remove the last corner (while drawing) or last region; use the <strong>trash icon</strong> in <strong>Selected Wall Regions</strong> to remove a specific region; or click <strong>Clear All</strong>.</li>
              <li><strong>Select another wall:</strong> Repeat on another wall to create a separate region (e.g., <code>region-2</code>) for dual-tone walls.</li>
            </ol>
          </div>
        )}

        {activeTab === 'brush' && (
          <div>
            <h3 style={{ marginBottom: 10 }}>Selecting Areas with the Brush Tool</h3>
            <div className="guide-diagram">
              <svg viewBox="0 0 420 180" xmlns="http://www.w3.org/2000/svg" aria-label="Brush selection diagram">
                <rect x="10" y="10" width="400" height="160" rx="8" fill="#EAE4DA" stroke="#E6E0D7" />
                <path
                  d="M 85 55 C 145 45, 200 75, 275 55 C 315 45, 325 110, 260 120 C 195 130, 125 100, 95 125"
                  fill="none"
                  stroke="#C96F4A"
                  strokeOpacity="0.65"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="85" cy="55" r="6" fill="#3D805B" stroke="#292B27" strokeWidth="2" />
                <circle cx="95" cy="125" r="6" fill="#FFFFFF" stroke="#292B27" strokeWidth="2" />
                <text x="68" y="40" fontSize="11" fontWeight="700" fill="#292B27">Press &amp; Drag</text>
                <text x="68" y="150" fontSize="11" fontWeight="700" fill="#292B27">Release to Finish</text>
              </svg>
              <span className="form-hint">Adjust Brush Size, press and drag across the wall, then release to save the region.</span>
            </div>

            <ol className="guide-steps">
              <li><strong>What it does:</strong> Lets you paint freehand over curved, angled, or irregular wall areas.</li>
              <li><strong>Activate:</strong> Click <strong>Brush Tool</strong> in the top toolbar.</li>
              <li><strong>Set brush thickness:</strong> Move the <strong>Brush Size</strong> slider to match the wall area you want to cover.</li>
              <li><strong>Drag across the wall:</strong> Press and hold your mouse button (or touch) and drag smoothly over the wall area.</li>
              <li><strong>Complete the selection:</strong> Release the mouse button or finger — your stroke is saved as a wall region.</li>
              <li><strong>Fix mistakes:</strong> Click <strong>Undo</strong> to remove the last region, click the <strong>trash icon</strong> beside a region in <strong>Selected Wall Regions</strong>, or click <strong>Clear All</strong>.</li>
              <li><strong>Add another wall:</strong> Press and drag on another wall to create a separate region for dual-tone colours.</li>
            </ol>
          </div>
        )}

        {activeTab === 'workflow' && (
          <div>
            <h3 style={{ marginBottom: 10 }}>Next Steps: Applying Paint, Previewing &amp; Saving</h3>
            <div className="guide-diagram">
              <svg viewBox="0 0 420 96" xmlns="http://www.w3.org/2000/svg" aria-label="Visualization workflow diagram">
                <rect x="8" y="20" width="90" height="54" rx="6" fill="#FFFFFF" stroke="#C96F4A" strokeWidth="1.5" />
                <text x="53" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#292B27">1. Select</text>
                <text x="53" y="60" textAnchor="middle" fontSize="10" fill="#77766F">Walls</text>
                <path d="M 102 47 L 114 47" stroke="#77766F" strokeWidth="2" />
                <rect x="118" y="20" width="90" height="54" rx="6" fill="#FFFFFF" stroke="#C96F4A" strokeWidth="1.5" />
                <text x="163" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#292B27">2. Choose</text>
                <text x="163" y="60" textAnchor="middle" fontSize="10" fill="#77766F">Colour / Pattern</text>
                <path d="M 212 47 L 224 47" stroke="#77766F" strokeWidth="2" />
                <rect x="228" y="20" width="90" height="54" rx="6" fill="#FFFFFF" stroke="#C96F4A" strokeWidth="1.5" />
                <text x="273" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#292B27">3. Compare</text>
                <text x="273" y="60" textAnchor="middle" fontSize="10" fill="#77766F">Before / After</text>
                <path d="M 322 47 L 334 47" stroke="#77766F" strokeWidth="2" />
                <rect x="338" y="20" width="74" height="54" rx="6" fill="#C96F4A" />
                <text x="375" y="45" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">4. Save /</text>
                <text x="375" y="60" textAnchor="middle" fontSize="10" fill="#FFFFFF">Download</text>
              </svg>
            </div>

            <ol className="guide-steps">
              <li><strong>Inspect &amp; save regions:</strong> Check your regions in <strong>Selected Wall Regions</strong>, use <strong>Undo</strong> or <strong>Clear All</strong> if needed, and optionally click <strong>Save Selection</strong>.</li>
              <li><strong>Proceed to colours:</strong> Click <strong>Choose Paint Colours</strong> to open the preview workspace.</li>
              <li><strong>Pick a region &amp; apply paint:</strong> Under <strong>Active Wall Region</strong>, click a region (e.g., <code>region-1</code>), then select a <strong>Paint Colour</strong> (and <strong>Finish</strong>) or a <strong>Basic Pattern</strong>.</li>
              <li><strong>Adjust opacity &amp; dual-tone:</strong> Drag the <strong>Paint Opacity</strong> slider (0%–100%). Switch to another region (e.g., <code>region-2</code>) to apply a different colour or pattern.</li>
              <li><strong>Compare views:</strong> Switch between <strong>Painted Preview</strong>, <strong>Original (Before)</strong>, and <strong>Before / After Side-by-Side</strong>.</li>
              <li><strong>Edit, save, or download:</strong> Click <strong>Edit Wall Selection</strong> to adjust walls, <strong>Try Another</strong> to clear paint trials, <strong>Save Design</strong> to store a named version, or <strong>Download</strong> to save the final PNG image.</li>
            </ol>
          </div>
        )}

        <div className="guide-note">
          <strong>Tip:</strong> Multiple separate regions let you try dual-tone walls cleanly without affecting your original room photograph.
        </div>
      </div>
    </div>
  );
}
