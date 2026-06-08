import React, { useState } from 'react';
import { FurnitureItem, FURNITURE } from '../types';
import { playSelect, playUpgrade } from '../utils/audio';
import { Home, Sparkles, Layers, Move, RefreshCw, Archive, Check } from 'lucide-react';

interface HouseRoomProps {
  houseLevel: number;
  ownedIds: string[];
  placedIds: string[];
  furniturePositions: Record<string, { col: number; row: number; flipped?: boolean }>;
  gold: number;
  onPlaceFurniture: (id: string, place: boolean, col?: number, row?: number, flipped?: boolean) => void;
  onUpgradeHouse: () => void;
}

export const renderFurnitureSVG = (id: string, fallbackEmoji: string, className?: string): React.ReactNode => {
  const cls = className || "w-full h-full filter drop-shadow-md";
  
  if (id === 'bed_straw') {
    return (
      <svg className={cls} viewBox="0 0 100 80">
        {/* Headboard legs and back */}
        <rect x="5" y="10" width="8" height="60" fill="#5c2e0b" rx="2" />
        <rect x="87" y="10" width="8" height="60" fill="#5c2e0b" rx="2" />
        <rect x="13" y="15" width="74" height="25" fill="#8B5A2B" rx="1" />
        {/* Straw mattress */}
        <rect x="10" y="32" width="80" height="25" fill="#D1B48C" rx="3" stroke="#8B5A2B" strokeWidth="1" />
        <path d="M 12,35 H 88 M 12,40 H 88 M 12,45 H 88" stroke="#CD853F" strokeWidth="0.8" opacity="0.6" />
        {/* Coarse blanket */}
        <rect x="25" y="30" width="55" height="27" fill="#F5F5DC" rx="2" stroke="#D2B48C" strokeWidth="1" />
        <line x1="30" y1="36" x2="30" y2="52" stroke="#8B5A2B" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.4" />
        {/* Pillow */}
        <rect x="70" y="32" width="15" height="10" fill="#FAF0E6" rx="2" stroke="#D2B48C" strokeWidth="0.8" />
        <path d="M 72,37 Q 77,41 82,37" stroke="#CD853F" strokeWidth="0.8" fill="none" />
        {/* Footboard columns */}
        <rect x="5" y="45" width="8" height="25" fill="#5c2e0b" rx="2" />
        <rect x="87" y="45" width="8" height="25" fill="#5c2e0b" rx="2" />
        <rect x="13" y="48" width="74" height="15" fill="#8B5A2B" rx="1" />
      </svg>
    );
  }

  if (id === 'bed_royal') {
    return (
      <svg className={cls} viewBox="0 0 100 80">
        {/* Backboard Symmetrical royal headboard */}
        <path d="M 10,50 L 10,10 Q 50,-5 90,10 L 90,50 Z" fill="#3E2723" />
        <circle cx="50" cy="8" r="4" fill="#FFD700" />
        {/* Symmetrical golden trim design */}
        <path d="M 18,18 Q 50,4 82,18" stroke="#FFD700" strokeWidth="1.5" fill="none" />
        <path d="M 18,24 Q 50,10 82,24" stroke="#FFD700" strokeWidth="1" fill="none" opacity="0.8" />
        {/* Wooden posts with golden globes */}
        <rect x="4" y="6" width="7" height="64" fill="#1b0c07" rx="1" />
        <rect x="89" y="6" width="7" height="64" fill="#1b0c07" rx="1" />
        <circle cx="7.5" cy="5" r="3.5" fill="#FFD700" />
        <circle cx="92.5" cy="5" r="3.5" fill="#FFD700" />
        {/* Thick mattress */}
        <rect x="10" y="32" width="80" height="24" fill="#E0E0E0" rx="2" />
        {/* Royal Navy Velvet high-texture coverlet */}
        <rect x="15" y="30" width="70" height="26" fill="#1A237E" rx="2" stroke="#0D47A1" strokeWidth="1" />
        {/* Golden embroidery lining on footer */}
        <path d="M 15,48 H 85" stroke="#FFD700" strokeWidth="1.5" strokeDasharray="3,2" />
        {/* Two luxury white silk pillows */}
        <rect x="62" y="28" width="12" height="12" fill="#FFFFFF" rx="2" stroke="#CFD8DC" strokeWidth="0.8" />
        <rect x="74" y="28" width="12" height="12" fill="#FFFFFF" rx="2" stroke="#CFD8DC" strokeWidth="0.8" />
        {/* Low ornamental footboard */}
        <path d="M 10,52 Q 50,48 90,52 L 90,62 H 10 Z" fill="#3D2723" />
        <rect x="10" y="52" width="80" height="2" fill="#FFD700" />
      </svg>
    );
  }

  if (id === 'rug_bear') {
    return (
      <svg className={cls} viewBox="0 0 120 40">
        {/* Main Jute rug rectangle */}
        <rect x="10" y="6" width="100" height="28" fill="#D2B48C" rx="4" stroke="#8B5A2B" strokeWidth="1.2" />
        {/* Internal textured stripes */}
        <rect x="18" y="10" width="84" height="20" fill="none" stroke="#CD853F" strokeWidth="1.5" strokeDasharray="6,4" />
        <rect x="35" y="13" width="50" height="14" fill="none" stroke="#8B5A2B" strokeWidth="0.8" />
        {/* Fringed ropes left & right */}
        <path d="M 10,7 L 6,7 M 10,12 L 6,12 M 10,17 L 6,17 M 10,22 L 6,22 M 10,27 L 6,27 M 10,32 L 6,32" stroke="#8B5A2B" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M 110,7 L 114,7 M 110,12 L 114,12 M 110,17 L 114,17 M 110,22 L 114,22 M 110,27 L 114,27 M 110,32 L 114,32" stroke="#8B5A2B" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'rug_star') {
    return (
      <svg className={cls} viewBox="0 0 120 40">
        {/* Background thick fiber */}
        <rect x="8" y="5" width="104" height="30" fill="#E8EAF6" rx="6" stroke="#3F51B5" strokeWidth="1.8" />
        {/* Diamond patterns */}
        <g stroke="#3F51B5" strokeWidth="1.2" fill="none">
          <path d="M 20,20 L 30,10 L 40,20 L 30,30 Z" fill="#C5CAE9" />
          <path d="M 40,20 L 50,10 L 60,20 L 50,30 Z" />
          <path d="M 60,20 L 70,10 L 80,20 L 70,30 Z" fill="#C5CAE9" />
          <path d="M 80,20 L 90,10 L 100,20 L 90,30 Z" />
          <rect x="14" y="9" width="92" height="22" stroke="#3F51B5" strokeWidth="1" strokeDasharray="3,1" />
        </g>
        {/* Soft white fluffy fringes left & right */}
        <g stroke="#ECEFF1" strokeWidth="1.5">
          <line x1="8" y1="7" x2="4" y2="7" strokeLinecap="round" />
          <line x1="8" y1="11" x2="4" y2="11" strokeLinecap="round" />
          <line x1="8" y1="15" x2="4" y2="15" strokeLinecap="round" />
          <line x1="8" y1="19" x2="4" y2="19" strokeLinecap="round" />
          <line x1="8" y1="23" x2="4" y2="23" strokeLinecap="round" />
          <line x1="8" y1="27" x2="4" y2="27" strokeLinecap="round" />
          <line x1="8" y1="31" x2="4" y2="31" strokeLinecap="round" />
          <line x1="112" y1="7" x2="116" y2="7" strokeLinecap="round" />
          <line x1="112" y1="11" x2="116" y2="11" strokeLinecap="round" />
          <line x1="112" y1="15" x2="116" y2="15" strokeLinecap="round" />
          <line x1="112" y1="19" x2="116" y2="19" strokeLinecap="round" />
          <line x1="112" y1="23" x2="116" y2="23" strokeLinecap="round" />
          <line x1="112" y1="27" x2="116" y2="27" strokeLinecap="round" />
          <line x1="112" y1="31" x2="116" y2="31" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (id === 'plush_bunny') {
    return (
      <svg className={cls} viewBox="0 0 40 40">
        <ellipse cx="20" cy="35" rx="10" ry="3.5" fill="rgba(62,39,35,0.18)" />
        <circle cx="10" cy="28" r="4.5" fill="#FFF" stroke="#CFD8DC" strokeWidth="0.8" />
        <path d="M 12,28 C 12,20 22,18 26,24 C 28,27 26,34 20,34 C 14,34 12,32 12,28 Z" fill="#8D6E63" stroke="#5D4037" strokeWidth="1" />
        <circle cx="27" cy="18" r="6" fill="#8D6E63" stroke="#5D4037" strokeWidth="1" />
        <path d="M 15,28 Q 19,25 24,28" stroke="#5D4037" strokeWidth="0.8" strokeDasharray="1.5,1" fill="none" />
        <ellipse cx="25" cy="9" rx="2" ry="5.5" fill="#A1887F" stroke="#5D4037" strokeWidth="0.8" transform="rotate(-15 25 9)" />
        <ellipse cx="29" cy="9" rx="1.8" ry="5" fill="#A1887F" stroke="#5D4037" strokeWidth="0.8" transform="rotate(10 29 9)" />
        <ellipse cx="25" cy="9" rx="1" ry="3.5" fill="#FFCDD2" transform="rotate(-15 25 9)" />
        <ellipse cx="29" cy="9" rx="0.9" ry="3" fill="#FFCDD2" transform="rotate(10 29 9)" />
        <circle cx="28.5" cy="16.5" r="1" fill="#F8BBD0" stroke="#FF0055" strokeWidth="0.5" />
        <polygon points="32,18 33.5,17 33,19" fill="#5D4037" />
        <ellipse cx="24" cy="34" rx="4" ry="2" fill="#5D4037" />
      </svg>
    );
  }

  if (id === 'plush_cat') {
    return (
      <svg className={cls} viewBox="0 0 40 40">
        <ellipse cx="20" cy="35" rx="8" ry="3" fill="rgba(33,33,33,0.2)" />
        <path d="M 14,33 C 14,24 19,16 23,16 C 25,16 27,20 25,26 L 24,33 Z" fill="#4E342E" stroke="#3E2723" strokeWidth="1" />
        <path d="M 18,24 Q 21,18 22,25" stroke="#8D6E63" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M 23,32 C 27,33 28,24 29,22 C 30,20 29,21 28,22 C 27,23 25,31 23,32 Z" fill="#3D2723" />
        <circle cx="23" cy="11" r="5" fill="#4E342E" stroke="#3E2723" strokeWidth="1" />
        <polygon points="19,8 19,3 22,7" fill="#3E2723" />
        <polygon points="27,8 27,3 24,7" fill="#3E2723" />
        <circle cx="21.5" cy="10.5" r="0.8" fill="#FEE082" />
        <circle cx="24.5" cy="10.5" r="0.8" fill="#FEE082" />
        <line x1="18" y1="12" x2="14" y2="11" stroke="#3E2723" strokeWidth="0.6" />
        <line x1="18" y1="13" x2="13" y2="13" stroke="#3E2723" strokeWidth="0.6" />
        <line x1="28" y1="12" x2="32" y2="11" stroke="#3E2723" strokeWidth="0.6" />
        <line x1="28" y1="13" x2="33" y2="13" stroke="#3E2723" strokeWidth="0.6" />
      </svg>
    );
  }

  if (id === 'fireplace_warm') {
    return (
      <svg className={cls} viewBox="0 0 100 80">
        <rect x="15" y="72" width="70" height="6" fill="#757575" stroke="#424242" strokeWidth="1" rx="1.5" />
        <rect x="20" y="10" width="60" height="62" fill="#D84315" stroke="#5D4037" strokeWidth="1.5" rx="3" />
        <line x1="20" y1="20" x2="80" y2="20" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="20" y1="32" x2="80" y2="32" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="20" y1="44" x2="80" y2="44" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="20" y1="56" x2="80" y2="56" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="30" y1="10" x2="30" y2="20" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="50" y1="10" x2="50" y2="20" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="70" y1="10" x2="70" y2="20" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="40" y1="20" x2="40" y2="32" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <line x1="60" y1="20" x2="60" y2="32" stroke="#FFF" strokeWidth="0.8" opacity="0.4" />
        <rect x="15" y="6" width="70" height="5" fill="#4E342E" rx="1" />
        <path d="M 30,72 V 42 C 30,35 70,35 70,42 V 72 Z" fill="#212121" stroke="#3E2723" strokeWidth="2" />
        <ellipse cx="50" cy="70" rx="14" ry="3" fill="#616161" />
        <line x1="40" y1="67" x2="60" y2="61" stroke="#5D4037" strokeWidth="3" strokeLinecap="round" />
        <line x1="60" y1="67" x2="40" y2="61" stroke="#5D4037" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="50" cy="64" rx="6" ry="3" fill="#E65100" />
        <path d="M 44,65 Q 50,45 52,48 Q 54,43 56,65 Z" fill="#FFB300" opacity="0.9" />
        <path d="M 47,65 Q 50,52 51,54 Q 52,50 53,65 Z" fill="#FF3D00" opacity="0.9" />
      </svg>
    );
  }

  if (id === 'plant_cozy') {
    return (
      <svg className={cls} viewBox="0 0 60 70">
        <polygon points="18,52 42,52 38,68 22,68" fill="#D84315" stroke="#8D6E63" strokeWidth="1" />
        <ellipse cx="30" cy="52" rx="12" ry="2.5" fill="#FF8A65" stroke="#D84315" strokeWidth="1" />
        <ellipse cx="30" cy="68" rx="8" ry="1.5" fill="#BF360C" />
        <ellipse cx="30" cy="52" rx="10" ry="1.5" fill="#5D4037" />
        <path d="M 30,52 C 26,45 15,35 12,28" stroke="#4CAF50" strokeWidth="2.5" fill="none" />
        <path d="M 30,52 C 30,42 22,25 24,14" stroke="#4CAF50" strokeWidth="2.2" fill="none" />
        <path d="M 30,52 C 34,42 45,35 48,22" stroke="#4CAF50" strokeWidth="2.5" fill="none" />
        <g transform="translate(12, 28) rotate(-35)">
          <path d="M 0,0 C -12,-8 -8,-24 0,-24 C 8,-24 12,-8 0,0" fill="#1B5E20" />
          <line x1="-3" y1="-8" x2="-10" y2="-12" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
          <line x1="-3" y1="-14" x2="-10" y2="-18" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
          <line x1="3" y1="-10" x2="9" y2="-15" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
        </g>
        <g transform="translate(24, 14) rotate(5)">
          <path d="M 0,0 C -12,-8 -8,-25 0,-25 C 8,-25 12,-8 0,0" fill="#2E7D32" />
          <line x1="-3" y1="-10" x2="-10" y2="-14" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
          <line x1="3" y1="-10" x2="10" y2="-14" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
        </g>
        <g transform="translate(48, 22) rotate(40)">
          <path d="M 0,0 C -12,-8 -8,-24 0,-24 C 8,-24 12,-8 0,0" fill="#1B5E20" />
          <line x1="-3" y1="-10" x2="-9" y2="-15" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
          <line x1="3" y1="-8" x2="10" y2="-12" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
          <line x1="3" y1="-14" x2="10" y2="-18" stroke="#EAD8C0" strokeWidth="1" opacity="0.4" />
        </g>
      </svg>
    );
  }

  if (id === 'desk_wooden') {
    return (
      <svg className={cls} viewBox="0 0 100 80">
        <rect x="8" y="35" width="8" height="38" fill="#5D4037" rx="1" />
        <rect x="84" y="35" width="8" height="38" fill="#5D4037" rx="1" />
        <rect x="4" y="26" width="92" height="10" fill="#8B4513" rx="2" stroke="#5D4037" strokeWidth="1" />
        <rect x="6" y="28" width="88" height="3" fill="#A0522D" rx="1" />
        <rect x="12" y="36" width="34" height="24" fill="#8B5A2B" stroke="#4E342E" strokeWidth="1" rx="1.5" />
        <rect x="54" y="36" width="34" height="24" fill="#8B5A2B" stroke="#4E342E" strokeWidth="1" rx="1.5" />
        <circle cx="29" cy="45" r="2" fill="#FFD700" stroke="#B8860B" strokeWidth="0.5" />
        <circle cx="71" cy="45" r="2" fill="#FFD700" stroke="#B8860B" strokeWidth="0.5" />
        <polygon points="18,24 38,22 40,26 20,28" fill="#FAF0E6" stroke="#D3D3D3" strokeWidth="0.5" />
        <line x1="22" y1="24" x2="32" y2="23" stroke="#000" strokeWidth="0.6" opacity="0.4" />
        <line x1="22" y1="26" x2="34" y2="25" stroke="#000" strokeWidth="0.6" opacity="0.4" />
        <ellipse cx="46" cy="24" rx="2.5" ry="2" fill="#212121" />
        <line x1="46" y1="23" x2="52" y2="16" stroke="#757575" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'lamp_classic') {
    return (
      <svg className={cls} viewBox="0 0 60 70">
        <polygon points="22,65 38,65 34,68 26,68" fill="#8B4513" stroke="#5D4037" strokeWidth="1" />
        <line x1="30" y1="42" x2="30" y2="65" stroke="#CD853F" strokeWidth="3" strokeLinecap="round" />
        <polygon points="18,42 42,42 48,18 12,18" fill="#FFF9C4" stroke="#FBC02D" strokeWidth="1.2" />
        <circle cx="30" cy="30" r="14" fill="#FFEB3B" opacity="0.25" className="animate-pulse" />
        <line x1="16" y1="16" x2="8" y2="10" stroke="#FFEB3B" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <line x1="44" y1="16" x2="52" y2="10" stroke="#FFEB3B" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }

  if (id === 'sofa_relax') {
    return (
      <svg className={cls} viewBox="0 0 80 70">
        <ellipse cx="40" cy="62" rx="30" ry="6" fill="rgba(62,39,35,0.18)" />
        <rect x="15" y="52" width="6" height="10" fill="#5D4037" rx="1.5" />
        <rect x="59" y="52" width="6" height="10" fill="#5D4037" rx="1.5" />
        <rect x="10" y="32" width="60" height="22" fill="#0284C7" rx="6" stroke="#0369A1" strokeWidth="1" />
        <rect x="14" y="38" width="52" height="14" fill="#0EA5E9" rx="4" />
        <rect x="6" y="24" width="10" height="24" fill="#0369A1" rx="4" />
        <rect x="64" y="24" width="10" height="24" fill="#0369A1" rx="4" />
        <rect x="14" y="10" width="52" height="26" fill="#38BDF8" rx="8" stroke="#0284C7" strokeWidth="1" />
        <rect x="30" y="24" width="20" height="14" fill="#FACC15" rx="3" />
      </svg>
    );
  }

  return <span className="text-4xl filter drop-shadow">{fallbackEmoji}</span>;
};

export const HouseRoom: React.FC<HouseRoomProps> = ({
  houseLevel,
  ownedIds,
  placedIds,
  furniturePositions,
  gold,
  onPlaceFurniture,
  onUpgradeHouse,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const getHouseName = () => {
    if (houseLevel === 1) return '⛺ 아늑한 나만의 텐트';
    if (houseLevel === 2) return '🏡 따뜻한 전원 통나무집';
    return '🏛️ 동화 속 예쁜 벽돌 이층집';
  };

  const getUpgradeCost = () => {
    if (houseLevel === 1) return 300;
    if (houseLevel === 2) return 800;
    return 0; // Max upgraded
  };

  const handleUpgrade = () => {
    const cost = getUpgradeCost();
    if (cost === 0) return;
    if (gold < cost) {
      alert('⚠️ 골드가 부족합니다! 달콤 농장에서 수확한 작물과 축산물들을 해피 상점에 판매해서 골드를 더 모아보세요!');
      return;
    }
    onUpgradeHouse();
    playUpgrade();
  };

  const ownedItems = FURNITURE.filter(f => ownedIds.includes(f.id));
  const isPlaced = (id: string) => placedIds.includes(id);

  // Get coordinates
  const getItemPosition = (id: string, index: number) => {
    const saved = furniturePositions && furniturePositions[id];
    if (saved) return saved;

    // Fixed sensible defaults categorized by item ids:
    if (id === 'fireplace_warm') return { col: 0, row: 0, flipped: false };
    if (id === 'bed_straw' || id === 'bed_royal') return { col: 0, row: 2, flipped: false };
    if (id === 'desk_wooden') return { col: 2, row: 1, flipped: false };
    if (id === 'lamp_classic') return { col: 2, row: 0, flipped: false };
    if (id === 'plant_cozy') return { col: 1, row: 0, flipped: false };
    if (id === 'rug_bear' || id === 'rug_star') return { col: 2, row: 2, flipped: false };
    if (id === 'sofa_relax') return { col: 3, row: 2, flipped: false };
    if (id === 'plush_bunny') return { col: 3, row: 3, flipped: false };
    if (id === 'plush_cat') return { col: 3, row: 4, flipped: false };
    return { col: 2, row: 2 + (index % 2), flipped: false };
  };

  // Isometric Projection constants
  const centerX = 260;
  const centerY = 135;
  const tileWidth = 84;
  const tileHeight = 42;

  // Build the list of active coordinates
  const activePlacedItems = FURNITURE.filter(f => placedIds.includes(f.id)).map((item, idx) => {
    const pos = getItemPosition(item.id, idx);
    return {
      ...item,
      col: pos.col,
      row: pos.row,
      flipped: !!pos.flipped,
    };
  });

  // Calculate size settings
  const getItemSize = (id: string) => {
    if (id.includes('bed')) return { w: 104, h: 84 };
    if (id.includes('desk')) return { w: 86, h: 72 };
    if (id.includes('fireplace')) return { w: 88, h: 80 };
    if (id.includes('plant')) return { w: 60, h: 75 };
    if (id.includes('rug')) return { w: 132, h: 52 };
    if (id.includes('plush')) return { w: 44, h: 44 };
    return { w: 60, h: 60 };
  };

  // Selected item details
  const selectedItemObj = selectedItemId ? FURNITURE.find(f => f.id === selectedItemId) : null;
  const selectedPos = selectedItemId ? getItemPosition(selectedItemId, 0) : null;

  const moveSelected = (dCol: number, dRow: number) => {
    if (!selectedItemId || !selectedPos) return;
    const newCol = Math.max(0, Math.min(4, selectedPos.col + dCol));
    const newRow = Math.max(0, Math.min(4, selectedPos.row + dRow));
    onPlaceFurniture(selectedItemId, true, newCol, newRow, selectedPos.flipped);
    playSelect();
  };

  const toggleFlip = () => {
    if (!selectedItemId || !selectedPos) return;
    onPlaceFurniture(selectedItemId, true, selectedPos.col, selectedPos.row, !selectedPos.flipped);
    playSelect();
  };

  const putAway = () => {
    if (!selectedItemId) return;
    onPlaceFurniture(selectedItemId, false);
    setSelectedItemId(null);
    playSelect();
  };

  // Generate 25 tiles of the 5x5 grid sorted by isometric depth (row + col ascending)
  const sortedCells: { col: number; row: number }[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      sortedCells.push({ col: c, row: r });
    }
  }
  // Sort back-to-front for perfect depth layering
  sortedCells.sort((a, b) => (a.col + a.row) - (b.col + b.row));

  // Determine floor theme based on level
  const getFloorColors = () => {
    if (houseLevel === 1) return { colorA: '#65A30D', colorB: '#4D7C0F', name: '초록 잔디 돗자리' }; // Tent straw matrix
    if (houseLevel === 2) return { colorA: '#D2B48C', colorB: '#C6A074', name: '따뜻한 단풍 파크' }; // Cottage oak parquet
    return { colorA: '#F8FAFC', colorB: '#E2E8F0', name: '백대리석 왕궁 바닥' }; // Villa royal marble
  };
  const { colorA, colorB } = getFloorColors();

  return (
    <div id="dollhouse-room-wrapper" className="flex flex-col gap-5">
      
      {/* Visual House Upgrade Control Panel */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-3xl border-2 border-emerald-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl border border-indigo-200">
            🏠
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wider animate-pulse">
                등급 Lv.{houseLevel}
              </span>
              <span className="text-[10px] text-zinc-400 font-bold">3D 입체 인형의 집</span>
            </div>
            <h3 className="text-sm font-black text-zinc-800 mt-0.5">{getHouseName()}</h3>
          </div>
        </div>

        {getUpgradeCost() > 0 ? (
          <button
            id="btn-upgrade-house-interactive"
            onClick={handleUpgrade}
            className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-2xl shadow hover:shadow-md hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            🔨 올리버 할아버지에게 부탁해 집 넓히기 (비용: {getUpgradeCost()}G)
          </button>
        ) : (
          <span className="bg-emerald-100 text-emerald-800 border-2 border-emerald-200 px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5">
            ✨ 예쁜 벽돌 이층집으로 증축 완료! 마이 홈 최고!
          </span>
        )}
      </div>

      {/* Actual Dollhouse Isometric Cross Section View */}
      <div className="relative bg-[#111119] p-4 sm:p-6 rounded-[2.5rem] border border-zinc-800 shadow-2xl flex flex-col items-center overflow-hidden">
        
        {/* Sky glow ambience background */}
        <div className="absolute inset-0 bg-radial-gradient from-indigo-950/40 to-black pointer-events-none" />

        {/* 3D Isometric Viewport Container */}
        <div className="relative w-full max-w-2xl aspect-[5/4] sm:h-[400px] flex items-center justify-center select-none z-10">
          <svg className="w-full h-full" viewBox="0 0 520 380" style={{ overflow: 'visible' }}>
            
            {/* DEF PATHS DEFINITIONS */}
            <defs>
              {/* Stripe Patterns for Tent walls */}
              <pattern id="tent-stripes" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
                <rect x="0" y="0" width="10" height="20" fill="#F08A85" />
                <rect x="10" y="0" width="10" height="20" fill="#FAD1CE" />
              </pattern>
              
              {/* Plaster grid lines for Villa */}
              <pattern id="villa-plaster" width="30" height="30" patternUnits="userSpaceOnUse">
                <rect x="0" y="0" width="30" height="30" fill="#1E3A8A" />
                <rect x="1" y="1" width="28" height="28" fill="#1C357F" />
                <line x1="0" y1="0" x2="30" y2="0" stroke="#FFD700" strokeWidth="0.5" opacity="0.15" />
                <line x1="0" y1="0" x2="0" y2="30" stroke="#FFD700" strokeWidth="0.5" opacity="0.15" />
              </pattern>

              {/* Floor Wood Plank pattern */}
              <pattern id="floor-wood" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="40" height="40" fill="#2c1a0e" />
                <line x1="0" y1="0" x2="40" y2="0" stroke="#1d1109" strokeWidth="2" />
                <line x1="0" y1="20" x2="40" y2="20" stroke="#1d1109" strokeWidth="2" />
              </pattern>
            </defs>

            {/* SECTION 1: THE WALLS (LEFT & RIGHT) */}
            
            {/* LEVEL 1: TENT WALLS IN 3D */}
            {houseLevel === 1 && (
              <g id="walls-level-1">
                {/* Left Fabric Wall */}
                <polygon points="50,235 260,130 260,25 50,115" fill="url(#tent-stripes)" stroke="#C2410C" strokeWidth="1" />
                {/* Right Fabric Wall */}
                <polygon points="260,130 470,235 470,115 260,25" fill="url(#tent-stripes)" stroke="#C2410C" strokeWidth="1" />
                
                {/* Center starry gap (Tent Flap Entrance cutout) */}
                <polygon points="210,155 260,30 310,155" fill="#0A0F1D" stroke="#E2E8F0" strokeWidth="1.5" />
                {/* Blinking cute tiny stars in the night flap */}
                <circle cx="260" cy="50" r="1.5" fill="#FEF08A" className="animate-pulse" />
                <circle cx="240" cy="75" r="1" fill="#FFF" className="animate-pulse" />
                <circle cx="280" cy="85" r="2" fill="#F87171" className="animate-ping" style={{ animationDuration: '4s' }} />
                <path d="M 270,60 A 3,3 0 1,1 270,65 A 3,3 0 1,0 270,60" fill="#FDE047" /> {/* Cute moon */}
                
                {/* Tent corner support sticks */}
                <line x1="45" y1="240" x2="45" y2="110" stroke="#5C2E0B" strokeWidth="4.5" strokeLinecap="round" />
                <line x1="260" y1="135" x2="260" y2="20" stroke="#78350F" strokeWidth="5" />
                <line x1="475" y1="240" x2="475" y2="110" stroke="#5C2E0B" strokeWidth="4.5" strokeLinecap="round" />
                
                {/* Hanging lantern */}
                <path d="M 260,25 L 260,50" stroke="#FDE047" strokeWidth="1.5" />
                <circle cx="260" cy="53" r="5" fill="#FDE047" className="animate-pulse" />
                <circle cx="260" cy="53" r="12" fill="rgba(253,224,71,0.15)" className="animate-ping" style={{ animationDuration: '3s' }} />
              </g>
            )}

            {/* LEVEL 2: COTTAGE LOG CABIN WALLS IN 3D */}
            {houseLevel === 2 && (
              <g id="walls-level-2">
                {/* Left Plank Wall */}
                <polygon points="50,235 260,130 260,10 50,115" fill="#8B5A2B" stroke="#4a2e15" strokeWidth="1" />
                {/* Draw 7 beautiful dark brown wooden plank separator lines on left */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const yStart = 115 + i * 15;
                  const yEnd = 10 + i * 15;
                  return <line key={`left-plank-${i}`} x1="50" y1={yStart} x2="260" y2={yEnd} stroke="#4A341A" strokeWidth="2.5" opacity="0.65" />;
                })}

                {/* Right Plank Wall */}
                <polygon points="260,130 470,235 470,115 260,10" fill="#8B5A2B" stroke="#4a2e15" strokeWidth="1" />
                {/* Draw planks on right */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const yStart = 10 + i * 15;
                  const yEnd = 115 + i * 15;
                  return <line key={`right-plank-${i}`} x1="260" y1={yStart} x2="470" y2={yEnd} stroke="#4A341A" strokeWidth="2.5" opacity="0.65" />;
                })}

                {/* Left Wall Cozy Cottage Window */}
                <polygon points="110,155 160,130 160,85 110,110" fill="#BAE6FD" stroke="#422006" strokeWidth="4" />
                {/* Windowpane cross */}
                <line x1="135" y1="142.5" x2="135" y2="97.5" stroke="#422006" strokeWidth="1.5" />
                <line x1="110" y1="121.3" x2="160" y2="96.3" stroke="#422006" strokeWidth="1.5" />
                {/* Window sky glow and cute tree silhouette outside */}
                <text x="120" y="132" className="text-[10px] select-none pointer-events-none">🌳</text>
                
                {/* Right wall decorative pine garland */}
                <path d="M 280,40 Q 340,70 440,45" fill="none" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="310" cy="50" r="3" fill="#EF4444" />
                <circle cx="350" cy="56" r="3" fill="#FBBF24" />
                <circle cx="390" cy="54" r="3" fill="#EF4444" />

                {/* Cute vintage clock hanging on right wall */}
                <rect x="360" y="70" width="16" height="24" rx="2" fill="#5C4033" stroke="#2B1B10" strokeWidth="1.5" />
                <circle cx="368" cy="78" r="5" fill="#FFF" />
                <line x1="368" y1="78" x2="368" y2="75" stroke="#000" strokeWidth="1.2" />
                <line x1="368" y1="78" x2="371" y2="78" stroke="#000" strokeWidth="0.8" />
                <line x1="368" y1="84" x2="368" y2="91" stroke="#EF4444" strokeWidth="1" className="origin-top animate-bounce" /> {/* Pendulum */}
              </g>
            )}

            {/* LEVEL 3: VILLA ROYAL WALLS IN 3D */}
            {houseLevel === 3 && (
              <g id="walls-level-3">
                {/* Left Luxurious Plaster Wall */}
                <polygon points="50,235 260,130 260,10 50,115" fill="url(#villa-plaster)" stroke="#1E40AF" strokeWidth="1.5" />
                {/* Left golden trims */}
                <line x1="50" y1="125" x2="260" y2="20" stroke="#FFD700" strokeWidth="1" opacity="0.4" />
                <line x1="50" y1="225" x2="260" y2="120" stroke="#FFD700" strokeWidth="1.5" opacity="0.5" />

                {/* Right Luxurious Plaster Wall */}
                <polygon points="260,130 470,235 470,115 260,10" fill="url(#villa-plaster)" stroke="#1E40AF" strokeWidth="1.5" />
                {/* Right golden trims */}
                <line x1="260" y1="20" x2="470" y2="125" stroke="#FFD700" strokeWidth="1" opacity="0.4" />
                <line x1="260" y1="120" x2="470" y2="225" stroke="#FFD700" strokeWidth="1.5" opacity="0.5" />

                {/* Medieval Arched Window (Left wall) */}
                <path d="M 110,135 L 110,105 A 25,25 0 0,1 160,95 L 160,110 Z" fill="#7DD3FC" stroke="#FFD700" strokeWidth="3" />
                <line x1="135" y1="110" x2="135" y2="122" stroke="#FFD700" strokeWidth="1" />
                <text x="120" y="125" className="text-[12px]">✨🐦</text>

                {/* Gilded Framed Picture of Animal (Right wall) */}
                <polygon points="320,115 375,87 375,137 320,165" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" /> {/* Outer */}
                <polygon points="325,117 370,89 370,133 325,161" fill="#065F46" /> {/* Canvas */}
                <text x="333" y="124" className="text-[11px] select-none pointer-events-none">🐄☘️</text>

                {/* Royal Pillars */}
                <rect x="40" y="115" width="10" height="120" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                <rect x="36" y="110" width="18" height="6" fill="#F1F5F9" />
                <rect x="466" y="115" width="10" height="120" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                <rect x="462" y="110" width="18" height="6" fill="#F1F5F9" />

                {/* Sparkling Crystal Chandelier dangling from top */}
                <line x1="260" y1="10" x2="260" y2="55" stroke="#FBBF24" strokeWidth="2" />
                <path d="M 235,55 Q 260,75 285,55" fill="none" stroke="#FBBF24" strokeWidth="1.5" />
                <circle cx="235" cy="55" r="4.5" fill="#E2E8F0" stroke="#FBBF24" strokeWidth="0.8" className="animate-pulse" />
                <circle cx="260" cy="65" r="5" fill="#FEF08A" stroke="#FBBF24" strokeWidth="1" className="animate-ping" style={{ animationDuration: '3.5s' }} />
                <circle cx="260" cy="65" r="3.5" fill="#FFF" />
                <circle cx="285" cy="55" r="4.5" fill="#E2E8F0" stroke="#FBBF24" strokeWidth="0.8" className="animate-pulse" />
                {/* Sparkle symbols */}
                <text x="220" y="50" className="text-[10px] text-yellow-300 animate-bounce">✨</text>
                <text x="288" y="50" className="text-[10px] text-yellow-300 animate-bounce" style={{ animationDuration: '2.5s' }}>✨</text>
              </g>
            )}

            {/* SECTION 2: THE ISOMETRIC FLOOR GRID DEPTH LAYERING */}

            {sortedCells.map(({ col, row }) => {
              // Calculate screen coordinates for this grid tile cell
              const cx = (col - row) * (tileWidth / 2) + centerX;
              const cy = (col + row) * (tileHeight / 2) + centerY;
              
              // Coordinates for isometric diamond/rhombus polygon
              const tX = cx;
              const tY = cy;
              const rX = cx + tileWidth / 2;
              const rY = cy + tileHeight / 2;
              const bX = cx;
              const bY = cy + tileHeight;
              const lX = cx - tileWidth / 2;
              const lY = cy + tileHeight / 2;
              const pts = `${tX},${tY} ${rX},${rY} ${bX},${bY} ${lX},${lY}`;

              // Determine if any rug is placed exactly at this col, row
              const cellRugs = activePlacedItems.filter(item => item.type === 'RUG' && item.col === col && item.row === row);
              
              // Determine if standard furniture (beds, fireplaces, desks) is here
              const cellStandard = activePlacedItems.filter(item => 
                (item.type === 'BED' || item.type === 'DESK' || item.type === 'FIREPLACE') && 
                item.col === col && item.row === row
              );

              // Determine if top item (plushie or plant) is here
              const cellTiny = activePlacedItems.filter(item => 
                (item.type === 'PLUSH' || item.type === 'PLANT') && 
                item.col === col && item.row === row
              );

              // Highlights/Interactions logic
              const hasPlacedItemHere = activePlacedItems.some(i => i.col === col && i.row === row);
              const isSelectedTile = selectedItemId && selectedPos && selectedPos.col === col && selectedPos.row === row;

              // Grid tile background color
              let tileFill = (col + row) % 2 === 0 ? colorA : colorB;
              let tileStroke = "rgba(255,255,255,0.08)";
              let strokeWidth = "1";

              if (isSelectedTile) {
                tileFill = "#FDE047"; // neon yellow indicator for currently selected piece
                tileStroke = "#CA8A04";
                strokeWidth = "2";
              } else if (selectedItemId) {
                // If rearranging, outline vacant or friendly tiles
                tileStroke = "rgba(34,211,238,0.4)";
                strokeWidth = "1.5";
              }

              // Anchored center floor coordinate where things rest
              const tileCenterY = cy + tileHeight / 2;

              return (
                <g key={`cell-${col}-${row}`} style={{ overflow: 'visible' }}>
                  
                  {/* The Floorboard Tile Rhombus */}
                  <polygon
                    points={pts}
                    fill={tileFill}
                    stroke={tileStroke}
                    strokeWidth={strokeWidth}
                    className="cursor-pointer hover:fill-amber-400/40 hover:stroke-amber-400 transition-colors duration-200"
                    onClick={() => {
                      if (selectedItemId) {
                        onPlaceFurniture(selectedItemId, true, col, row, selectedPos?.flipped || false);
                        playSelect();
                      }
                    }}
                  />

                  {/* LAYER 1: FLAT RUGS */}
                  {cellRugs.map(item => {
                    const size = getItemSize(item.id);
                    const isSelected = selectedItemId === item.id;
                    return (
                      <g
                        key={`rug-render-${item.id}`}
                        style={{ overflow: 'visible' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItemId(item.id);
                          playSelect();
                        }}
                      >
                        {/* Selected Indicator Underneath */}
                        {isSelected && (
                          <ellipse cx={cx} cy={tileCenterY} rx={size.w * 0.45} ry={size.h * 0.45} fill="none" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="4,4" className="animate-spin" style={{ animationDuration: '10s' }} />
                        )}

                        {/* Flat Rug Image */}
                        <g 
                          transform={`translate(${cx}, ${tileCenterY}) scale(${item.flipped ? -1 : 1}, 1) translate(${-cx}, ${-tileCenterY})`}
                          className={`cursor-pointer origin-center transition-all duration-300 ${isSelected ? 'filter drop-shadow-[0_0_8px_rgba(250,204,21,1)] scale-[1.03]' : 'hover:scale-[1.02]'}`}
                        >
                          <svg
                            x={cx - size.w / 2}
                            y={tileCenterY - size.h / 2}
                            width={size.w}
                            height={size.h}
                          >
                            {renderFurnitureSVG(item.id, item.emoji)}
                          </svg>

                          {/* Floating Pointer Arrow for selection */}
                          {isSelected && (
                            <text x={cx - 10} y={tileCenterY - size.h / 2 - 8} className="text-sm fill-yellow-400 font-extrabold animate-bounce">⬇️</text>
                          )}
                        </g>
                      </g>
                    );
                  })}

                  {/* LAYER 2: STANDARD HEIGHT FURNITURE (BED, DESK, FIREPLACE) */}
                  {cellStandard.map(item => {
                    const size = getItemSize(item.id);
                    const isSelected = selectedItemId === item.id;
                    return (
                      <g
                        key={`std-render-${item.id}`}
                        style={{ overflow: 'visible' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItemId(item.id);
                          playSelect();
                        }}
                      >
                        {/* Selector Shadow base ring */}
                        {isSelected && (
                          <ellipse cx={cx} cy={tileCenterY} rx="34" ry="14" fill="rgba(253,224,71,0.25)" stroke="#EAB308" strokeWidth="2" strokeDasharray="3,3" />
                        )}

                        {/* Furniture Core Standing SVG */}
                        <g 
                          transform={`translate(${cx}, ${tileCenterY}) scale(${item.flipped ? -1 : 1}, 1) translate(${-cx}, ${-tileCenterY})`}
                          className={`cursor-pointer origin-bottom transition-all duration-300 ${isSelected ? 'filter drop-shadow-[0_0_10px_rgba(253,224,71,1)] scale-[1.05]' : 'hover:scale-[1.03]'}`}
                        >
                          <svg
                            x={cx - size.w / 2}
                            y={tileCenterY - size.h}
                            width={size.w}
                            height={size.h}
                          >
                            {renderFurnitureSVG(item.id, item.emoji)}
                          </svg>

                          {/* Selection indicator arrows */}
                          {isSelected && (
                            <text x={cx - 12} y={tileCenterY - size.h - 15} className="text-base fill-yellow-400 font-black animate-bounce">⬇️</text>
                          )}
                        </g>

                      </g>
                    );
                  })}

                  {/* LAYER 3: TOP LEVEL / DECORATIVE ITEMS (PLUSH, PLANT) */}
                  {cellTiny.map(item => {
                    const size = getItemSize(item.id);
                    const isSelected = selectedItemId === item.id;
                    
                    // If placed in same cell as a desk, push it vertically UPWARDS to sit on desk!
                    const hasDeskUnderneath = cellStandard.some(o => o.type === 'DESK');
                    const verticalBoost = hasDeskUnderneath ? 32 : 0;

                    return (
                      <g
                        key={`tiny-render-${item.id}`}
                        style={{ overflow: 'visible' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItemId(item.id);
                          playSelect();
                        }}
                      >
                        {/* Base glow ring */}
                        {isSelected && (
                          <ellipse cx={cx} cy={tileCenterY - verticalBoost} rx="20" ry="10" fill="rgba(253,224,71,0.25)" stroke="#EAB308" strokeWidth="1.5" />
                        )}

                        <g 
                          transform={`translate(${cx}, ${tileCenterY - verticalBoost}) scale(${item.flipped ? -1 : 1}, 1) translate(${-cx}, ${-(tileCenterY - verticalBoost)})`}
                          className={`cursor-pointer origin-bottom transition-all duration-300 ${isSelected ? 'filter drop-shadow-[0_0_8px_rgba(253,224,71,1)] scale-[1.08]' : 'hover:scale-[1.04]'}`}
                        >
                          <svg
                            x={cx - size.w / 2}
                            y={tileCenterY - verticalBoost - size.h}
                            width={size.w}
                            height={size.h}
                          >
                            {renderFurnitureSVG(item.id, item.emoji)}
                          </svg>

                          {isSelected && (
                            <text x={cx - 10} y={tileCenterY - verticalBoost - size.h - 15} className="text-sm fill-yellow-400 font-extrabold animate-bounce">⬇️</text>
                          )}
                        </g>
                      </g>
                    );
                  })}

                </g>
              );
            })}

            {/* Custom Solid Layer 3D Isometric Base border around the floor */}
            <polygon points="50,235 260,340 470,235 470,250 260,355 50,250" fill="#3E2723" opacity="0.95" />
            <polygon points="50,235 260,340 260,355 50,250" fill="#2E1D1B" />
            <polygon points="260,340 470,235 470,250 260,355" fill="#4E342E" />

          </svg>
        </div>

        {/* Dynamic Instructional banner matching edit states */}
        <div className="absolute top-4 inset-x-4 flex justify-between items-center pointer-events-none">
          <span className="text-[10px] text-zinc-400 font-black tracking-widest bg-zinc-950/80 px-2.5 py-1 rounded-full border border-zinc-850">
            {getFloorColors().name} 인테리어
          </span>
          <span className="text-[10px] text-zinc-300 font-medium bg-zinc-950/85 px-3 py-1 rounded-full border border-zinc-800 flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>{selectedItemId ? '💡 바닥 타일을 클릭해서 가구를 바로 옮기세요' : '🛋️ 배치된 가구를 직접 눌러서 자유롭게 배치!'}</span>
          </span>
        </div>

        {/* Active Placement Commander HUD Panel */}
        {selectedItemId && selectedItemObj && selectedPos && (
          <div className="w-full mt-4 bg-zinc-900 border-2 border-yellow-500/60 p-4 rounded-3xl text-white transform scale-100 transition-all duration-300 relative z-20 shadow-lg">
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{selectedItemObj.emoji}</span>
                <div>
                  <h4 className="text-xs font-black text-yellow-400 flex items-center gap-1">
                    <span>{selectedItemObj.name} 배치 편집 중</span>
                    <span className="text-[9px] bg-yellow-500/20 text-yellow-300 px-1.5 py-0.5 rounded font-bold">
                      ({selectedPos.col}, {selectedPos.row})
                    </span>
                  </h4>
                  <p className="text-[9px] text-zinc-400">자유 패드 제어 및 미러링 대칭을 통해 방을 솜씨 좋게 가꾸어 보세요.</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={toggleFlip}
                  className="bg-zinc-800 hover:bg-zinc-700 text-yellow-400 text-[10px] font-black px-3 py-2 rounded-xl border border-zinc-700 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                  title="가구 가로 방향 대칭 뒤집기"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>방향 뒤집기 ({selectedPos.flipped ? '좌측' : '우측'})</span>
                </button>
                <button
                  onClick={putAway}
                  className="bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 text-[10px] font-black px-3 py-2 rounded-xl border border-rose-900 flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                  title="방안에서 회수하여 보관 상자로 보내기"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>창고 보관</span>
                </button>
                <button
                  onClick={() => setSelectedItemId(null)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black px-3.5 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>배치 완료</span>
                </button>
              </div>
            </div>

            {/* Micro D-Pad Arrow key controllers inside HUD */}
            <div className="mt-3 flex items-center justify-between border-t border-zinc-800 pt-3">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">미세 방향 조정 패드</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => moveSelected(-1, 0)}
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs text-zinc-200 border border-zinc-750 transition-all font-bold active:scale-95 cursor-pointer"
                  title="맨 뒤 왼쪽 (Col-)"
                >
                  ◀
                </button>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => moveSelected(0, -1)}
                    className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs text-zinc-200 border border-zinc-750 transition-all font-bold active:scale-95 cursor-pointer"
                    title="맨 뒤 오른쪽 (Row-)"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => moveSelected(0, 1)}
                    className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs text-zinc-200 border border-zinc-750 transition-all font-bold active:scale-95 cursor-pointer"
                    title="앞쪽 왼쪽 (Row+)"
                  >
                    ▼
                  </button>
                </div>
                <button
                  onClick={() => moveSelected(1, 0)}
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-xs text-zinc-200 border border-zinc-750 transition-all font-bold active:scale-95 cursor-pointer"
                  title="앞쪽 오른쪽 (Col+)"
                >
                  ▶
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Owned Furniture Closet List */}
      <div className="bg-white/95 backdrop-blur-md p-5 rounded-[2rem] border-2 border-emerald-100 shadow-sm">
        <h4 className="text-xs font-black text-emerald-800 tracking-wide mb-3 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-emerald-650" />
          <span>내 가방 (보유한 가구) ({ownedItems.length}개 소유 중)</span>
        </h4>

        {ownedItems.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-zinc-200 rounded-3xl">
            <span className="text-3xl block animate-bounce">🧸</span>
            <p className="text-xs font-black text-zinc-500 mt-2">창고가 가볍게 비어 있습니다.</p>
            <p className="text-[10px] text-zinc-400 mt-1 font-medium">
              해피 상점 🛍️ 에서 <strong>침대, 러그, 인형, 몬스테라 🌱</strong>를 구입하여 이 방을 꾸며보세요!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ownedItems.map((item, idx) => {
              const placed = isPlaced(item.id);

              return (
                <div
                  key={item.id}
                  className={`bg-white border-2 rounded-2xl p-3 flex flex-col justify-between items-center transition-all hover:border-emerald-300 shadow-xs ${
                    selectedItemId === item.id ? 'border-yellow-400 bg-yellow-50/20 shadow-md ring-2 ring-yellow-400/20' : 'border-zinc-200'
                  }`}
                >
                  <div className="text-center flex flex-col items-center">
                    <div className="w-16 h-16 flex items-center justify-center mb-1 drop-shadow-sm select-none">
                      {renderFurnitureSVG(item.id, item.emoji)}
                    </div>
                    <p className="text-xs font-black text-zinc-800">{item.name}</p>
                    <span className="text-[9px] bg-zinc-100 text-zinc-500 font-extrabold px-1.5 py-0.5 rounded-full mt-1">
                      {item.type}
                    </span>
                  </div>

                  <div className="mt-3 w-full flex flex-col gap-1.5">
                    <button
                      id={`toggle-placement-${item.id}`}
                      onClick={() => {
                        const nextPlacedState = !placed;
                        if (nextPlacedState) {
                          // Automatically place at an unoccupied or center spot and start editing positions instantly!
                          onPlaceFurniture(item.id, true, 2, 2, false);
                          setSelectedItemId(item.id);
                        } else {
                          onPlaceFurniture(item.id, false);
                          if (selectedItemId === item.id) setSelectedItemId(null);
                        }
                        playSelect();
                      }}
                      className={`w-full py-2 rounded-xl text-[10px] font-black border transition-all cursor-pointer ${
                        placed
                          ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 shadow-xs'
                      }`}
                    >
                      {placed ? '📦 창고에 넣어 보관' : '✨ 방안에 전격 배치'}
                    </button>

                    {placed && (
                      <button
                        onClick={() => {
                          setSelectedItemId(selectedItemId === item.id ? null : item.id);
                          playSelect();
                        }}
                        className={`w-full py-1.5 rounded-lg text-[9px] font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                          selectedItemId === item.id
                            ? 'bg-yellow-500 border-yellow-600 text-white'
                            : 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200'
                        }`}
                      >
                        <Move className="w-3 h-3" />
                        <span>{selectedItemId === item.id ? '배치 수정 중...' : '위치 옮기기'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
