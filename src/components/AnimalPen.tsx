import React, { useState, useEffect, useRef } from 'react';
import { AnimalInstance, ANIMALS } from '../types';
import { Heart, HelpCircle, Sparkles, AlertCircle, ShoppingBag, Droplet, Store } from 'lucide-react';
import { playPet, playSelect, playHarvest } from '../utils/audio';

interface AnimalPenProps {
  animals: AnimalInstance[];
  hayCount: number;
  onFeedAnimal: (id: string) => void;
  onPetAnimal: (id: string) => void;
  onCollectProduct: (id: string) => void;
}

interface AnimalState {
  x: number; // percentage width 10 - 85
  y: number; // percentage height 15 - 85
  targetX: number;
  targetY: number;
  isFacingLeft: boolean;
  isMoving: boolean;
}

export const AnimalPen: React.FC<AnimalPenProps> = ({
  animals,
  hayCount,
  onFeedAnimal,
  onPetAnimal,
  onCollectProduct,
}) => {
  // Store positions of animals
  const [positions, setPositions] = useState<Record<string, AnimalState>>({});
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [showHeart, setShowHeart] = useState<Record<string, boolean>>({});
  const pastureRef = useRef<HTMLDivElement>(null);

  // Initialize and clean up animal coordinates on prop change
  useEffect(() => {
    setPositions(prev => {
      const next = { ...prev };
      let updated = false;

      animals.forEach(ani => {
        if (!next[ani.id]) {
          // Assign random starting coordinate in pasture
          const startX = 15 + Math.random() * 65;
          const startY = 20 + Math.random() * 60;
          next[ani.id] = {
            x: startX,
            y: startY,
            targetX: startX,
            targetY: startY,
            isFacingLeft: Math.random() > 0.5,
            isMoving: false,
          };
          updated = true;
        }
      });

      // Remove coordinates of gone animals
      Object.keys(next).forEach(id => {
        if (!animals.some(a => a.id === id)) {
          delete next[id];
          updated = true;
        }
      });

      return updated ? next : prev;
    });
  }, [animals]);

  // Periodic random target walking generator
  useEffect(() => {
    const walkTimer = setInterval(() => {
      setPositions(prev => {
        const next = { ...prev };
        let modified = false;

        animals.forEach(ani => {
          if (next[ani.id] && Math.random() < 0.4) {
            // Pick a new target coordinate
            const newTargetX = 10 + Math.random() * 75;
            const newTargetY = 15 + Math.random() * 70;
            const isFacingLeft = newTargetX < next[ani.id].x;

            next[ani.id] = {
              ...next[ani.id],
              targetX: newTargetX,
              targetY: newTargetY,
              isFacingLeft,
              isMoving: true,
            };
            modified = true;
          }
        });

        return modified ? next : prev;
      });
    }, 2800);

    return () => clearInterval(walkTimer);
  }, [animals]);

  // Frame tick to move animals smoothly toward their target positions
  useEffect(() => {
    const tickTimer = setInterval(() => {
      setPositions(prev => {
        const next = { ...prev };
        let modified = false;

        animals.forEach(ani => {
          const state = next[ani.id];
          if (state && state.isMoving) {
            const dx = state.targetX - state.x;
            const dy = state.targetY - state.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 0.8) {
              // Reached target
              next[ani.id] = {
                ...state,
                x: state.targetX,
                y: state.targetY,
                isMoving: false,
              };
              modified = true;
            } else {
              // Move a small fraction closer
              const speed = 0.5; // slow farm drift speed
              next[ani.id] = {
                ...state,
                x: state.x + (dx / dist) * speed,
                y: state.y + (dy / dist) * speed,
              };
              modified = true;
            }
          }
        });

        return modified ? next : prev;
      });
    }, 45); // ~22fps smooth translation

    return () => clearInterval(tickTimer);
  }, [animals]);

  // Petting handler with delightful feedback
  const handlePet = (id: string) => {
    onPetAnimal(id);
    playPet();
    setShowHeart(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setShowHeart(prev => ({ ...prev, [id]: false }));
    }, 1200);
  };

  const drawAnimalSVG = (type: string, isMoving: boolean) => {
    const animationClass = isMoving ? 'animate-bounce' : 'animate-pulse';
    const duration = isMoving ? '0.4s' : '3s';

    if (type === 'DUCK') {
      return (
        <div className={animationClass} style={{ animationDuration: duration }}>
          <svg className="w-16 h-16 filter drop-shadow-md" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="duckBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#fff9c4" />
                <stop offset="100%" stopColor="#fdd835" />
              </linearGradient>
              <radialGradient id="duckHead" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#fbc02d" />
              </radialGradient>
              <radialGradient id="duckWing" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fff59d" />
                <stop offset="80%" stopColor="#fbc02d" />
                <stop offset="100%" stopColor="#f57f17" />
              </radialGradient>
            </defs>
            {/* Ground Shadow */}
            <ellipse cx="32" cy="56" rx="15" ry="3.8" fill="rgba(20,83,45,0.22)" />
            {/* Webbed orange feet */}
            <line x1="26" y1="44" x2="24" y2="55" stroke="#fb8c00" strokeWidth="3" strokeLinecap="round" />
            <line x1="38" y1="44" x2="40" y2="55" stroke="#fb8c00" strokeWidth="3" strokeLinecap="round" />
            {/* Duck plush body */}
            <path d="M 16,34 C 16,21 40,21 44,34 C 44,44 16,44 16,34 Z" fill="url(#duckBody)" stroke="#fbc02d" strokeWidth="1" />
            {/* Neck and round head */}
            <path d="M 36,34 L 43,21 L 45,15 C 45,15 41,10 39,16 L 32,29 Z" fill="url(#duckBody)" />
            <circle cx="43" cy="15" r="7" fill="url(#duckHead)" stroke="#fbc02d" strokeWidth="0.8" />
            {/* Flat orange bill */}
            <path d="M 47,13 C 50,13 54,14 55,16 C 55,18 48,18 47,18 Z" fill="#fb8c00" stroke="#f57c00" strokeWidth="0.5" />
            {/* Cute glossy eye */}
            <circle cx="42.5" cy="14" r="1.5" fill="#212121" />
            <circle cx="43.2" cy="13.2" r="0.5" fill="#ffffff" />
            {/* Duck Wing */}
            <path d="M 22,32 C 17,29 32,25 34,32 C 34,36 24,38 22,32 Z" fill="url(#duckWing)" stroke="#f57c00" strokeWidth="0.8" />
          </svg>
        </div>
      );
    }

    if (type === 'CHICKEN') {
      return (
        <div className={animationClass} style={{ animationDuration: duration }}>
          <svg className="w-16 h-16 filter drop-shadow-md" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="chkBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="60%" stopColor="#fffde6" />
                <stop offset="100%" stopColor="#fff176" />
              </linearGradient>
              <radialGradient id="chkHead" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#fff59d" />
              </radialGradient>
              <linearGradient id="chkCom" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef5350" />
                <stop offset="100%" stopColor="#b71c1c" />
              </linearGradient>
              <radialGradient id="chkWing" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffd54f" />
                <stop offset="80%" stopColor="#ffb300" />
                <stop offset="100%" stopColor="#f57f17" />
              </radialGradient>
            </defs>
            {/* Ground Shadow */}
            <ellipse cx="32" cy="56" rx="16" ry="4" fill="rgba(20,83,45,0.22)" />
            {/* 3D cylindrical legs */}
            <line x1="26" y1="44" x2="26" y2="54" stroke="#ff8f00" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="38" y1="44" x2="38" y2="54" stroke="#ff8f00" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="26" y1="54" x2="21" y2="56" stroke="#ff8f00" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="38" y1="54" x2="33" y2="56" stroke="#ff8f00" strokeWidth="2.5" strokeLinecap="round" />
            {/* Tail feathers */}
            <path d="M 12,32 C 4,18 10,10 18,20 Z" fill="#e65100" />
            <path d="M 10,26 C 2,14 6,8 14,16 Z" fill="#d84315" />
            {/* Plump volumetric body */}
            <path d="M 16,34 C 16,20 40,20 44,34 C 44,45 16,45 16,34 Z" fill="url(#chkBody)" stroke="#fbc02d" strokeWidth="1.2" />
            <ellipse cx="30" cy="34" rx="12" ry="7.5" fill="#ffffff" opacity="0.6"/>
            {/* Neck and Head */}
            <path d="M 36,34 L 43,20 L 45,13 C 45,13 41,9 39,15 L 32,28 Z" fill="url(#chkBody)" />
            <circle cx="43" cy="14" r="6" fill="url(#chkHead)" stroke="#fbc02d" strokeWidth="0.8" />
            {/* Volumetric red comb & wattle */}
            <path d="M 40,9 C 40,4 43,3 43,8 C 45,3 47,4 45,8 Z" fill="url(#chkCom)" />
            <ellipse cx="44" cy="19" rx="2.5" ry="4" fill="url(#chkCom)" />
            {/* Sharp orange beak */}
            <polygon points="48,11 56,14 48,16.5" fill="#f57f17" stroke="#e65100" strokeWidth="0.5" />
            {/* Glossy eye */}
            <circle cx="43.5" cy="13" r="1.5" fill="#212121" />
            <circle cx="44.2" cy="12.2" r="0.5" fill="#ffffff" />
            {/* Embossed, layered wing */}
            <path d="M 22,32 C 16,28 32,24 34,32 C 34,37 24,39 22,32 Z" fill="url(#chkWing)" stroke="#e65100" strokeWidth="1" />
            <line x1="26" y1="31" x2="31" y2="31" stroke="#fff8e1" strokeWidth="1" opacity="0.6" />
          </svg>
        </div>
      );
    }

    if (type === 'SHEEP') {
      return (
        <div className={animationClass} style={{ animationDuration: duration }}>
          <svg className="w-18 h-18 filter drop-shadow-md" viewBox="0 0 64 64">
            <defs>
              <radialGradient id="shfFleece" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#f5f5f5" />
                <stop offset="100%" stopColor="#cccccc" />
              </radialGradient>
              <linearGradient id="shfFace" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffebee" />
                <stop offset="100%" stopColor="#ffd8a6" />
              </linearGradient>
            </defs>
            {/* Ground shadow */}
            <ellipse cx="32" cy="56" rx="20" ry="5" fill="rgba(20,83,45,0.22)" />
            {/* Textured wooden/gray stout legs with charcoal cuffs */}
            <line x1="22" y1="36" x2="22" y2="54" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="28" y1="36" x2="28" y2="54" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="38" y1="36" x2="38" y2="54" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="44" y1="36" x2="44" y2="54" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="20" y="50" width="4" height="4" fill="#212121" rx="1" />
            <rect x="26" y="50" width="4" height="4" fill="#212121" rx="1" />
            <rect x="36" y="50" width="4" height="4" fill="#212121" rx="1" />
            <rect x="42" y="50" width="4" height="4" fill="#212121" rx="1" />
            {/* Volumetric spherical fleece circles overlapping for absolute 3D fluff */}
            <g fill="url(#shfFleece)" stroke="#b0bec5" strokeWidth="0.8">
              <rect x="14" y="18" width="36" height="26" rx="12" />
              <circle cx="16" cy="24" r="8.5" />
              <circle cx="24" cy="18" r="9.5" />
              <circle cx="34" cy="18" r="9.5" />
              <circle cx="44" cy="21" r="8.5" />
              <circle cx="47" cy="31" r="8.5" />
              <circle cx="39" cy="39" r="9" />
              <circle cx="26" cy="40" r="9.5" />
              <circle cx="16" cy="33" r="8.5" />
            </g>
            {/* Face Shield protrudes isometrically */}
            <path d="M 43,26 Q 59,20 54,33 Q 48,38 41,31 Z" fill="url(#shfFace)" stroke="#d7ccc8" strokeWidth="1" />
            <path d="M 43,24 Q 40,34 44,32 Z" fill="#ff8a80" stroke="#d7ccc8" strokeWidth="0.8" />
            {/* Eyes & Nose details */}
            <circle cx="53" cy="30" r="1.2" fill="#d81b60" />
            <path d="M 52,32 Q 53.5,34 54.5,32" stroke="#d81b60" strokeWidth="1" fill="none" />
            <ellipse cx="48" cy="27" rx="1.5" ry="2" fill="#212121" />
            <circle cx="48.5" cy="26" r="0.5" fill="#ffffff" />
            {/* Extra fleece hat crown */}
            <circle cx="42" cy="21" r="5" fill="url(#shfFleece)" stroke="#b0bec5" strokeWidth="0.6" />
          </svg>
        </div>
      );
    }

    // Default COW representation
    return (
      <div className={animationClass} style={{ animationDuration: duration }}>
        <svg className="w-20 h-20 filter drop-shadow-md" viewBox="0 0 64 64">
          <defs>
            <linearGradient id="cowBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#f5f5f5" />
              <stop offset="100%" stopColor="#cfd8dc" />
            </linearGradient>
            <linearGradient id="cowHead" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#eceff1" />
            </linearGradient>
            <radialGradient id="cowSpots" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#455a64" />
              <stop offset="100%" stopColor="#1a237e" />
            </radialGradient>
            <linearGradient id="cowSnout" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff80ab" />
              <stop offset="100%" stopColor="#ff4081" />
            </linearGradient>
          </defs>
          {/* Flat Shadow */}
          <ellipse cx="32" cy="57" rx="24" ry="6" fill="rgba(20,83,45,0.22)" />
          {/* Sturdy cylinder cow legs with split brown hooves */}
          <line x1="16" y1="36" x2="16" y2="55" stroke="#37474f" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="24" y1="36" x2="24" y2="55" stroke="#37474f" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="42" y1="36" x2="42" y2="55" stroke="#37474f" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="36" x2="50" y2="55" stroke="#37474f" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="13.5" y="51" width="5" height="4.5" fill="#4e342e" rx="1" />
          <rect x="21.5" y="51" width="5" height="4.5" fill="#4e342e" rx="1" />
          <rect x="39.5" y="51" width="5" height="4.5" fill="#4e342e" rx="1" />
          <rect x="47.5" y="51" width="5" height="4.5" fill="#4e342e" rx="1" />
          {/* Cow Tail */}
          <path d="M 12,24 Q 4,32 5,38" fill="none" stroke="#212121" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="5" cy="39" r="3" fill="#212121" />
          {/* Rounded brick-shaped volumetric body */}
          <rect x="12" y="15" width="42" height="25" rx="9" fill="url(#cowBody)" stroke="#b0bec5" strokeWidth="1.2" />
          {/* Voxel spots */}
          <path d="M 14,16 Q 22,26 18,31 Q 13,27 13,19 Z" fill="url(#cowSpots)" />
          <path d="M 28,15 Q 35,23 31,31 Q 23,25 28,15 Z" fill="url(#cowSpots)" />
          <path d="M 43,21 Q 50,26 47,34 Q 41,31 43,21 Z" fill="url(#cowSpots)" />
          {/* Udder with pink nipples */}
          <rect x="28" y="38" width="12" height="4.5" fill="#ff80ab" rx="1" />
          <circle cx="31" cy="42.5" r="1.3" fill="#ff4081" />
          <circle cx="34" cy="42.5" r="1.3" fill="#ff4081" />
          <circle cx="37" cy="42.5" r="1.3" fill="#ff4081" />
          {/* Head & Neck profiles */}
          <path d="M 46,25 L 56,11 L 53,7 L 42,17 Z" fill="url(#cowBody)" />
          <ellipse cx="53" cy="13" rx="8.5" ry="11" fill="url(#cowHead)" stroke="#cbd5e1" strokeWidth="0.8" transform="rotate(10 53 13)" />
          {/* Muzzle Snout */}
          <ellipse cx="53" cy="20.5" rx="7" ry="5" fill="url(#cowSnout)" />
          <circle cx="50.5" cy="19.5" r="1" fill="#4e081c" />
          <circle cx="55.5" cy="19.5" r="1" fill="#4e081c" />
          {/* Creamy 3D Horns */}
          <path d="M 47,6 Q 45,-1 41,1" fill="none" stroke="#fff9c4" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 57,6 Q 59,-1 63,1" fill="none" stroke="#fff9c4" strokeWidth="2.8" strokeLinecap="round" />
          {/* Eyes, Ears */}
          <ellipse cx="50.5" cy="11.5" rx="1.5" ry="2" fill="#212121" />
          <circle cx="51.2" cy="10.5" r="0.5" fill="#ffffff" />
          <ellipse cx="43" cy="13.5" rx="2" ry="5.5" fill="url(#cowSnout)" transform="rotate(-30 43 13.5)" />
        </svg>
      </div>
    );
  };

  return (
    <div id="interactive-animal-corral" className="flex flex-col gap-4">
      {/* Wooden Pasture Feed Barn Header */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl border-2 border-emerald-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-2xl border-2 border-amber-200">
            🌾
          </div>
          <div>
            <h3 className="text-sm font-black text-emerald-800">꼬꼬 목장 (Happy Ranch)</h3>
            <p className="text-[10px] text-zinc-500 font-bold mt-0.5">
              딸랑딸랑 목울타리가 준비되어 있습니다. 가방 건초 보유량:{' '}
              <span className="text-amber-600 font-extrabold">{hayCount}개</span>
            </p>
          </div>
        </div>

        {/* Quick Instructions list */}
        <div className="hidden sm:flex items-center gap-4 text-[10px] font-extrabold text-zinc-600">
          <div className="flex items-center gap-1">
            <span className="text-xs">❤️</span>
            <span>클릭하면 쓰다듬기</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs">🌾</span>
            <span>배고플 때 사료 주기</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs">🎁</span>
            <span>부산물은 자동 수집 가능</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Fenced Pasture Yard */}
      <div className="perspective-[1500px] w-full flex justify-center items-center overflow-visible py-8 sm:py-14">
        <div
          ref={pastureRef}
          className="w-full relative min-h-[460px] bg-gradient-to-b from-emerald-100 to-green-200 border-[6px] border-[#5c2e0b] rounded-[3.2rem] shadow-2xl select-none transition-all duration-700 max-w-[800px] overflow-visible"
          style={{
            transform: 'rotateX(42deg) rotateZ(-12deg)',
            transformStyle: 'preserve-3d',
            boxShadow: '0 30px 60px rgba(0,0,0,0.3), inset 0 4px 20px rgba(255,255,255,0.4)',
          }}
        >
          {/* Realistic Wooden Corral Fence Perimeter using CSS Layer */}
          {/* Top Fence Rail */}
          <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-[#A0522D] to-[#8B4513] border-b-2 border-amber-900 z-10 opacity-90 pattern-fence" />
          <div className="absolute top-2 inset-x-0 h-1 bg-white/20 z-10" />

          {/* Bottom Fence Rail */}
          <div className="absolute bottom-0 inset-x-0 h-5 bg-gradient-to-t from-[#8B4513] to-[#A0522D] border-t-2 border-amber-950 z-10 opacity-90" />

          {/* Side Fence Rails */}
          <div className="absolute top-0 bottom-0 left-0 w-3 bg-[#8B4513] border-r border-amber-950 z-10" />
          <div className="absolute top-0 bottom-0 right-0 w-3 bg-[#8B4513] border-l border-amber-950 z-10" />

          {/* Fence posts placed periodically in the foreground standing upright in 3D */}
          <div className="absolute inset-x-0 top-1 h-6 pointer-events-none z-10 flex justify-between px-1">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="w-3 h-8 bg-gradient-to-b from-[#8B4513] to-[#5C2E0B] rounded-sm shadow-md"
                style={{
                  transform: 'rotateZ(12deg) rotateX(-42deg) translateZ(8px) translateY(-4px)',
                  transformStyle: 'preserve-3d',
                }}
              />
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-1 h-7 pointer-events-none z-10 flex justify-between px-1">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="w-3 h-9 bg-gradient-to-b from-[#8B4513] to-[#5C2E0B] rounded-sm shadow-md"
                style={{
                  transform: 'rotateZ(12deg) rotateX(-42deg) translateZ(8px) translateY(-8px)',
                  transformStyle: 'preserve-3d',
                }}
              />
            ))}
          </div>

          {/* Rural Environment Elements */}
          {/* Water Stream / Drinking Pool on the left corner */}
          <div
            className="absolute bottom-6 left-6 w-28 h-20 bg-sky-200/70 rounded-full border-4 border-emerald-400/35 flex items-center justify-center backdrop-blur-xs shadow-md"
            style={{
              transform: 'translateZ(2px)',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="text-[10px] text-sky-900 font-black flex items-center gap-0.5 pointer-events-none"
              style={{
                transform: 'rotateZ(12deg) rotateX(-42deg) translateZ(10px)',
              }}
            >
              <Droplet className="w-3 h-3 text-sky-500 animate-pulse fill-sky-200" />
              <span>식수대</span>
            </div>
          </div>

          {/* Feeding Crib Trough in top-center */}
          <div
            className="absolute top-10 left-1/2 -translate-x-1/2 bg-amber-800 border-2 border-amber-950 px-5 py-2 rounded-xl shadow-lg min-w-[140px] text-center z-10"
            style={{
              transform: 'translateZ(10px)',
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                transform: 'rotateZ(12deg) rotateX(-42deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <p className="text-[10px] text-amber-200 font-black">🌾 중앙 여물통</p>
              <div className="flex justify-center gap-1.5 mt-1">
                {hayCount > 0 ? (
                  <span className="text-xs font-bold text-yellow-300">🌿 여물 가득</span>
                ) : (
                  <span className="text-[9px] text-rose-300 font-bold">⚠️ 사료 부족</span>
                )}
                <span className="text-xs">🪵</span>
              </div>
            </div>
          </div>

          {/* Organic Flower Clumps & Daisies Decorators */}
          <span className="absolute top-16 left-12 text-sm opacity-65" style={{ transform: 'rotateZ(12deg) rotateX(-42deg)' }}>🌼</span>
          <span className="absolute bottom-16 right-20 text-sm opacity-65" style={{ transform: 'rotateZ(12deg) rotateX(-42deg)' }}>🌻</span>
          <span className="absolute top-32 right-12 text-sm opacity-55" style={{ transform: 'rotateZ(12deg) rotateX(-42deg)' }}>🌸</span>
          <span className="absolute bottom-24 left-1/3 text-sm opacity-55" style={{ transform: 'rotateZ(12deg) rotateX(-42deg)' }}>🍀</span>
          <span className="absolute top-1/2 right-1/3 text-sm opacity-65" style={{ transform: 'rotateZ(12deg) rotateX(-42deg)' }}>🍀</span>

          {/* Empty State warning */}
          {animals.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-3">
              <div className="w-16 h-16 bg-white/80 rounded-full flex items-center justify-center text-4xl shadow-md animate-bounce">
                🐏
              </div>
              <p className="text-sm font-black text-emerald-800">목장 울타리 안이 조용합니다.</p>
              <p className="text-xs text-zinc-600 max-w-sm font-bold">
                영농 자재 보급조합에 방문하여 <strong>젖소 🐄, 양 🐏, 닭 🐓</strong> 등을 입양해 사육하세요!
              </p>
            </div>
          ) : (
            /* Render Actual Free Walking Animals */
            animals.map(ani => {
              const info = ANIMALS[ani.type];
              const state = positions[ani.id] || {
                x: 40,
                y: 40,
                targetX: 40,
                targetY: 40,
                isFacingLeft: false,
                isMoving: false,
              };
              const isSelected = selectedAnimalId === ani.id;
              const pettingActive = showHeart[ani.id];

              return (
                <div
                  key={ani.id}
                  style={{
                    left: `${state.x}%`,
                    top: `${state.y}%`,
                    transform: 'translate(-50%, -50%)',
                    transformStyle: 'preserve-3d',
                    zIndex: Math.round(state.y * 10), // depth sorting
                  }}
                  className={`absolute transition-all duration-100 ease-out`}
                >
                  {/* Visual Interaction Floating UI Wrapper */}
                  <div className="relative flex flex-col items-center" style={{ transformStyle: 'preserve-3d' }}>
                    
                    {/* Hearts floating above */}
                    {pettingActive && (
                      <span
                        className="absolute -top-14 text-2.5xl animate-bounce z-40 filter drop-shadow"
                        style={{
                          transform: 'rotateZ(12deg) rotateX(-42deg)',
                        }}
                      >
                        ❤️
                      </span>
                    )}

                    {/* Harvest Button Balloon */}
                    {ani.hasProduct && (
                      <button
                        id={`harvest-pasture-${ani.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCollectProduct(ani.id);
                          playHarvest();
                        }}
                        className="absolute -top-14 bg-amber-400 hover:bg-amber-500 scale-110 text-white font-extrabold text-[10px] py-1 px-3 rounded-full shadow-lg transition-all border-2 border-white animate-bounce flex items-center gap-1 z-30 cursor-pointer"
                        style={{
                          transform: 'rotateZ(12deg) rotateX(-42deg)',
                        }}
                      >
                        <span className="text-sm">{info.productEmoji}</span>
                        <span>수확</span>
                      </button>
                    )}

                    {/* Animal Figure representation (flipped according to walking direction) standing upright */}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAnimalId(isSelected ? null : ani.id);
                        handlePet(ani.id);
                      }}
                      className={`cursor-pointer hover:scale-[1.15] active:scale-95 transition-all duration-300`}
                      style={{
                        transform: 'rotateZ(12deg) rotateX(-42deg)',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div className={state.isFacingLeft ? 'scale-x-[-1]' : ''}>
                        {drawAnimalSVG(ani.type, state.isMoving)}
                      </div>
                    </div>

                    {/* Subtle Tiny Animal Info Bubble below feet standing upright */}
                    <div
                      className="mt-1 flex flex-col items-center pointer-events-none"
                      style={{
                        transform: 'rotateZ(12deg) rotateX(-42deg)',
                      }}
                    >
                      {/* Bouncing speech bubble of status */}
                      {ani.hunger > 40 && (
                        <div className="bg-orange-500 text-white border border-orange-400 text-[8.5px] font-black px-1.5 py-0.5 rounded-full mb-0.5 whitespace-nowrap animate-pulse">
                          🌾 배고파요!
                        </div>
                      )}
                      <div className="px-1.5 py-0.5 bg-zinc-900/85 backdrop-blur-xs text-white text-[8px] font-black rounded-md flex items-center gap-1 border border-zinc-700/50">
                        <span>{ani.customName}</span>
                        <span className="text-yellow-300 font-bold">{ani.age}일</span>
                      </div>
                    </div>

                    {/* Dynamic Radial Action Toolbar on selection standing upright */}
                    {isSelected && (
                      <div
                        className="absolute -bottom-16 bg-white border-2 border-emerald-500 shadow-xl p-1.5 rounded-2xl flex items-center gap-1 z-30 animate-in fade-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()} // prevent dismiss clicks
                        style={{
                          transform: 'rotateZ(12deg) rotateX(-42deg) translateZ(12px)',
                        }}
                      >
                        <button
                          onClick={() => {
                            handlePet(ani.id);
                          }}
                          className={`w-7 h-7 flex items-center justify-center rounded-full text-xs transition-colors ${
                            ani.pettedToday
                              ? 'bg-zinc-150 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                              : 'bg-rose-100 hover:bg-rose-200 text-rose-600 border border-rose-200 cursor-pointer'
                          }`}
                          title="쓰다듬기"
                          disabled={ani.pettedToday}
                        >
                          ❤️
                        </button>

                        <button
                          disabled={ani.hunger === 0}
                          onClick={() => {
                            if (hayCount <= 0) {
                              alert('🌾 가방에 사료용 건초가 부족합니다! 해피 상점에서 맛있는 건초를 더 사오세요.');
                              return;
                            }
                            onFeedAnimal(ani.id);
                            playSelect();
                          }}
                          className={`px-2 h-7 flex items-center gap-0.5 rounded-full text-[9px] font-black border transition-colors ${
                            ani.hunger === 0
                              ? 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                              : 'bg-amber-100 hover:bg-amber-200 text-amber-850 border-amber-300 cursor-pointer'
                          }`}
                          title="건초 먹이기"
                        >
                          🌾 밥주기
                        </button>

                        {/* Close button */}
                        <button
                          onClick={() => setSelectedAnimalId(null)}
                          className="w-5 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-700 text-[10px] font-black"
                        >
                          ✕
                        </button>
                      </div>
                    )}

                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Grid view showing state dashboard list of animals for convenience */}
      {animals.length > 0 && (
        <div className="bg-white/90 backdrop-blur-sm p-4 rounded-3xl border-2 border-emerald-100 shadow-xs">
          <h4 className="text-xs font-black text-emerald-800 mb-2 flex items-center gap-1">
            <span>📊 귀여운 우리 아기 동물들의 상태 (Animal Status)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {animals.map(ani => {
              const info = ANIMALS[ani.type];
              return (
                <div key={ani.id} className="bg-zinc-50 border rounded-2xl p-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{info.emoji}</span>
                    <div>
                      <p className="text-xs font-black text-zinc-700">{ani.customName}</p>
                      <p className="text-[9px] text-zinc-400 font-bold">생명 주기: {ani.age}일째 성장</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-black ${
                      ani.hunger > 30 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {ani.hunger > 30 ? '🪵 배고픔' : '🍂 포만감'}
                    </span>
                    <span className="block text-[9px] text-zinc-400 mt-1">친밀도 ★{ani.pettedToday ? '100%' : '90%'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
