import React, { useState, useEffect, useRef } from 'react';
import {
  Trees, X, Sparkles, Sprout, Lock, Sun, Moon, Sunset,
  Rotate3d, Eye, Award, Info, RefreshCw, Volume2, VolumeX,
  Compass, Shield, Heart, Zap, Layers, Sparkle, Camera
} from 'lucide-react';

const BIOMES = [
  {
    id: 1,
    name: 'Vibrant Grass Meadow',
    themeEmoji: '🌿',
    unlockedAtPoms: 0,
    skyDay: 'linear-gradient(180deg, #38BDF8 0%, #BAE6FD 60%, #86EFAC 100%)',
    skySunset: 'linear-gradient(180deg, #F97316 0%, #FB923C 40%, #F43F5E 70%, #831843 100%)',
    skyNight: 'linear-gradient(180deg, #020617 0%, #0F172A 50%, #1E1B4B 100%)',
    topSoilColor: '#84CC16',
    sideSoilColor: '#5E3A1A',
    tileGrassColor: '#A3E635',
    ambientSoundLabel: 'Meadow Breeze & Birds',
    defaultDecor: [
      { pos: 2, icon: '🪵', name: 'Barren Stump' },
      { pos: 5, icon: '🪨', name: 'Field Stone' },
      { pos: 10, icon: '🌾', name: 'Grass Tuft' },
      { pos: 15, icon: '🌼', name: 'Wildflower' }
    ],
    wildlife: ['🐰', '🦋', '🐝', '🐿️']
  },
  {
    id: 2,
    name: 'Alpine Pine Sanctuary',
    themeEmoji: '🌲',
    unlockedAtPoms: 4,
    skyDay: 'linear-gradient(180deg, #0284C7 0%, #7DD3FC 60%, #99F6E4 100%)',
    skySunset: 'linear-gradient(180deg, #C2410C 0%, #EA580C 45%, #9A3412 80%, #431407 100%)',
    skyNight: 'linear-gradient(180deg, #030712 0%, #0B132B 60%, #1C2541 100%)',
    topSoilColor: '#15803D',
    sideSoilColor: '#3B2F2F',
    tileGrassColor: '#16A34A',
    ambientSoundLabel: 'Alpine Wind & Pines',
    defaultDecor: [
      { pos: 0, icon: '⛰️', name: 'Pine Summit' },
      { pos: 5, icon: '🏡', name: 'Timber Cabin' },
      { pos: 10, icon: '🌬️', name: 'Windmill' },
      { pos: 14, icon: '🔥', name: 'Campfire' }
    ],
    wildlife: ['🦌', '🦉', '🐻', '🦅']
  },
  {
    id: 3,
    name: 'Sakura Blossom Haven',
    themeEmoji: '🌸',
    unlockedAtPoms: 8,
    skyDay: 'linear-gradient(180deg, #F472B6 0%, #FBCFE8 60%, #FDF2F8 100%)',
    skySunset: 'linear-gradient(180deg, #9D174D 0%, #BE185D 40%, #FB7185 80%, #FFE4E6 100%)',
    skyNight: 'linear-gradient(180deg, #180324 0%, #3B0764 50%, #581C87 100%)',
    topSoilColor: '#DB2777',
    sideSoilColor: '#4A044E',
    tileGrassColor: '#F472B6',
    ambientSoundLabel: 'Zen Bamboo & Water Stream',
    defaultDecor: [
      { pos: 1, icon: '⛩️', name: 'Ancient Torii Gate' },
      { pos: 6, icon: '🌊', name: 'Zen Koi Stream' },
      { pos: 12, icon: '🗻', name: 'Fuji Peak' },
      { pos: 15, icon: '🏮', name: 'Paper Lantern' }
    ],
    wildlife: ['🐟', '🕊️', '🦊', '🎋']
  },
  {
    id: 4,
    name: 'Oasis Mirage Sands',
    themeEmoji: '🏜️',
    unlockedAtPoms: 14,
    skyDay: 'linear-gradient(180deg, #0284C7 0%, #BAE6FD 50%, #FDE047 100%)',
    skySunset: 'linear-gradient(180deg, #D97706 0%, #EA580C 50%, #7C2D12 100%)',
    skyNight: 'linear-gradient(180deg, #090A0F 0%, #172554 60%, #1E3A8A 100%)',
    topSoilColor: '#CA8A04',
    sideSoilColor: '#78350F',
    tileGrassColor: '#EAB308',
    ambientSoundLabel: 'Desert Mirage & Palm Rustle',
    defaultDecor: [
      { pos: 0, icon: '🐪', name: 'Caravan Camel' },
      { pos: 5, icon: '🏺', name: 'Ancient Relic' },
      { pos: 10, icon: '🏜️', name: 'Pyramid Horizon' },
      { pos: 15, icon: '💧', name: 'Crystal Spring' }
    ],
    wildlife: ['🦎', '🦅', '🐪', '🦂']
  },
  {
    id: 5,
    name: 'Mystic Luminescent Grove',
    themeEmoji: '🌌',
    unlockedAtPoms: 20,
    skyDay: 'linear-gradient(180deg, #4338CA 0%, #818CF8 50%, #C7D2FE 100%)',
    skySunset: 'linear-gradient(180deg, #4C1D95 0%, #7C3AED 50%, #A855F7 100%)',
    skyNight: 'linear-gradient(180deg, #050510 0%, #0F0A2A 50%, #1E1045 100%)',
    topSoilColor: '#6366F1',
    sideSoilColor: '#312E81',
    tileGrassColor: '#818CF8',
    ambientSoundLabel: 'Ethereal Forest Chimes',
    defaultDecor: [
      { pos: 1, icon: '🍄', name: 'Glowing Mushroom' },
      { pos: 6, icon: '🔮', name: 'Mana Crystal' },
      { pos: 11, icon: '✨', name: 'Wisp Well' },
      { pos: 14, icon: '🌙', name: 'Moonstone' }
    ],
    wildlife: ['🦄', '🦉', '✨', '🦊']
  },
  {
    id: 6,
    name: 'Winter Wonderland Peak',
    themeEmoji: '❄️',
    unlockedAtPoms: 28,
    skyDay: 'linear-gradient(180deg, #38BDF8 0%, #E0F2FE 70%, #FFFFFF 100%)',
    skySunset: 'linear-gradient(180deg, #701A75 0%, #C026D3 50%, #F472B6 100%)',
    skyNight: 'linear-gradient(180deg, #020617 0%, #0369A1 50%, #0284C7 100%)',
    topSoilColor: '#E2E8F0',
    sideSoilColor: '#475569',
    tileGrassColor: '#F8FAFC',
    ambientSoundLabel: 'Arctic Wind & Aurora Glow',
    defaultDecor: [
      { pos: 0, icon: '⛄', name: 'Snowman' },
      { pos: 5, icon: '🏰', name: 'Ice Castle' },
      { pos: 10, icon: '🧊', name: 'Glacier Crystal' },
      { pos: 15, icon: '🎿', name: 'Ski Lodge' }
    ],
    wildlife: ['🐧', '🐻‍❄️', '🐺', '🦌']
  }
];

