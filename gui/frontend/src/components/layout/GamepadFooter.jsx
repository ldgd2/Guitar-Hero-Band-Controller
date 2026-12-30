import React from 'react';
import { MENU_ITEMS } from './NavigationColumn';

export function GamepadFooter({ currentView, onAction, onSelectView }) {
  const currentIndex = MENU_ITEMS.findIndex(m => m.id === currentView);
  const activePage = currentIndex !== -1 ? currentIndex + 1 : 1;

  return (
    <footer className="footer-action-bar">
      <div className="gamepad-prompt" onClick={() => onAction && onAction('select')}>
        <span className="prompt-glyph glyph-green">A</span>
        <span>SELECCIONAR</span>
      </div>

      <div className="gamepad-prompt" onClick={() => onAction && onAction('back')}>
        <span className="prompt-glyph glyph-red">B</span>
        <span>VOLVER</span>
      </div>

      <div className="gamepad-prompt" onClick={() => onAction && onAction('compile')}>
        <span className="prompt-glyph glyph-blue">X</span>
        <span>COMPILAR</span>
      </div>

      <div className="gamepad-prompt" onClick={() => onSelectView('calibration')}>
        <span className="prompt-glyph glyph-yellow">Y</span>
        <span>CALIBRAR</span>
      </div>

      {/* Segmented Page Indicator matching Mockups */}
      <div className="page-indicator-box">
        {MENU_ITEMS.map((item, idx) => (
          <div
            key={item.id}
            className={`page-box ${idx + 1 === activePage ? 'active' : ''}`}
            onClick={() => onSelectView(item.id)}
            style={{ cursor: 'pointer' }}
          >
            {idx + 1}
          </div>
        ))}
      </div>
    </footer>
  );
}
