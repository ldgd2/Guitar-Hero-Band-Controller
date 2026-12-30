import React, { useState } from 'react';
import { HighwayLane } from './HighwayLane';
import { MultiplierTube } from '../meters/MultiplierTube';
import { StarRating } from '../meters/StarRating';

export function BandStageHUD({
  padStates = [],
  lastHit = null,
  onAction
}) {
  const [player1Action, setPlayer1Action] = useState('resume');
  const [player2Action, setPlayer2Action] = useState('options');
  const [player3Action, setPlayer3Action] = useState('resume');
  const [player4Action, setPlayer4Action] = useState('drop');

  // Map pad hits to highway gems
  const activeDrumGem = lastHit && (Date.now() - lastHit.time < 200) ? (lastHit.pad % 5) : null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative'
      }}
    >
      {/* Top HUD Bar (Score, Streak & Multiplier Vacuum Tube) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          zIndex: 20
        }}
      >
        <div className="section-title" style={{ margin: 0 }}>
          ESCENARIO DE BANDA
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <MultiplierTube multiplier={3} />
          <StarRating score={101642} streak={201} stars={5} />
        </div>
      </div>

      {/* 4 Highway Lanes in 3D Perspective (Image 1) */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          gap: '12px',
          position: 'relative',
          paddingBottom: '10px'
        }}
      >
        <HighwayLane
          playerNumber={1}
          instrumentName="GUITARRA LÍDER"
          activeMenuItem={player1Action}
          onSelectMenu={setPlayer1Action}
          activeGem={null}
        />

        <HighwayLane
          playerNumber={2}
          instrumentName="BAJO"
          activeMenuItem={player2Action}
          onSelectMenu={setPlayer2Action}
          activeGem={null}
        />

        <HighwayLane
          playerNumber={3}
          instrumentName="BATERÍA"
          activeMenuItem={player3Action}
          onSelectMenu={setPlayer3Action}
          activeGem={activeDrumGem}
        />

        <HighwayLane
          playerNumber={4}
          instrumentName="MICRÓFONO"
          activeMenuItem={player4Action}
          onSelectMenu={setPlayer4Action}
          activeGem={null}
        />
      </div>
    </div>
  );
}
