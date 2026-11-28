import React from 'react';
import { Info } from 'lucide-react';

export function DisclaimerBanner() {
  return (
    <div className="alert alert-info" role="note">
      <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <span>
        <strong>Visualization Note:</strong> Digital previews provide an approximate visual representation.
        Actual paint appearance may vary with room lighting, wall texture, and device screen settings.
      </span>
    </div>
  );
}
