import React from 'react';
import { IconCheck } from '../icons/UiIcons';

/**
 * Modern cyber-style Stepper component for multi-step wizards.
 * 
 * @param {Array<{id: string|number, label: string, sublabel?: string}>} steps
 * @param {number} currentStep - 0-indexed active step
 * @param {function} onStepClick - optional callback to jump to a visited step
 */
export function Stepper({
  steps = [],
  currentStep = 0,
  onStepClick = null,
  style = {},
  className = ''
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: '16px 20px',
        background: 'var(--bg-card, #12151b)',
        border: '1px solid var(--border-subtle, #1e222b)',
        borderRadius: '8px',
        position: 'relative',
        boxSizing: 'border-box',
        ...style
      }}
      className={className}
    >
      {steps.map((step, idx) => {
        const isCompleted = idx < currentStep;
        const isActive = idx === currentStep;
        const isClickable = onStepClick && isCompleted;

        return (
          <React.Fragment key={step.id || idx}>
            <div
              onClick={() => isClickable && onStepClick(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: isClickable ? 'pointer' : 'default',
                opacity: idx > currentStep ? 0.45 : 1,
                transition: 'all 0.2s ease',
                flexShrink: 0
              }}
              title={isClickable ? `Volver a ${step.label}` : undefined}
            >
              {/* Step Circle Badge */}
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isCompleted
                    ? 'var(--color-green, #2ecc71)'
                    : isActive
                    ? 'var(--accent-primary, #ff9f1c)'
                    : 'var(--bg-elevated, #1e232e)',
                  color: isCompleted || isActive ? '#0a0c0f' : 'var(--text-secondary, #9aa1ad)',
                  border: isActive
                    ? '2px solid var(--accent-primary, #ff9f1c)'
                    : isCompleted
                    ? '2px solid var(--color-green, #2ecc71)'
                    : '2px solid var(--border-subtle, #2e3442)',
                  boxShadow: isActive || isCompleted
                    ? '0 2px 6px rgba(0,0,0,0.25)'
                    : 'none',
                  fontFamily: "'Rajdhani', sans-serif",
                  fontWeight: 800,
                  fontSize: '14px',
                  transition: 'all 0.25s ease'
                }}
              >
                {isCompleted ? (
                  <IconCheck size={16} strokeWidth={3} color="#0a0c0f" />
                ) : (
                  idx + 1
                )}
              </div>

              {/* Step Labels */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontFamily: "'Rajdhani', sans-serif",
                    fontSize: '13px',
                    fontWeight: 700,
                    letterSpacing: '0.8px',
                    textTransform: 'uppercase',
                    color: isActive
                      ? 'var(--accent-primary, #ff9f1c)'
                      : isCompleted
                      ? 'var(--text-primary, #f0f2f5)'
                      : 'var(--text-muted, #535a68)',
                    transition: 'color 0.2s ease'
                  }}
                >
                  {step.label}
                </span>
                {step.sublabel && (
                  <span
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '11px',
                      color: 'var(--text-secondary, #9aa1ad)',
                      marginTop: '1px'
                    }}
                  >
                    {step.sublabel}
                  </span>
                )}
              </div>
            </div>

            {/* Connecting Line between steps */}
            {idx < steps.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: '2px',
                  margin: '0 16px',
                  background: idx < currentStep
                    ? 'var(--color-green, #2ecc71)'
                    : 'var(--border-subtle, #1e222b)',
                  transition: 'background 0.3s ease'
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
