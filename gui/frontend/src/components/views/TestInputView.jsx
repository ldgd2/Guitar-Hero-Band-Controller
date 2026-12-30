import React, { useState, useEffect, useRef } from 'react';
// Fondo y suciedad
import layer33Fondo from '../../assets/screens/testInput/testinput_0033_Layer 0.png';
import layer32Suciedad from '../../assets/screens/testInput/testinput_0032_suciedad.png';

// Título y subrayado
import layer23Title from '../../assets/screens/testInput/testinput_0023_SETTINGS_text_27pt.png';
import layer24Underline from '../../assets/screens/testInput/testinput_0024_Layer 4.png';

// Botones de Acción (Textos, Selecciones y Franjas)
import textKick from '../../assets/screens/testInput/testinput_0020_kick_button_text_27pt.png';
import selectKick from '../../assets/screens/testInput/testinput_0021_selectKick.png';
import franjaKick from '../../assets/screens/testInput/testinput_0022_Layer 9.png';

import textUp from '../../assets/screens/testInput/testinput_0017_up_button_text_27pt.png';
import selectUp from '../../assets/screens/testInput/testinput_0018_selectUp.png';
import franjaUp from '../../assets/screens/testInput/testinput_0019_Layer 8.png';

import textDown from '../../assets/screens/testInput/testinput_0014_down_button_text_27pt.png';
import selectDown from '../../assets/screens/testInput/testinput_0015_selectDown.png';
import franjaDown from '../../assets/screens/testInput/testinput_0016_Layer 7.png';

import textSelect from '../../assets/screens/testInput/testinput_0011_select_button_text_27pt.png';
import selectSelect from '../../assets/screens/testInput/testinput_0012_selectSelect.png';
import franjaSelect from '../../assets/screens/testInput/testinput_0013_Layer 6.png';

import textStart from '../../assets/screens/testInput/testinput_0008_start_button_text_27pt.png';
import selectStart from '../../assets/screens/testInput/testinput_0009_selectStart.png';
import franjaStart from '../../assets/screens/testInput/testinput_0010_franjaselectStart.png';

import textWhammy from '../../assets/screens/testInput/testinput_0005_Whammy_button_text_27pt.png';
import selectWhammy from '../../assets/screens/testInput/testinput_0006_selectWhammy.png';
import franjaWhammy from '../../assets/screens/testInput/testinput_0007_franjaselectWhammy.png';

import textStarPower from '../../assets/screens/testInput/testinput_0002_star_power_button_text_27pt.png';
import selectStarPower from '../../assets/screens/testInput/testinput_0003_selectStartPower.png';
import franjaStarPower from '../../assets/screens/testInput/testinput_0004_franjaselectStartPower.png';

// Katana ($name_image)
import katanaUpImage from '../../assets/screens/testInput/testinput_0025_katana_up_image.png';
import katanaBackImage from '../../assets/screens/testInput/testinput_0031_katana_back_image.png';

// Botones de Trastes (Frets)
import btnGreen from '../../assets/screens/testInput/testinput_0027_greenButton.png';
import btnRed from '../../assets/screens/testInput/testinput_0030_redButton.png';
import btnYellow from '../../assets/screens/testInput/testinput_0029_yellowButton.png';
import btnBlue from '../../assets/screens/testInput/testinput_0028_blueButton.png';
import btnOrange from '../../assets/screens/testInput/testinput_0026_orangeButton.png';

// Resplandores de Trastes (Glows)
import glowGreen from '../../assets/screens/testInput/testinput_glow_green.png';
import glowRed from '../../assets/screens/testInput/testinput_glow_red.png';
import glowYellow from '../../assets/screens/testInput/testinput_glow_yellow.png';
import glowBlue from '../../assets/screens/testInput/testinput_glow_blue.png';
import glowOrange from '../../assets/screens/testInput/testinput_glow_orange.png';

import BackButton from '../common/BackButton';

