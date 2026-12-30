import React, { useState, useEffect, useRef } from 'react';
import layer0Overlay from '../../assets/screens/settings/Settings_0000_pngwing.com _2_.png';
import layer1Title from '../../assets/screens/settings/Settings_0001_SETTINGS_text_27pt.png';
import layer2Underline from '../../assets/screens/settings/Settings_0002_Layer 4.png';
import layer3InstallText from '../../assets/screens/settings/Settings_0003_Install_text_19.2pt.png';
import layer4ClearText from '../../assets/screens/settings/Settings_0004_ClearCache_text_19.2pt.png';
import layer5FranjaClear from '../../assets/screens/settings/Settings_0005_Layer 1.png';
import layer6FranjaInstallLeft from '../../assets/screens/settings/Settings_0006_Layer 5.png';
import layer7FranjaInstallRight from '../../assets/screens/settings/Settings_0007_franja_4.167x.png';
import layer8Skull from '../../assets/screens/settings/Settings_0008_skull_image.png';
import layer9OjoIzquierdo from '../../assets/screens/settings/Settings_0009_ojoIzquierdo.png';
import layer10OjoDerecho from '../../assets/screens/settings/Settings_0010_ojoDerecho.png';
import layer11FondoOjos from '../../assets/screens/settings/Settings_0011_fondoOjos.png';
import layer12Suciedad from '../../assets/screens/settings/Settings_0012_suciedad.png';
import layer13Fondo from '../../assets/screens/settings/Settings_0013_Layer 0.png';
import BackButton from '../common/BackButton';
import { bridge } from '../../bridge/pywebview';

/**
 * SettingsView
 * 
 * Vista de Opciones / Herramientas de Compilación:
 * - Calavera con la Marca del Sacrificio y cuencas oculares caladas.
 * - Ojos dinámicos vivos: fondoOjos fijo + ojoIzquierdo y ojoDerecho móviles
 *   que siguen la vista del ratón y realizan movimientos aleatorios orgánicos (sacadas).
 * - Opciones con franjas rojas exclusivas animadas en Stop-Motion / Line Boil.
 * - Integración con puente Python para instalación de librerías y limpieza de caché.
 */
