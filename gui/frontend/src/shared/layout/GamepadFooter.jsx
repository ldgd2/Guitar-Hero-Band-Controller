import React from 'react';
import { ButtonPrompt } from '../components/buttons/ButtonPrompt';
import { MENU_ITEMS } from './NavigationColumn';

export function GamepadFooter({ currentView, onAction, onSelectView }) {
  const currentIndex = MENU_ITEMS.findIndex(m => m.id === currentView);
  const activePage = currentIndex !== -1 ? currentIndex + 1 : 1;

  return (
    <footer
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 20px',
        background: 'rgba(6, 9, 14, 0.8)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '24px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.85)',
        marginTop: '12px',
        zIndex: 20
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <ButtonPrompt
          glyph="A"
          label="SELECCIONAR"
          color="green"
          onClick={() => onAction && onAction('select')}
        />

        <ButtonPrompt
          glyph="B"
          label="VOLVER"
          color="red"
          onClick={() => onAction && onAction('back')}
        />

        <ButtonPrompt
          glyph="X"
          label="COMPILAR"
          color="blue"
          onClick={() => onAction && onAction('compile')}
        />

        <ButtonPrompt
          glyph="Y"
          label="CALIBRAR"
          color="yellow"
          onClick={() => onSelectView('calibration')}
        />
      </div>

      {/* Segmented Page Indicator matching Mockups */}
      <div className="page-indicator-box">
        {MENU_ITEMS.map((item, idx) => (
          <div
            key={item.id}
            className={`page-box ${idx + 1 === activePage ? 'active' : ''}`}
            onClick={() => onSelectView(item.id)}
            style={{ cursor: 'pointer', borderRadius: '2px' }}
          >
            {idx + 1}
          </div>
        ))}
      </div>
    </footer>
  );
}
