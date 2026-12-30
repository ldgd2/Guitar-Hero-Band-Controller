import React, { useState, useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { SYSTEM_ICONS } from '../../assets/iconsMap';
import { getBoardSvg } from '../../assets/boardsMap';
import drumBandIcon from '../../assets/icons/band/DRUM.svg';
import guitarBandIcon from '../../assets/icons/band/GUITAR.svg';
import bassBandIcon from '../../assets/icons/band/BASS.svg';
import { IconPlay } from '../components/icons/UiIcons';

export const MENU_TREE = {
  main: [
    {
      id: 'firmware',
      label: 'INSTRUMENTO',
      fretColor: '#2ed573',
      subtext: 'Batería, Guitarra, Bajo',
      hasChildren: true,
      nextLevel: 'instrument_type'
    },
    {
      id: 'calibration',
      label: 'CALIBRACIÓN',
      fretColor: '#ff4757',
      subtext: 'Sensibilidad y Umbrales',
      hasChildren: false
    },
    {
      id: 'visualizer',
      label: 'PROBAR CONTROL',
      fretColor: '#ffa502',
      subtext: 'Autopista 3D en Vivo',
      hasChildren: false
    },
    {
      id: 'toolchain',
      label: 'COMPONENTES',
      fretColor: '#1e90ff',
      subtext: 'Drivers y Compilador',
      hasChildren: false
    },
    {
      id: 'settings',
      label: 'OPCIONES',
      fretColor: '#ff7f50',
      subtext: 'Ajustes del Sistema',
      hasChildren: false
    }
  ],
  instrument_type: [
    {
      id: 'drums',
      label: 'BATERÍA',
      fretColor: '#ff9f43',
      subtext: '5 Pads (GH) o 4 Pads (GH & RB)',
      hasChildren: true,
      nextLevel: 'drum_modes',
      defaultTarget: 'drum_5p_pico'
    },
    {
      id: 'guitar',
      label: 'GUITARRA',
      fretColor: '#ee5253',
      subtext: '5 Trastes + Whammy + Strum',
      hasChildren: true,
      nextLevel: 'models_guitar',
      defaultTarget: 'guitar_pico_usb'
    },
    {
      id: 'bass',
      label: 'BAJO',
      fretColor: '#0abde3',
      subtext: '4 Trastes Bajos + Slap',
      hasChildren: true,
      nextLevel: 'models_bass',
      defaultTarget: 'bass_pico_usb'
    }
  ],
  drum_modes: [
    {
      id: 'drum_5pads',
      label: '5 PADS (GUITAR HERO)',
      fretColor: '#ff9f43',
      subtext: 'Caja, Hi-Hat, Tom Alto/Bajo, Crash + Bombo',
      hasChildren: true,
      nextLevel: 'models_drum_5pads',
      defaultTarget: 'drum_5p_pico'
    },
    {
      id: 'drum_4pads',
      label: '4 PADS (GH & ROCK BAND)',
      fretColor: '#feca57',
      subtext: 'Red, Yellow, Blue, Green + Kick',
      hasChildren: true,
      nextLevel: 'models_drum_4pads',
      defaultTarget: 'drum_4p_pico'
    }
  ],
  models_drum_5pads: [
    {
      id: 'drum_5p_pico',
      label: 'USB PICO',
      fretColor: '#00d2d3',
      subtext: 'RP2040 · CABLE USB',
      hasChildren: false
    },
    {
      id: 'drum_5p_nano',
      label: 'INALÁMBRICO',
      fretColor: '#2ed573',
      subtext: 'LGT8F328P · 2.4 GHz',
      hasChildren: false
    },
    {
      id: 'drum_5p_promicro',
      label: 'USB PRO MICRO',
      fretColor: '#54a0ff',
      subtext: 'ATmega32U4 · CABLE',
      hasChildren: false
    }
  ],
  models_drum_4pads: [
    {
      id: 'drum_4p_pico',
      label: 'USB PICO',
      fretColor: '#00d2d3',
      subtext: 'RP2040 · CABLE USB',
      hasChildren: false
    },
    {
      id: 'drum_4p_nano',
      label: 'INALÁMBRICO',
      fretColor: '#2ed573',
      subtext: 'LGT8F328P · 2.4 GHz',
      hasChildren: false
    },
    {
      id: 'drum_4p_promicro',
      label: 'USB PRO MICRO',
      fretColor: '#54a0ff',
      subtext: 'ATmega32U4 · CABLE',
      hasChildren: false
    }
  ],
  models_guitar: [
    {
      id: 'guitar_pico_usb',
      label: 'USB PICO',
      fretColor: '#00d2d3',
      subtext: 'RP2040 · CABLE USB',
      hasChildren: false
    },
    {
      id: 'guitar_nano_lgt8f',
      label: 'INALÁMBRICO',
      fretColor: '#2ed573',
      subtext: 'LGT8F328P · 2.4 GHz',
      hasChildren: false
    },
    {
      id: 'guitar_promicro_usb',
      label: 'USB PRO MICRO',
      fretColor: '#54a0ff',
      subtext: 'ATmega32U4 · CABLE',
      hasChildren: false
    }
  ],
  models_bass: [
    {
      id: 'bass_pico_usb',
      label: 'USB PICO',
      fretColor: '#00d2d3',
      subtext: 'RP2040 · CABLE USB',
      hasChildren: false
    },
    {
      id: 'bass_nano_lgt8f',
      label: 'INALÁMBRICO',
      fretColor: '#2ed573',
      subtext: 'LGT8F328P · 2.4 GHz',
      hasChildren: false
    },
    {
      id: 'bass_promicro_usb',
      label: 'USB PRO MICRO',
      fretColor: '#54a0ff',
      subtext: 'ATmega32U4 · CABLE',
      hasChildren: false
    }
  ]
};

export function GuitarHeroNavDeck({
  currentView,
  onSelectView,
  selectedTarget,
  onSelectTarget,
  triggerKick
}) {
  const [levelStack, setLevelStack] = useState(['main']);
  const currentLevel = levelStack[levelStack.length - 1];
  const listRef = useRef();

  // Anime.js stagger entrance when level changes
  useEffect(() => {
    if (listRef.current) {
      const items = listRef.current.querySelectorAll('.gh-menu-item');
      if (items.length > 0) {
        animate(items, {
          translateX: [-25, 0],
          opacity: [0, 1],
          delay: (el, i) => i * 45,
          duration: 320,
          ease: 'cubicBezier(0.2, 0.9, 0.25, 1)'
        });
      }
    }
  }, [currentLevel]);

  const handleBack = () => {
    if (triggerKick) triggerKick(0.3);
    if (levelStack.length > 1) {
      setLevelStack(prev => prev.slice(0, -1));
    } else {
      onSelectView('firmware');
    }
  };

  const handleItemClick = (item) => {
    if (triggerKick) triggerKick(0.4);

    // If item defines an instant default target (e.g. clicking Batería, Guitarra or Bajo), apply it immediately!
    if (item.defaultTarget && onSelectTarget) {
      onSelectTarget(item.defaultTarget);
      onSelectView('firmware');
    }

    if (item.hasChildren && item.nextLevel) {
      setLevelStack(prev => [...prev, item.nextLevel]);
      if (item.id === 'firmware') onSelectView('firmware');
    } else {
      // Leaf option or top-level view switch
      if (currentLevel.startsWith('models_')) {
        if (onSelectTarget) onSelectTarget(item.id);
        onSelectView('firmware');
      } else {
        onSelectView(item.id);
      }
    }
  };

  const currentItems = MENU_TREE[currentLevel] || MENU_TREE.main;
  const canGoBack = levelStack.length > 1 || currentView !== 'firmware';

  // Breadcrumb title
  const getHeaderTitle = () => {
    if (currentLevel === 'main') return 'MENÚ PRINCIPAL';
    if (currentLevel === 'instrument_type') return 'INSTRUMENTO';
    if (currentLevel === 'drum_modes') return 'TIPO DE BATERÍA';
    if (currentLevel === 'models_drum_5pads') return 'BATERÍA 5 PADS (GH)';
    if (currentLevel === 'models_drum_4pads') return 'BATERÍA 4 PADS (GH & RB)';
    if (currentLevel === 'models_guitar') return 'MODELOS · GUITARRA';
    if (currentLevel === 'models_bass') return 'MODELOS · BAJO';
    return 'NAVEGACIÓN';
  };

  return (
    <aside
      className="gh-nav-deck"
      style={{
        width: '320px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        zIndex: 20,
        transformStyle: 'preserve-3d',
        perspective: '1000px',
        transform: 'rotateY(-12deg) rotateX(1deg)',
        transformOrigin: 'left center'
      }}
    >
      {/* Top Header & Back Arrow Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
          background: 'rgba(10, 14, 22, 0.85)',
          border: '1px solid #334155',
          borderLeft: '4px solid #ff7a18',
          borderRadius: '4px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.85)'
        }}
      >
        {canGoBack ? (
          <button
            onClick={handleBack}
            className="gh-back-button"
            title="Volver a la opción anterior"
            style={{
              background: 'linear-gradient(180deg, #db5418 0%, #872304 100%)',
              border: '1px solid #ffaa40',
              color: '#ffffff',
              borderRadius: '4px',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontFamily: 'Rajdhani',
              fontSize: '13px',
              fontWeight: '800',
              letterSpacing: '1px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              transition: 'all 0.15s ease'
            }}
          >
            <img
              src={SYSTEM_ICONS.back}
              alt="Volver"
              style={{ width: '14px', height: '14px', objectFit: 'contain', filter: 'brightness(2)' }}
            />
            <span>VOLVER</span>
          </button>
        ) : (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '4px',
              background: 'linear-gradient(180deg, #db5418 0%, #872304 100%)',
              border: '1px solid #ffaa40',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
            }}
          >
            <img
              src={SYSTEM_ICONS.home}
              alt="Inicio"
              style={{ width: '16px', height: '16px', objectFit: 'contain', filter: 'brightness(2)' }}
            />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontFamily: 'Teko',
              fontSize: '22px',
              fontWeight: '700',
              color: '#ffffff',
              letterSpacing: '1.5px',
              lineHeight: 1
            }}
          >
            {getHeaderTitle()}
          </span>
          <span style={{ fontSize: '10px', color: '#8b99ad', fontWeight: '800', letterSpacing: '1px' }}>
            {levelStack.length > 1 ? `NIVEL ${levelStack.length} · SUBMENÚ` : 'MENÚ PRINCIPAL'}
          </span>
        </div>
      </div>

      {/* Menu Options List in 3D Perspective */}
      <div
        ref={listRef}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          transformStyle: 'preserve-3d'
        }}
      >
        {currentItems.map((item) => {
          const isViewActive = currentView === item.id;
          const isTargetActive = selectedTarget === item.id || (item.defaultTarget && selectedTarget === item.defaultTarget);
          const isActive = isViewActive || isTargetActive;

          const renderItemIcon = () => {
            if (item.id === 'drums') {
              return (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3px', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
                  <img src={drumBandIcon} alt="Drums" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                </div>
              );
            }
            if (item.id === 'guitar') {
              return (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3px', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
                  <img src={guitarBandIcon} alt="Guitar" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                </div>
              );
            }
            if (item.id === 'bass') {
              return (
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3px', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
                  <img src={bassBandIcon} alt="Bass" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                </div>
              );
            }
            if (currentLevel.startsWith('models_')) {
              const boardSvg = getBoardSvg('', item.id);
              return (
                <div
                  title={item.label}
                  style={{
                    width: '36px',
                    height: '26px',
                    borderRadius: '3px',
                    background: 'rgba(5, 8, 14, 0.9)',
                    border: '1px solid #475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2px',
                    flexShrink: 0,
                    overflow: 'hidden'
                  }}
                >
                  <img src={boardSvg} alt="Board" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
              );
            }
            if (item.id === 'settings') {
              return (
                <div style={{ width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <img src={SYSTEM_ICONS.settings} alt="Opciones" style={{ width: '18px', height: '18px', objectFit: 'contain', filter: 'brightness(1.8)' }} />
                </div>
              );
            }
            return null;
          };

          return (
            <div
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`gh-menu-item ${isActive ? 'item-active' : ''}`}
              style={{
                position: 'relative',
                minHeight: '56px',
                padding: '10px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                borderRadius: 'var(--radius-btn, 4px)',
                transformStyle: 'preserve-3d',
                transition: 'all 0.22s cubic-bezier(0.2, 0.85, 0.25, 1)',
                transform: isActive
                  ? 'translateZ(35px) scale(1.05)'
                  : 'translateZ(0px) scale(1)',
                background: isActive
                  ? 'linear-gradient(90deg, rgba(219,84,24,0.35) 0%, rgba(15,20,30,0.92) 100%)'
                  : 'var(--bg-card, rgba(8, 12, 18, 0.75))',
                border: isActive ? '1px solid var(--accent-primary, #ffaa40)' : '1px solid var(--border-subtle, rgba(255,255,255,0.08))',
                borderLeft: isActive ? '4px solid var(--accent-primary, #ffaa40)' : '3px solid transparent',
                boxShadow: isActive
                  ? '0 6px 20px rgba(0,0,0,0.6)'
                  : '0 2px 8px rgba(0,0,0,0.4)',
                opacity: 1
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Guitar Hero Fret Button Gem Indicator */}
                <span
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: item.fretColor || 'var(--accent-primary, #ffaa40)',
                    border: '1px solid #ffffff'
                  }}
                />

                {renderItemIcon()}

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span
                    style={{
                      fontFamily: "var(--font-heading, 'Teko', sans-serif)",
                      fontSize: '28px',
                      fontWeight: '700',
                      letterSpacing: '1.5px',
                      color: isActive ? '#fffb8f' : 'var(--text-primary, #cbd5e1)',
                      textShadow: '0 2px 4px rgba(0,0,0,0.6)',
                      lineHeight: 1
                    }}
                  >
                    {item.label}
                  </span>
                  {item.subtext && (
                    <span
                      style={{
                        fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
                        fontSize: '11px',
                        color: isActive ? '#fed7aa' : 'var(--text-secondary, #64748b)',
                        fontWeight: '700',
                        marginTop: '2px',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {item.subtext}
                    </span>
                  )}
                </div>
              </div>

              {/* Forward Navigation Arrow / Active Dot */}
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {item.hasChildren ? (
                  <IconPlay
                    size={13}
                    color={isActive ? '#fffb8f' : '#64748b'}
                    style={{
                      transform: 'translateX(2px)'
                    }}
                  />
                ) : isActive ? (
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: '#ffaa40',
                      display: 'inline-block'
                    }}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </aside>

  );
}