export function SettingsView({ addLog, onBack }) {
  // 0: INSTALL DRIVERS & LIBS, 1: CLEAR CACHE
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  // Referencias para animación ocular a 60 FPS sin sobrecarga de re-renders
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const randomTargetRef = useRef({ x: 0, y: 0 });
  const currentEyePosRef = useRef({ x: 0, y: 0 });
  const lastMouseMoveTimeRef = useRef(Date.now());
  const animFrameRef = useRef(null);
  const randomTimerRef = useRef(null);

  // La franja roja se muestra únicamente en la opción que tiene el cursor encima o seleccionada por teclado
  const activeId = hoveredIndex !== null ? hoveredIndex : (isKeyboardNav ? selectedIndex : null);

  // Suscripción a eventos de progreso y finalización de instalación desde Python
  useEffect(() => {
    const unsubProgress = bridge.on('toolchainProgress', ({ percent, desc }) => {
      setStatusMessage(`[${percent}%] ${desc}`);
      if (addLog) addLog(`[Toolchain] [${percent}%] ${desc}`);
    });

    const unsubFinished = bridge.on('toolchainFinished', ({ success, msg }) => {
      setIsBusy(false);
      setStatusMessage(msg || (success ? 'Herramientas y librerías instaladas correctamente.' : 'Fallo en la instalación.'));
      if (addLog) addLog(`[Toolchain] ${msg}`);
    });

    const unsubLog = bridge.on('compilerLog', (line) => {
      if (addLog) addLog(line);
    });

    return () => {
      unsubProgress();
      unsubFinished();
      unsubLog();
    };
  }, [addLog]);

  // Generador de miradas aleatorias orgánicas (saccades y exploración ambiental)
  useEffect(() => {
    const scheduleNextRandomLook = () => {
      const delay = 1600 + Math.random() * 2200;
      randomTimerRef.current = setTimeout(() => {
        const isIdle = Date.now() - lastMouseMoveTimeRef.current > 1800;

        if (isIdle) {
          // Destinos específicos a donde mira la calavera cuando no hay movimiento de ratón
          const idleTargets = [
            { x: -26, y: 7 },   // Mira a 'Install Drivers & Libs'
            { x: -24, y: 17 },  // Mira a 'Clear Cache'
            { x: -18, y: -9 },  // Mira al título 'SETTINGS'
            { x: 0, y: 0 },     // Mira fijamente al usuario
            { x: 10, y: -4 },   // Mira a la derecha con sospecha
            { x: -14, y: 12 },  // Mirada inquisitiva baja
            { x: 16, y: 10 }    // Mirada baja derecha
          ];
          const choice = idleTargets[Math.floor(Math.random() * idleTargets.length)];
          randomTargetRef.current = {
            x: choice.x + (Math.random() - 0.5) * 5,
            y: choice.y + (Math.random() - 0.5) * 4
          };
        } else {
          // Micro-sacadas cuando el usuario interactúa
          randomTargetRef.current = {
            x: (Math.random() - 0.5) * 16,
            y: (Math.random() - 0.5) * 10
          };
        }

        scheduleNextRandomLook();
      }, delay);
    };

    scheduleNextRandomLook();

    return () => {
      if (randomTimerRef.current) clearTimeout(randomTimerRef.current);
    };
  }, []);

  // Rastreo de movimiento del ratón ("siguiendo con la vista")
  useEffect(() => {
    const handleMouseMove = (e) => {
      lastMouseMoveTimeRef.current = Date.now();

      // Centro focal de las cuencas oculares en pantalla (~82% horizontal, ~33% vertical)
      const eyeCenterX = window.innerWidth * 0.82;
      const eyeCenterY = window.innerHeight * 0.33;

      const dx = (e.clientX - eyeCenterX) / (window.innerWidth * 0.55);
      const dy = (e.clientY - eyeCenterY) / (window.innerHeight * 0.45);

      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));

      mouseTargetRef.current = {
        x: clampedX * 26,
        y: clampedY > 0 ? clampedY * 18 : clampedY * 13
      };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Bucle de renderizado 60 FPS por hardware con desaceleración elástica
  useEffect(() => {
    const loop = () => {
      const isIdle = Date.now() - lastMouseMoveTimeRef.current > 1800;
      let targetX = 0;
      let targetY = 0;

      // Si el cursor está sobre alguna opción específica, fija la mirada en ella
      if (hoveredIndex === 0) {
        targetX = -26 + Math.sin(Date.now() * 0.003) * 1.5;
        targetY = 7 + Math.cos(Date.now() * 0.003) * 1.2;
      } else if (hoveredIndex === 1) {
        targetX = -24 + Math.sin(Date.now() * 0.003) * 1.5;
        targetY = 17 + Math.cos(Date.now() * 0.003) * 1.2;
      } else if (isIdle) {
        targetX = randomTargetRef.current.x;
        targetY = randomTargetRef.current.y;
      } else {
        // Ponderación: 75% seguimiento de ratón + 25% sacada viva aleatoria
        targetX = mouseTargetRef.current.x * 0.75 + randomTargetRef.current.x * 0.25;
        targetY = mouseTargetRef.current.y * 0.75 + randomTargetRef.current.y * 0.25;
      }

      // Límites físicos estrictos de las cuencas del cráneo
      targetX = Math.max(-28, Math.min(28, targetX));
      targetY = Math.max(-14, Math.min(20, targetY));

      // Interpolación elástica suave tipo sacada ocular
      currentEyePosRef.current.x += (targetX - currentEyePosRef.current.x) * 0.12;
      currentEyePosRef.current.y += (targetY - currentEyePosRef.current.y) * 0.12;

      const px = currentEyePosRef.current.x.toFixed(2);
      const py = currentEyePosRef.current.y.toFixed(2);

      if (leftEyeRef.current) {
        leftEyeRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
      if (rightEyeRef.current) {
        rightEyeRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [hoveredIndex]);

  // Manejo de la acción: Instalar librerías y dependencias C++
  const handleInstallDrivers = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setStatusMessage('Iniciando instalación de herramientas y librerías...');
    if (addLog) addLog('[Compilador] Iniciando descarga de toolchains y librerías...');

    try {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.install_toolchain_all) {
        await window.pywebview.api.install_toolchain_all();
      } else {
        setTimeout(() => {
          setStatusMessage('Herramientas y librerías instaladas correctamente.');
          setIsBusy(false);
          if (addLog) addLog('[Compilador] Dependencias instaladas: Atmel AVR, RP2040, RF24, HID-Project, TinyUSB.');
        }, 1200);
      }
    } catch (err) {
      setStatusMessage('Error al iniciar la descarga de dependencias.');
      setIsBusy(false);
    }
  };

  // Manejo de la acción: Limpiar caché de compilación
  const handleClearCache = async () => {
    if (isBusy) return;
    setIsBusy(true);
    setStatusMessage('Limpiando caché de compilación (.pio/build)...');
    if (addLog) addLog('[Compilador] Purgando archivos temporales de compilación...');

    try {
      if (window.pywebview && window.pywebview.api && window.pywebview.api.clear_cache) {
        const res = await window.pywebview.api.clear_cache();
        setStatusMessage(res.msg || 'Caché eliminada correctamente.');
      } else {
        setTimeout(() => {
          setStatusMessage('Caché de compilación eliminada correctamente.');
          if (addLog) addLog('[Compilador] Caché limpia (.pio/build purgado).');
          setIsBusy(false);
        }, 800);
        return;
      }
    } catch (err) {
      setStatusMessage('Error al purgar la caché de compilación.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleExecuteOption = (index) => {
    if (index === 0) {
      handleInstallDrivers();
    } else if (index === 1) {
      handleClearCache();
    }
  };

  // Navegación por teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev > 0 ? 0 : 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setIsKeyboardNav(true);
        setHoveredIndex(null);
        setSelectedIndex((prev) => (prev < 1 ? 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const target = activeId !== null ? activeId : selectedIndex;
        handleExecuteOption(target);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        if (onBack) onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, activeId, isBusy, onBack]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#0a0c0f',
        overflow: 'hidden',
        userSelect: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <style>{`
        /* Animación Stop-Motion / Line Boil (vibración de trazo dibujado a mano) */
        @keyframes cartoonBoil {
          0% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
          16.6% {
            transform: translate3d(2.2px, -1.2px, 0) scale(1.022, 0.982) rotate(0.6deg);
          }
          33.3% {
            transform: translate3d(-2px, 1.6px, 0) scale(0.984, 1.022) rotate(-0.5deg);
          }
          50% {
            transform: translate3d(2px, 1.2px, 0) scale(1.018, 0.99) rotate(0.4deg);
          }
          66.6% {
            transform: translate3d(-2.2px, -1.4px, 0) scale(0.988, 1.018) rotate(-0.7deg);
          }
          83.3% {
            transform: translate3d(1.4px, -1.8px, 0) scale(1.024, 0.98) rotate(0.5deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
        }
      `}</style>

      {/* Contenedor sincronizado 16:9 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 13: Fondo Base Pergamino */}
        <img
          src={layer13Fondo}
          alt="Fondo Base"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 1,
            pointerEvents: 'none'
          }}
        />

        {/* Capa 12: Suciedad y texturas de desgaste */}
        <img
          src={layer12Suciedad}
          alt="Suciedad"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 2,
            pointerEvents: 'none'
          }}
        />

        {/* ============================================================ */}
        {/* CALAVERA CON OJOS DINÁMICOS                                 */}
        {/* Capas: fondoOjos -> ojoIzquierdo / ojoDerecho -> skull_image  */}
        {/* ============================================================ */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 4,
            pointerEvents: 'none',
            transformOrigin: '76% 50%'
          }}
        >
          {/* Capa 11: Fondo negro de las cuencas oculares (fondoOjos) */}
          <img
            src={layer11FondoOjos}
            alt="Fondo Cuencas Oculares"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 1,
              pointerEvents: 'none'
            }}
          />

          {/* Capa 9: Ojo Izquierdo dinámico */}
          <img
            ref={leftEyeRef}
            src={layer9OjoIzquierdo}
            alt="Ojo Izquierdo"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 2,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 12px rgba(255, 230, 200, 0.6))',
              willChange: 'transform'
            }}
          />

          {/* Capa 10: Ojo Derecho dinámico */}
          <img
            ref={rightEyeRef}
            src={layer10OjoDerecho}
            alt="Ojo Derecho"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 2,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 12px rgba(255, 230, 200, 0.6))',
              willChange: 'transform'
            }}
          />

          {/* Capa 8: Calavera Berserk con cuencas caladas (skull_image) */}
          <img
            src={layer8Skull}
            alt="Skull Berserk"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 3,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.85))'
            }}
          />
        </div>

        {/* ============================================================ */}
        {/* OPCIÓN 0: INSTALL DRIVERS & LIBS                             */}
        {/* ============================================================ */}
        {/* Franjas rojas Stop-Motion (activas al enfocar) */}
        {activeId === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              zIndex: 6,
              pointerEvents: 'none',
              transformOrigin: '36.5% 49.5%'
            }}
          >
            <img
              src={layer6FranjaInstallLeft}
              alt="Franja Install Izquierda"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                animation: 'cartoonBoil 0.38s steps(1) infinite',
                filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.85)) drop-shadow(0 0 2px rgba(220, 38, 38, 0.95))'
              }}
            />
            <img
              src={layer7FranjaInstallRight}
              alt="Franja Install Derecha"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                animation: 'cartoonBoil 0.38s steps(1) infinite',
                filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.85)) drop-shadow(0 0 2px rgba(220, 38, 38, 0.95))'
              }}
            />
          </div>
        )}

        {/* Texto: INSTALL DRIVERS & LIBS */}
        <img
          src={layer3InstallText}
          alt="INSTALL DRIVERS & LIBS"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 12,
            pointerEvents: 'none',
            transformOrigin: '37.8% 50%',
            transform: activeId === 0 ? 'scale(1.025)' : 'scale(1)',
            transition: 'transform 0.16s ease, filter 0.16s ease',
            filter: activeId === 0
              ? 'brightness(1.22) drop-shadow(0 0 3px rgba(255, 255, 255, 0.45))'
              : 'brightness(0.95)'
          }}
        />

        {/* Hitbox Opción 0 */}
        <div
          onClick={() => handleExecuteOption(0)}
          onMouseEnter={() => {
            setIsKeyboardNav(false);
            setHoveredIndex(0);
            setSelectedIndex(0);
          }}
          onMouseLeave={() => setHoveredIndex(null)}
          style={{
            position: 'absolute',
            top: '43%',
            left: '21%',
            width: '33%',
            height: '14%',
            zIndex: 20,
            cursor: isBusy ? 'wait' : 'pointer'
          }}
          title="Instalar dependencias y librerías"
        />

        {/* ============================================================ */}
        {/* OPCIÓN 1: CLEAR CACHE                                        */}
        {/* ============================================================ */}
        {/* Franja roja Stop-Motion (activa al enfocar) */}
        {activeId === 1 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              zIndex: 7,
              pointerEvents: 'none',
              transformOrigin: '38.5% 58.5%'
            }}
          >
            <img
              src={layer5FranjaClear}
              alt="Franja Clear Cache"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                animation: 'cartoonBoil 0.38s steps(1) infinite',
                filter: 'drop-shadow(0 0 10px rgba(185, 28, 28, 0.85)) drop-shadow(0 0 2px rgba(220, 38, 38, 0.95))'
              }}
            />
          </div>
        )}

        {/* Texto: CLEAR CACHE */}
        <img
          src={layer4ClearText}
          alt="CLEAR CACHE"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 12,
            pointerEvents: 'none',
            transformOrigin: '38.7% 58.1%',
            transform: activeId === 1 ? 'scale(1.025)' : 'scale(1)',
            transition: 'transform 0.16s ease, filter 0.16s ease',
            filter: activeId === 1
              ? 'brightness(1.22) drop-shadow(0 0 3px rgba(255, 255, 255, 0.45))'
              : 'brightness(0.95)'
          }}
        />

        {/* Hitbox Opción 1 */}
        <div
          onClick={() => handleExecuteOption(1)}
          onMouseEnter={() => {
            setIsKeyboardNav(false);
            setHoveredIndex(1);
            setSelectedIndex(1);
          }}
          onMouseLeave={() => setHoveredIndex(null)}
          style={{
            position: 'absolute',
            top: '54%',
            left: '29%',
            width: '20%',
            height: '12%',
            zIndex: 20,
            cursor: isBusy ? 'wait' : 'pointer'
          }}
          title="Limpiar caché de compilación"
        />

        {/* ============================================================ */}
        {/* TÍTULO: SETTINGS CON SUBRAYADO GESTUAL                       */}
        {/* ============================================================ */}
        <img
          src={layer2Underline}
          alt="Underline SETTINGS"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 9,
            pointerEvents: 'none'
          }}
        />
        <img
          src={layer1Title}
          alt="SETTINGS"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 10,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 1px rgba(0, 0, 0, 0.4))'
          }}
        />

        {/* Capa 0: Overlay frontal de textura (pngwing) */}
        <img
          src={layer0Overlay}
          alt="Overlay Textura"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 15,
            pointerEvents: 'none'
          }}
        />

        {/* Panel de estado / notificación sutil (Feedback técnico) */}
        {statusMessage && (
          <div
            style={{
              position: 'absolute',
              bottom: '42px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '10px 22px',
              background: 'rgba(10, 12, 16, 0.88)',
              border: '1px solid rgba(255, 159, 28, 0.4)',
              borderRadius: '6px',
              color: '#f0f2f5',
              fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '1px',
              zIndex: 35,
              boxShadow: '0 4px 18px rgba(0,0,0,0.6)'
            }}
          >
            {statusMessage}
          </div>
        )}

        {/* Botón flotante para regresar al Menú Principal */}
        <BackButton onClick={onBack} title="Volver al Menú" />

        {/* ============================================================ */}
        {/* VIÑETA DE ENCUADRE                                           */}
        {/* ============================================================ */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 36%, rgba(6, 8, 12, 0.38) 66%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 30,
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 31,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default SettingsView;