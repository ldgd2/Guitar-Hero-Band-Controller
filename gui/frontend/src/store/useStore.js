import { useState, useEffect } from 'react';
import { bridge } from '../bridge/pywebview';

export const TARGET_LIST = [
  // --- BATERÍA 5 PADS (GUITAR HERO) ---
  {
    env: 'drum_5p_pico',
    title: 'Batería 5 Pads (Guitar Hero)',
    sub: 'Raspberry Pi Pico (RP2040) | Cable USB',
    tag: '5 PADS · GH',
    chip: 'RP2040',
    type: 'drum',
    pads: 5
  },
  {
    env: 'drum_5p_nano',
    title: 'Batería 5 Pads (Guitar Hero)',
    sub: 'Arduino Nano (LGT8F328P 32MHz) | 2.4 GHz',
    tag: '5 PADS · GH',
    chip: 'LGT8F328P',
    type: 'drum',
    pads: 5
  },
  {
    env: 'drum_5p_promicro',
    title: 'Batería 5 Pads (Guitar Hero)',
    sub: 'Arduino Pro Micro (ATmega32U4) | Cable USB',
    tag: '5 PADS · GH',
    chip: 'ATmega32U4',
    type: 'drum',
    pads: 5
  },

  // --- BATERÍA 4 PADS (GUITAR HERO & ROCK BAND) ---
  {
    env: 'drum_4p_pico',
    title: 'Batería 4 Pads (GH / Rock Band)',
    sub: 'Raspberry Pi Pico (RP2040) | Cable USB',
    tag: '4 PADS · GH & RB',
    chip: 'RP2040',
    type: 'drum',
    pads: 4
  },
  {
    env: 'drum_4p_nano',
    title: 'Batería 4 Pads (GH / Rock Band)',
    sub: 'Arduino Nano (LGT8F328P 32MHz) | 2.4 GHz',
    tag: '4 PADS · GH & RB',
    chip: 'LGT8F328P',
    type: 'drum',
    pads: 4
  },
  {
    env: 'drum_4p_promicro',
    title: 'Batería 4 Pads (GH / Rock Band)',
    sub: 'Arduino Pro Micro (ATmega32U4) | Cable USB',
    tag: '4 PADS · GH & RB',
    chip: 'ATmega32U4',
    type: 'drum',
    pads: 4
  },

  // --- GUITARRA ---
  {
    env: 'guitar_pico_usb',
    title: 'Guitarra USB Pico',
    sub: 'Raspberry Pi Pico (RP2040) | Cable USB',
    tag: 'GUITARRA · USB',
    chip: 'RP2040',
    type: 'guitar'
  },
  {
    env: 'guitar_nano_lgt8f',
    title: 'Guitarra Inalámbrica',
    sub: 'Arduino Nano (LGT8F328P) | 2.4 GHz',
    tag: 'GUITARRA · 2.4 GHz',
    chip: 'LGT8F328P',
    type: 'guitar'
  },
  {
    env: 'guitar_promicro_usb',
    title: 'Guitarra USB Pro Micro',
    sub: 'Arduino Pro Micro (ATmega32U4) | Cable USB',
    tag: 'GUITARRA · USB',
    chip: 'ATmega32U4',
    type: 'guitar'
  },

  // --- BAJO ---
  {
    env: 'bass_pico_usb',
    title: 'Bajo USB Pico',
    sub: 'Raspberry Pi Pico (RP2040) | Cable USB',
    tag: 'BAJO · USB',
    chip: 'RP2040',
    type: 'bass'
  },
  {
    env: 'bass_nano_lgt8f',
    title: 'Bajo Inalámbrico',
    sub: 'Arduino Nano (LGT8F328P) | 2.4 GHz',
    tag: 'BAJO · 2.4 GHz',
    chip: 'LGT8F328P',
    type: 'bass'
  },
  {
    env: 'bass_promicro_usb',
    title: 'Bajo USB Pro Micro',
    sub: 'Arduino Pro Micro (ATmega32U4) | Cable USB',
    tag: 'BAJO · USB',
    chip: 'ATmega32U4',
    type: 'bass'
  },

  // Legacy aliases
  {
    env: 'drum_nano_lgt8f',
    title: 'Batería Inalámbrica',
    sub: 'Arduino Nano (LGT8F328P) | 2.4 GHz',
    tag: '2.4 GHz',
    chip: 'LGT8F328P',
    type: 'drum'
  },
  {
    env: 'drum_pico_usb',
    title: 'Batería USB Pico',
    sub: 'Raspberry Pi Pico (RP2040) | Cable USB',
    tag: 'USB',
    chip: 'RP2040',
    type: 'drum'
  },
  {
    env: 'drum_promicro_usb',
    title: 'Batería USB Pro Micro',
    sub: 'Arduino Pro Micro (ATmega32U4) | Cable USB',
    tag: 'USB',
    chip: 'ATmega32U4',
    type: 'drum'
  }
];