const BOTANICAL_COLLECTION = [
  { id: 'oak', name: 'Mighty Oak', emoji: '🌳', rarity: 'Common', benefit: '+10% Focus Rooting' },
  { id: 'pine', name: 'Alpine Pine', emoji: '🌲', rarity: 'Common', benefit: '+15% Resilience' },
  { id: 'palm', name: 'Tropical Palm', emoji: '🌴', rarity: 'Uncommon', benefit: '+10% Hydration Flow' },
  { id: 'cherry', name: 'Sakura Blossom', emoji: '🌸', rarity: 'Rare', benefit: '+25% Zen Calm' },
  { id: 'fir', name: 'Golden Fir', emoji: '🎄', rarity: 'Rare', benefit: '+20% Energy Spark' },
  { id: 'maple', name: 'Scarlet Maple', emoji: '🍁', rarity: 'Uncommon', benefit: '+15% Deep Clarity' },
  { id: 'willow', name: 'Mystic Willow', emoji: '🌿', rarity: 'Epic', benefit: '+30% Intuition' },
  { id: 'bamboo', name: 'Zen Bamboo', emoji: '🎋', rarity: 'Uncommon', benefit: '+20% Flexibility' },
  { id: 'crystal', name: 'Crystal Bloom', emoji: '💎', rarity: 'Legendary', benefit: '+50% Flow State' },
  { id: 'sunflower', name: 'Golden Sunflower', emoji: '🌻', rarity: 'Common', benefit: '+10% Optimism' }
];

