import React, { useState, useEffect, useRef } from 'react';
import layer0Overlay from '../../assets/screens/compiling/compiling_0000_pngwing.com _2_.png';
import layer2Eye from '../../assets/screens/compiling/compiling_0002_eye_image.png';
import layer3UncannyFace from '../../assets/screens/compiling/compiling_0003_skull_image.png';
import layer5TitleCompiling from '../../assets/screens/compiling/compiling_0005_selectcom_27pt.png';
import layer6Underline from '../../assets/screens/compiling/compiling_0006_Layer 1.png';
import layer9CompletePressEnter from '../../assets/screens/compiling/compiling_0009_complete press enter.png';
import layer13SlatePanel from '../../assets/screens/compiling/compiling_0013_Layer 3.png';
import layer14ArrowUp from '../../assets/screens/compiling/compiling_0014_arrowUp.png';
import layer15ArrowDown from '../../assets/screens/compiling/compiling_0015_arrowDown.png';
import layer16ScrollTrack from '../../assets/screens/compiling/compiling_0016_Layer 4.png';
import layer17Suciedad from '../../assets/screens/compiling/compiling_0017_suciedad.png';
import layer18Fondo from '../../assets/screens/compiling/compiling_0018_Layer 0.png';
import BackButton from '../common/BackButton';
import { bridge } from '../../bridge/pywebview';

/**
 * CompilingView
 *
 * Pantalla 5: Proceso de Compilación y Flasheo:
 * - Panel de consola (Layer 3): muestra los logs en tiempo real rotados a -9.5° acorde al arte original.
 *   - $print: texto normal de salida (blanco).
 *   - $error: fallos o alertas de compilación (rojo).
 *   - $correct: etapas y finalización exitosa (verde).
 * - Animación final de compilación:
 *   - Ojo y rostro siniestro reaccionan intensamente al completar.
 *   - Pizarra interactiva con aura pulsante lista para hacer clic directo.
 *   - Banner animado "COMPLETE PRESS ENTER TO CONTINUE".
 * - Clic directo en cualquier parte de la consola o presionar Enter avanza a la siguiente pantalla.
 */