/**
 * TestInputView
 *
 * Pantalla 2: Prueba de Entradas / Botones de Instrumento
 * - 7 Acciones a la izquierda / centro: KICK, UP, DOWN, SELECT, START, WHAMMY, STAR POWER.
 *   - Al presionar cualquiera se activa su respectiva selección y franja roja con animación Line Boil.
 * - 5 Trastes de colores en la Katana a la derecha (Green, Red, Yellow, Blue, Orange).
 *   - Katana ($name_image) animada con ciclo dramático continuo (grande -> pequeña -> foco -> loop).
 * - Efectos Especiales Dinámicos:
 *   1. KICK: De golpe blanco y negro en todo el escenario MENOS en los 5 trastes de color,
 *      con delay que regresa suavemente a la normalidad.
 *   2. WHAMMY: Aberración cromática analógica RGB inmediata con delay que regresa a la normalidad.
 *   3. STAR POWER: Efecto azul eléctrico resplandeciente psicodélico inmediato con delay a la normalidad.
 */
export function TestInputView({ instrument = 'guitar', onBack }) {
  // Estado de los 5 trastes (frets)
  const [pressedFrets, setPressedFrets] = useState({
    green: false,
    red: false,
    yellow: false,
    blue: false,
    orange: false
  });

  // Estado de las 7 acciones
  const [pressedActions, setPressedActions] = useState({
    kick: false,
    up: false,
    down: false,
    select: false,
    start: false,
    whammy: false,
    star_power: false
  });

  // Estados visuales de los 3 efectos dinámicos
  const [kickFilterActive, setKickFilterActive] = useState(false);
  const [whammyFilterActive, setWhammyFilterActive] = useState(false);
  const [starPowerFilterActive, setStarPowerFilterActive] = useState(false);

  // Timers de delay para retorno suave a la normalidad
  const kickTimerRef = useRef(null);
  const whammyTimerRef = useRef(null);
  const starPowerTimerRef = useRef(null);

  // Actualizador de traste
  const setFretState = (id, isDown) => {
    setPressedFrets((prev) => {
      if (prev[id] === isDown) return prev;
      return { ...prev, [id]: isDown };
    });
  };

  // Manejador del KICK (B&W instantáneo de golpe al 100% y desvanecimiento lento y continuo)
  const handleKick = (isDown) => {
    setPressedActions((prev) => ({ ...prev, kick: isDown }));
    if (isDown) {
      if (kickTimerRef.current) clearTimeout(kickTimerRef.current);
      setKickFilterActive(true);
    } else {
      // 60ms para fijar el impacto antes de desvanecer suavemente hacia la normalidad
      if (kickTimerRef.current) clearTimeout(kickTimerRef.current);
      kickTimerRef.current = setTimeout(() => {
        setKickFilterActive(false);
      }, 60);
    }
  };

  // Manejador del WHAMMY (Aberración cromática instantánea al 100% y desvanecimiento lento y continuo)
  const handleWhammy = (isDown) => {
    setPressedActions((prev) => ({ ...prev, whammy: isDown }));
    if (isDown) {
      if (whammyTimerRef.current) clearTimeout(whammyTimerRef.current);
      setWhammyFilterActive(true);
    } else {
      if (whammyTimerRef.current) clearTimeout(whammyTimerRef.current);
      whammyTimerRef.current = setTimeout(() => {
        setWhammyFilterActive(false);
      }, 60);
    }
  };

  // Manejador de STAR POWER (Mágico azul instantáneo al 100% y desvanecimiento lento y continuo)
  const handleStarPower = (isDown) => {
    setPressedActions((prev) => ({ ...prev, star_power: isDown }));
    if (isDown) {
      if (starPowerTimerRef.current) clearTimeout(starPowerTimerRef.current);
      setStarPowerFilterActive(true);
    } else {
      if (starPowerTimerRef.current) clearTimeout(starPowerTimerRef.current);
      starPowerTimerRef.current = setTimeout(() => {
        setStarPowerFilterActive(false);
      }, 60);
    }
  };

  // Actualizador para las demás acciones normales (up, down, select, start)
  const setActionState = (actionKey, isDown) => {
    if (actionKey === 'kick') {
      handleKick(isDown);
      return;
    }
    if (actionKey === 'whammy') {
      handleWhammy(isDown);
      return;
    }
    if (actionKey === 'star_power') {
      handleStarPower(isDown);
      return;
    }
    setPressedActions((prev) => {
      if (prev[actionKey] === isDown) return prev;
      return { ...prev, [actionKey]: isDown };
    });
  };

  // Configuración de los 5 botones de trastes
  const fretsConfig = [
    {
      id: 'green',
      label: 'VERDE',
      keyPrompt: '1',
      keys: ['1', 'z', 'Z', 'a', 'A'],
      color: '#00fe47',
      glowColor: 'rgba(0, 254, 71, 0.95)',
      img: btnGreen,
      glowImg: glowGreen,
      center: { top: '33.9%', left: '82.8%' },
      hitbox: { top: '25%', left: '78%', width: '10%', height: '14%' }
    },
    {
      id: 'red',
      label: 'ROJO',
      keyPrompt: '2',
      keys: ['2', 'x', 'X', 's', 'S'],
      color: '#fe0000',
      glowColor: 'rgba(254, 0, 0, 0.95)',
      img: btnRed,
      glowImg: glowRed,
      center: { top: '48.5%', left: '80.0%' },
      hitbox: { top: '42%', left: '75%', width: '10%', height: '12%' }
    },
    {
      id: 'yellow',
      label: 'AMARILLO',
      keyPrompt: '3',
      keys: ['3', 'c', 'C', 'd', 'D'],
      color: '#ffff00',
      glowColor: 'rgba(255, 255, 0, 0.95)',
      img: btnYellow,
      glowImg: glowYellow,
      center: { top: '61.1%', left: '76.9%' },
      hitbox: { top: '53%', left: '72%', width: '10%', height: '12%' }
    },
    {
      id: 'blue',
      label: 'AZUL',
      keyPrompt: '4',
      keys: ['4', 'v', 'V', 'f', 'F'],
      color: '#0029fe',
      glowColor: 'rgba(0, 41, 254, 0.95)',
      img: btnBlue,
      glowImg: glowBlue,
      center: { top: '75.9%', left: '71.3%' },
      hitbox: { top: '67%', left: '67%', width: '10%', height: '13%' }
    },
    {
      id: 'orange',
      label: 'NARANJA',
      keyPrompt: '5',
      keys: ['5', 'b', 'B', 'g', 'G'],
      color: '#fe8600',
      glowColor: 'rgba(254, 134, 0, 0.95)',
      img: btnOrange,
      glowImg: glowOrange,
      center: { top: '88.8%', left: '68.6%' },
      hitbox: { top: '80%', left: '63%', width: '11%', height: '16%' }
    }
  ];

  // Configuración de las 7 acciones
  const actionsConfig = [
    {
      id: 'kick',
      label: 'KICK',
      textImg: textKick,
      selectImg: selectKick,
      franjaImg: franjaKick,
      origin: '30% 42%',
      keys: [' ', 'k', 'K', '0'],
      hitbox: { top: '34%', left: '16%', width: '26%', height: '15%' }
    },
    {
      id: 'up',
      label: 'UP',
      textImg: textUp,
      selectImg: selectUp,
      franjaImg: franjaUp,
      origin: '30% 52%',
      keys: ['ArrowUp', 'w', 'W', '8'],
      hitbox: { top: '45%', left: '16%', width: '26%', height: '15%' }
    },
    {
      id: 'down',
      label: 'DOWN',
      textImg: textDown,
      selectImg: selectDown,
      franjaImg: franjaDown,
      origin: '30% 63%',
      keys: ['ArrowDown', 's', 'S', '2'],
      hitbox: { top: '55%', left: '17%', width: '26%', height: '15%' }
    },
    {
      id: 'select',
      label: 'SELECT',
      textImg: textSelect,
      selectImg: selectSelect,
      franjaImg: franjaSelect,
      origin: '31% 75%',
      keys: ['q', 'Q', 'Backspace', 'Shift'],
      hitbox: { top: '67%', left: '18%', width: '26%', height: '15%' }
    },
    {
      id: 'start',
      label: 'START',
      textImg: textStart,
      selectImg: selectStart,
      franjaImg: franjaStart,
      origin: '31% 87%',
      keys: ['Enter', 'p', 'P'],
      hitbox: { top: '80%', left: '18%', width: '26%', height: '15%' }
    },
    {
      id: 'whammy',
      label: 'WHAMMY',
      textImg: textWhammy,
      selectImg: selectWhammy,
      franjaImg: franjaWhammy,
      origin: '56% 34%',
      keys: ['m', 'M', 'j', 'J', 'Alt'],
      hitbox: { top: '26%', left: '43%', width: '26%', height: '15%' }
    },
    {
      id: 'star_power',
      label: 'STAR POWER',
      textImg: textStarPower,
      selectImg: selectStarPower,
      franjaImg: franjaStarPower,
      origin: '57% 46%',
      keys: ['e', 'E', 'r', 'R', 't', 'T'],
      hitbox: { top: '39%', left: '43%', width: '27%', height: '15%' }
    }
  ];

  // Manejo de eventos de Teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const key = e.key;

      if (key === 'Escape') {
        e.preventDefault();
        if (onBack) onBack();
        return;
      }

      // Comprobar trastes
      fretsConfig.forEach((fret) => {
        if (fret.keys.includes(key)) {
          setFretState(fret.id, true);
        }
      });

      // Comprobar acciones
      actionsConfig.forEach((act) => {
        if (act.keys.includes(key)) {
          setActionState(act.id, true);
        }
      });
    };

    const handleKeyUp = (e) => {
      const key = e.key;

      fretsConfig.forEach((fret) => {
        if (fret.keys.includes(key)) {
          setFretState(fret.id, false);
        }
      });

      actionsConfig.forEach((act) => {
        if (act.keys.includes(key)) {
          setActionState(act.id, false);
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onBack]);

  // Soporte Gamepad API y controlador físico nativo
  useEffect(() => {
    let animId = null;

    const pollGamepad = () => {
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      if (gamepads && gamepads[0]) {
        const gp = gamepads[0];
        // Botones clásicos
        const btnA = gp.buttons[0]?.pressed;
        const btnB = gp.buttons[1]?.pressed;
        const btnX = gp.buttons[2]?.pressed;
        const btnY = gp.buttons[3]?.pressed;
        const btnLB = gp.buttons[4]?.pressed;
        const btnRB = gp.buttons[5]?.pressed;
        const btnLT = gp.buttons[6]?.pressed;
        const btnRT = gp.buttons[7]?.pressed;
        const btnBack = gp.buttons[8]?.pressed;
        const btnStart = gp.buttons[9]?.pressed;
        const btnUp = gp.buttons[12]?.pressed;
        const btnDown = gp.buttons[13]?.pressed;

        // Trastes
        setFretState('green', Boolean(btnLB || btnA));
        setFretState('red', Boolean(btnB));
        setFretState('yellow', Boolean(btnY));
        setFretState('blue', Boolean(btnX));
        setFretState('orange', Boolean(btnRB));

        // Acciones
        setActionState('up', Boolean(btnUp));
        setActionState('down', Boolean(btnDown));
        setActionState('select', Boolean(btnBack));
        setActionState('start', Boolean(btnStart));

        // Kick con LT
        handleKick(Boolean(btnLT));

        // Star Power con RT
        handleStarPower(Boolean(btnRT));

        // Whammy con joystick derecho
        const whammyAxis = Math.abs(gp.axes[2] || 0) > 0.4 || Math.abs(gp.axes[3] || 0) > 0.4;
        handleWhammy(Boolean(whammyAxis));
      }
      animId = requestAnimationFrame(pollGamepad);
    };

    animId = requestAnimationFrame(pollGamepad);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  // Puente PyWebView para instrument controller serial
  useEffect(() => {
    window.onControllerButton = (buttonName, isPressed) => {
      const b = String(buttonName).toUpperCase();
      if (b.includes('GREEN') || b === 'FRET_0') setFretState('green', isPressed);
      else if (b.includes('RED') || b === 'FRET_1') setFretState('red', isPressed);
      else if (b.includes('YELLOW') || b === 'FRET_2') setFretState('yellow', isPressed);
      else if (b.includes('BLUE') || b === 'FRET_3') setFretState('blue', isPressed);
      else if (b.includes('ORANGE') || b === 'FRET_4') setFretState('orange', isPressed);
      else if (b.includes('KICK') || b.includes('BASS')) handleKick(isPressed);
      else if (b.includes('UP') || b.includes('STRUM_UP')) setActionState('up', isPressed);
      else if (b.includes('DOWN') || b.includes('STRUM_DOWN')) setActionState('down', isPressed);
      else if (b.includes('SELECT')) setActionState('select', isPressed);
      else if (b.includes('START')) setActionState('start', isPressed);
      else if (b.includes('WHAMMY')) handleWhammy(isPressed);
      else if (b.includes('STAR') || b.includes('POWER') || b.includes('TILT')) handleStarPower(isPressed);
    };
  }, []);

  // Cleanup de timers al desmontar
  useEffect(() => {
    return () => {
      if (kickTimerRef.current) clearTimeout(kickTimerRef.current);
      if (whammyTimerRef.current) clearTimeout(whammyTimerRef.current);
      if (starPowerTimerRef.current) clearTimeout(starPowerTimerRef.current);
    };
  }, []);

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
        /* Stop-motion cartoon boil para franjas rojas */
        @keyframes cartoonBoil {
          0% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.008, 0.992) rotate(-0.4deg); }
          50% { transform: scale(0.994, 1.006) rotate(0.35deg); }
          75% { transform: scale(1.004, 1.002) rotate(-0.25deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        /* Pulso místico perimétrico de energía Star Power */
        @keyframes starPowerAuraPulse {
          0%, 100% {
            opacity: 0.88;
            filter: drop-shadow(0 0 25px rgba(0, 230, 255, 0.9)) drop-shadow(0 0 65px rgba(0, 120, 255, 0.7));
          }
          50% {
            opacity: 1;
            filter: drop-shadow(0 0 45px rgba(0, 255, 255, 1)) drop-shadow(0 0 110px rgba(0, 160, 255, 0.9));
          }
        }
      `}</style>

      {/* ============================================================ */}
      {/* SHADERS SVG: ABERRACIÓN CROMÁTICA ÓPTICA Y STAR POWER MÁGICO */}
      {/* ============================================================ */}
      <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          {/* 1. Aberración Cromática Analógica Óptica (Whammy) */}
          <filter id="gh-chromatic-aberration" x="-20%" y="-20%" width="140%" height="140%">
            {/* Canal Rojo desplazado hacia la izquierda */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              result="redChannel"
              values="1 0 0 0 0
                      0 0 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
            />
            <feOffset in="redChannel" dx="-9" dy="0" result="redShift" />

            {/* Canal Verde centrado */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              result="greenChannel"
              values="0 0 0 0 0
                      0 1 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
            />

            {/* Canal Azul desplazado hacia la derecha */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              result="blueChannel"
              values="0 0 0 0 0
                      0 0 0 0 0
                      0 0 1 0 0
                      0 0 0 1 0"
            />
            <feOffset in="blueChannel" dx="9" dy="0" result="blueShift" />

            {/* Fusión de canales RGB desfasados */}
            <feBlend mode="screen" in="redShift" in2="greenChannel" result="blendRG" />
            <feBlend mode="screen" in="blendRG" in2="blueShift" result="chromaticFinal" />
          </filter>

          {/* 2. Shader Mágico Azul Eléctrico con Bloom Cósmico (Star Power) */}
          <filter id="gh-star-power-magic" x="-30%" y="-30%" width="160%" height="160%">
            {/* Extraer altas luces de la composición */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              result="luminance"
              values="0.33 0.33 0.33 0 0
                      0.33 0.33 0.33 0 0
                      0.33 0.33 0.33 0 0
                      0    0    0    1 0"
            />
            {/* Generar resplandor azul eléctrico y cian celestial (#00e5ff / #0066ff) suave y nítido */}
            <feColorMatrix
              in="luminance"
              type="matrix"
              result="cyanAura"
              values="0    0    0    0 0
                      0.08 0.45 0.65  0 0.05
                      0.20 0.55 0.95  0 0.20
                      0    0    0    1 0"
            />
            {/* Bloom sutil multinivel sin emborronar los detalles */}
            <feGaussianBlur in="cyanAura" stdDeviation="2.5" result="sharpGlow" />
            <feGaussianBlur in="cyanAura" stdDeviation="7" result="wideGlow" />
            <feMerge result="magicBloom">
              <feMergeNode in="wideGlow" />
              <feMergeNode in="sharpGlow" />
            </feMerge>

            {/* Tintar la base preservando claridad de textura */}
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              result="baseMagic"
              values="0.55 0    0    0 0
                      0    0.85 0    0 0.03
                      0    0    1.18 0 0.12
                      0    0    0    1 0"
            />

            {/* Superposición Screen para emitir luz mágica sin opacar la textura */}
            <feBlend in="magicBloom" in2="baseMagic" mode="screen" result="starPowerFinal" />
          </filter>
        </defs>
      </svg>

      {/* Contenedor principal sincronizado 16:9 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* ============================================================ */}
        {/* AURA PERIMÉTRICA MÁGICA STAR POWER                          */}
        {/* Resplandor exterior de alta energía sin opacar el centro     */}
        {/* ============================================================ */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 36,
            opacity: starPowerFilterActive ? 1 : 0,
            transition: starPowerFilterActive ? 'none' : 'opacity 2s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: 'inset 0 0 90px rgba(0, 230, 255, 0.7), inset 0 0 170px rgba(0, 110, 255, 0.45)',
            mixBlendMode: 'screen',
            animation: starPowerFilterActive ? 'starPowerAuraPulse 1.2s ease-in-out infinite' : 'none'
          }}
        />

        {/* Resplandor celestial de fondo para Star Power */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 3,
            background: 'radial-gradient(ellipse 75% 55% at 75% 55%, rgba(0, 210, 255, 0.20) 0%, rgba(0, 120, 255, 0.10) 45%, rgba(0, 40, 140, 0.04) 75%, transparent 100%)',
            mixBlendMode: 'screen',
            opacity: starPowerFilterActive ? 1 : 0,
            transition: starPowerFilterActive ? 'none' : 'opacity 2s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        />

        {/* ============================================================ */}
        {/* ESCENARIO BASE: FILTRO KICK (Blanco y Negro Faded)           */}
        {/* Golpe seco B&W al accionar y desvanecimiento continuo lento   */}
        {/* ============================================================ */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            filter: kickFilterActive
              ? 'grayscale(100%) contrast(1.25) brightness(0.92)'
              : 'grayscale(0%) contrast(1) brightness(1)',
            transition: kickFilterActive
              ? 'none'
              : 'filter 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
            zIndex: 2
          }}
        >
          {/* Capa 33: Pergamino Base */}
          <img
            src={layer33Fondo}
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

          {/* Capa 32: Suciedad y Desgaste */}
          <img
            src={layer32Suciedad}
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

          {/* Capa 24: Subrayado gestual del título */}
          <img
            src={layer24Underline}
            alt="Underline"
            className="gh-ui-reveal"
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

          {/* Capa 23: Título TEST INPUT / SETTINGS */}
          <img
            src={layer23Title}
            alt="TEST INPUT"
            className="gh-ui-reveal"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 11,
              pointerEvents: 'none'
            }}
          />

          {/* ============================================================ */}
          {/* BOTONES DE ACCIÓN (7 Elementos: Kick, Up, Down, Select,     */}
          {/* Start, Whammy, Star Power). Cada uno con Texto, Select y    */}
          {/* Franja roja exclusiva con animación Stop-Motion Line Boil    */}
          {/* ============================================================ */}
          {actionsConfig.map((act) => {
            const isPressed = pressedActions[act.id];

            return (
              <React.Fragment key={`action-group-${act.id}`}>
                {/* 1. Franja roja (Layer) - Se activa al presionar */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    zIndex: 12,
                    pointerEvents: 'none',
                    opacity: isPressed ? 1 : 0,
                    transformOrigin: act.origin,
                    animation: isPressed ? 'cartoonBoil 0.38s steps(1) infinite' : 'none',
                    transition: isPressed ? 'opacity 0.03s ease-out' : 'opacity 0.22s ease-out'
                  }}
                >
                  <img
                    src={act.franjaImg}
                    alt={`Franja ${act.label}`}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      pointerEvents: 'none',
                      filter: 'drop-shadow(0 0 12px rgba(185, 28, 28, 0.85)) drop-shadow(0 0 2px rgba(220, 38, 38, 0.95))'
                    }}
                  />
                </div>

                {/* 2. Gráfico de Selección / Subrayado exclusivo - Se activa al presionar */}
                <img
                  src={act.selectImg}
                  alt={`Select ${act.label}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    zIndex: 13,
                    pointerEvents: 'none',
                    opacity: isPressed ? 1 : 0,
                    filter: 'brightness(1.22) drop-shadow(0 0 8px rgba(255, 255, 255, 0.75))',
                    transition: isPressed ? 'opacity 0.03s ease-out' : 'opacity 0.22s ease-out'
                  }}
                />

                {/* 3. Texto del botón - Siempre visible, resalta al presionar */}
                <img
                  src={act.textImg}
                  alt={`Text ${act.label}`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    zIndex: 14,
                    pointerEvents: 'none',
                    filter: isPressed
                      ? 'brightness(1.3) drop-shadow(0 0 6px rgba(255, 255, 255, 0.85))'
                      : 'brightness(1)',
                    transition: 'filter 0.1s ease'
                  }}
                />

                {/* Hitbox para clic directo con ratón */}
                <div
                  onMouseDown={() => setActionState(act.id, true)}
                  onMouseUp={() => setActionState(act.id, false)}
                  onMouseLeave={() => setActionState(act.id, false)}
                  style={{
                    position: 'absolute',
                    top: act.hitbox.top,
                    left: act.hitbox.left,
                    width: act.hitbox.width,
                    height: act.hitbox.height,
                    cursor: 'pointer',
                    zIndex: 25,
                    pointerEvents: 'auto'
                  }}
                  title={`Probar ${act.label}`}
                />
              </React.Fragment>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* KATANA ($name_image) Y TRASTES DE COLOR                      */}
        {/* Los 5 trastes permanecen en VIBRANTE COLOR sin desaturarse   */}
        {/* ============================================================ */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 18,
            pointerEvents: 'none',
            transformOrigin: '78% 60%',
            filter: whammyFilterActive
              ? 'drop-shadow(7px 0 0 rgba(255, 20, 60, 0.85)) drop-shadow(-7px 0 0 rgba(0, 230, 255, 0.85))'
              : starPowerFilterActive
              ? 'drop-shadow(0 0 14px rgba(0, 220, 255, 0.65)) drop-shadow(0 0 28px rgba(0, 140, 255, 0.45))'
              : 'drop-shadow(0 0 0 rgba(0, 0, 0, 0)) drop-shadow(0 0 0 rgba(0, 0, 0, 0))',
            transition: (whammyFilterActive || starPowerFilterActive)
              ? 'none'
              : 'filter 1.8s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* 1. Capa 31: Katana Fondo / Sombra (katana_back_image.png) */}
          <img
            src={katanaBackImage}
            alt="Katana Fondo Sombra"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              zIndex: 1,
              pointerEvents: 'none',
              filter: kickFilterActive ? 'grayscale(100%) contrast(1.18)' : 'grayscale(0%) contrast(1)',
              transition: kickFilterActive ? 'none' : 'filter 1.8s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          />

            {/* 2. Capas 26..30: Botones de Trastes (Verde, Rojo, Amarillo, Azul, Naranja) */}
            {/* AISLADOS: Conservan su color y brillo incluso durante el blanco y negro del Kick */}
            {fretsConfig.map((fret) => {
              const isPressed = pressedFrets[fret.id];

              return (
                <img
                  key={`fret-under-${fret.id}`}
                  src={fret.img}
                  alt={fret.label}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    zIndex: 2,
                    pointerEvents: 'none',
                    opacity: isPressed ? 1 : 0,
                    filter: isPressed ? 'brightness(1.15) contrast(1.1)' : 'none',
                    transition: isPressed
                      ? 'opacity 0.03s ease-out'
                      : 'opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                />
              );
            })}

            {/* 3. Capa 25: Katana Superior Metálica con Relieve (katana_up_image.png) */}
            <img
              src={katanaUpImage}
              alt="Katana Capa Superior"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 3,
                pointerEvents: 'none',
                filter: kickFilterActive ? 'grayscale(100%) contrast(1.18)' : 'grayscale(0%) contrast(1)',
                transition: kickFilterActive ? 'none' : 'filter 1.8s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            />

            {/* 4. Resplandores luminosos y halos (Glows) POR ENCIMA de la katana superior */}
            {fretsConfig.map((fret) => {
              const isPressed = pressedFrets[fret.id];

              return (
                <React.Fragment key={`fret-glow-${fret.id}`}>
                  {/* Resplandor luminoso difuminado del kanji grabado */}
                  <img
                    src={fret.glowImg}
                    alt={`${fret.label} Glow`}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      zIndex: 4,
                      pointerEvents: 'none',
                      opacity: isPressed ? 0.95 : 0,
                      filter: `drop-shadow(0 0 4px ${fret.glowColor}) drop-shadow(0 0 10px ${fret.glowColor}) brightness(1.15)`,
                      mixBlendMode: 'screen',
                      transition: isPressed
                        ? 'opacity 0.03s ease-out'
                        : 'opacity 0.42s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  />

                  {/* Halo radial de bloom suave en el centro del traste */}
                  <div
                    style={{
                      position: 'absolute',
                      top: fret.center.top,
                      left: fret.center.left,
                      width: '90px',
                      height: '90px',
                      transform: 'translate(-50%, -50%)',
                      background: `radial-gradient(circle, ${fret.glowColor} 0%, rgba(0,0,0,0) 70%)`,
                      opacity: isPressed ? 0.35 : 0,
                      filter: 'blur(10px)',
                      mixBlendMode: 'screen',
                      zIndex: 5,
                      pointerEvents: 'none',
                      transition: isPressed
                        ? 'opacity 0.03s ease-out'
                        : 'opacity 0.42s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                  />
                </React.Fragment>
              );
            })}

            {/* 5. Capa de Aberración Cromática Whammy (Overlay continuo 100% analógico) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 6,
                opacity: whammyFilterActive ? 0.92 : 0,
                transition: whammyFilterActive ? 'none' : 'opacity 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
                mixBlendMode: 'screen',
                filter: 'url(#gh-chromatic-aberration)'
              }}
            >
              <img
                src={katanaBackImage}
                alt=""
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
              <img
                src={katanaUpImage}
                alt=""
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

            {/* 6. Capa Mágica Star Power Shader (Overlay continuo 100% analógico) */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 7,
                opacity: starPowerFilterActive ? 0.95 : 0,
                transition: starPowerFilterActive ? 'none' : 'opacity 2s cubic-bezier(0.16, 1, 0.3, 1)',
                mixBlendMode: 'screen',
                filter: 'url(#gh-star-power-magic)'
              }}
            >
              <img
                src={katanaBackImage}
                alt=""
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
              <img
                src={katanaUpImage}
                alt=""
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

        {/* Hitboxes invisibles sobre la espada para interactuar con clic */}
        {fretsConfig.map((fret) => (
          <div
            key={`fret-hitbox-${fret.id}`}
            onMouseDown={() => setFretState(fret.id, true)}
            onMouseUp={() => setFretState(fret.id, false)}
            onMouseLeave={() => setFretState(fret.id, false)}
            style={{
              position: 'absolute',
              top: fret.hitbox.top,
              left: fret.hitbox.left,
              width: fret.hitbox.width,
              height: fret.hitbox.height,
              cursor: 'pointer',
              zIndex: 30,
              pointerEvents: 'auto'
            }}
            title={`Traste ${fret.label} (Tecla ${fret.keyPrompt})`}
          />
        ))}

        {/* Botón Volver con back.png */}
        <BackButton onClick={onBack} title="Volver al Menú" />

        {/* ============================================================ */}
        {/* VIÑETA CINEMATOGRÁFICA DE ENCUADRE                           */}
        {/* ============================================================ */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 76% 70% at 50% 50%, rgba(0, 0, 0, 0) 36%, rgba(6, 8, 12, 0.38) 66%, rgba(3, 4, 7, 0.78) 88%, rgba(1, 2, 4, 0.94) 100%)',
            zIndex: 40,
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 70px rgba(0, 0, 0, 0.65), inset 0 0 130px rgba(0, 0, 0, 0.5)',
            zIndex: 41,
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
}

export default TestInputView;
