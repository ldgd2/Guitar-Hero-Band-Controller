import React from 'react';
import { IconFolder } from '../components/icons/UiIcons';

export function ContextRibbon({ breadcrumbs = ['Backstage Kit', 'Perfil World Tour · PC'], statusText = '', isConnected = false }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 32px',
        background: '#090b0e',
        borderBottom: '1px solid #161a22',
        fontSize: '11px',
        fontFamily: "'Rajdhani', sans-serif",
        letterSpacing: '0.8px',
        color: '#6e7787',
        height: '34px',
        boxSizing: 'border-box'
      }}
    >
      {/* Left: Folder icon + Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <IconFolder size={14} color="#ff9f1c" />
        <span style={{ fontWeight: 700, color: '#d0d5dd' }}>{breadcrumbs[0]}</span>
        {breadcrumbs.slice(1).map((crumb, idx) => (
          <React.Fragment key={idx}>
            <span style={{ color: '#323947' }}>/</span>
            <span style={{ color: '#8a93a3', fontWeight: 600 }}>{crumb}</span>
          </React.Fragment>
        ))}
      </div>

      {/* Right: Hardware status */}
      {statusText ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#8a93a3', fontWeight: 600 }}>
            {statusText}
          </span>
        </div>
      ) : null}
    </div>
  );
}