export function CompilingView({
  instrument = 'guitar',
  board = 'pico',
  connectivity = 'usb',
  port = '',
  path = '',
  receiverPath = '',
  onComplete,
  onBack
}) {
  const isPicoOrRp2040 = board === 'pico' || board === 'yd-rp2040';
  const destTarget = isPicoOrRp2040 ? path : port;

  // Lista de logs estructurados: { text: string, type: 'print' | 'error' | 'correct' }
  const [logs, setLogs] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);

  const logContainerRef = useRef(null);

  // Clasificador de línea según el contenido
  const classifyLine = (text) => {
    const lower = text.toLowerCase();
    if (
      lower.includes('[error]') ||
      lower.includes('error:') ||
      lower.includes('failed') ||
      lower.includes('fatal') ||
      lower.includes('exception') ||
      lower.includes('abort')
    ) {
      return 'error';
    }
    if (
      lower.includes('[correct]') ||
      lower.includes('[success]') ||
      lower.includes('succeeded') ||
      lower.includes('successfully') ||
      lower.includes('completado') ||
      lower.includes('finalizado') ||
      lower.includes('instalado satisfactoriamente') ||
      lower.includes('configurado correctamente') ||
      lower.includes('exitos')
    ) {
      return 'correct';
    }
    return 'print';
  };

  const addLogLine = (line) => {
    const type = classifyLine(line);
    setLogs((prev) => [...prev, { text: line, type }]);
  };

  // Calcular el entorno PlatformIO correspondiente
  const getTargetEnv = () => {
    const isDrum = instrument === 'drums';
    const prefix = isDrum ? 'drum' : 'strings';

    if (board === 'pico' || board === 'yd-rp2040') {
      return connectivity === 'wireless' ? `${prefix}_pico_wireless` : `${prefix}_pico_usb`;
    }
    if (board === 'promicro') {
      return connectivity === 'wireless' ? `${prefix}_promicro_wireless` : `${prefix}_promicro_usb`;
    }
    return `${prefix}_nano`;
  };

  // Auto-scroll al final del registro al recibir nuevas líneas
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Ejecución de la compilación e integración con el backend
  useEffect(() => {
    const targetEnv = getTargetEnv();
    let isSubscribed = true;

    addLogLine(`[INFO] ENTORNO DESTINO: ${targetEnv.toUpperCase()}`);
    addLogLine(`[INFO] DESTINO HARDWARE: ${(destTarget || 'RPI-RP2').toUpperCase()}`);
    if (connectivity === 'wireless' && receiverPath) {
      addLogLine(`[INFO] RECEPTOR DONGLE: ${receiverPath.toUpperCase()}`);
    }

    // Suscripción a eventos del puente pywebview
    const unsubLog = bridge.on('compilerLog', (line) => {
      if (isSubscribed) {
        addLogLine(line);
      }
    });

    const unsubFinished = bridge.on('compilerFinished', ({ success, msg }) => {
      if (!isSubscribed) return;
      if (success) {
        if (connectivity === 'wireless' && receiverPath && window.pywebview?.api?.install_dongle_files) {
          addLogLine(`[INFO] PROGRAMANDO RECEPTOR DONGLE EN: ${receiverPath}`);
          window.pywebview.api.install_dongle_files(receiverPath, 'ps3_gh')
            .then(() => {
              if (isSubscribed) {
                addLogLine(`[CORRECT] RECEPTOR CONFIGURADO CORRECTAMENTE`);
                setIsCompleted(true);
              }
            })
            .catch((err) => {
              if (isSubscribed) {
                addLogLine(`[ERROR] RECEPTOR: ${err?.message || 'FALLO AL COPIAR ARCHIVOS'}`);
                setIsCompleted(true);
              }
            });
        } else {
          addLogLine(`[CORRECT] ${msg || 'COMPILACION Y PROGRAMACION EXITOSA'}`);
          setIsCompleted(true);
        }
      } else {
        addLogLine(`[ERROR] ${msg || 'ERROR DURANTE LA COMPILACION'}`);
        setHasError(true);
        setIsCompleted(true);
      }
    });

    // Iniciar llamada real si la API está disponible
    const startBuild = async () => {
      try {
        if (window.pywebview && window.pywebview.api) {
          if (window.pywebview.api.flash_firmware) {
            await window.pywebview.api.flash_firmware(targetEnv, destTarget || '', 'ps3_gh');
          } else if (window.pywebview.api.compile_firmware) {
            await window.pywebview.api.compile_firmware(targetEnv, 'ps3_gh');
          }
        } else {
          // Flujo simulado si se ejecuta sin backend nativo
          const simulatedSteps = [
            `VERIFICANDO DEPENDENCIAS PLATFORMIO...`,
            `LIBRERIA COMPARTIDA GUITAR HERO PROTOCOL: OK`,
            `CONFIGURANDO FILTRO CROSSTALK Y DEBOUNCE...`,
            `COMPILANDO CONTROLADOR PARA ${instrument.toUpperCase()}...`,
            `OPTIMIZANDO BINARIO CON BANDERAS -O2...`,
            `GENERANDO IMAGEN DE FIRMWARE BINARIO...`,
            `ESCRIBIENDO EN DISPOSITIVO ${destTarget || 'UNIDAD USB'}...`,
            `[CORRECT] FIRMWARE INSTALADO SATISFACTORIAMENTE`
          ];

          if (connectivity === 'wireless' && receiverPath) {
            simulatedSteps.push(`[INFO] COPIANDO ARCHIVOS DEL RECEPTOR A ${receiverPath}...`);
            simulatedSteps.push(`CONFIGURANDO PROTOCOLO WIRELESS PS3/GH LIVE...`);
            simulatedSteps.push(`[CORRECT] RECEPTOR CONFIGURADO CORRECTAMENTE`);
          }

          let stepIndex = 0;
          const interval = setInterval(() => {
            if (!isSubscribed) {
              clearInterval(interval);
              return;
            }
            if (stepIndex < simulatedSteps.length) {
              addLogLine(simulatedSteps[stepIndex]);
              stepIndex++;
            } else {
              clearInterval(interval);
              setIsCompleted(true);
            }
          }, 600);
        }
      } catch (err) {
        if (isSubscribed) {
          addLogLine(`[ERROR] ${err?.message || 'FALLO DE CONEXION CON EL COMPILADOR'}`);
          setHasError(true);
          setIsCompleted(true);
        }
      }
    };

    startBuild();

    return () => {
      isSubscribed = false;
      unsubLog();
      unsubFinished();
    };
  }, [instrument, board, connectivity, destTarget, receiverPath]);

  // Manejo de la acción de continuar (clic en consola o enter)
  const handleContinue = () => {
    if (onComplete) {
      onComplete();
    }
  };

  // Desplazamiento manual del log mediante botones o teclado
  const scrollLog = (delta) => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollBy({ top: delta, behavior: 'smooth' });
    }
  };

  // Navegación por teclado (Enter para continuar, flechas para scroll, Esc para volver)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (isCompleted) {
          e.preventDefault();
          handleContinue();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollLog(-60);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollLog(60);
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        if (onBack) onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCompleted, onBack]);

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
        /* Animación Stop-Motion / Line Boil */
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
            transform: translate3d(1.4px, -1px, 0) scale(1.012, 0.992) rotate(0.5deg);
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1, 1) rotate(0deg);
          }
        }

        /* Respiración orgánica del rostro uncanny */
        @keyframes uncannyBreathing {
          0%, 100% {
            transform: scale(1) translate3d(0, 0, 0);
          }
          40% {
            transform: scale(1.008) translate3d(-2px, 1px, 0);
          }
          75% {
            transform: scale(0.994) translate3d(1px, -2px, 0);
          }
        }

        /* Movimiento espasmódico sutil del ojo */
        @keyframes eyeTwitch {
          0%, 82%, 100% {
            transform: scale(1) translate3d(0, 0, 0);
          }
          85% {
            transform: scale(1.18) translate3d(-1px, 2px, 0);
          }
          88% {
            transform: scale(0.92) translate3d(1px, -1px, 0);
          }
          93% {
            transform: scale(1.12) translate3d(0px, 1px, 0);
          }
        }

        /* Impacto final en el rostro siniestro al terminar la compilación */
        @keyframes uncannyCompletedShock {
          0% {
            transform: scale(1);
            filter: brightness(1);
          }
          20% {
            transform: scale(1.04) translate3d(2px, -3px, 0);
            filter: brightness(1.22) contrast(1.1);
          }
          40% {
            transform: scale(0.99) translate3d(-1px, 1px, 0);
            filter: brightness(1.1);
          }
          60% {
            transform: scale(1.02) translate3d(1px, -1px, 0);
            filter: brightness(1.16);
          }
          100% {
            transform: scale(1.01);
            filter: brightness(1.1);
          }
        }

        /* Pulsación del ojo al completar */
        @keyframes eyeCompletedPulse {
          0%, 100% {
            transform: scale(1);
            filter: drop-shadow(0 0 14px rgba(34, 197, 94, 0.95)) drop-shadow(0 0 5px rgba(255, 255, 255, 0.85));
          }
          50% {
            transform: scale(1.26);
            filter: drop-shadow(0 0 22px rgba(34, 197, 94, 1)) drop-shadow(0 0 10px rgba(255, 255, 255, 1));
          }
        }

        /* Aura pulsante en la pizarra que indica que dar clic continúa */
        @keyframes consoleFinishReady {
          0%, 100% {
            box-shadow: inset 0 0 15px rgba(34, 197, 94, 0.2), 0 0 20px rgba(34, 197, 94, 0.3);
          }
          50% {
            box-shadow: inset 0 0 28px rgba(34, 197, 94, 0.45), 0 0 35px rgba(34, 197, 94, 0.65);
          }
        }

        /* Estilo para barra de scroll estilizada e invisible si se prefiere */
        .gh-logs-viewport::-webkit-scrollbar {
          width: 6px;
        }
        .gh-logs-viewport::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        .gh-logs-viewport::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.45);
        }
      `}</style>

      {/* Contenedor sincrónico 16:9 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Capa 18: Pergamino Base */}
        <img
          src={layer18Fondo}
          alt="Base Pergamino"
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

        {/* Capa 17: Textura de Suciedad y Desgaste */}
        <img
          src={layer17Suciedad}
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

        {/* Capa 13: Panel de Pizarra / Terminal (Layer 3) - Clic directo para continuar */}
        <div
          onClick={isCompleted ? handleContinue : undefined}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 7,
            cursor: isCompleted ? 'pointer' : 'default'
          }}
          title={isCompleted ? 'Clic en la consola para continuar' : undefined}
        >
          <img
            src={layer13SlatePanel}
            alt="Pizarra de Registros"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none'
            }}
          />
        </div>

        {/* Capa 6: Subrayado gestual del título */}
        <img
          src={layer6Underline}
          alt="Underline COMPILING"
          className="gh-ui-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 8,
            pointerEvents: 'none'
          }}
        />

        {/* Capa 5: Título COMPILING */}
        <img
          src={layer5TitleCompiling}
          alt="COMPILING"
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

        {/* ============================================================ */}
        {/* TERMINAL / REGISTRO DE LOGS DE COMPILACIÓN                   */}
        {/* Ligeramente girado a -9.5° acorde al arte de referencia      */}
        {/* ============================================================ */}
        <div
          ref={logContainerRef}
          onClick={isCompleted ? handleContinue : undefined}
          className="gh-logs-viewport"
          style={{
            position: 'absolute',
            left: '16.5%',
            top: '32.5%',
            width: '32%',
            height: '56%',
            overflowY: 'auto',
            zIndex: 15,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingRight: '14px',
            boxSizing: 'border-box',
            transform: 'rotate(-9.5deg)',
            transformOrigin: 'top left',
            cursor: isCompleted ? 'pointer' : 'default',
            borderRadius: '4px',
            animation: isCompleted && !hasError ? 'consoleFinishReady 2.2s ease-in-out infinite' : 'none'
          }}
          title={isCompleted ? 'Clic en la consola para continuar' : undefined}
        >
          {logs.map((log, idx) => {
            const isError = log.type === 'error';
            const isCorrect = log.type === 'correct';

            return (
              <div
                key={`log-${idx}`}
                style={{
                  fontFamily: "'Rocking', sans-serif",
                  fontSize: 'clamp(18px, 1.8vw, 25px)',
                  letterSpacing: '1px',
                  lineHeight: 1.25,
                  wordBreak: 'break-word',
                  color: isError
                    ? '#ef4444'
                    : isCorrect
                    ? '#22c55e'
                    : '#f0f2f5',
                  filter: isError
                    ? 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.75))'
                    : isCorrect
                    ? 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.75))'
                    : 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.85))'
                }}
              >
                {log.text}
              </div>
            );
          })}
        </div>

        {/* Pista de Scroll (Layer 4) */}
        <img
          src={layer16ScrollTrack}
          alt="Pista de Desplazamiento"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 10,
            pointerEvents: 'none'
          }}
        />

        {/* Flecha Arriba (arrowUp) */}
        <div
          onClick={() => scrollLog(-90)}
          style={{
            position: 'absolute',
            top: '25%',
            left: '47.5%',
            width: '5.5%',
            height: '11%',
            zIndex: 25,
            cursor: 'pointer'
          }}
          title="Desplazar registro hacia arriba"
        >
          <img
            src={layer14ArrowUp}
            alt="Flecha Arriba"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.4))'
            }}
          />
        </div>

        {/* Flecha Abajo (arrowDown) */}
        <div
          onClick={() => scrollLog(90)}
          style={{
            position: 'absolute',
            top: '68%',
            left: '52%',
            width: '5.5%',
            height: '11%',
            zIndex: 25,
            cursor: 'pointer'
          }}
          title="Desplazar registro hacia abajo"
        >
          <img
            src={layer15ArrowDown}
            alt="Flecha Abajo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.4))'
            }}
          />
        </div>

        {/* ============================================================ */}
        {/* BANNER INFORMATIVO: COMPLETE PRESS ENTER TO CONTINUE         */}
        {/* ============================================================ */}
        {isCompleted && !hasError && (
          <div
            className="gh-ui-reveal"
            onClick={handleContinue}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              zIndex: 22,
              cursor: 'pointer',
              transformOrigin: '36% 82%'
            }}
            title="Clic para continuar"
          >
            <img
              src={layer9CompletePressEnter}
              alt="Complete Press Enter To Continue"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                pointerEvents: 'none',
                animation: 'cartoonBoil 0.38s steps(1) infinite',
                filter: 'drop-shadow(0 0 14px rgba(34, 197, 94, 0.85)) drop-shadow(0 0 4px rgba(255, 255, 255, 0.7))'
              }}
            />
          </div>
        )}

        {/* ============================================================ */}
        {/* CRÁNEO SINIESTRO ($name_image) & OJO ERRÁTICO               */}
        {/* ============================================================ */}
        <div
          className="gh-hero-impact"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 6,
            pointerEvents: 'none',
            transformOrigin: '76% 50%'
          }}
        >
          <img
            src={layer3UncannyFace}
            alt="Rostro Siniestro"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              pointerEvents: 'none'
            }}
          />

          {/* Ojo blanco dentro de la cuenca con animación espasmódica */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              transformOrigin: '85.4% 27.6%',
              animation: isCompleted && !hasError
                ? 'eyeCompletedPulse 1.8s ease-in-out infinite'
                : 'eyeTwitch 4s ease-in-out infinite',
              willChange: 'transform'
            }}
          >
            <img
              src={layer2Eye}
              alt="Ojo"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                pointerEvents: 'none'
              }}
            />
          </div>
        </div>

        {/* Capa 0: Overlay frontal de textura grunge */}
        <img
          src={layer0Overlay}
          alt="Overlay Textura"
          className="gh-backdrop-reveal"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 30,
            pointerEvents: 'none',
            mixBlendMode: 'multiply',
            opacity: 0.65
          }}
        />

        {/* Botón flotante para volver atrás */}
        <BackButton onClick={onBack} title="Volver a Selección" />

        {/* Viñeta perimetral de encuadre */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 36%, rgba(6, 8, 12, 0.38) 66%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 32,
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 33,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default CompilingView;
