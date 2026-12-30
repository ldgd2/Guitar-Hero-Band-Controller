import React, { useEffect, useRef, useState } from 'react';
import { StatusDot } from '../widgets/Badge';

/**
 * Cyber-styled Terminal / Console box with auto-scroll and line syntax coloring
 */
export function TerminalBox({
  logs = [],
  title = 'TERMINAL DE OPERACIONES',
  status = 'idle', // 'idle' | 'running' | 'success' | 'error'
  height = 200,
  onClear = null,
  style = {},
  className = '',
  ...props
}) {
  const containerRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);

  const formattedHeight = typeof height === 'number' ? `${height}px` : height;

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(logs.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const getLineStyle = (line) => {
    const text = String(line || '');
    if (text.includes('[SUCCESS]') || text.includes('Compilación exitosa') || text.includes('Flashing completado')) {
      return { color: 'var(--color-green, #2ecc71)', fontWeight: 600 };
    }
    if (text.includes('[ERROR]') || text.includes('FALLÓ') || text.includes('Error') || text.includes('No se encontró')) {
      return { color: 'var(--color-red, #e74c3c)', fontWeight: 600 };
    }
    if (text.includes('[WARN]') || text.includes('ADVERTENCIA') || text.includes('WARNING')) {
      return { color: 'var(--color-yellow, #f1c40f)' };
    }
    if (text.startsWith('>') || text.startsWith('$') || text.includes('[STAGE]')) {
      return { color: 'var(--accent-primary, #ff9f1c)', fontWeight: 700 };
    }
    if (text.includes('RP2040') || text.includes('Dongle') || text.includes('Fase')) {
      return { color: 'var(--color-blue, #3498db)' };
    }
    return { color: 'var(--text-secondary, #9aa1ad)' };
  };

  const statusVariant = {
    idle: 'neutral',
    running: 'warning',
    success: 'success',
    error: 'danger'
  }[status] || 'neutral';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-main, #0c0e12)',
        border: '1px solid var(--border-subtle, #1e2430)',
        borderRadius: 'var(--radius-card, 8px)',
        overflow: 'hidden',
        boxSizing: 'border-box',
        ...style
      }}
      className={`terminal-box ${className}`}
      {...props}
    >
      {/* Terminal Titlebar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 14px',
          background: 'var(--bg-elevated, #181c24)',
          borderBottom: '1px solid var(--border-subtle, #1e2430)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <StatusDot status={statusVariant} pulse={status === 'running'} />
          <span
            style={{
              fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
              fontSize: '12px',
              fontWeight: 800,
              letterSpacing: '1px',
              color: 'var(--text-primary, #f0f2f5)',
              textTransform: 'uppercase'
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontFamily: "var(--font-body, 'Inter', sans-serif)",
              fontSize: '10px',
              color: 'var(--text-muted, #5a6476)',
              padding: '1px 6px',
              borderRadius: 'var(--radius-badge, 4px)',
              background: 'rgba(255,255,255,0.04)'
            }}
          >
            {logs.length} líneas
          </span>
        </div>

        {/* Terminal Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            style={{
              background: autoScroll ? 'var(--accent-dim, rgba(255,159,28,0.15))' : 'transparent',
              border: `1px solid ${autoScroll ? 'var(--accent-primary, #ff9f1c)' : 'var(--border-subtle, #252a35)'}`,
              color: autoScroll ? 'var(--accent-primary, #ff9f1c)' : 'var(--text-secondary, #9aa3b2)',
              borderRadius: 'var(--radius-badge, 4px)',
              padding: '3px 8px',
              fontSize: '10px',
              fontFamily: "var(--font-label, 'Rajdhani', sans-serif)",
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '0.5px'
            }}
            title="Activar/Desactivar auto-scroll"
          >
            AUTO-SCROLL
          </button>

          <button
            onClick={handleCopy}
            disabled={logs.length === 0}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-subtle, #252a35)',
              color: copied ? 'var(--color-green, #2ecc71)' : 'var(--text-secondary, #9aa1ad)',
              borderRadius: '4px',
              padding: '3px 8px',
              fontSize: '10px',
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 700,
              cursor: logs.length === 0 ? 'not-allowed' : 'pointer',
              letterSpacing: '0.5px',
              opacity: logs.length === 0 ? 0.5 : 1
            }}
            title="Copiar contenido de la terminal"
          >
            {copied ? 'COPIADO' : 'COPIAR'}
          </button>

          {onClear && (
            <button
              onClick={onClear}
              disabled={logs.length === 0}
              style={{
                background: 'transparent',
                border: '1px solid var(--border-subtle, #252a35)',
                color: 'var(--text-secondary, #9aa1ad)',
                borderRadius: '4px',
                padding: '3px 8px',
                fontSize: '10px',
                fontFamily: "'Rajdhani', sans-serif",
                fontWeight: 700,
                cursor: logs.length === 0 ? 'not-allowed' : 'pointer',
                letterSpacing: '0.5px',
                opacity: logs.length === 0 ? 0.5 : 1
              }}
              title="Limpiar terminal"
            >
              LIMPIAR
            </button>
          )}
        </div>
      </div>

      {/* Terminal Log Output */}
      <div
        ref={containerRef}
        style={{
          height: formattedHeight,
          padding: '12px 14px',
          overflowY: 'auto',
          fontFamily: "'Consolas', 'Courier New', monospace",
          fontSize: '12px',
          lineHeight: 1.6,
          userSelect: 'text',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          background: '#07090c'
        }}
      >
        {logs.length === 0 ? (
          <div style={{ color: 'var(--text-muted, #535a68)', fontStyle: 'italic', padding: '8px 0' }}>
            Consola esperando eventos...
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} style={{ wordBreak: 'break-all', ...getLineStyle(log) }}>
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
