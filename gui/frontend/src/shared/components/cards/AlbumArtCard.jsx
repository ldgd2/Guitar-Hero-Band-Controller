import React, { useState } from 'react';
import { CardBase } from './CardBase';
import { LedMeter } from '../meters/LedMeter';
import { IconHeart } from '../icons/UiIcons';

import drumIcon from '../../../assets/icons/band/DRUM.svg';
import guitarIcon from '../../../assets/icons/band/GUITAR.svg';
import bassIcon from '../../../assets/icons/band/BASS.svg';
import micIcon from '../../../assets/icons/band/MIC.svg';
import sketchOctopusBg from '../../../assets/gh_sketch_octopus.jpg';

const BAND_ICONS = {
  drum: {
    icon: drumIcon,
    name: 'BATERÍA',
    primaryColor: '#ff9f43',
    glow: 'rgba(255, 159, 67, 0.65)',
    gradient: 'radial-gradient(circle at center, #2e1505 0%, #120701 70%, #060201 100%)'
  },
  guitar: {
    icon: guitarIcon,
    name: 'GUITARRA',
    primaryColor: '#ee5253',
    glow: 'rgba(238, 82, 83, 0.65)',
    gradient: 'radial-gradient(circle at center, #350809 0%, #140304 70%, #060102 100%)'
  },
  bass: {
    icon: bassIcon,
    name: 'BAJO',
    primaryColor: '#0abde3',
    glow: 'rgba(10, 189, 227, 0.65)',
    gradient: 'radial-gradient(circle at center, #041f2d 0%, #010c13 70%, #010507 100%)'
  },
  mic: {
    icon: micIcon,
    name: 'MICRÓFONO',
    primaryColor: '#f368e0',
    glow: 'rgba(243, 104, 224, 0.65)',
    gradient: 'radial-gradient(circle at center, #2b0527 0%, #120211 70%, #060106 100%)'
  }
};

export function AlbumArtCard({
  title = 'BATERÍA USB',
  subtitle = 'RP2040 · CABLE',
  instrumentType = null,
  year = '2026',
  guitarLevel = 0.85,
  bassLevel = 0.70,
  page = '1/4',
  style = {}
}) {
  const [liked, setLiked] = useState(false);

  // Exact detection: prioritize explicit type, then check bass BEFORE guitar to avoid false guitar matches
  let detectedType = instrumentType;
  if (!detectedType) {
    const lower = (title + ' ' + subtitle).toLowerCase();
    if (lower.includes('bajo') || lower.includes('bass')) {
      detectedType = 'bass';
    } else if (lower.includes('batería') || lower.includes('drum')) {
      detectedType = 'drum';
    } else if (lower.includes('guitar')) {
      detectedType = 'guitar';
    } else if (lower.includes('mic')) {
      detectedType = 'mic';
    } else {
      detectedType = 'drum';
    }
  }

  const bandData = BAND_ICONS[detectedType] || BAND_ICONS.drum;

  return (
    <CardBase
      style={{
        width: '280px',
        padding: '0',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: `2px solid ${bandData.primaryColor}55`,
        borderTop: `2px solid ${bandData.primaryColor}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
        ...style
      }}
    >
      {/* Authentic Guitar Hero World Tour Sketch Artwork Background */}
      <div
        style={{
          width: '100%',
          height: '210px',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: `url(${sketchOctopusBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          overflow: 'hidden'
        }}
      >
        {/* Dark sketch ink overlay */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(180deg, rgba(10,14,22,0.45) 0%, rgba(5,7,10,0.85) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Subtle stage spotlight ring */}
        <div
          style={{
            position: 'absolute',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${bandData.primaryColor}40 0%, transparent 70%)`,
            filter: 'blur(14px)',
            pointerEvents: 'none'
          }}
        />

        {/* Circular White Background Badge for SVG Vector */}
        <div
          style={{
            width: '142px',
            height: '142px',
            borderRadius: '50%',
            background: '#ffffff',
            border: `3px solid ${bandData.primaryColor}`,
            boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '14px',
            boxSizing: 'border-box',
            zIndex: 2,
            transition: 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)'
          }}
        >
          <img
            src={bandData.icon}
            alt={bandData.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain'
            }}
          />
        </div>

        {/* Live Ribbon */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: `linear-gradient(90deg, ${bandData.primaryColor}, #ff5511)`,
            padding: '3px 10px',
            borderRadius: '2px',
            fontSize: '11px',
            fontWeight: '900',
            letterSpacing: '1px',
            color: '#ffffff',
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
            zIndex: 3
          }}
        >
          {bandData.name}
        </div>

        {/* Heart Favorite Toggle */}
        <div
          onClick={() => setLiked(!liked)}
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '12px',
            cursor: 'pointer',
            fontSize: '18px',
            color: liked ? '#ff4757' : 'rgba(255,255,255,0.6)',
            transition: 'all 0.15s ease',
            zIndex: 3
          }}
        >
          <IconHeart
            size={18}
            fill={liked ? '#ff4757' : 'none'}
            color={liked ? '#ff4757' : 'rgba(255,255,255,0.7)'}
          />
        </div>
      </div>

      {/* Metadata Panel */}
      <div style={{ padding: '12px 16px', background: 'linear-gradient(180deg, var(--bg-card, #181c24) 0%, var(--bg-surface, #12151b) 100%)' }}>
        <div style={{ fontSize: '16px', fontWeight: '800', fontFamily: "var(--font-label, 'Rajdhani', sans-serif)", color: 'var(--text-primary, #ffffff)', letterSpacing: '1px' }}>
          {title}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-secondary, #8b99ad)', marginTop: '2px', fontFamily: "var(--font-body, 'Inter', sans-serif)" }}>
          {year} · {subtitle}
        </div>

        {/* Dual LED Velocity Meters */}
        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <LedMeter label="SENSIBILIDAD" value={guitarLevel} width={85} height={8} />
          <LedMeter label="GANANCIA ADC" value={bassLevel} width={85} height={8} />
        </div>
      </div>

      {/* Bottom Status Lamp */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 16px',
          background: 'var(--bg-main, #0c0e12)',
          borderTop: '1px solid var(--border-subtle, #1e2430)'
        }}
      >
        <div style={{ height: '2px', flex: 1, background: 'var(--bg-elevated, #242a36)', marginRight: '10px' }}>
          <div style={{ width: '45%', height: '100%', background: bandData.primaryColor }} />
        </div>
        <span style={{ fontSize: '11px', fontWeight: '800', fontFamily: "var(--font-mono, monospace)", color: 'var(--text-muted, #64748b)' }}>
          {page}
        </span>
      </div>
    </CardBase>
  );
}
