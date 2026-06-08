import React, { useEffect, useRef, useState } from 'react';
import { Season } from '../types';
import { Compass, Sparkles, Navigation, User, ArrowRightLeft } from 'lucide-react';
import { playSelect } from '../utils/audio';

interface VillageMapProps {
  activeSeason: Season;
  activeTab: 'FARM' | 'ANIMALS' | 'TOWN' | 'HOUSE' | 'SHOP' | 'FESTIVAL';
  onLocationReached: (tab: 'FARM' | 'ANIMALS' | 'TOWN' | 'HOUSE' | 'SHOP' | 'FESTIVAL') => void;
}

// Coordinate mappings (percentages in 0-100 scale on the map)
export interface MapLocation {
  id: 'HOUSE' | 'FARM' | 'TOWN' | 'ANIMALS' | 'SHOP' | 'FESTIVAL';
  name: string;
  emoji: string;
  desc: string;
  x: number; // percentage X
  y: number; // percentage Y
  color: string;
}

export const MAP_LOCATIONS: MapLocation[] = [
  {
    id: 'HOUSE',
    name: '마이 홈 (우리 집)',
    emoji: '🏠',
    desc: '나만의 가구와 인형으로 예쁘게 방 꾸미기',
    x: 18,
    y: 25,
    color: 'from-amber-700 to-yellow-900',
  },
  {
    id: 'FESTIVAL',
    name: '마을 한마당 축제',
    emoji: '🎈',
    desc: '계절별 재미 가득 미니게임 축제 즐기기',
    x: 50,
    y: 20,
    color: 'from-slate-600 to-zinc-800',
  },
  {
    id: 'FARM',
    name: '달콤 농장 (경작지)',
    emoji: '🌾',
    desc: '땅을 일구고 신선하고 맛있는 작물 키우기',
    x: 82,
    y: 25,
    color: 'from-green-650 to-emerald-800',
  },
  {
    id: 'SHOP',
    name: '해피 상점 (잡화점)',
    emoji: '🛒',
    desc: '귀여운 동물과 계절 씨앗, 감성 가구 구매하기',
    x: 18,
    y: 75,
    color: 'from-amber-600 to-yellow-750',
  },
  {
    id: 'TOWN',
    name: '코코 마을회관',
    emoji: '🏛️',
    desc: '친절한 이웃 주민들과 대화하고 퀘스트 해결하기',
    x: 50,
    y: 52,
    color: 'from-blue-600 to-slate-700',
  },
  {
    id: 'ANIMALS',
    name: '꼬꼬 목장 (방목장)',
    emoji: 'Pen', // Special rendering
    desc: '사랑스러운 아기 동물들을 돌보고 쓰다듬기',
    x: 82,
    y: 75,
    color: 'from-emerald-700 to-teal-850',
  },
];

const SKINS = [
  { id: 'farmer', emoji: '🧑‍🌾', name: '꼬마 초보 농부' },
  { id: 'shepherd', emoji: '🤠', name: '모험가 양치기' },
  { id: 'veterinary', emoji: '🧑‍⚕️', name: '다정한 수의사' },
  { id: 'agrologist', emoji: '🧑‍🔬', name: '눈부신 꽃나라 박사' },
  { id: 'lumberjack', emoji: '🪓', name: '용감한 나무꾼' },
];

