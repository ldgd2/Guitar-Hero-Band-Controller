import React, { useEffect, useRef } from 'react';
import { StoneSlab } from '../components/cards/StoneSlab';
import { animePresets } from '../animations/animePresets';

export const MENU_ITEMS = [
  { id: 'firmware', label: 'INSTRUMENTO', page: 1 },
  { id: 'calibration', label: 'CALIBRACIÓN', page: 2 },
  { id: 'visualizer', label: 'PROBAR CONTROL', page: 3 },
  { id: 'toolchain', label: 'COMPONENTES', page: 4 },
  { id: 'settings', label: 'OPCIONES', page: 5 }
];

export function NavigationColumn({ currentView, onSelectView }) {
  const containerRef = useRef();

  useEffect(() => {
    if (containerRef.current) {
      const slabs = containerRef.current.querySelectorAll('.ghl-card-base');
      animePresets.staggerEnter(slabs, { delay: 50 });
    }
  }, []);

  return (
    <nav className="menu-column" ref={containerRef}>
      {MENU_ITEMS.map((item) => (
        <StoneSlab
          key={item.id}
          label={item.label}
          isActive={currentView === item.id}
          onClick={() => onSelectView(item.id)}
        />
      ))}
    </nav>
  );
}
