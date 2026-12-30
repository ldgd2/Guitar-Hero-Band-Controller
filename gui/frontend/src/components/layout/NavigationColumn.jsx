import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { IconPlay } from '../../shared/components/icons/UiIcons';

const MENU_ITEMS = [
  { id: 'firmware', label: 'PROGRAMAR CONTROL', page: 1 },
  { id: 'calibration', label: 'CALIBRACIÓN', page: 2 },
  { id: 'visualizer', label: 'PROBAR INSTRUMENTO', page: 3 },
  { id: 'toolchain', label: 'DEPENDENCIAS C++', page: 4 },
  { id: 'settings', label: 'AJUSTES', page: 5 }
];

export function NavigationColumn({ currentView, onSelectView }) {
  const containerRef = useRef();

  useEffect(() => {
    // Smooth stagger entrance animation using Anime.js
    if (containerRef.current) {
      const slabs = containerRef.current.querySelectorAll('.slab-item');
      animate(slabs, {
        translateX: [-25, 0],
        opacity: [0, 1],
        delay: (el, i) => i * 60,
        duration: 400,
        ease: 'outQuad'
      });
    }
  }, []);

  const handleItemClick = (e, id) => {
    // Punchy micro-bounce on click
    animate(e.currentTarget, {
      scale: [0.97, 1.02, 1],
      duration: 250,
      ease: 'outElastic(1, .6)'
    });
    onSelectView(id);
  };

  return (
    <nav className="menu-column" ref={containerRef}>
      {MENU_ITEMS.map((item) => {
        const isActive = currentView === item.id;
        return (
          <div
            key={item.id}
            className={`slab-item ${isActive ? 'active' : ''}`}
            onClick={(e) => handleItemClick(e, item.id)}
          >
            <span>{item.label}</span>
            <IconPlay size={10} color={isActive ? '#ffffff' : '#64748b'} style={{ opacity: isActive ? 1 : 0.4 }} />
          </div>
        );
      })}
    </nav>
  );
}
export { MENU_ITEMS };