const renderLocationBuilding = (id: string, isActive: boolean) => {
  switch (id) {
    case 'HOUSE':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <rect x="14" y="26" width="36" height="24" rx="3" fill="#D7CCC8" stroke="#3E2723" strokeWidth="2.5" />
          <path d="M 18,34 H 24 M 40,34 H 46 M 22,44 H 34" stroke="#A1887F" strokeWidth="1.5" />
          <rect x="27" y="34" width="10" height="16" fill="#5D4037" stroke="#3E2723" strokeWidth="2" />
          <circle cx="34" cy="42" r="1.2" fill="#FFD54F" />
          <rect x="18" y="32" width="7" height="7" rx="1" fill="#FFF59D" stroke="#3E2723" strokeWidth="1.8" />
          <polygon points="10,26 32,8 54,26" fill="#8D6E63" stroke="#3E2723" strokeWidth="2.5" />
          <rect x="42" y="12" width="6" height="10" fill="#78909C" stroke="#37474F" strokeWidth="2" />
          <path d="M 45,10 C 45,6 43,8 44,4" stroke="#B0BEC5" strokeWidth="1.8" strokeLinecap="round" fill="none" className="animate-pulse" />
        </svg>
      );
    case 'FESTIVAL':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <polygon points="12,32 32,14 52,32" fill="#9E2A2B" stroke="#3A0E10" strokeWidth="2.5" />
          <rect x="15" y="32" width="34" height="20" fill="#BE3E40" stroke="#3A0E10" strokeWidth="2.5" />
          <rect x="25" y="38" width="14" height="14" fill="#6D4C41" stroke="#3A0E10" strokeWidth="2" />
          <line x1="25" y1="38" x2="39" y2="52" stroke="#3A0E10" strokeWidth="2" />
          <line x1="39" y1="38" x2="25" y2="52" stroke="#3A0E10" strokeWidth="2" />
          <rect x="44" y="22" width="10" height="30" rx="1" fill="#90A4AE" stroke="#37474F" strokeWidth="2" />
          <line x1="44" y1="28" x2="54" y2="28" stroke="#37474F" strokeWidth="1.5" />
          <line x1="44" y1="36" x2="54" y2="36" stroke="#37474F" strokeWidth="1.5" />
          <line x1="44" y1="44" x2="54" y2="44" stroke="#37474F" strokeWidth="1.5" />
          <polygon points="42,22 49,14 56,22" fill="#37474F" stroke="#263238" strokeWidth="2" />
        </svg>
      );
    case 'FARM':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <polygon points="12,48 52,48 44,24 20,24" fill="#6D4C41" stroke="#3E2723" strokeWidth="2.5" />
          <line x1="24" y1="24" x2="20" y2="48" stroke="#3E2723" strokeWidth="2" />
          <line x1="32" y1="24" x2="32" y2="48" stroke="#3E2723" strokeWidth="2" />
          <line x1="40" y1="24" x2="44" y2="48" stroke="#3E2723" strokeWidth="2" />
          <path d="M 22,36 C 24,30 25,30 25,36" stroke="#4CAF50" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 32,32 C 34,26 35,26 35,32" stroke="#388E3C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 42,36 C 40,30 39,30 39,36" stroke="#4CAF50" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="34" cy="28" r="2" fill="#FF7043" />
          <line x1="50" y1="14" x2="50" y2="48" stroke="#455A64" strokeWidth="2" />
          <circle cx="50" cy="20" r="6" fill="none" stroke="#78909C" strokeWidth="1.8" />
        </svg>
      );
    case 'SHOP':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <rect x="14" y="24" width="36" height="28" rx="2" fill="#ECEFF1" stroke="#37474F" strokeWidth="2.5" />
          <rect x="12" y="20" width="40" height="6" fill="#78909C" stroke="#37474F" strokeWidth="2" />
          <rect x="18" y="32" width="12" height="10" fill="#FFF8E1" stroke="#37474F" strokeWidth="1.8" />
          <line x1="24" y1="32" x2="24" y2="42" stroke="#FFD54F" strokeWidth="1" />
          <rect x="34" y="32" width="10" height="20" fill="#5D4037" stroke="#3E2723" strokeWidth="2" />
          <path d="M 17,48 Q 20,44 23,48 Z" fill="#D7CCC8" stroke="#3E2723" strokeWidth="1.8" />
          <path d="M 22,49 Q 25,45 28,49 Z" fill="#CFD8DC" stroke="#37474F" strokeWidth="1.8" />
        </svg>
      );
    case 'TOWN':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <rect x="14" y="26" width="36" height="26" rx="2" fill="#CFD8DC" stroke="#37474F" strokeWidth="2.5" />
          <polygon points="10,26 32,10 54,26" fill="#455A64" stroke="#263238" strokeWidth="2.5" />
          <rect x="20" y="26" width="4" height="26" fill="#ECEFF1" stroke="#37474F" strokeWidth="1.8" />
          <rect x="40" y="26" width="4" height="26" fill="#ECEFF1" stroke="#37474F" strokeWidth="1.8" />
          <rect x="28" y="34" width="8" height="18" fill="#5D4037" stroke="#3E2723" strokeWidth="2" />
          <line x1="48" y1="8" x2="48" y2="35" stroke="#37474F" strokeWidth="1.8" />
          <polygon points="48,8 58,12 48,16" fill="#1E88E5" stroke="#0D47A1" strokeWidth="1" />
        </svg>
      );
    case 'ANIMALS':
      return (
        <svg className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow-sm transition-transform duration-300 hover:scale-105" viewBox="0 0 64 64">
          <ellipse cx="32" cy="54" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <rect x="12" y="32" width="22" height="20" fill="#D32F2F" stroke="#5D0000" strokeWidth="2.5" />
          <polygon points="10,32 23,18 36,32" fill="#B71C1C" stroke="#5D0000" strokeWidth="2.5" />
          <rect x="18" y="42" width="10" height="10" fill="#4E342E" stroke="#5D0000" strokeWidth="1.8" />
          <line x1="18" y1="42" x2="28" y2="52" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="28" y1="42" x2="18" y2="52" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="34" y1="38" x2="54" y2="38" stroke="#8D6E63" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="34" y1="46" x2="54" y2="46" stroke="#8D6E63" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="36" y="32" width="2.5" height="20" fill="#5D4037" stroke="#3E2723" strokeWidth="1" />
          <rect x="44" y="32" width="2.5" height="20" fill="#5D4037" stroke="#3E2723" strokeWidth="1" />
          <rect x="52" y="32" width="2.5" height="20" fill="#5D4037" stroke="#3E2723" strokeWidth="1" />
        </svg>
      );
    default:
      return null;
  }
};

