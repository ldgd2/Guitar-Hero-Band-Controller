import React, { useState, useRef, useEffect } from 'react';
import { useStore } from './store/useStore';
import { PageTransition } from './shared/layout/PageTransition';

import { SplashView } from './components/views/SplashView';
import { MenuView } from './components/views/MenuView';
import { SelectInstrumentView } from './components/views/SelectInstrumentView';
import { SelectBoardView } from './components/views/SelectBoardView';
import { SelectConnectivityView } from './components/views/SelectConnectivityView';
import { SelectComPathView } from './components/views/SelectComPathView';
import { CompilingView } from './components/views/CompilingView';
import { TestControllerView } from './components/views/TestControllerView';
import { TestInputView } from './components/views/TestInputView';
import { SettingsView } from './components/views/SettingsView';

/**
 * App Component
 *
 * Flujo principal de la suite Guitar Hero:
 * - Splash -> Menú Principal
 * - Menú -> Selección de Instrumento -> Selección de Placa -> Selección de Conectividad -> Selección de COM/PATH -> Compilación
 * - Menú -> Test Controller -> Test Input en vivo
 * - Menú -> Opciones / Configuración
 */
export default function App() {
  const {
    ports,
    activePort,
    setActivePort,
    refreshPorts,
    addLog
  } = useStore();

  const [currentView, setCurrentView] = useState('splash');
  const [displayedView, setDisplayedView] = useState('splash');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const transitionTimerRef = useRef(null);

  const [testInstrument, setTestInstrument] = useState('guitar');
  const [selectedInstrument, setSelectedInstrument] = useState('guitar');
  const [selectedBoard, setSelectedBoard] = useState('pico');
  const [selectedConnectivity, setSelectedConnectivity] = useState('usb');
  const [selectedPath, setSelectedPath] = useState('');
  const [selectedReceiverPath, setSelectedReceiverPath] = useState('');
  const [prevView, setPrevView] = useState('splash');

  // Orden para definir la dirección de las transiciones
  const viewOrder = [
    'splash',
    'menu',
    'selectinstrument',
    'selectboard',
    'selectconnectivity',
    'selectcompath',
    'compiling',
    'test',
    'testinput',
    'opciones'
  ];

  const getDirection = (from, to) => {
    const fromIdx = viewOrder.indexOf(from);
    const toIdx = viewOrder.indexOf(to);
    return toIdx >= fromIdx ? 'forward' : 'back';
  };

  const navigateTo = (view) => {
    if (view === displayedView && !isFadingOut) return;

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    // 1. Inicia fade out a negro uniforme
    setIsFadingOut(true);

    // 2. A los 250ms (mismo tiempo para vista anterior y posterior), cambia de vista y revela
    transitionTimerRef.current = setTimeout(() => {
      setPrevView(displayedView);
      setDisplayedView(view);
      setCurrentView(view);
      setIsFadingOut(false);
    }, 250);
  };

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const direction = getDirection(prevView, displayedView);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
        background: 'var(--bg-main, #0a0c0f)',
        color: 'var(--text-primary, #f0f2f5)',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      <main
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Stage global 16:9 con letterbox: todas las vistas estan diseñadas
            en coordenadas 1920x1080 (capas PNG + posiciones en %). Encajando
            el stage en la ventana, cada pantalla mantiene su encuadre exacto
            en cualquier resolucion o relacion de aspecto. */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 'min(100%, calc(100vh * 16 / 9))',
              aspectRatio: '16 / 9',
              maxHeight: '100%',
              flexShrink: 0,
              overflow: 'hidden',
              display: 'flex'
            }}
          >
        <PageTransition viewKey={displayedView} direction={direction}>
          {/* Pantalla 0: Splash */}
          {displayedView === 'splash' && (
            <SplashView onStart={() => navigateTo('menu')} />
          )}

          {/* Pantalla 1: Menú Principal */}
          {displayedView === 'menu' && (
            <MenuView
              onSelectInstall={() => navigateTo('selectinstrument')}
              onSelectSettings={() => navigateTo('opciones')}
              onSelectTest={() => navigateTo('test')}
              onBack={() => navigateTo('splash')}
            />
          )}

          {/* Pantalla 2: Selección de Instrumento */}
          {displayedView === 'selectinstrument' && (
            <SelectInstrumentView
              onSelectInstrument={(inst) => {
                setSelectedInstrument(inst);
                navigateTo('selectboard');
              }}
              onBack={() => navigateTo('menu')}
            />
          )}

          {/* Pantalla 3: Selección de Placa */}
          {displayedView === 'selectboard' && (
            <SelectBoardView
              instrument={selectedInstrument}
              onSelectBoard={({ instrument: _inst, board: bd }) => {
                setSelectedBoard(bd);
                navigateTo('selectconnectivity');
              }}
              onBack={() => navigateTo('selectinstrument')}
            />
          )}

          {/* Pantalla 4: Selección de Conectividad (USB vs Wireless) */}
          {displayedView === 'selectconnectivity' && (
            <SelectConnectivityView
              instrument={selectedInstrument}
              board={selectedBoard}
              onSelectConnectivity={(conn) => {
                setSelectedConnectivity(conn);
                navigateTo('selectcompath');
              }}
              onBack={() => navigateTo('selectboard')}
            />
          )}

          {/* Pantalla 5: Selección de COM / PATH (con paso adicional para receptor si es wireless) */}
          {displayedView === 'selectcompath' && (
            <SelectComPathView
              instrument={selectedInstrument}
              board={selectedBoard}
              connectivity={selectedConnectivity}
              ports={ports}
              activePort={activePort}
              refreshPorts={refreshPorts}
              onSelectTarget={({ port, path, receiverPath }) => {
                if (port) setActivePort(port);
                if (path) setSelectedPath(path);
                if (receiverPath) setSelectedReceiverPath(receiverPath);
                navigateTo('compiling');
              }}
              onBack={() => navigateTo('selectconnectivity')}
            />
          )}

          {/* Pantalla 6: Compilación y Flasheo de Firmware */}
          {displayedView === 'compiling' && (
            <CompilingView
              instrument={selectedInstrument}
              board={selectedBoard}
              connectivity={selectedConnectivity}
              port={activePort}
              path={selectedPath}
              receiverPath={selectedReceiverPath}
              onComplete={() => navigateTo('menu')}
              onBack={() => navigateTo('selectcompath')}
            />
          )}

          {/* Pantalla 7: Selección de Instrumento para Probar */}
          {displayedView === 'test' && (
            <TestControllerView
              onSelectInstrument={(inst) => {
                setTestInstrument(inst);
                navigateTo('testinput');
              }}
              onBack={() => navigateTo('menu')}
            />
          )}

          {/* Pantalla 8: Probador de Entrada en Tiempo Real */}
          {displayedView === 'testinput' && (
            <TestInputView
              instrument={testInstrument}
              onBack={() => navigateTo('test')}
            />
          )}

          {/* Pantalla 9: Opciones y Configuración */}
          {displayedView === 'opciones' && (
            <SettingsView
              addLog={addLog}
              onBack={() => navigateTo('menu')}
            />
          )}
        </PageTransition>
          </div>
        </div>

        {/* Overlay cinemático de fundido a negro absoluto */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            zIndex: 99999,
            pointerEvents: isFadingOut ? 'all' : 'none',
            opacity: isFadingOut ? 1 : 0,
            transition: isFadingOut ? 'opacity 0.25s ease-in' : 'opacity 0.18s ease-out',
            willChange: 'opacity'
          }}
        />
      </main>
    </div>
  );
}
