import React, { useState } from 'react';
import { FarmTile, CropType, CROPS } from '../types';
import { playPlow, playWater, playPlanted, playHarvest, playSelect } from '../utils/audio';
import { Sparkles, Sprout, Shovel, Droplets, Leaf } from 'lucide-react';

interface FarmGridProps {
  tiles: FarmTile[];
  seeds: Record<CropType, number>;
  onTileAction: (tileId: number, actionType: 'PLOW' | 'WATER' | 'PLANT' | 'HARVEST', seedType?: CropType) => void;
  activeSeason: string;
}

export const FarmGrid: React.FC<FarmGridProps> = ({
  tiles,
  seeds,
  onTileAction,
  activeSeason,
}) => {
  const [selectedTool, setSelectedTool] = useState<'HOE' | 'WATER' | 'PLANT' | 'HARVEST'>('HOE');
  const [selectedSeed, setSelectedSeed] = useState<CropType | null>(null);

  // Filter seeds that the player actually has in inventory or just select the first available
  const availableSeeds = Object.keys(seeds) as CropType[];
  const activeSeedsWithCount = availableSeeds.filter(s => seeds[s] > 0);

  // Adjust background of grid container slightly based on season
  const getGridBg = () => {
    switch (activeSeason) {
      case 'SPRING': return 'from-emerald-50/80 to-pink-50/70 border-pink-200';
      case 'SUMMER': return 'from-green-100/60 to-yellow-50/70 border-amber-300';
      case 'AUTUMN': return 'from-orange-50/80 to-amber-100/60 border-orange-300';
      case 'WINTER': return 'from-blue-50/80 to-indigo-50/50 border-blue-200';
      default: return 'from-emerald-50 to-green-100 border-emerald-200';
    }
  };

  const handleTileClick = (tile: FarmTile) => {
    if (selectedTool === 'HOE') {
      if (tile.state === 'EMPTY') {
        onTileAction(tile.id, 'PLOW');
        playPlow();
      }
    } else if (selectedTool === 'WATER') {
      if (tile.state !== 'EMPTY' && !tile.watered) {
        onTileAction(tile.id, 'WATER');
        playWater();
      }
    } else if (selectedTool === 'PLANT') {
      if (tile.state === 'PLOWED' && selectedSeed) {
        if (seeds[selectedSeed] > 0) {
          // Check if crop can be grown in this season
          const cropInfo = CROPS[selectedSeed];
          if (!cropInfo.seasons.includes(activeSeason as any)) {
            alert(`⚠️ ${cropInfo.name}은(는) ${activeSeason === 'SPRING' ? '봄' : activeSeason === 'SUMMER' ? '여름' : activeSeason === 'AUTUMN' ? '가을' : '겨울'}에 기를 수 없습니다!`);
            return;
          }
          onTileAction(tile.id, 'PLANT', selectedSeed);
          playPlanted();
        } else {
          alert('⚠️ 씨앗이 부족합니다! 상점에서 씨앗을 구매해 주세요.');
        }
      }
    } else if (selectedTool === 'HARVEST') {
      if (tile.state === 'READY') {
        onTileAction(tile.id, 'HARVEST');
        playHarvest();
      }
    }
  };

  // Render volumetric 3D SVG drawings for each crop/stage
  const renderCropVisual = (tile: FarmTile) => {
    if (!tile.cropType) return null;
    const progress = tile.growthProgress;

    // Growth stage calculation
    let stage: 'SEED' | 'SPROUT' | 'MEDIUM' | 'MATURE' = 'SEED';
    if (progress >= 100) stage = 'MATURE';
    else if (progress >= 60) stage = 'MEDIUM';
    else if (progress >= 20) stage = 'SPROUT';

    if (stage === 'SEED') {
      return (
        <div id={`crop-seed-${tile.id}`} className="absolute inset-0 flex items-center justify-center animate-pulse">
          <svg className="w-10 h-10 filter drop-shadow-md" viewBox="0 0 40 40">
            <defs>
              <radialGradient id="soilMound" cx="50%" cy="30%" r="50%">
                <stop offset="0%" stopColor="#8D6E63" />
                <stop offset="100%" stopColor="#3E2723" />
              </radialGradient>
            </defs>
            {/* Small realistic soil mound with nested seed cracks */}
            <path d="M 6,34 Q 20,16 34,34 Z" fill="url(#soilMound)" stroke="#271206" strokeWidth="1.5" />
            <ellipse cx="20" cy="27" rx="4.5" ry="5.5" fill="#5D4037" />
            <ellipse cx="21" cy="26" rx="2" ry="3" fill="#8D6E63" transform="rotate(30 21 26)" />
            <circle cx="20" cy="27" r="1.5" fill="#FFE082" className="animate-ping" style={{ animationDuration: '2s' }} />
          </svg>
        </div>
      );
    }

    if (stage === 'SPROUT') {
      return (
        <div id={`crop-sprout-${tile.id}`} className="absolute inset-0 flex items-center justify-center">
          <svg className="w-12 h-12 filter drop-shadow-md" viewBox="0 0 40 40">
            <defs>
              <linearGradient id="sproutStem" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#81C784" />
                <stop offset="100%" stopColor="#2E7D32" />
              </linearGradient>
            </defs>
            <path d="M 8,34 Q 20,22 32,34 Z" fill="#6d4c41" stroke="#3E2723" />
            <path d="M 20,30 L 20,14" stroke="url(#sproutStem)" strokeWidth="3" strokeLinecap="round" />
            {/* Left Cotyledon leaf */}
            <path d="M 20,16 C 12,12 11,21 20,21 Z" fill="#A5D6A7" stroke="#2E7D32" strokeWidth="1" />
            {/* Right Plumule leaf */}
            <path d="M 20,16 C 28,12 29,21 20,21 Z" fill="#81C784" stroke="#1B5E20" strokeWidth="1" />
            <circle cx="20" cy="13" r="1.5" fill="#FFF59D" className="animate-pulse" />
          </svg>
        </div>
      );
    }

    if (stage === 'MEDIUM') {
      return (
        <div id={`crop-med-${tile.id}`} className="absolute inset-0 flex items-center justify-center scale-105 transition-all">
          <svg className="w-14 h-14 filter drop-shadow-md" viewBox="0 0 40 40">
            <defs>
              <linearGradient id="stemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A5D6A7" />
                <stop offset="100%" stopColor="#1B5E20" />
              </linearGradient>
            </defs>
            <path d="M 12,34 Q 20,26 28,34 Z" fill="#5D4037" />
            <path d="M 20,32 L 20,12" stroke="url(#stemGrad)" strokeWidth="4.5" strokeLinecap="round" />
            {/* Branching leaf sets */}
            <path d="M 20,25 Q 6,16 8,24 Q 14,28 20,25 Z" fill="#4CAF50" stroke="#1B5E20" strokeWidth="1" />
            <path d="M 20,20 Q 34,11 32,19 Q 26,23 20,20 Z" fill="#81C784" stroke="#1B5E20" strokeWidth="1" />
            {/* Little initial flower bud in the center */}
            <circle cx="20" cy="11" r="5" fill="#FFE082" stroke="#FBC02D" strokeWidth="1" />
            <circle cx="20" cy="11" r="2.5" fill="#F57F17" />
          </svg>
        </div>
      );
    }

    // Mature ready crop - highly detailed biological drawings with true volumetric gradients
    return (
      <div id={`crop-mature-${tile.id}`} className="absolute inset-0 flex flex-col items-center justify-center animate-wiggle">
        <div className="relative">
          {tile.cropType === 'STRAWBERRY' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="strawberryCol" cx="45%" cy="35%" r="55%">
                  <stop offset="0%" stopColor="#ff5252" />
                  <stop offset="60%" stopColor="#e53935" />
                  <stop offset="100%" stopColor="#8d0000" />
                </radialGradient>
                <linearGradient id="strawBud" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#4caf50" />
                  <stop offset="1" stopColor="#1b5e20" />
                </linearGradient>
              </defs>
              {/* Serrated dual leaves backing */}
              <path d="M 10,18 Q 4,8 13,8 Q 18,14 14,18 Z" fill="#2E7D32" />
              <path d="M 30,18 Q 36,8 27,8 Q 22,14 26,18 Z" fill="#1B5E20" />
              <path d="M 20,18 Q 20,6 18,3" stroke="#2E7D32" strokeWidth="3" fill="none" />
              {/* Hanging strawberry cluster (curved 3D looking shape) */}
              <path d="M 11,18 C 10,24 15,36 20,38 C 25,36 30,24 29,18 C 29,14 11,14 11,18 Z" fill="url(#strawberryCol)" stroke="#4e0000" strokeWidth="1" />
              <path d="M 11,17 Q 20,20 29,17 L 25,13 L 20,17 L 15,13 Z" fill="url(#strawBud)" />
              {/* Golden seeds */}
              <circle cx="16" cy="22" r="0.8" fill="#FFF59D" />
              <circle cx="24" cy="22" r="0.8" fill="#FFF59D" />
              <circle cx="20" cy="26" r="0.8" fill="#FFF59D" />
              <circle cx="15" cy="29" r="0.8" fill="#FFF59D" />
              <circle cx="25" cy="29" r="0.8" fill="#FFF59D" />
              <circle cx="20" cy="32" r="0.8" fill="#FFF59D" />
              {/* Glossy highlight for 3D sphere volume */}
              <ellipse cx="16" cy="19" rx="2" ry="3.5" fill="#ffffff" opacity="0.6" transform="rotate(-15 16 19)" />
            </svg>
          )}

          {tile.cropType === 'POTATO' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="potatoCol" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#d7ccc8" />
                  <stop offset="60%" stopColor="#a1887f" />
                  <stop offset="100%" stopColor="#4e342e" />
                </radialGradient>
              </defs>
              <path d="M 4,24 C 3,12 14,6 20,8 C 26,6 37,12 36,24 Z" fill="#2E7D32" />
              <polygon points="10,38 30,38 27,24 13,24" fill="#5D4037" stroke="#3E2723" strokeWidth="1.5" />
              {/* Tuber 1 with 3D shadow */}
              <ellipse cx="15" cy="31" rx="8.5" ry="6" fill="url(#potatoCol)" stroke="#3E2723" strokeWidth="1.2" transform="rotate(-15 15 31)" />
              <circle cx="12" cy="29" r="0.7" fill="#2d1d1a" />
              <circle cx="17" cy="33" r="0.7" fill="#2d1d1a" />
              {/* Tuber 2 */}
              <ellipse cx="25" cy="32" rx="7.5" ry="5.5" fill="url(#potatoCol)" stroke="#3E2723" strokeWidth="1.2" transform="rotate(10 25 32)" />
              <circle cx="22" cy="32" r="0.7" fill="#2d1d1a" />
              <circle cx="27" cy="30" r="0.7" fill="#2d1d1a" />
              {/* Small white flowers */}
              <polygon points="20,11 22,14 25,14 23,16 24,19 20,17 16,19 17,16 15,14 18,14" fill="#FFFFFF" />
              <circle cx="20" cy="14" r="1.5" fill="#FFD54F" />
            </svg>
          )}

          {tile.cropType === 'WATERMELON' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="melonCol" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#52b788" />
                  <stop offset="70%" stopColor="#2d6a4f" />
                  <stop offset="100%" stopColor="#081c15" />
                </radialGradient>
              </defs>
              <path d="M 6,16 Q 14,5 20,15 T 34,7" fill="none" stroke="#2D6A4F" strokeWidth="2" />
              <ellipse cx="20" cy="25" rx="15" ry="12.5" fill="url(#melonCol)" stroke="#113022" strokeWidth="1.5" />
              {/* Wavy stripes with 3D profile curve */}
              <path d="M 10,21 Q 14,24 11,29" stroke="#081C15" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M 16,17 Q 20,26 17,33" stroke="#081C15" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M 24,17 Q 21,26 23,33" stroke="#081C15" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M 30,21 Q 26,24 29,29" stroke="#081C15" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* Glossy 3D reflection overlay */}
              <ellipse cx="15" cy="19" rx="4" ry="2" fill="#ffffff" opacity="0.32" transform="rotate(-20 15 19)" />
            </svg>
          )}

          {tile.cropType === 'SUNFLOWER' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="sunBloom" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffb300" />
                  <stop offset="85%" stopColor="#ff8f00" />
                  <stop offset="100%" stopColor="#d84315" />
                </radialGradient>
                <radialGradient id="sunCore" cx="45%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#5d4037" />
                  <stop offset="80%" stopColor="#3e2723" />
                  <stop offset="100%" stopColor="#210d04" />
                </radialGradient>
              </defs>
              <path d="M 20,38 L 20,18" stroke="#1B5E20" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 20,28 Q 10,26 12,32" stroke="#2E7D32" strokeWidth="2" fill="none" />
              {/* Sunflower Golden Petals Array (layered back-to-front for depth) */}
              <g fill="url(#sunBloom)" stroke="#e65100" strokeWidth="0.5">
                <polygon points="20,18 20,2 24,11" />
                <polygon points="20,18 33,6 26,14" />
                <polygon points="20,18 36,18 26,21" />
                <polygon points="20,18 31,30 22,24" />
                <polygon points="20,18 20,34 16,24" />
                <polygon points="20,18 9,30 14,23" />
                <polygon points="20,18 4,18 14,15" />
                <polygon points="20,18 7,6 15,12" />
              </g>
              {/* Inner Petal crown */}
              <circle cx="20" cy="18" r="9.5" fill="#ffca28" opacity="0.9" />
              {/* Volumetric Dark Seed list */}
              <circle cx="20" cy="18" r="7.5" fill="url(#sunCore)" stroke="#3e2723" strokeWidth="0.8" />
              <circle cx="20" cy="18" r="5" fill="none" stroke="#8d6e63" strokeWidth="1.2" strokeDasharray="2,1.5" />
              <circle cx="20" cy="18" r="2.5" fill="none" stroke="#8d6e63" strokeWidth="1" strokeDasharray="1.5,1" />
            </svg>
          )}

          {tile.cropType === 'CORN' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <linearGradient id="cornCob" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff59d" />
                  <stop offset="35%" stopColor="#ffca28" />
                  <stop offset="85%" stopColor="#f57f17" />
                  <stop offset="100%" stopColor="#e65100" />
                </linearGradient>
              </defs>
              <path d="M 18,38 L 18,8" stroke="#1b5e20" strokeWidth="4" />
              <g transform="translate(4, 3)">
                {/* 3D Cylindrical Cob with radial texture */}
                <path d="M 11,26 C 11,18 14.5,8 17,6 C 19.5,8 23,18 23,26 Z" fill="url(#cornCob)" stroke="#f57f17" strokeWidth="0.8" />
                {/* Kernel columns helper shadow/lights to give round volume */}
                <line x1="14" y1="11" x2="14" y2="25" stroke="#f57f17" strokeWidth="1.2" strokeDasharray="2,2" />
                <line x1="17" y1="8" x2="17" y2="25" stroke="#fff8e1" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.8" />
                <line x1="20" y1="11" x2="20" y2="25" stroke="#e65100" strokeWidth="1.2" strokeDasharray="2,2" />
                {/* Tassels */}
                <path d="M 17,6 Q 17,1 13,0 M 17,6 Q 19,2 19,0 M 17,6 Q 21,3 23,1" stroke="#a1887f" strokeWidth="1.5" fill="none" />
                {/* Husks */}
                <path d="M 11,26 Q 5,14 10,12 Q 13,17 14,26 Z" fill="#4caf50" stroke="#1b5e20" strokeWidth="1" />
                <path d="M 23,26 Q 29,14 24,12 Q 21,17 20,26 Z" fill="#388e3c" stroke="#1b5e20" strokeWidth="1" />
              </g>
            </svg>
          )}

          {tile.cropType === 'PUMPKIN' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <linearGradient id="pumpkinRibLeft" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e65100" />
                  <stop offset="100%" stopColor="#f57c00" />
                </linearGradient>
                <linearGradient id="pumpkinRibMid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffa726" />
                  <stop offset="100%" stopColor="#fb8c00" />
                </linearGradient>
              </defs>
              <path d="M 4,28 Q 14,18 22,28 T 36,28" stroke="#1B5E20" strokeWidth="2" fill="none" />
              {/* Volumetric Scalloped Ribs of Pumpkin */}
              <ellipse cx="20" cy="27" rx="15" ry="11" fill="url(#pumpkinRibLeft)" stroke="#3e2723" strokeWidth="1.2" />
              <ellipse cx="20" cy="27" rx="10.5" ry="11" fill="#f57c00" stroke="#3e2723" strokeWidth="1" />
              <ellipse cx="20" cy="27" rx="5.5" ry="11" fill="url(#pumpkinRibMid)" stroke="#3e2723" strokeWidth="0.8" />
              {/* Glossy highlight line */}
              <ellipse cx="17" cy="23" rx="1.5" ry="4" fill="#ffffff" opacity="0.45" />
              {/* Thick curved dry 3D stem */}
              <path d="M 20,16 H 21 Q 25,9 18,8" stroke="#5d4037" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </svg>
          )}

          {tile.cropType === 'CARROT' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <linearGradient id="carrotCol" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffb74d" />
                  <stop offset="45%" stopColor="#f57c00" />
                  <stop offset="100%" stopColor="#b23c00" />
                </linearGradient>
              </defs>
              <g stroke="#2E7D32" strokeWidth="2" fill="none" strokeLinecap="round">
                <path d="M 20,14 Q 10,6 8,1" />
                <path d="M 20,14 Q 20,3 21,0" />
                <path d="M 20,14 Q 30,6 32,1" />
              </g>
              <polygon points="6,18 34,18 30,14 10,14" fill="#5D4037" opacity="0.4" />
              {/* Volumetric Orange Taproot */}
              <path d="M 13,16 L 20,38 L 27,16 C 27,16 20,14 13,16" fill="url(#carrotCol)" stroke="#4e1d02" strokeWidth="1.2" />
              {/* Horizontal texture bands */}
              <line x1="16" y1="21" x2="24" y2="21" stroke="#bf360c" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="18" y1="27" x2="22" y2="27" stroke="#bf360c" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="19" y1="32" x2="21" y2="32" stroke="#bf360c" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}

          {tile.cropType === 'CABBAGE' && (
            <svg className="w-16 h-16 filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]" viewBox="0 0 40 40">
              <defs>
                <radialGradient id="cabbageLeaf" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#a5d6a7" />
                  <stop offset="60%" stopColor="#388e3c" />
                  <stop offset="100%" stopColor="#1b5e20" />
                </radialGradient>
                <radialGradient id="cabbageHeart" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#e8f5e9" />
                  <stop offset="100%" stopColor="#a5d6a7" />
                </radialGradient>
              </defs>
              {/* Volumetric overlapping dense leaves */}
              <circle cx="20" cy="24" r="14" fill="url(#cabbageLeaf)" stroke="#0d350a" strokeWidth="1.5" />
              {/* Secondary offset layer leaf */}
              <circle cx="16" cy="24" r="11" fill="url(#cabbageLeaf)" stroke="#0d350a" strokeWidth="1" opacity="0.95" />
              <circle cx="24" cy="24" r="11" fill="url(#cabbageLeaf)" stroke="#0d350a" strokeWidth="1" opacity="0.95" />
              {/* Heart core sphere */}
              <ellipse cx="20" cy="24" rx="7.5" ry="8" fill="url(#cabbageHeart)" stroke="#2e7d32" strokeWidth="1" />
              <path d="M 20,16 Q 17,24 20,32" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.45" fill="none" strokeLinecap="round" />
            </svg>
          )}

          {/* Floating 'READY!' badge */}
          <span className="absolute -top-3.5 -right-3.5 bg-rose-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full animate-bounce shadow-md">
            READY!
          </span>
        </div>
      </div>
    );
  };

  return (
    <div id="farm-grid-container" className="flex flex-col gap-4">
      {/* Tool Selection Bar */}
      <div className="bg-white/90 backdrop-blur-sm p-2 rounded-2xl border-2 border-amber-100 shadow-sm flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 items-center">
          <span className="text-xs font-bold text-amber-800 ml-1">🛠️ 현재 도구:</span>
          <button
            id="tool-hoe"
            onClick={() => { setSelectedTool('HOE'); playSelect(); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedTool === 'HOE'
                ? 'bg-amber-500 text-white shadow-md'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <Shovel className="w-3.5 h-3.5" />
            땅 고르기 (괭이)
          </button>

          <button
            id="tool-water"
            onClick={() => { setSelectedTool('WATER'); playSelect(); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedTool === 'WATER'
                ? 'bg-blue-500 text-white shadow-md'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            물 주기
          </button>

          <button
            id="tool-plant"
            onClick={() => { setSelectedTool('PLANT'); playSelect(); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedTool === 'PLANT'
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-green-50 text-green-700 hover:bg-green-100'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            씨앗 심기
          </button>

          <button
            id="tool-harvest"
            onClick={() => { setSelectedTool('HARVEST'); playSelect(); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedTool === 'HARVEST'
                ? 'bg-red-500 text-white shadow-md'
                : 'bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            수확하기
          </button>
        </div>

        {/* Selected Seed Display (Only visible when Seed Tool is selected) */}
        {selectedTool === 'PLANT' && (
          <div className="flex items-center gap-1 bg-green-50/50 p-1 rounded-xl border border-green-100">
            {activeSeedsWithCount.length === 0 ? (
              <span className="text-[10px] text-zinc-500 px-2 font-medium">씨앗이 없습니다 😢</span>
            ) : (
              activeSeedsWithCount.map(seedType => (
                <button
                  key={seedType}
                  onClick={() => { setSelectedSeed(seedType); playSelect(); }}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    selectedSeed === seedType
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-white text-green-800 border border-green-200 hover:bg-green-50'
                  }`}
                >
                  <span>{CROPS[seedType].emoji}</span>
                  <span>{CROPS[seedType].name}</span>
                  <span className="text-[10px] opacity-80">({seeds[seedType]}개)</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Actual Soil Farm Grid Layout */}
      <div className={`p-6 rounded-3xl border-4 bg-gradient-to-b ${getGridBg()} shadow-md overflow-visible`}>
        <div className="perspective-[1200px] w-full flex justify-center items-center overflow-visible py-8 sm:py-12">
          <div
            className="grid grid-cols-4 gap-4 transition-all duration-700 select-none"
            style={{
              transform: 'rotateX(53deg) rotateZ(-45deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {tiles.map(tile => {
              // style mapping based on state & watered
              let tileBg = 'bg-[#CBE4B4] border-[#B0C890]'; // Grass green default
              let sideColor = 'bg-[#A2C785]';
              let hoverEffect = 'hover:-translate-y-2 hover:shadow-xl cursor-pointer';

              if (tile.state === 'PLOWED' || tile.state === 'PLANTED' || tile.state === 'READY') {
                tileBg = tile.watered
                  ? 'bg-[#5c4033] border-[#3e2723]' // Dark wet mud
                  : 'bg-[#926c59] border-[#5c4033]'; // Light brown dry mud
                sideColor = tile.watered ? 'bg-[#3e1e12]' : 'bg-[#5d4037]';
              }

              const rowIdx = Math.floor(tile.id / 4);

              return (
                <div
                  key={tile.id}
                  id={`farm-tile-${tile.id}`}
                  className="w-16 h-16 sm:w-20 sm:h-20 relative transition-transform"
                  style={{
                    transformStyle: 'preserve-3d',
                    zIndex: rowIdx * 10 + (tile.id % 4), // dynamic depth sorting
                  }}
                >
                  {/* Real 3D Turf/Soil voxel block side extrusion */}
                  <div
                    className={`absolute bottom-[-10px] left-[-0.5px] right-[-0.5px] h-[10px] rounded-b-xl border-x border-b border-black/15 shadow-[0_6px_10px_rgba(0,0,0,0.15)] ${sideColor}`}
                    style={{
                      transform: 'rotateX(-90deg)',
                      transformOrigin: 'bottom center',
                    }}
                  />

                  {/* Top face of voxel block */}
                  <div
                    onClick={() => handleTileClick(tile)}
                    className={`w-full h-full rounded-2xl border-4 transition-all duration-300 relative flex items-center justify-center ${tileBg} ${hoverEffect}`}
                    style={{
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* Visual Water droplet particle when watered */}
                    {tile.watered && (
                      <div className="absolute top-1.5 right-1.5 text-blue-300 animate-pulse z-10" style={{ transform: 'translateZ(10px)' }}>
                        <Droplets className="w-3.5 h-3.5 fill-blue-500 animate-bounce" />
                      </div>
                    )}

                    {/* Geological tilled garden furrows on cultivated soil */}
                    {(tile.state === 'PLOWED' || tile.state === 'PLANTED' || tile.state === 'READY') && (
                      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 100 100">
                        <line x1="15" y1="25" x2="85" y2="25" stroke="#000000" strokeWidth="5.5" strokeLinecap="round" />
                        <line x1="15" y1="45" x2="85" y2="45" stroke="#000000" strokeWidth="5.5" strokeLinecap="round" />
                        <line x1="15" y1="65" x2="85" y2="65" stroke="#000000" strokeWidth="5.5" strokeLinecap="round" />
                        <line x1="15" y1="85" x2="85" y2="85" stroke="#000000" strokeWidth="5.5" strokeLinecap="round" />
                      </svg>
                    )}

                    {/* Grid guidelines / Grass borders for plowed */}
                    {tile.state === 'EMPTY' && (
                      <div className="absolute inset-2 border-2 border-dashed border-[#B0C890]/40 rounded-lg flex items-center justify-center">
                        <span className="text-[10px] text-green-700/40 select-none font-bold">잡초</span>
                      </div>
                    )}

                    {/* Crop Billboard standing perfectly vertical relative to camera */}
                    {(tile.state === 'PLANTED' || tile.state === 'READY') && (
                      <div
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        style={{
                          transform: 'rotateZ(45deg) rotateX(-53deg) translateY(-14px) scale(1.35)',
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        {/* Flat Ground shadow of the plant */}
                        <div
                          className="absolute bottom-[-3px] w-9 h-3 bg-black/25 rounded-full filter blur-[1px]"
                          style={{
                            transform: 'rotateX(53deg) rotateZ(-45deg)',
                          }}
                        />

                        {renderCropVisual(tile)}

                        {/* Display growth percentage floating upright below */}
                        {tile.state === 'PLANTED' && (
                          <div
                            className="absolute bottom-[-16px] left-1/2 -translate-x-1/2 w-9 bg-zinc-950/80 h-1.5 rounded-full overflow-hidden p-[1px] border border-white/20 shadow-md"
                            style={{
                              transformStyle: 'preserve-3d',
                            }}
                          >
                            <div
                              className="bg-emerald-400 h-full rounded-full transition-all duration-300 animate-pulse"
                              style={{ width: `${tile.growthProgress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid Footnote Info */}
      <div className="text-center text-[11px] text-zinc-500 font-medium">
        ⭐ <strong className="text-amber-800">도구 팁스</strong>: 괭이로 파낸 땅에 알맞은 계절의 씨앗을 심고 마르지 않게 <span className="text-blue-500 font-bold">매일 물을 주면</span> 쑥쑥 성장합니다!
      </div>
    </div>
  );
};