export const VillageMap: React.FC<VillageMapProps> = ({
  activeSeason,
  activeTab,
  onLocationReached,
}) => {
  // Local coordinate of the walking character (starts in the center Town square)
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 52 });
  const [isWalking, setIsWalking] = useState(false);
  const [selectedSkinIdx, setSelectedSkinIdx] = useState(0);
  const [movementHint, setMovementHint] = useState<string>('지도 위를 클릭하거나 화살표(WASD) 키를 눌러 걸어보세요!');
  const mapRef = useRef<HTMLDivElement>(null);

  // Synchronize player position when the tab is changed externally via button/menu
  useEffect(() => {
    const targetLoc = MAP_LOCATIONS.find(loc => loc.id === activeTab);
    if (targetLoc) {
      setIsWalking(true);
      setPlayerPos({ x: targetLoc.x, y: targetLoc.y });
      const timer = setTimeout(() => {
        setIsWalking(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  // Support click-to-move on the map
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    setIsWalking(true);
    // Bind coordinates to map limits safely
    const targetX = Math.max(5, Math.min(95, clickX));
    const targetY = Math.max(5, Math.min(95, clickY));

    setPlayerPos({ x: targetX, y: targetY });

    // Find if the clicked coordinate is close to any location to activate it
    let reachedAny = false;
    MAP_LOCATIONS.forEach(loc => {
      const dist = Math.sqrt(Math.pow(loc.x - targetX, 2) + Math.pow(loc.y - targetY, 2));
      if (dist < 12) {
        reachedAny = true;
        setTimeout(() => {
          onLocationReached(loc.id);
          setMovementHint(`✨ [${loc.name}]에 안전하게 도달하였습니다!`);
          playSelect();
        }, 600);
      }
    });

    if (!reachedAny) {
      setMovementHint('👣 길을 따라 가뿐하게 걷고 있습니다.');
    }

    setTimeout(() => {
      setIsWalking(false);
    }, 700);
  };

  // Support Keyboard navigation WASD & Arrow keys when map receives focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow WASD and Arrow controls
      let dx = 0;
      let dy = 0;
      const step = 2.5;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        dy = -step;
        e.preventDefault();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        dy = step;
        e.preventDefault();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        dx = -step;
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        dx = step;
        e.preventDefault();
      }

      if (dx !== 0 || dy !== 0) {
        setPlayerPos(prev => {
          const nextX = Math.max(4, Math.min(96, prev.x + dx));
          const nextY = Math.max(4, Math.min(96, prev.y + dy));

          // Real-time location proximity check
          MAP_LOCATIONS.forEach(loc => {
            const dist = Math.sqrt(Math.pow(loc.x - nextX, 2) + Math.pow(loc.y - nextY, 2));
            if (dist < 6) {
              onLocationReached(loc.id);
            }
          });

          return { x: nextX, y: nextY };
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onLocationReached]);

  // Visual decorations according to active season
  const getSeasonStyle = () => {
    switch (activeSeason) {
      case 'SPRING':
        return {
          bg: 'bg-emerald-50/70 border-emerald-200',
          pathColor: '#ECCBC4', // soft pink road
          grassColor: 'rgba(244, 143, 177, 0.15)',
          decors: ['🌸', '🌷', '🌿', '🌸'],
        };
      case 'SUMMER':
        return {
          bg: 'bg-amber-50/60 border-yellow-200',
          pathColor: '#D7CCC8', // sandy yellow road
          grassColor: 'rgba(129, 199, 132, 0.15)',
          decors: ['🌻', '🍀', '🌻', '🍃'],
        };
      case 'AUTUMN':
        return {
          bg: 'bg-orange-50/50 border-orange-200',
          pathColor: '#D1B48C', // wooden autumn road
          grassColor: 'rgba(255, 183, 77, 0.15)',
          decors: ['🍁', '🍄', '🪵', '🎃'],
        };
      case 'WINTER':
        return {
          bg: 'bg-blue-50/50 border-blue-200',
          pathColor: '#CFD8DC', // frozen slate road
          grassColor: 'rgba(128, 222, 234, 0.15)',
          decors: ['⛄', '❄️', '🌲', '❄️'],
        };
    }
  };

  const style = getSeasonStyle();
  const currentSkin = SKINS[selectedSkinIdx];

  // Helper to trigger automated travel walking on click
  const travelTo = (locId: 'HOUSE' | 'FARM' | 'TOWN' | 'ANIMALS' | 'SHOP' | 'FESTIVAL') => {
    const loc = MAP_LOCATIONS.find(l => l.id === locId);
    if (loc) {
      playSelect();
      setIsWalking(true);
      setPlayerPos({ x: loc.x, y: loc.y });
      setTimeout(() => {
        onLocationReached(locId);
        setIsWalking(false);
        setMovementHint(`🚩 순간 전송으로 [${loc.name}]에 도달했습니다!`);
      }, 700);
    }
  };

  return (
    <div
      id="village-interactive-map"
      className="backdrop-blur-xl bg-white/45 border-2 border-white/70 p-5 rounded-[2.5rem] shadow-2xl flex flex-col gap-4 relative overflow-hidden"
    >
      {/* Visual Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/40 pb-3">
        <div>
          <h3 className="text-sm font-black text-emerald-800 flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600 animate-spin" style={{ animationDuration: '10s' }} />
            <span>실시간 영농단지 지리정보망 (Geographic Farm Map)</span>
          </h3>
          <p className="text-[10px] text-zinc-500 font-bold mt-0.5">
            이동하고 싶은 목적지를 클릭하거나 지도를 클릭하여 걸어보세요. {movementHint}
          </p>
        </div>

        {/* Skin Picker Bar */}
        <div className="flex items-center gap-1.5 bg-white/60 p-1 rounded-full border border-white/80 self-end sm:self-auto">
          <span className="text-[9px] font-black text-emerald-800 uppercase px-2">캐릭터 스킨:</span>
          {SKINS.map((sk, idx) => (
            <button
              key={sk.id}
              onClick={() => { setSelectedSkinIdx(idx); playSelect(); }}
              className={`w-7 h-7 flex items-center justify-center rounded-full text-base transition-all ${
                selectedSkinIdx === idx
                  ? 'bg-emerald-500 text-white scale-110 shadow'
                  : 'hover:bg-white/90 bg-white/20'
              }`}
              title={sk.name}
            >
              {sk.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Real 2D Diorama Map Container */}
      <div
        ref={mapRef}
        onClick={handleMapClick}
        className={`relative w-full h-[250px] sm:h-[320px] rounded-3xl border-4 ${style.bg} overflow-hidden cursor-crosshair shadow-inner transition-all duration-700`}
        style={{
          boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.04)',
        }}
      >
        {/* SVG Roads network in the background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Main roads layout: star layout meeting at center square (50, 52) */}
          {/* House (18, 25) <-> Town (50, 52) */}
          <line x1="18%" y1="25%" x2="50%" y2="52%" stroke={style.pathColor} strokeWidth="12" strokeLinecap="round" strokeDasharray="3,3" opacity="0.8" />
          <line x1="18%" y1="25%" x2="50%" y2="52%" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />

          {/* Festival (50, 20) <-> Town (50, 52) */}
          <line x1="50%" y1="20%" x2="50%" y2="52%" stroke={style.pathColor} strokeWidth="12" strokeLinecap="round" strokeDasharray="3,3" opacity="0.8" />
          <line x1="50%" y1="20%" x2="50%" y2="52%" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />

          {/* Garden (82, 25) <-> Town (50, 52) */}
          <line x1="82%" y1="25%" x2="50%" y2="52%" stroke={style.pathColor} strokeWidth="12" strokeLinecap="round" strokeDasharray="3,3" opacity="0.8" />
          <line x1="82%" y1="25%" x2="50%" y2="52%" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />

          {/* Store (18, 75) <-> Town (50, 52) */}
          <line x1="18%" y1="75%" x2="50%" y2="52%" stroke={style.pathColor} strokeWidth="12" strokeLinecap="round" strokeDasharray="3,3" opacity="0.8" />
          <line x1="18%" y1="75%" x2="50%" y2="52%" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />

          {/* Ranch (82, 75) <-> Town (50, 52) */}
          <line x1="82%" y1="75%" x2="50%" y2="52%" stroke={style.pathColor} strokeWidth="12" strokeLinecap="round" strokeDasharray="3,3" opacity="0.8" />
          <line x1="82%" y1="75%" x2="50%" y2="52%" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round" />
        </svg>

        {/* Ambient trees & floral elements randomly scattered in background */}
        <div className="absolute top-1/4 left-1/3 text-lg opacity-40 pointer-events-none">{style.decors[0]}</div>
        <div className="absolute bottom-1/4 right-1/4 text-lg opacity-40 pointer-events-none">{style.decors[1]}</div>
        <div className="absolute top-1/3 right-1/3 text-lg opacity-40 pointer-events-none">{style.decors[2]}</div>
        <div className="absolute bottom-1/3 left-1/4 text-lg opacity-40 pointer-events-none">{style.decors[3]}</div>

        {/* Render Locations */}
        {MAP_LOCATIONS.map(loc => {
          const isActive = activeTab === loc.id;
          return (
            <div
              key={loc.id}
              onClick={(e) => {
                e.stopPropagation(); // prevent map click triggers
                travelTo(loc.id);
              }}
              style={{
                left: `${loc.x}%`,
                top: `${loc.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute flex flex-col items-center group cursor-pointer transition-all ${
                isActive ? 'scale-110 z-20' : 'hover:scale-105 z-10'
              }`}
            >
              {/* Special Custom Rendering - realistic SVG building illustration */}
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center transition-all relative ${
                  isActive
                    ? 'scale-110 z-20 drop-shadow-lg'
                    : 'opacity-90 hover:opacity-100 hover:scale-105'
                }`}
              >
                {renderLocationBuilding(loc.id, isActive)}

                {/* Arrived Glow check */}
                {isActive && (
                  <span className="absolute top-1 right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500 border border-white"></span>
                  </span>
                )}
              </div>

              {/* Title Plate */}
              <div
                className={`mt-1.5 px-2 py-0.5 rounded-md text-[9px] font-black border tracking-tighter whitespace-nowrap shadow-xs transition-all ${
                  isActive
                    ? 'bg-zinc-900 border-zinc-950 text-white'
                    : 'bg-white/95 border-zinc-200 text-zinc-700 group-hover:bg-zinc-900 group-hover:text-white group-hover:border-zinc-950'
                }`}
              >
                {loc.name}
              </div>
            </div>
          );
        })}

        {/* Smooth Player character layer */}
        <div
          id="player-avatar"
          style={{
            left: `${playerPos.x}%`,
            top: `${playerPos.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          className={`absolute flex flex-col items-center pointer-events-none transition-all duration-500 ease-out z-30`}
        >
          {/* Action indicator bubble */}
          <div className="bg-zinc-900/90 text-white border border-zinc-800 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full mb-1 flex items-center gap-1 shadow-md whitespace-nowrap">
            <Sparkles className="w-2 h-2 text-yellow-400 animate-spin" />
            <span>{isWalking ? '총총 걷는 중...' : '도착함!'}</span>
          </div>

          <div className="relative">
            {/* Visual ripple underneath player */}
            <div className={`absolute -inset-2.5 bg-emerald-400/20 rounded-full animate-ping pointer-events-none ${isWalking ? 'block' : 'hidden'}`} />
            
            {/* Large Character Avatar */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white/95 rounded-full border-2 border-emerald-400 shadow-lg flex items-center justify-center text-xl sm:text-2xl animate-bounce">
              {currentSkin.emoji}
            </div>
          </div>
        </div>
      </div>

      {/* Fast travel navigation grid bar */}
      <div className="bg-white/40 p-2.5 rounded-2xl border border-white/60 flex flex-wrap gap-2 items-center justify-between text-[11px] font-extrabold text-zinc-600">
        <span className="flex items-center gap-1 shrink-0">
          <Navigation className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
          <span>신속 순간 이동 🚪:</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {MAP_LOCATIONS.map(loc => (
            <button
              key={loc.id}
              onClick={() => travelTo(loc.id)}
              className={`px-3 py-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                activeTab === loc.id
                  ? 'bg-zinc-900 border-zinc-950 text-white shadow-md'
                  : 'bg-white hover:bg-zinc-50 border-zinc-200 hover:border-emerald-300 text-zinc-700 font-extrabold'
              }`}
            >
              🎯 {loc.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
