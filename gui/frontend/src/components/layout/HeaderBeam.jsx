import React from 'react';

export function HeaderBeam({ title = 'FIRMWARE', port = 'SIN CONEXIÓN' }) {
  return (
    <header className="header-wrapper">
      <div className="metal-beam-container">
        <div className="anamorphic-flare"></div>
        <div className="title-chromatic">{title}</div>
        <div className="header-status-badge">
          {port ? `CONECTADO: ${port}` : 'SIN CONEXIÓN'}
        </div>
      </div>
    </header>
  );
}