export const INITIAL_PADS = [
  { name: 'Caja (Snare)', value: 0.75, peak: 890 },
  { name: 'Charles (Hi-Hat)', value: 0.60, peak: 710 },
  { name: 'Tom Alto', value: 0.65, peak: 740 },
  { name: 'Plato Crash', value: 0.70, peak: 820 },
  { name: 'Tom Bajo', value: 0.55, peak: 630 },
  { name: 'Bombo (Pedal)', value: 0.90, peak: 960 }
];

export function useStore() {
  const [currentView, setCurrentView] = useState('firmware');
  const [selectedTarget, setSelectedTarget] = useState(TARGET_LIST[0].env);
  const [ports, setPorts] = useState([]);
  const [activePort, setActivePort] = useState('');
  const [padStates, setPadStates] = useState(INITIAL_PADS);
  const [terminalLogs, setTerminalLogs] = useState(['> Listo para programar tu control.']);
  const [lastHit, setLastHit] = useState(null);
  const [glitchIntensity, setGlitchIntensity] = useState(0.002);

  const addLog = (msg) => {
    setTerminalLogs(prev => [...prev.slice(-40), `> ${msg}`]);
  };

  useEffect(() => {
    const unsubHit = bridge.on('drumHit', ({ pad, vel, raw }) => {
      setPadStates(prev => {
        const next = [...prev];
        if (next[pad]) {
          next[pad] = { ...next[pad], value: vel / 127.0, peak: raw };
        }
        return next;
      });
      setLastHit({ pad, vel, raw, time: Date.now() });

      // Trigger WebGL Chromatic Aberration pulse on real strike
      setGlitchIntensity(0.012);
      setTimeout(() => setGlitchIntensity(0.002), 160);
    });

    const unsubLog = bridge.on('compilerLog', (line) => addLog(line));
    const unsubSys = bridge.on('systemLog', (msg) => addLog(`[HW] ${msg}`));

    const checkPorts = async () => {
      const p = await bridge.getPorts();
      setPorts(p || []);
      if (p && p.length > 0 && !activePort) {
        setActivePort(p[0].port);
      }
    };

    checkPorts();
    const interval = setInterval(checkPorts, 3000);

    return () => {
      unsubHit();
      unsubLog();
      unsubSys();
      clearInterval(interval);
    };
  }, [activePort]);

  const refreshPorts = async () => {
    const p = await bridge.getPorts();
    setPorts(p || []);
    if (p && p.length > 0) {
      setActivePort(p[0].port);
    } else {
      setActivePort('');
    }
    return p;
  };

  return {
    currentView,
    setCurrentView,
    selectedTarget,
    setSelectedTarget,
    targets: TARGET_LIST,
    ports,
    activePort,
    setActivePort,
    refreshPorts,
    padStates,
    terminalLogs,
    addLog,
    lastHit,
    glitchIntensity,
    setGlitchIntensity
  };
}
