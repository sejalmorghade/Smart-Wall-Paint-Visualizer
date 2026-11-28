import React from 'react';
import { Logo } from '../components/Logo';

export function PublicLayout({ children }) {
  return (
    <div className="public-shell">
      <header className="public-header">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <Logo />
          <span className="form-hint">Visualize Your Space. Choose Your Shade.</span>
        </div>
      </header>
      <main className="public-main">{children}</main>
    </div>
  );
}
