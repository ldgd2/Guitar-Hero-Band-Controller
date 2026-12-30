import React, { useState, useEffect } from 'react';

export function GuitarHeroWorld3D({
  currentView,
  cameraTransform,
  childrenByStation = {}
}) {
  const [activeStation, setActiveStation] = useState(currentView);
  const [prevStation, setPrevStation] = useState(null);

  useEffect(() => {
    if (currentView !== activeStation) {
      setPrevStation(activeStation);
      setActiveStation(currentView);
      const timer = setTimeout(() => {
        setPrevStation(null);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [currentView, activeStation]);

  const stationConfigs = [
    { id: 'firmware', transform: 'translate3d(0px, 0px, 0px)' },
    { id: 'calibration', transform: 'translate3d(960px, 0px, -20px) rotateY(-8deg)' },
    { id: 'visualizer', transform: 'translate3d(0px, 650px, 40px) rotateX(16deg)' },
    { id: 'toolchain', transform: 'translate3d(-960px, 0px, -20px) rotateY(8deg)' },
    { id: 'settings', transform: 'translate3d(750px, 520px, 30px) rotateX(8deg) rotateY(-6deg)' }
  ];

  return (
    <div
      className="gh-viewport-3d"
      style={{
        position: 'relative',
        flex: 1,
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        perspective: '1100px',
        perspectiveOrigin: '50% 50%',
        transformStyle: 'preserve-3d'
      }}
    >
      {/* 3D Camera Rig: Moves across 3D space to the station coordinates */}
      <div
        className="gh-camera-rig-3d"
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
          transformStyle: 'preserve-3d',
          transform: cameraTransform,
          willChange: 'transform'
        }}
      >
        {/* World Pivot with the Stations distributed in physical 3D space */}
        <div
          className="gh-stage-world"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d'
          }}
        >
          {stationConfigs.map((cfg) => {
            const isCurrent = activeStation === cfg.id;
            const isTransitioningFrom = prevStation === cfg.id;
            const isVisible = isCurrent || isTransitioningFrom;

            return (
              <div
                key={cfg.id}
                className={`gh-station-panel gh-station-${cfg.id}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  transform: cfg.transform,
                  transformStyle: 'preserve-3d',
                  pointerEvents: isCurrent ? 'auto' : 'none',
                  // Only visible when current or transitioning to prevent clutter
                  opacity: isVisible ? (isCurrent ? 1 : 0.4) : 0,
                  visibility: isVisible ? 'visible' : 'hidden',
                  transition: 'opacity 0.5s ease, visibility 0.5s ease',
                  zIndex: isCurrent ? 10 : 2
                }}
              >
                {childrenByStation[cfg.id]}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
