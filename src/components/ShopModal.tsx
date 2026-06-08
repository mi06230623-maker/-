import React, { useState } from 'react';
import { CropType, CROPS, AnimalType, ANIMALS, FURNITURE, FurnitureItem, GameState } from '../types';
import { playBuy, playSelect } from '../utils/audio';

interface ShopModalProps {
  gold: number;
  inventory: GameState['inventory'];
  ownedFurnitureIds: string[];
  activeSeason: string;
  onBuySeeds: (type: CropType, qty: number, cost: number) => void;
  onBuyAnimal: (type: AnimalType, name: string, cost: number) => void;
  onBuyHay: (qty: number, cost: number) => void;
  onBuyFurniture: (item: FurnitureItem) => void;
  onSellCrops: (type: CropType, qty: number, gains: number) => void;
  onSellProducts: (productName: string, qty: number, gains: number) => void;
}

const renderFurnitureSVG = (id: string, fallbackEmoji: string): React.ReactNode => {
  if (id === 'bed_straw') {
    return (
      <svg className="w-16 h-12 filter drop-shadow-md" viewBox="0 0 100 80">
        <rect x="5" y="10" width="8" height="60" fill="#5c2e0b" rx="2" />
        <rect x="87" y="10" width="8" height="60" fill="#5c2e0b" rx="2" />
        <rect x="13" y="15" width="74" height="25" fill="#8B5A2B" rx="1" />
        <rect x="10" y="32" width="80" height="25" fill="#D1B48C" rx="3" stroke="#8B5A2B" strokeWidth="1" />
        <path d="M 12,35 H 88 M 12,40 H 88 M 12,45 H 88" stroke="#CD853F" strokeWidth="0.8" opacity="0.6" />
        <rect x="25" y="30" width="55" height="27" fill="#F5F5DC" rx="2" stroke="#D2B48C" strokeWidth="1" />
        <rect x="70" y="32" width="15" height="10" fill="#FAF0E6" rx="2" stroke="#D2B48C" strokeWidth="0.8" />
        <rect x="5" y="45" width="8" height="25" fill="#5c2e0b" rx="2" />
        <rect x="87" y="45" width="8" height="25" fill="#5c2e0b" rx="2" />
        <rect x="13" y="48" width="74" height="15" fill="#8B5A2B" rx="1" />
      </svg>
    );
  }

  if (id === 'bed_royal') {
    return (
      <svg className="w-16 h-12 filter drop-shadow-md" viewBox="0 0 100 80">
        <path d="M 10,50 L 10,10 Q 50,-5 90,10 L 90,50 Z" fill="#3E2723" />
        <circle cx="50" cy="8" r="4" fill="#FFD700" />
        <path d="M 18,18 Q 50,4 82,18" stroke="#FFD700" strokeWidth="1.5" fill="none" />
        <rect x="4" y="6" width="7" height="64" fill="#1b0c07" rx="1" />
        <rect x="89" y="6" width="7" height="64" fill="#1b0c07" rx="1" />
        <circle cx="7.5" cy="5" r="3.5" fill="#FFD700" />
        <circle cx="92.5" cy="5" r="3.5" fill="#FFD700" />
        <rect x="10" y="32" width="80" height="24" fill="#E0E0E0" rx="2" />
        <rect x="15" y="30" width="70" height="26" fill="#1A237E" rx="2" stroke="#0D47A1" strokeWidth="1" />
        <path d="M 15,48 H 85" stroke="#FFD700" strokeWidth="1.5" strokeDasharray="3,2" />
        <rect x="62" y="28" width="12" height="12" fill="#FFFFFF" rx="2" stroke="#CFD8DC" strokeWidth="0.8" />
        <rect x="74" y="28" width="12" height="12" fill="#FFFFFF" rx="2" stroke="#CFD8DC" strokeWidth="0.8" />
        <path d="M 10,52 Q 50,48 90,52 L 90,62 H 10 Z" fill="#3D2723" />
        <rect x="10" y="52" width="80" height="2" fill="#FFD700" />
      </svg>
    );
  }

  if (id === 'rug_bear') {
    return (
      <svg className="w-16 h-10" viewBox="0 0 120 40">
        <rect x="10" y="6" width="100" height="28" fill="#D2B48C" rx="4" stroke="#8B5A2B" strokeWidth="1.2" />
        <rect x="18" y="10" width="84" height="20" fill="none" stroke="#CD853F" strokeWidth="1.5" strokeDasharray="6,4" />
        <rect x="35" y="13" width="50" height="14" fill="none" stroke="#8B5A2B" strokeWidth="0.8" />
        <path d="M 10,7 L 6,7 M 10,12 L 6,12 M 10,17 L 6,17 M 10,22 L 6,22 M 10,27 L 6,27 M 10,32 L 6,32" stroke="#8B5A2B" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M 110,7 L 114,7 M 110,12 L 114,12 M 110,17 L 114,17 M 110,22 L 114,22 M 110,27 L 114,27 M 110,32 L 114,32" stroke="#8B5A2B" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'rug_star') {
    return (
      <svg className="w-16 h-10" viewBox="0 0 120 40">
        <rect x="8" y="5" width="104" height="30" fill="#E8EAF6" rx="6" stroke="#3F51B5" strokeWidth="1.8" />
        <g stroke="#3F51B5" strokeWidth="1.2" fill="none">
          <path d="M 20,20 L 30,10 L 40,20 L 30,30 Z" fill="#C5CAE9" />
          <path d="M 40,20 L 50,10 L 60,20 L 50,30 Z" />
          <path d="M 60,20 L 70,10 L 80,20 L 70,30 Z" fill="#C5CAE9" />
          <path d="M 80,20 L 90,10 L 100,20 L 90,30 Z" />
          <rect x="14" y="9" width="92" height="22" stroke="#3F51B5" strokeWidth="1" strokeDasharray="3,1" />
        </g>
        <g stroke="#ECEFF1" strokeWidth="1.5">
          <line x1="8" y1="7" x2="4" y2="7" strokeLinecap="round" />
          <line x1="8" y1="12" x2="4" y2="12" strokeLinecap="round" />
          <line x1="8" y1="17" x2="4" y2="17" strokeLinecap="round" />
          <line x1="8" y1="22" x2="4" y2="22" strokeLinecap="round" />
          <line x1="8" y1="27" x2="4" y2="27" strokeLinecap="round" />
          <line x1="8" y1="32" x2="4" y2="32" strokeLinecap="round" />
          <line x1="112" y1="7" x2="116" y2="7" strokeLinecap="round" />
          <line x1="112" y1="12" x2="116" y2="12" strokeLinecap="round" />
          <line x1="112" y1="17" x2="116" y2="17" strokeLinecap="round" />
          <line x1="112" y1="22" x2="116" y2="22" strokeLinecap="round" />
          <line x1="112" y1="27" x2="116" y2="27" strokeLinecap="round" />
          <line x1="112" y1="32" x2="116" y2="32" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (id === 'plush_bunny') {
    return (
      <svg className="w-12 h-12 filter drop-shadow-sm" viewBox="0 0 40 40">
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
      <svg className="w-12 h-12 filter drop-shadow-sm" viewBox="0 0 40 40">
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
      <svg className="w-16 h-12 filter drop-shadow-lg" viewBox="0 0 100 80">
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
        <path d="M 44,65 Q 50,45 52,48 Q 54,43 56,65 Z" fill="#FFB300" opacity="0.9" className="animate-pulse" />
        <path d="M 47,65 Q 50,52 51,54 Q 52,50 53,65 Z" fill="#FF3D00" opacity="0.9" className="animate-pulse" />
      </svg>
    );
  }

  if (id === 'plant_cozy') {
    return (
      <svg className="w-12 h-12 filter drop-shadow-md" viewBox="0 0 60 70">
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
      <svg className="w-16 h-12 filter drop-shadow-md" viewBox="0 0 100 80">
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
      <svg className="w-12 h-12 filter drop-shadow-md" viewBox="0 0 60 70">
        <polygon points="22,65 38,65 34,68 26,68" fill="#8B4513" stroke="#5D4037" strokeWidth="1" />
        <line x1="30" y1="42" x2="30" y2="65" stroke="#CD853F" strokeWidth="3" strokeLinecap="round" />
        <polygon points="18,42 42,42 48,18 12,18" fill="#FFF9C4" stroke="#FBC02D" strokeWidth="1.2" />
        <circle cx="30" cy="30" r="14" fill="#FFEB3B" opacity="0.2" className="animate-pulse" />
      </svg>
    );
  }

  if (id === 'sofa_relax') {
    return (
      <svg className="w-14 h-12 filter drop-shadow-md" viewBox="0 0 80 70">
        <ellipse cx="40" cy="62" rx="30" ry="6" fill="rgba(62,39,35,0.18)" />
        <rect x="15" y="52" width="6" height="10" fill="#5D4037" rx="1.5" />
        <rect x="59" y="52" width="6" height="10" fill="#5D4037" rx="1.5" />
        <rect x="10" y="32" width="60" height="22" fill="#0284C7" rx="6" stroke="#0369A1" strokeWidth="1" />
        <rect x="14" y="38" width="52" height="14" fill="#0EA5E9" rx="4" />
        <rect x="6" y="24" width="10" height="24" fill="#0369A1" rx="4" />
        <rect x="64" y="24" width="10" height="24" fill="#0369A1" rx="4" />
        <rect x="14" y="10" width="52" height="26" fill="#38BDF8" rx="8" stroke="#0284C7" strokeWidth="1" />
      </svg>
    );
  }

  return <span className="text-3xl filter drop-shadow">{fallbackEmoji}</span>;
};

export const ShopModal: React.FC<ShopModalProps> = ({
  gold,
  inventory,
  ownedFurnitureIds,
  activeSeason,
  onBuySeeds,
  onBuyAnimal,
  onBuyHay,
  onBuyFurniture,
  onSellCrops,
  onSellProducts,
}) => {
  const [activeTab, setActiveTab] = useState<'BUY_SEEDS' | 'BUY_ANIMALS' | 'BUY_FURNITURE' | 'SELL'>('BUY_SEEDS');
  const [animalNameInput, setAnimalNameInput] = useState<Record<AnimalType, string>>({
    CHICKEN: '삐약이',
    SHEEP: '솜뭉치',
    COW: '우유왕',
    DUCK: '덕구',
  });

  const handleSeedPurchase = (type: CropType) => {
    const crop = CROPS[type];
    if (gold < crop.seedPrice) {
      alert('⚠️ 골드가 부족합니다!');
      return;
    }
    onBuySeeds(type, 1, crop.seedPrice);
    playBuy();
  };

  const handleHayPurchase = () => {
    const hayPrice = 6;
    if (gold < hayPrice) {
      alert('⚠️ 골드가 부족합니다!');
      return;
    }
    onBuyHay(1, hayPrice);
    playBuy();
  };

  const handleAdoptAnimal = (type: AnimalType) => {
    const info = ANIMALS[type];
    if (gold < info.buyPrice) {
      alert('⚠️ 골드가 부족합니다!');
      return;
    }
    const name = animalNameInput[type] || info.name;
    onBuyAnimal(type, name, info.buyPrice);
    playBuy();
    // Reset custom name suggestion
    setAnimalNameInput(prev => ({ ...prev, [type]: type === 'CHICKEN' ? '삐약이' : type === 'SHEEP' ? '솜뭉치' : type === 'COW' ? '우유왕' : '덕구' }));
  };

  const handleFurniturePurchase = (item: FurnitureItem) => {
    if (gold < item.price) {
      alert('⚠️ 골드가 부족합니다!');
      return;
    }
    onBuyFurniture(item);
    playBuy();
  };

  // Sell actions
  const handleSellingCrop = (type: CropType) => {
    const qty = inventory.crops[type] || 0;
    if (qty <= 0) return;
    const item = CROPS[type];
    const totalGains = item.sellPrice * qty;
    onSellCrops(type, qty, totalGains);
    playBuy();
  };

  const handleSellingProduct = (name: string) => {
    const qty = inventory.animalProducts[name] || 0;
    if (qty <= 0) return;
    
    // Find matching animal product price
    let unitPrice = 15;
    if (name.includes('우유')) unitPrice = 50;
    if (name.includes('양털')) unitPrice = 35;
    if (name.includes('오리알')) unitPrice = 28;

    const totalGains = unitPrice * qty;
    onSellProducts(name, qty, totalGains);
    playBuy();
  };

  return (
    <div id="shop-modal" className="bg-white/95 border-4 border-amber-300 rounded-3xl p-5 shadow-lg flex flex-col gap-4">
      {/* Shop Header & Gold Display */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b pb-3 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🏪</span>
          <div>
            <h3 className="text-lg font-black text-zinc-800">코코의 아기자기 마을 잡화점</h3>
            <p className="text-[10px] text-emerald-700 font-extrabold tracking-wider">
              현재 마을 계절: {activeSeason === 'SPRING' ? '🌸 봄' : activeSeason === 'SUMMER' ? '🌻 여름' : activeSeason === 'AUTUMN' ? '🍁 가을' : '❄️ 겨울'}
            </p>
          </div>
        </div>

        <div className="bg-amber-100 border border-amber-300 px-4 py-1.5 rounded-2xl flex items-center gap-1.5 shadow-inner">
          <span className="text-sm">💰</span>
          <span id="shop-gold-display" className="text-base font-extrabold text-amber-800">{gold}G</span>
        </div>
      </div>

      {/* Shop Sub Tabs */}
      <div className="flex flex-wrap gap-1 bg-zinc-100 p-1 rounded-2xl">
        <button
          id="tab-buy-seeds"
          onClick={() => { setActiveTab('BUY_SEEDS'); playSelect(); }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'BUY_SEEDS' ? 'bg-white text-zinc-800 shadow' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          🌱 계절 씨앗 & 건초
        </button>
        <button
          id="tab-buy-animals"
          onClick={() => { setActiveTab('BUY_ANIMALS'); playSelect(); }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'BUY_ANIMALS' ? 'bg-white text-zinc-800 shadow' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          🐄 아기 가축 분양
        </button>
        <button
          id="tab-buy-furniture"
          onClick={() => { setActiveTab('BUY_FURNITURE'); playSelect(); }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'BUY_FURNITURE' ? 'bg-white text-zinc-800 shadow' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          🎁 감성 가구 구매
        </button>
        <button
          id="tab-sell"
          onClick={() => { setActiveTab('SELL'); playSelect(); }}
          className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SELL' ? 'bg-green-600 text-white shadow' : 'text-green-700 hover:bg-green-50'
          }`}
        >
          🧺 풍요로운 수확품 판매
        </button>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[260px] max-h-[380px] overflow-y-auto pr-1">
        {/* BUY SEEDS & HAY PANEL */}
        {activeTab === 'BUY_SEEDS' && (
          <div className="flex flex-col gap-3">
            {/* Special Hay sack item */}
            <div className="bg-amber-50/50 border border-amber-200 rounded-2xl p-3 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🌾</span>
                <div>
                  <h4 className="text-xs font-black text-amber-900">맛있는 건초</h4>
                  <p className="text-[10px] text-amber-700 leading-relaxed">양, 소, 닭의 여물을 채우기 위해 필수로 소모됩니다.</p>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold">가격: 6 G</span>
                </div>
              </div>
              <button
                id="buy-hay"
                onClick={handleHayPurchase}
                className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[11px] px-4 py-1.5 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                구매하기
              </button>
            </div>

            {/* Seeds inventory details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(CROPS) as CropType[]).map(type => {
                const info = CROPS[type];
                const isCurrentSeason = info.seasons.includes(activeSeason as any);

                return (
                  <div
                    key={type}
                    className={`border rounded-2xl p-3 flex items-center justify-between transition-all ${
                      isCurrentSeason
                        ? 'bg-emerald-50/30 border-emerald-200'
                        : 'bg-zinc-50 border-zinc-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{info.emoji}</span>
                      <div>
                        <h4 className="text-xs font-black text-zinc-800">
                          {info.name} 씨앗 {isCurrentSeason && <span className="text-[9px] text-emerald-600 font-bold ml-1">제철 ⭐</span>}
                        </h4>
                        <p className="text-[9px] text-zinc-400 mt-0.5 leading-none">성장: {info.growthDays}일 | 판매가: {info.sellPrice}G</p>
                        <p className="text-[9px] text-emerald-700 font-extrabold mt-1">씨앗 가격: {info.seedPrice}G</p>
                      </div>
                    </div>

                    <button
                      id={`buy-seed-${type}`}
                      onClick={() => handleSeedPurchase(type)}
                      className={`font-black text-[10px] py-1.5 px-3 rounded-xl transition-all shadow-sm cursor-pointer ${
                        isCurrentSeason
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                          : 'bg-zinc-300 text-zinc-600 cursor-not-allowed'
                      }`}
                    >
                      {isCurrentSeason ? '구입하기' : '금지 계절'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BUY ANIMALS PANEL */}
        {activeTab === 'BUY_ANIMALS' && (
          <div className="grid grid-cols-1 gap-3">
            {(Object.keys(ANIMALS) as AnimalType[]).map(type => {
              const info = ANIMALS[type];

              return (
                <div
                  key={type}
                  className="bg-white border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-400 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{info.emoji}</span>
                    <div>
                      <h4 className="text-sm font-black text-zinc-800">{info.name}</h4>
                      <p className="text-[10px] text-zinc-500 max-w-[260px] leading-relaxed mt-0.5">
                        매일 밥을 먹으면 <span className="font-bold">{info.productName}({info.productPrice}G)</span>을(를) 생산합니다.
                      </p>
                      <p className="text-xs text-amber-700 font-black mt-1">입양 비용: {info.buyPrice}G</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Custom Name input box */}
                    <input
                      type="text"
                      id={`animal-name-input-${type}`}
                      value={animalNameInput[type]}
                      onChange={(e) => setAnimalNameInput(prev => ({ ...prev, [type]: e.target.value }))}
                      placeholder="이름 짓기"
                      className="border border-zinc-200 rounded-xl px-2.5 py-1 text-xs font-bold w-20 text-center"
                    />

                    <button
                      id={`adopt-${type}`}
                      onClick={() => handleAdoptAnimal(type)}
                      className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-xs px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer shrink-0"
                    >
                      분양받기
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* BUY FURNITURE PANEL */}
        {activeTab === 'BUY_FURNITURE' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FURNITURE.map(item => {
              const isOwned = ownedFurnitureIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`border rounded-2xl p-3 flex items-center justify-between transition-all ${
                    isOwned
                      ? 'bg-zinc-100 border-zinc-200 opacity-50'
                      : 'bg-white border-zinc-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-16 h-12 flex items-center justify-center filter drop-shadow select-none">{renderFurnitureSVG(item.id, item.emoji)}</div>
                    <div>
                      <h4 className="text-xs font-black text-zinc-800">{item.name}</h4>
                      <p className="text-[9px] text-zinc-400 font-bold block">{item.type} 가구</p>
                      <p className="text-[10px] text-amber-700 font-black mt-1">가격: {item.price}G</p>
                    </div>
                  </div>

                  <button
                    id={`buy-furniture-${item.id}`}
                    disabled={isOwned}
                    onClick={() => handleFurniturePurchase(item)}
                    className={`font-black text-[10px] py-1.5 px-3 rounded-xl transition-all shadow-sm cursor-pointer ${
                      isOwned
                        ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    }`}
                  >
                    {isOwned ? '보유중' : '구매'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* SELL HARVESTED ITEMS PANEL */}
        {activeTab === 'SELL' && (
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-extrabold text-green-800 tracking-wider">🌾 수확한 풍성한 작물 전량 벌크 납품</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(CROPS) as CropType[]).map(type => {
                const qty = inventory.crops[type] || 0;
                const info = CROPS[type];

                return (
                  <div
                    key={type}
                    className={`border rounded-2xl p-3 flex items-center justify-between transition-all ${
                      qty > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-zinc-50/50 border-zinc-100 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{info.emoji}</span>
                      <div>
                        <h4 className="text-xs font-black text-zinc-800">{info.name} ({qty}개 소유)</h4>
                        <p className="text-[10px] text-emerald-800 font-black mt-0.5">단가: {info.sellPrice}G</p>
                      </div>
                    </div>

                    <button
                      id={`sell-crop-${type}`}
                      disabled={qty <= 0}
                      onClick={() => handleSellingCrop(type)}
                      className={`font-black text-[10px] py-1.5 px-3.5 rounded-xl transition-all shadow-sm cursor-pointer ${
                        qty > 0
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                      }`}
                    >
                      {qty > 0 ? `전원 판매 (+${info.sellPrice * qty}G)` : '없음'}
                    </button>
                  </div>
                );
              })}
            </div>

            <h4 className="text-xs font-extrabold text-green-800 tracking-wider mt-2">🥛 목장 축산품 특급 납품</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.keys(inventory.animalProducts).map(pName => {
                const qty = inventory.animalProducts[pName] || 0;
                let emoji = '🥚';
                let price = 15;
                if (pName.includes('우유')) {
                  emoji = '🥛';
                  price = 50;
                }
                if (pName.includes('양털')) {
                  emoji = '🧶';
                  price = 35;
                }
                if (pName.includes('오리알')) {
                  emoji = '🪺';
                  price = 28;
                }

                return (
                  <div
                    key={pName}
                    className={`border rounded-2xl p-3 flex items-center justify-between transition-all ${
                      qty > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-zinc-50/50 border-zinc-100 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{emoji}</span>
                      <div>
                        <h4 className="text-xs font-black text-zinc-800">{pName} ({qty}개 소유)</h4>
                        <p className="text-[10px] text-emerald-800 font-black mt-0.5">단가: {price}G</p>
                      </div>
                    </div>

                    <button
                      id={`sell-product-${pName}`}
                      disabled={qty <= 0}
                      onClick={() => handleSellingProduct(pName)}
                      className={`font-black text-[10px] py-1.5 px-3.5 rounded-xl transition-all shadow-sm cursor-pointer ${
                        qty > 0
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                      }`}
                    >
                      {qty > 0 ? `전원 판매 (+${price * qty}G)` : '없음'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