export default function FocusForestModal({
  isOpen,
  onClose,
  pomodorosCompleted = 0,
  minFocused = 0,
  driftsLogged = 0,
  selectedFocusDuration = 25 * 60,
  timeLeft = 25 * 60,
  isRunning = false,
  timerMode = 'focus'
}) {
  const [activeBiomeId, setActiveBiomeId] = useState(1);
  const [timeOfDay, setTimeOfDay] = useState('day'); // 'day' | 'sunset' | 'night'
  const [selectedBotanical, setSelectedBotanical] = useState(BOTANICAL_COLLECTION[0]);
  const [activeTab, setActiveTab] = useState('island'); // 'island' | 'collection' | 'ecology'
  const [rotationAngle, setRotationAngle] = useState(0); // -45 deg default + interactive rotation
  const [tiltAngle, setTiltAngle] = useState(55);
  const [customPlots, setCustomPlots] = useState({}); // { plotIndex: emoji }
  const [selectedPlotIndex, setSelectedPlotIndex] = useState(null);
  const [lockedNotice, setLockedNotice] = useState('');

  if (!isOpen) return null;

  const currentBiome = BIOMES.find(b => b.id === activeBiomeId) || BIOMES[0];

  // Active pomodoro growth progress
  const currentPomSecs = timerMode === 'focus' ? (selectedFocusDuration - timeLeft) : 0;
  const liveProgressPct = isRunning && timerMode === 'focus'
    ? Math.min(100, Math.max(0, Math.round((currentPomSecs / selectedFocusDuration) * 100)))
    : 0;

  // Live Tree Growth & Wilting Stage Calculation
  const isWilting = driftsLogged > 0;
  let growthStage = {
    emoji: '🌰',
    title: 'Dormant Seed in Soil',
    stageLabel: 'Stage 1: Seed',
    badgeColor: '#166534',
    badgeBg: '#DCFCE7',
    description: 'Germinating roots into the earth... Stay focused to nurture sprout.'
  };

  if (isWilting) {
    growthStage = {
      emoji: '🥀',
      title: 'Tree is Wilting!',
      stageLabel: '⚠️ Distraction Alert',
      badgeColor: '#991B1B',
      badgeBg: '#FEE2E2',
      description: `${driftsLogged} drift(s) logged! Your tree is losing vitality. Refocus to restore healthy green growth!`
    };
  } else if (isRunning && timerMode === 'focus') {
    if (liveProgressPct < 25) {
      growthStage = {
        emoji: '🌰',
        title: 'Germinating Seed',
        stageLabel: 'Stage 1: Seed (0-25%)',
        badgeColor: '#166534',
        badgeBg: '#DCFCE7',
        description: 'Roots are taking hold in the rich soil...'
      };
    } else if (liveProgressPct < 50) {
      growthStage = {
        emoji: '🌱',
        title: 'Sprouting Seedling',
        stageLabel: 'Stage 2: Sprout (25-50%)',
        badgeColor: '#15803D',
        badgeBg: '#DCFCE7',
        description: 'First vibrant green leaves are opening up towards sunlight!'
      };
    } else if (liveProgressPct < 80) {
      growthStage = {
        emoji: '🌿',
        title: 'Growing Sapling',
        stageLabel: 'Stage 3: Sapling (50-80%)',
        badgeColor: '#047857',
        badgeBg: '#D1FAE5',
        description: 'Sturdy trunk and expanding leafy branches taking form!'
      };
    } else {
      growthStage = {
        emoji: '🌳',
        title: 'Flourishing Tree in Bloom',
        stageLabel: 'Stage 4: Blooming (80-100%)',
        badgeColor: '#065F46',
        badgeBg: '#A7F3D0',
        description: 'Full magnificent canopy providing cognitive shade & oxygen!'
      };
    }
  } else if (pomodorosCompleted > 0) {
    growthStage = {
      emoji: '🌳',
      title: 'Healthy Forest Canopy',
      stageLabel: `Level ${Math.floor(pomodorosCompleted / 4) + 1} Architect`,
      badgeColor: '#166534',
      badgeBg: '#DCFCE7',
      description: `${pomodorosCompleted} focus sessions cultivated! Start a new timer to plant your next seed.`
    };
  }

  // Biome calculations
  const totalTiles = 16;
  const biomeOffset = (activeBiomeId - 1) * 16;
  const pomsForThisBiome = Math.max(0, pomodorosCompleted - biomeOffset);
  const reclaimedTiles = Math.min(totalTiles, Math.floor(pomsForThisBiome));

  // Ecology metrics
  const totalTreesPlanted = Math.max(0, pomodorosCompleted);
  const totalOxygenKg = (totalTreesPlanted * 2.4 + (minFocused / 60) * 1.8).toFixed(1);
  const carbonOffsetKg = (totalTreesPlanted * 1.6 + (minFocused / 60) * 0.9).toFixed(1);
  const biodiversityScore = Math.min(100, Math.round(totalTreesPlanted * 6.5 + (BIOMES.filter(b => pomodorosCompleted >= b.unlockedAtPoms).length * 10)));

  // Sky background based on time of day
  const skyBackground = timeOfDay === 'day'
    ? currentBiome.skyDay
    : (timeOfDay === 'sunset' ? currentBiome.skySunset : currentBiome.skyNight);

  const handlePlotClick = (idx) => {
    if (idx < reclaimedTiles) {
      setSelectedPlotIndex(idx);
      // Place selected botanical onto this plot
      setCustomPlots(prev => ({
        ...prev,
        [`${activeBiomeId}-${idx}`]: selectedBotanical.emoji
      }));
    }
  };

  return (
    <div
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        width: '100vw', height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.82)', backdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem', zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative', width: '100%', maxWidth: '780px', maxHeight: '94vh',
          overflowY: 'auto', backgroundColor: '#FFFFFF', borderRadius: '28px',
          padding: '1.75rem', boxShadow: '0 30px 80px -15px rgba(0, 0, 0, 0.45)',
          margin: 'auto', border: '1px solid rgba(255,255,255,0.8)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              padding: '0.65rem', borderRadius: '16px', color: '#FFFFFF', display: 'flex',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.35)'
            }}>
              <Trees size={26} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.45rem', fontWeight: '900', margin: 0, color: '#0F172A', letterSpacing: '-0.02em' }}>
                  3D Focus Forest & Biome Oasis
                </h2>
                <span style={{
                  backgroundColor: '#DCFCE7', color: '#166534', fontSize: '0.72rem',
                  fontWeight: '800', padding: '0.2rem 0.55rem', borderRadius: '999px',
                  border: '1px solid #86EFAC'
                }}>
                  Level {Math.floor(pomodorosCompleted / 4) + 1} Architect
                </span>
              </div>
              <span style={{ fontSize: '0.82rem', color: '#64748B', fontWeight: '600' }}>
                Reclaim 3D isometric terrain, cultivate exotic botanical species, and populate wildlife.
              </span>
            </div>
          </div>
          <button
            type="button"
            style={{
              background: '#F1F5F9', border: 'none', color: '#64748B',
              cursor: 'pointer', padding: '8px', borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* Top Navigation Tabs */}
        <div style={{
          display: 'flex', gap: '0.4rem', backgroundColor: '#F1F5F9',
          padding: '0.35rem', borderRadius: '14px', marginBottom: '1.25rem'
        }}>
          {[
            { id: 'island', label: '🏝️ 3D Terrain Island', icon: Layers },
            { id: 'collection', label: '🌸 Botanical Species', icon: Award },
            { id: 'ecology', label: '📊 Forest Ecology & Metrics', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              style={{
                flex: 1,
                padding: '0.6rem 0.8rem',
                border: 'none',
                borderRadius: '10px',
                backgroundColor: activeTab === tab.id ? '#FFFFFF' : 'transparent',
                color: activeTab === tab.id ? '#0F172A' : '#64748B',
                fontWeight: '800',
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: activeTab === tab.id ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: 3D TERRAIN ISLAND */}
        {activeTab === 'island' && (
          <div>
            {/* Biome Worlds Selector Carousel */}
            <div style={{
              display: 'flex', gap: '0.5rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '0.3rem'
            }}>
              {BIOMES.map((biome) => {
                const isUnlocked = pomodorosCompleted >= biome.unlockedAtPoms;
                const isSelected = biome.id === activeBiomeId;

                return (
                  <button
                    key={biome.id}
                    type="button"
                    style={{
                      flex: 1,
                      minWidth: '135px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      backgroundColor: isSelected ? '#0F172A' : '#F8FAFC',
                      color: isSelected ? '#FFFFFF' : (isUnlocked ? '#334155' : '#94A3B8'),
                      border: isSelected ? '2px solid #0F172A' : '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '0.55rem 0.75rem',
                      cursor: isUnlocked ? 'pointer' : 'not-allowed',
                      fontSize: '0.8rem',
                      fontWeight: '800',
                      transition: 'all 0.2s ease',
                      opacity: isUnlocked ? 1 : 0.65
                    }}
                    onClick={() => {
                      if (isUnlocked) setActiveBiomeId(biome.id);
                    }}
                  >
                    <span style={{ fontSize: '1.15rem' }}>{biome.themeEmoji}</span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{biome.name}</span>
                    {!isUnlocked && <Lock size={13} style={{ marginLeft: 'auto' }} />}
                  </button>
                );
              })}
            </div>

            {/* Growth & Live Countdown Bar / Wilting Alert */}
            <div style={{
              backgroundColor: isWilting ? '#FEF2F2' : '#F0FDF4',
              border: `1.5px solid ${isWilting ? '#FCA5A5' : '#BBF7D0'}`,
              borderRadius: '18px',
              padding: '0.9rem 1.15rem',
              marginBottom: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              boxShadow: isWilting ? '0 0 16px rgba(239, 68, 68, 0.15)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontSize: '1.7rem', lineHeight: 1 }}>{growthStage.emoji}</span>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: '900', color: isWilting ? '#991B1B' : '#166534' }}>
                      {growthStage.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isWilting ? '#B91C1C' : '#15803D', fontWeight: '600' }}>
                      {growthStage.description}
                    </div>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.78rem', fontWeight: '900', color: growthStage.badgeColor,
                  backgroundColor: growthStage.badgeBg, padding: '0.25rem 0.65rem', borderRadius: '8px',
                  border: `1px solid ${isWilting ? '#FCA5A5' : '#86EFAC'}`
                }}>
                  {isRunning && timerMode === 'focus' ? `${liveProgressPct}% Growth` : growthStage.stageLabel}
                </span>
              </div>

              {/* Progress Bar */}
              <div style={{ width: '100%', height: '8px', backgroundColor: isWilting ? '#FEE2E2' : '#DCFCE7', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.max(5, isRunning && timerMode === 'focus' ? liveProgressPct : (reclaimedTiles / totalTiles) * 100)}%`,
                  height: '100%',
                  background: isWilting ? 'linear-gradient(90deg, #EF4444, #B91C1C)' : 'linear-gradient(90deg, #10B981, #059669)',
                  borderRadius: '999px',
                  transition: 'width 0.4s ease'
                }} />
              </div>
            </div>

            {/* 3D ISOMETRIC DISPLAY CANVAS */}
            <div style={{
              position: 'relative',
              width: '100%',
              height: '370px',
              background: skyBackground,
              borderRadius: '24px',
              overflow: 'hidden',
              marginBottom: '1rem',
              boxShadow: 'inset 0 0 50px rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '1200px',
              transition: 'background 0.5s ease'
            }}>
              {/* Floating Atmospheric Particles (Clouds / Petals / Stars) */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
                {timeOfDay === 'night' ? (
                  <div style={{ position: 'absolute', top: '15px', right: '30px', fontSize: '1.6rem', filter: 'drop-shadow(0 0 12px #FEF08A)' }}>
                    🌙
                  </div>
                ) : (
                  <div style={{ position: 'absolute', top: '15px', right: '30px', fontSize: '1.7rem', filter: 'drop-shadow(0 0 15px #FDE047)' }}>
                    {timeOfDay === 'sunset' ? '🌅' : '☀️'}
                  </div>
                )}
                {/* Floating Clouds / Fireflies */}
                <div style={{ position: 'absolute', top: '25%', left: '8%', fontSize: '1.2rem', opacity: 0.7 }}>
                  {timeOfDay === 'night' ? '✨' : '☁️'}
                </div>
                <div style={{ position: 'absolute', top: '18%', right: '18%', fontSize: '1.1rem', opacity: 0.6 }}>
                  {timeOfDay === 'night' ? '⭐' : '☁️'}
                </div>
              </div>

              {/* 3D Isometric Grass Island Platform Container */}
              <div style={{
                position: 'relative',
                zIndex: 2,
                transform: `rotateX(${tiltAngle}deg) rotateZ(${rotationAngle - 45}deg)`,
                transformStyle: 'preserve-3d',
                transition: 'transform 0.4s ease'
              }}>
                {/* 3D Grass Platform with Layered Dirt Cliff Base */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '3px',
                  padding: '8px',
                  backgroundColor: currentBiome.topSoilColor,
                  borderRadius: '14px',
                  boxShadow: `0 32px 0 ${currentBiome.sideSoilColor}, 0 40px 45px rgba(0,0,0,0.65)`,
                  transformStyle: 'preserve-3d',
                  border: '2px solid rgba(255,255,255,0.35)'
                }}>
                  {Array.from({ length: totalTiles }).map((_, idx) => {
                    const isPlanted = idx < reclaimedTiles;
                    const decor = currentBiome.defaultDecor.find(d => d.pos === idx);
                    const customEmoji = customPlots[`${activeBiomeId}-${idx}`];
                    const defaultSpecies = BOTANICAL_COLLECTION[idx % BOTANICAL_COLLECTION.length];
                    const displayedEmoji = isWilting && isPlanted ? '🥀' : (customEmoji || (isPlanted ? defaultSpecies.emoji : (decor ? decor.icon : '🌾')));

                    return (
                      <div
                        key={idx}
                        style={{
                          width: '62px',
                          height: '62px',
                          backgroundColor: isPlanted ? currentBiome.tileGrassColor : 'rgba(0,0,0,0.08)',
                          border: isPlanted ? '1px solid rgba(255,255,255,0.4)' : '1px dashed rgba(255,255,255,0.2)',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          transformStyle: 'preserve-3d',
                          transition: 'all 0.2s ease',
                          cursor: isPlanted ? 'pointer' : 'default',
                          boxShadow: isPlanted ? 'inset 0 0 8px rgba(0,0,0,0.12)' : 'none'
                        }}
                        onClick={() => handlePlotClick(idx)}
                        title={isPlanted ? `Plot #${idx + 1}: Click to customize with ${selectedBotanical.name}` : `Locked Plot #${idx + 1}`}
                      >
                        {/* Grass Texture blades */}
                        <div style={{ position: 'absolute', top: '3px', left: '5px', fontSize: '0.5rem', opacity: 0.4, userSelect: 'none' }}>
                          🌾
                        </div>
                        {isPlanted && (
                          <div style={{ position: 'absolute', bottom: '3px', right: '5px', fontSize: '0.45rem', opacity: 0.45, userSelect: 'none' }}>
                            ☘️
                          </div>
                        )}

                        {/* 3D Standing Tree/Item with realistic drop shadow */}
                        <div style={{
                          transform: `rotateZ(${45 - rotationAngle}deg) rotateX(-${tiltAngle}deg) translateY(-18px)`,
                          filter: 'drop-shadow(6px 14px 8px rgba(0,0,0,0.45))',
                          fontSize: isPlanted ? '2.2rem' : '1.7rem',
                          lineHeight: 1,
                          zIndex: 10,
                          transition: 'transform 0.3s ease',
                          transformStyle: 'preserve-3d'
                        }}>
                          {displayedEmoji}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Inhabitant Wildlife roaming badge */}
              <div style={{
                position: 'absolute', top: '14px', left: '16px', zIndex: 10,
                backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)',
                color: '#FFFFFF', padding: '0.35rem 0.75rem', borderRadius: '999px',
                fontSize: '0.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}>
                <span>Wildlife:</span>
                {currentBiome.wildlife.map((w, i) => (
                  <span key={i} style={{ fontSize: '0.95rem' }}>{w}</span>
                ))}
              </div>

              {/* Bottom Interactive Controls (Lighting & 3D Rotate) */}
              <div style={{
                position: 'absolute', bottom: '12px', left: '16px', right: '16px', zIndex: 10,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                {/* Lighting Toggle */}
                <div style={{
                  display: 'flex', gap: '0.25rem', backgroundColor: 'rgba(15, 23, 42, 0.82)',
                  backdropFilter: 'blur(8px)', padding: '0.25rem', borderRadius: '12px'
                }}>
                  {[
                    { id: 'day', icon: Sun, label: 'Day' },
                    { id: 'sunset', icon: Sunset, label: 'Sunset' },
                    { id: 'night', icon: Moon, label: 'Night' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      style={{
                        backgroundColor: timeOfDay === mode.id ? '#10B981' : 'transparent',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.35rem 0.6rem',
                        fontSize: '0.72rem',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem'
                      }}
                      onClick={() => setTimeOfDay(mode.id)}
                    >
                      <mode.icon size={13} />
                      <span>{mode.label}</span>
                    </button>
                  ))}
                </div>

                {/* 3D Angle Rotate Buttons */}
                <div style={{
                  display: 'flex', gap: '0.3rem', backgroundColor: 'rgba(15, 23, 42, 0.82)',
                  backdropFilter: 'blur(8px)', padding: '0.25rem', borderRadius: '12px'
                }}>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent', color: '#FFFFFF', border: 'none',
                      borderRadius: '8px', padding: '0.35rem 0.65rem', fontSize: '0.72rem',
                      fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem'
                    }}
                    onClick={() => setRotationAngle(r => r - 45)}
                  >
                    ↺ Rotate Left
                  </button>
                  <button
                    type="button"
                    style={{
                      backgroundColor: 'transparent', color: '#FFFFFF', border: 'none',
                      borderRadius: '8px', padding: '0.35rem 0.65rem', fontSize: '0.72rem',
                      fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem'
                    }}
                    onClick={() => setRotationAngle(r => r + 45)}
                  >
                    ↻ Rotate Right
                  </button>
                </div>
              </div>
            </div>

            {/* Botanical Palette / Custom Plant Selector */}
            <div style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  CHOOSE ACTIVE BOTANICAL SEED (TAP ANY RECLAIMED PLOT TO PLANT)
                </label>
                <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#059669' }}>
                  Active: {selectedBotanical.emoji} {selectedBotanical.name}
                </span>
              </div>

              {lockedNotice && (
                <div style={{
                  backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B',
                  borderRadius: '8px', padding: '0.4rem 0.75rem', fontSize: '0.75rem', fontWeight: '800',
                  marginBottom: '0.6rem', textAlign: 'center'
                }}>
                  {lockedNotice}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', marginBottom: '0.9rem' }}>
                {BOTANICAL_COLLECTION.map((b, idx) => {
                  const requiredPoms = idx * 2;
                  const isUnlocked = pomodorosCompleted >= requiredPoms;
                  const isSelected = selectedBotanical.id === b.id;

                  return (
                    <button
                      key={b.id}
                      type="button"
                      style={{
                        backgroundColor: isSelected ? '#DCFCE7' : (isUnlocked ? '#FFFFFF' : '#F1F5F9'),
                        border: isSelected ? '2px solid #10B981' : (isUnlocked ? '1px solid #CBD5E1' : '1px dashed #CBD5E1'),
                        borderRadius: '10px',
                        padding: '0.45rem 0.3rem',
                        cursor: isUnlocked ? 'pointer' : 'not-allowed',
                        opacity: isUnlocked ? 1 : 0.5,
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.2rem',
                        transition: 'all 0.15s ease'
                      }}
                      onClick={() => {
                        if (!isUnlocked) {
                          setLockedNotice(`🔒 ${b.name} requires ${requiredPoms} completed Pomodoros (You have ${pomodorosCompleted})`);
                          setTimeout(() => setLockedNotice(''), 3500);
                          return;
                        }
                        setSelectedBotanical(b);
                      }}
                    >
                      {!isUnlocked && (
                        <div style={{ position: 'absolute', top: '3px', right: '4px', fontSize: '0.6rem' }}>
                          🔒
                        </div>
                      )}
                      <span style={{ fontSize: '1.4rem', filter: isUnlocked ? 'none' : 'grayscale(70%)' }}>
                        {b.emoji}
                      </span>
                      <span style={{
                        fontSize: '0.68rem', fontWeight: '800',
                        color: isUnlocked ? '#334155' : '#94A3B8',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%'
                      }}>
                        {b.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                style={{
                  width: '100%',
                  background: isWilting ? 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '14px',
                  padding: '0.85rem',
                  fontWeight: '800',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: isWilting ? '0 4px 14px rgba(239, 68, 68, 0.3)' : '0 4px 14px rgba(16, 185, 129, 0.3)'
                }}
                onClick={onClose}
              >
                <Sprout size={18} /> {isWilting ? 'Refocus & Revive Tree' : 'Resume Focus Session & Grow Island'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: BOTANICAL SPECIES COLLECTION */}
        {activeTab === 'collection' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {BOTANICAL_COLLECTION.map((item, idx) => {
                const isUnlocked = pomodorosCompleted >= (idx * 2);

                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: isUnlocked ? '#F0FDF4' : '#F8FAFC',
                      border: isUnlocked ? '1px solid #BBF7D0' : '1px solid #E2E8F0',
                      borderRadius: '16px',
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      opacity: isUnlocked ? 1 : 0.65
                    }}
                  >
                    <div style={{
                      fontSize: '2.4rem',
                      backgroundColor: '#FFFFFF',
                      width: '54px', height: '54px',
                      borderRadius: '14px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      border: '1px solid #E2E8F0'
                    }}>
                      {item.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800', color: '#0F172A' }}>
                          {item.name}
                        </h4>
                        <span style={{
                          fontSize: '0.68rem', fontWeight: '900',
                          backgroundColor: item.rarity === 'Legendary' ? '#FEF08A' : (item.rarity === 'Epic' ? '#E9D5FF' : (item.rarity === 'Rare' ? '#DBEAFE' : '#E2E8F0')),
                          color: item.rarity === 'Legendary' ? '#854D0E' : (item.rarity === 'Epic' ? '#6B21A8' : (item.rarity === 'Rare' ? '#1E40AF' : '#475569')),
                          padding: '0.15rem 0.45rem', borderRadius: '6px'
                        }}>
                          {item.rarity}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#059669', marginTop: '2px' }}>
                        {item.benefit}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '2px' }}>
                        {isUnlocked ? '✅ Unlocked & Plantable' : `🔒 Unlocks at ${idx * 2} Pomodoros`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: FOREST ECOLOGY & METRICS */}
        {activeTab === 'ecology' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '16px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#166534' }}>{totalTreesPlanted}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#15803D' }}>Total Trees Planted</div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '4px' }}>Across all 6 biomes</div>
              </div>
              <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '16px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#1E40AF' }}>{totalOxygenKg} kg</div>
                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#2563EB' }}>Oxygen Produced</div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '4px' }}>Cognitive focus yield</div>
              </div>
              <div style={{ backgroundColor: '#FAF5FF', border: '1px solid #E9D5FF', borderRadius: '16px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#6B21A8' }}>{carbonOffsetKg} kg</div>
                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#9333EA' }}>Mental Waste Filtered</div>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '4px' }}>Distraction absorption</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '16px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#0F172A' }}>
                  Biodiversity & Ecosystem Equilibrium Index
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '900', color: '#10B981' }}>
                  {biodiversityScore} / 100
                </span>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{
                  width: `${biodiversityScore}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #10B981 0%, #3B82F6 100%)',
                  borderRadius: '999px'
                }} />
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.75rem', lineHeight: '1.4' }}>
                Cultivating diverse plant species across all six biomes enriches your psychological ecosystem, shielding your focus sessions against procrastination and mental fatigue.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
