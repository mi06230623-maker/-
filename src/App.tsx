import React, { useState } from 'react';
import {
  Season,
  CropType,
  CROPS,
  AnimalType,
  ANIMALS,
  FURNITURE,
  FurnitureItem,
  Villager,
  Quest,
  INITIAL_QUESTS,
  GameState,
  FarmTile,
  AnimalInstance
} from './types';
import { FarmGrid } from './components/FarmGrid';
import { AnimalPen } from './components/AnimalPen';
import { HouseRoom } from './components/HouseRoom';
import { CozyKitchen } from './components/CozyKitchen';
import { TownSquare } from './components/TownSquare';
import { ShopModal } from './components/ShopModal';
import { SeasonEvent } from './components/SeasonEvent';
import { VillageMap } from './components/VillageMap';
import {
  Sparkles,
  Coins,
  Sun,
  Moon,
  Info,
  Layers,
  Award,
  LogOut,
  Flower,
  Home,
  MessageSquare,
  Compass,
  ShoppingBag,
  Bell,
  Volume2,
  Trash2,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { playBuy, playHarvest, playPet, playSelect, playUpgrade } from './utils/audio';

// Dynamic background styling matching seasons for Frosted Glass feel
const SEASON_CONFIG = {
  SPRING: {
    bg: 'from-[#FFE6EB] via-[#FFF3F6] to-[#E8F8EB]',
    spotColor1: 'bg-pink-300/30',
    spotColor2: 'bg-emerald-200/30',
    badge: 'bg-pink-100/80 text-pink-700 border-pink-200',
    label: '🌸 봄 (Spring)',
    musicEmotion: '살랑살랑 봄바람이 부는 따스한 계절',
  },
  SUMMER: {
    bg: 'from-[#E1F2FF] via-[#FFFBEB] to-[#EAFCE9]',
    spotColor1: 'bg-indigo-200/30',
    spotColor2: 'bg-yellow-200/30',
    badge: 'bg-[#5D9C68]/20 text-[#5D9C68] border-[#5D9C68]/30',
    label: '🌻 여름 (Summer)',
    musicEmotion: '푸른 바다가 아른거리는 청량한 계절',
  },
  AUTUMN: {
    bg: 'from-[#FFF3E3] via-[#FAF9E0] to-[#FFEBD6]',
    spotColor1: 'bg-orange-300/20',
    spotColor2: 'bg-amber-200/30',
    badge: 'bg-orange-100/80 text-orange-700 border-orange-200',
    label: '🎃 가을 (Autumn)',
    musicEmotion: '단풍잎이 부드럽게 지는 풍요로운 계절',
  },
  WINTER: {
    bg: 'from-[#EDF8FF] via-[#FFFFFF] to-[#E9F0FF]',
    spotColor1: 'bg-blue-300/25',
    spotColor2: 'bg-purple-200/20',
    badge: 'bg-blue-100/80 text-blue-700 border-blue-200',
    label: '⛄ 겨울 (Winter)',
    musicEmotion: '하얗게 함박눈이 내리는 포근한 계절',
  },
};

export default function App() {
  // --- Game Core States ---
  const [gameState, setGameState] = useState<GameState>({
    gold: 240, // Increased starting gold so user has options to enjoy right away
    day: 1,
    season: 'SPRING',
    tiles: Array.from({ length: 16 }).map((_, i) => ({
      id: i,
      state: i < 3 ? 'PLOWED' : 'EMPTY', // Let's plow 3 tiles to start with to guide them
      growthProgress: 0,
      watered: false,
    })),
    animals: [
      {
        id: 'chk_1',
        type: 'CHICKEN',
        customName: '치코치코 꼬꼬 🐤',
        age: 1,
        happiness: 80,
        hunger: 10,
        hasProduct: true, // starts with product so player can harvest and sell
        isBaby: false,
        pettedToday: false,
        x: 40,
        y: 40,
      }
    ],
    furnitureInventory: ['plant_cozy'], // Start with cozy monsetra plant decoration!
    placedFurniture: ['plant_cozy'],
    furniturePositions: {
      'plant_cozy': { col: 2, row: 2, flipped: false },
    },
    villagers: [
      {
        id: 'luna',
        name: '루나 (Luna)',
        avatar: 'luna',
        greeting: '어서 오세요! 우리 빵집에서 구울 꽃잎 쿠키와 달코미 딸기 가득 디저트를 만들고 있어요. 🥧',
        story: '마을의 다정한 제빵소 소녀로, 달콤한 딸기를 가방 한가득 가져다주면 수제 딸기타르트를 선물로 준답니다.',
        lovedCrop: 'STRAWBERRY',
        friendship: 12,
        giftCount: 0,
        hasGiftedToday: false,
        hasTalkedToday: false,
        currentDialog: '마을 사람들과 다 함께 모여 맛있는 봄 맞이 티타임을 여는 것이 제 소원이에요!',
      },
      {
        id: 'oliver',
        name: '올리버 (Oliver)',
        avatar: 'oliver',
        greeting: '허허, 새로 이사 온 우리 조꼬마 꼬마 농부로구만. 따뜻한 보금자리에는 수제 소나무 울타리가 으뜸이지! 🪵',
        story: '귀여운 감자 장난감을 이웃들에게 깎아 주기 좋아하는, 솜씨가 제일 멋진 친절한 목공 장인 할아버지.',
        lovedCrop: 'POTATO',
        friendship: 10,
        giftCount: 0,
        hasGiftedToday: false,
        hasTalkedToday: false,
        currentDialog: '내 전용 목공소에서 쓰다 남은 원목 자재들로 가구를 뚝딱뚝딱 만들어 두었으니 놀러 오라구.',
      },
      {
        id: 'chloe',
        name: '클로에 (Chloe)',
        avatar: 'chloe',
        greeting: '반가워요! 오늘은 이 예쁜 계절 꽃들과 수생 수풀들의 도감을 아기자기하게 채워 넣고 있어요! 🔬',
        story: '귀여운 꽃도감을 만들고 있는 눈부신 초보 연금술사 소녀. 아침마다 이슬을 모아 비약을 연구합니다.',
        lovedCrop: 'SUNFLOWER',
        friendship: 15,
        giftCount: 0,
        hasGiftedToday: false,
        hasTalkedToday: false,
        currentDialog: '노랗게 화창한 해바라기 물결을 농장에서 본다면 마음까지 완전 봄기운으로 가득 찰 거 예요!',
      }
    ],
    quests: INITIAL_QUESTS,
    houseLevel: 1,
    hayCount: 12,
    inventory: {
      seeds: {
        STRAWBERRY: 5,
        POTATO: 3,
        WATERMELON: 0,
        SUNFLOWER: 0,
        CORN: 0,
        PUMPKIN: 0,
        CARROT: 2,
        CABBAGE: 0,
        SWEET_POTATO: 0,
        GRAPE: 0,
      },
      crops: {
        STRAWBERRY: 0,
        POTATO: 0,
        WATERMELON: 0,
        SUNFLOWER: 0,
        CORN: 0,
        PUMPKIN: 0,
        CARROT: 0,
        CABBAGE: 0,
        SWEET_POTATO: 0,
        GRAPE: 0,
      },
      animalProducts: {
        '신선한 달걀': 0,
        '부드러운 양털': 0,
        '고소한 우유': 0,
        '영양만점 오리알': 0,
      },
      cookedDishes: {},
    },
    eventStatus: {
      playedToday: false,
      score: 0,
    },
  });

  // --- UI Layout state ---
  const [activeTab, setActiveTab] = useState<'FARM' | 'ANIMALS' | 'TOWN' | 'HOUSE' | 'SHOP' | 'FESTIVAL'>('FARM');
  const [houseSubTab, setHouseSubTab] = useState<'DECOR' | 'KITCHEN'>('DECOR');
  const [notification, setNotification] = useState<string | null>('🏡 달콤코코 힐링 농장에 오신 것을 환영합니다! 사랑스러운 작물과 동물들을 예쁘게 가꿔보세요.');
  const [nightReportModal, setNightReportModal] = useState<{
    open: boolean;
    dayAdvanced: number;
    cropUpdateText: string[];
    animalUpdateText: string[];
    questUnlockText: string[];
  } | null>(null);

  // Helper trigger notifications
  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(prev => (prev === msg ? null : prev));
    }, 5000);
  };

  // --- FARMING GRID ACTIONS ---
  const handleTileAction = (tileId: number, actionType: 'PLOW' | 'WATER' | 'PLANT' | 'HARVEST', seedType?: CropType) => {
    setGameState(prev => {
      // Find the specific tile to get its cropType if harvesting
      const targetTile = prev.tiles.find(t => t.id === tileId);
      const actualHarvestCrop = actionType === 'HARVEST' ? targetTile?.cropType : undefined;
      const effectiveSeedType = seedType || actualHarvestCrop;

      const nextTiles = prev.tiles.map(tile => {
        if (tile.id !== tileId) return tile;

        if (actionType === 'PLOW') {
          return { ...tile, state: 'PLOWED' as const };
        }
        if (actionType === 'WATER') {
          return { ...tile, watered: true };
        }
        if (actionType === 'PLANT' && seedType) {
          return {
            ...tile,
            state: 'PLANTED' as const,
            cropType: seedType,
            growthProgress: 0,
          };
        }
        if (actionType === 'HARVEST' && tile.cropType) {
          return {
            ...tile,
            state: 'EMPTY' as const,
            cropType: undefined,
            growthProgress: 0,
            watered: false,
          };
        }
        return tile;
      });

      // Update inventory upon planting/harvesting
      const updatedInventory = { ...prev.inventory };
      if (actionType === 'PLANT' && seedType) {
        updatedInventory.seeds = {
          ...updatedInventory.seeds,
          [seedType]: Math.max(0, updatedInventory.seeds[seedType] - 1),
        };
        notify(`🌱 ${CROPS[seedType].name}을 밭에 심었습니다! 물을 주어 가꿔보세요.`);
      }

      if (actionType === 'HARVEST' && effectiveSeedType) {
        updatedInventory.crops = {
          ...updatedInventory.crops,
          [effectiveSeedType]: (updatedInventory.crops[effectiveSeedType] || 0) + 1,
        };
        const cropName = CROPS[effectiveSeedType].name;
        const cropEmoji = CROPS[effectiveSeedType].emoji;
        notify(`✨ 신선하고 귀여운 ${cropEmoji} ${cropName}(을)를 수확했습니다! 상점에 팔거나 주민에게 선물하세요.`);
        playHarvest();
      }

      return {
        ...prev,
        tiles: nextTiles,
        inventory: updatedInventory,
      };
    });
  };

  // --- ANIMAL PEN ACTIONS ---
  const handleFeedAnimal = (animalId: string) => {
    if (gameState.hayCount <= 0) {
      notify('⚠️ 동물 사료 건초가 부족합니다! 상점에서 구매하세요.');
      return;
    }

    setGameState(prev => {
      const nextAnimals = prev.animals.map(ani => {
        if (ani.id !== animalId) return ani;
        return {
          ...ani,
          hunger: Math.max(0, ani.hunger - 40),
          happiness: Math.min(100, ani.happiness + 20),
        };
      });

      playSelect();
      return {
        ...prev,
        hayCount: prev.hayCount - 1,
        animals: nextAnimals,
      };
    });
    notify('🌾 아주 맛있는 유기농 건초를 먹였습니다! 아기 동물이 무척 좋아해요.');
  };

  const handlePetAnimal = (animalId: string) => {
    setGameState(prev => {
      const nextAnimals = prev.animals.map(ani => {
        if (ani.id !== animalId) return ani;
        if (ani.pettedToday) return ani;
        return {
          ...ani,
          pettedToday: true,
          happiness: Math.min(100, ani.happiness + 15),
        };
      });

      playPet();
      return {
        ...prev,
        animals: nextAnimals,
      };
    });
    notify('💖 둥글하게 쓰다듬어 주었습니다! 사랑이 넘쳐 흘러요.');
  };

  const handleCollectProduct = (animalId: string) => {
    const animal = gameState.animals.find(a => a.id === animalId);
    if (!animal || !animal.hasProduct) return;

    const info = ANIMALS[animal.type];

    setGameState(prev => {
      // Clear product flag
      const nextAnimals = prev.animals.map(ani => {
        if (ani.id === animalId) {
          return { ...ani, hasProduct: false };
        }
        return ani;
      });

      // Add to inventory
      const nextProducts = { ...prev.inventory.animalProducts };
      nextProducts[info.productName] = (nextProducts[info.productName] || 0) + 1;

      playHarvest();
      return {
        ...prev,
        animals: nextAnimals,
        inventory: {
          ...prev.inventory,
          animalProducts: nextProducts,
        },
      };
    });
    notify(`✨ ${info.productEmoji} ${info.productName}을(를) 깨끗하게 수확했습니다!`);
  };

  // --- SHOP TRANSACTIONS ---
  const handleBuySeeds = (type: CropType, qty: number, cost: number) => {
    if (gameState.gold < cost) {
      notify('⚠️ 골드가 부족하여 씨앗을 구매할 수 없습니다.');
      return;
    }

    setGameState(prev => {
      const nextSeeds = { ...prev.inventory.seeds };
      nextSeeds[type] = (nextSeeds[type] || 0) + qty;

      playBuy();
      return {
        ...prev,
        gold: prev.gold - cost,
        inventory: {
          ...prev.inventory,
          seeds: nextSeeds,
        },
      };
    });
    notify(`🛍️ 상점에서 ${CROPS[type].emoji} ${CROPS[type].name} 씨앗 ${qty}개를 입수했습니다!`);
  };

  const handleBuyAnimal = (type: AnimalType, name: string, cost: number) => {
    if (gameState.gold < cost) {
      notify('⚠️ 축산 상인에게 아기 동물을 살 재화가 부족합니다.');
      return;
    }

    const info = ANIMALS[type];
    const newAnimal: AnimalInstance = {
      id: `ani_${Date.now()}`,
      type,
      customName: name.trim() || info.name,
      age: 1,
      happiness: 80,
      hunger: 20,
      hasProduct: false,
      isBaby: true,
      pettedToday: false,
      x: 30 + Math.random() * 40,
      y: 30 + Math.random() * 40,
    };

    setGameState(prev => {
      playBuy();
      return {
        ...prev,
        gold: prev.gold - cost,
        animals: [...prev.animals, newAnimal],
      };
    });
    notify(`🍼 아주 작고 사랑스러운 꼬마 ${info.emoji} ${newAnimal.customName} 식구가 들어왔습니다!`);
  };

  const handleBuyHay = (qty: number, cost: number) => {
    if (gameState.gold < cost) {
      notify('⚠️ 골드가 넉넉하지 못합니다.');
      return;
    }

    setGameState(prev => {
      playBuy();
      return {
        ...prev,
        gold: prev.gold - cost,
        hayCount: prev.hayCount + qty,
      };
    });
    notify(`🌾 사료 가게에서 건초 다발 ${qty}개를 창고에 채웠습니다.`);
  };

  const handleBuyFurniture = (item: FurnitureItem) => {
    if (gameState.gold < item.price) {
      notify('⚠️ 부티크 가구를 장만할 돈이 아슬아슬합니다.');
      return;
    }

    setGameState(prev => {
      playBuy();
      return {
        ...prev,
        gold: prev.gold - item.price,
        furnitureInventory: [...prev.furnitureInventory, item.id],
      };
    });
    notify(`🛋️ 화사한 꼬방집 가구: [${item.emoji} ${item.name}](을)를 소장품에 넣었습니다! 집 탭에서 꾸며보세요.`);
  };

  const handleSellCrops = (type: CropType, qty: number, gains: number) => {
    setGameState(prev => {
      const nextCrops = { ...prev.inventory.crops };
      nextCrops[type] = Math.max(0, (nextCrops[type] || 0) - qty);

      playBuy();
      return {
        ...prev,
        gold: prev.gold + gains,
        inventory: {
          ...prev.inventory,
          crops: nextCrops,
        },
      };
    });
    notify(`🪙 달디단 수확물 ${CROPS[type].emoji} ${CROPS[type].name} ${qty}개를 출하하여 +${gains}G 보탬을 보탰습니다!`);
  };

  const handleSellProducts = (productName: string, qty: number, gains: number) => {
    setGameState(prev => {
      const nextProducts = { ...prev.inventory.animalProducts };
      nextProducts[productName] = Math.max(0, (nextProducts[productName] || 0) - qty);

      playBuy();
      return {
        ...prev,
        gold: prev.gold + gains,
        inventory: {
          ...prev.inventory,
          animalProducts: nextProducts,
        },
      };
    });
    notify(`🪙 양질의 특산품 ${productName} ${qty}개를 납품하여 금화 +${gains}G를 환금했습니다.`);
  };

  // --- HOME DECOR & UPGRADES ---
  const handlePlaceFurniture = (id: string, place: boolean, col?: number, row?: number, flipped?: boolean) => {
    setGameState(prev => {
      playSelect();
      let nextPlaced = [...prev.placedFurniture];
      const nextPositions = { ...(prev.furniturePositions || {}) };

      if (place) {
        if (!nextPlaced.includes(id)) {
          nextPlaced.push(id);
        }
        const currentPos = nextPositions[id] || { col: 2, row: 2, flipped: false };
        nextPositions[id] = {
          col: col !== undefined ? col : currentPos.col,
          row: row !== undefined ? row : currentPos.row,
          flipped: flipped !== undefined ? flipped : !!currentPos.flipped,
        };
      } else {
        nextPlaced = nextPlaced.filter(fid => fid !== id);
        delete nextPositions[id];
      }
      return {
        ...prev,
        placedFurniture: nextPlaced,
        furniturePositions: nextPositions,
      };
    });

    notify(place ? '✨ 가구를 따뜻하게 배치하였습니다!' : '🧹 가구를 상자에 정돈했습니다.');
  };

  const handleUpgradeHouse = () => {
    const cost = gameState.houseLevel === 1 ? 300 : 800;
    if (gameState.gold < cost) {
      notify('⚠️ 목수 올리버 할머니에게 지불할 보수 비용이 적습니다!');
      return;
    }

    setGameState(prev => {
      playUpgrade();
      return {
        ...prev,
        gold: prev.gold - cost,
        houseLevel: prev.houseLevel + 1,
      };
    });
    notify(`🏰 보금자리가 더욱 근사하게 업그레이드되었습니다! 넓어진 공간에서 가구를 정돈해보세요.`);
  };

  const handleUpdateInventoryAndGoldFromKitchen = (nextInventory: typeof gameState.inventory, goldChange: number) => {
    setGameState(prev => ({
      ...prev,
      gold: Math.max(0, prev.gold + goldChange),
      inventory: nextInventory
    }));
  };

  const handleApplyFriendshipFromKitchen = (villagerId: string, gain: number, dialog: string) => {
    setGameState(prev => {
      const updatedVillagers = prev.villagers.map(v => {
        if (v.id !== villagerId) return v;
        return {
          ...v,
          friendship: Math.min(100, v.friendship + gain),
          currentDialog: dialog
        };
      });
      return {
        ...prev,
        villagers: updatedVillagers
      };
    });
  };

  // --- VILLAGER INTERACTIONS ---
  const handleVillagerTalk = (villagerId: string) => {
    setGameState(prev => {
      const updatedVillagers = prev.villagers.map(v => {
        if (v.id !== villagerId) return v;

        let extraDialog = '';
        if (v.friendship >= 70) {
          extraDialog = `\n"넌 이제 내게 아주 특별한 단짝친구야. 너만을 위해 구운 스페셜 에디션을 나눠줄게!"`;
        } else if (v.friendship >= 40) {
          extraDialog = `\n"덕분에 우리 공방 분위기도 더욱 풍요롭고 포근해진 것 같네. 늘 고맙네!"`;
        }

        return {
          ...v,
          hasTalkedToday: true,
          friendship: Math.min(100, v.friendship + 5),
          currentDialog: `맑고 예쁜 기온의 날이네요! 오늘도 열심히 정원을 일궈 주셔서 흐뭇합니다.💖${extraDialog}`,
        };
      });

      return {
        ...prev,
        villagers: updatedVillagers,
      };
    });
    notify('💬 마음 깊이 정성스런 안부 인사를 교환했습니다! 호감 단계가 상승하여 기뻐요.');
  };

  const handleVillagerGift = (villagerId: string, giftType: 'CROP' | 'PRODUCT', name: string) => {
    const villager = gameState.villagers.find(v => v.id === villagerId);
    if (!villager) return;

    const isLoved = giftType === 'CROP' && villager.lovedCrop === name;
    const friendshipGain = isLoved ? 16 : 8; // Loved gifts give massive friendship booster!

    setGameState(prev => {
      // Deduct item
      const nextInventory = { ...prev.inventory };
      if (giftType === 'CROP') {
        nextInventory.crops[name as CropType] = Math.max(0, (nextInventory.crops[name as CropType] || 0) - 1);
      } else {
        nextInventory.animalProducts[name] = Math.max(0, (nextInventory.animalProducts[name] || 0) - 1);
      }

      const updatedVillagers = prev.villagers.map(v => {
        if (v.id !== villagerId) return v;

        const smileEmoji = isLoved ? '⭐💖🌻🌈' : '🌸✨';
        const dialog = isLoved
          ? `"(대흥분) 세상에! 내가 가장 기뻐하는 ${CROPS[v.lovedCrop].emoji} ${CROPS[v.lovedCrop].name}이잖아요! 이 따스한 정적에 깊이 영감받아 마음에 쏙 드는 선물 보상 퀘스트를 어서 꺼내 드려야겠군요! 고마워요!"`
          : `"(방긋) 귀한 선물을 준비해 주셔서 감사해요. 소중히 보관하며 요긴하게 쓰겠네. 고맙고 예쁜 심성을 지녔네."`;

        return {
          ...v,
          hasGiftedToday: true,
          friendship: Math.min(100, v.friendship + friendshipGain),
          currentDialog: dialog,
        };
      });

      return {
        ...prev,
        inventory: nextInventory,
        villagers: updatedVillagers,
      };
    });

    if (isLoved) {
      notify(`⭐ 최애 특별 저격물 헌정 완료! ${villager.name}님의 호감도가 무려 [${friendshipGain}] 폭풍 점프했습니다!`);
    } else {
      notify(`💝 따사로운 작은 성의를 표했습니다. ${villager.name}님이 흡족해하십니다.`);
    }
  };

  // --- SPECIAL QUESTS SYSTEM (New Requested Feature!) ---
  const handleAcceptQuest = (questId: string) => {
    setGameState(prev => {
      const updatedQuests = prev.quests.map(q => {
        if (q.id === questId) {
          return { ...q, isActive: true };
        }
        return q;
      });
      return {
        ...prev,
        quests: updatedQuests,
      };
    });
    notify('📜 영농 조합의 농가 의뢰를 수락했습니다! 수확물 또는 특산 양모/착유 가공우유를 수집해 전달해 주세요.');
  };

  const handleCompleteQuest = (questId: string) => {
    const quest = gameState.quests.find(q => q.id === questId);
    if (!quest) return;

    // Verify player has the items
    let playerQty = 0;
    if (quest.reqType === 'CROP') {
      playerQty = gameState.inventory.crops[quest.reqItem as CropType] || 0;
    } else if (quest.reqType === 'PRODUCT') {
      playerQty = gameState.inventory.animalProducts[quest.reqItem] || 0;
    }

    if (playerQty < quest.reqQty) {
      notify('⚠️ 밭이나 축사에서 좀 더 여리여리한 재료 수량이 필요합니다.');
      return;
    }

    setGameState(prev => {
      // Deduct resources
      const nextInventory = { ...prev.inventory };
      if (quest.reqType === 'CROP') {
        nextInventory.crops[quest.reqItem as CropType] = Math.max(0, (nextInventory.crops[quest.reqItem as CropType] || 0) - quest.reqQty);
      } else if (quest.reqType === 'PRODUCT') {
        nextInventory.animalProducts[quest.reqItem] = Math.max(0, (nextInventory.animalProducts[quest.reqItem] || 0) - quest.reqQty);
      }

      // Mark quest completed
      const updatedQuests = prev.quests.map(q => {
        if (q.id === questId) {
          return { ...q, isActive: false, isCompleted: true };
        }
        return q;
      });

      // Grant furniture to inventory
      let nextFurnitureInv = [...prev.furnitureInventory];
      if (quest.rewardType === 'FURNITURE' && quest.rewardItem) {
        nextFurnitureInv.push(quest.rewardItem);
      }

      // Compute supplementary gold bonuses
      let extraGoldReward = 0;
      if (questId === 'oliver_quest_1') extraGoldReward = 150;
      if (questId === 'oliver_quest_2') extraGoldReward = 300;
      if (questId === 'chloe_quest_1') extraGoldReward = 100;
      if (questId === 'chloe_quest_2') extraGoldReward = 250;

      // Give additional relationship bonus to that corresponding villager!
      const updatedVillagers = prev.villagers.map(v => {
        if (v.id === quest.villagerId) {
          return {
            ...v,
            friendship: Math.min(100, v.friendship + 15),
            currentDialog: `"(대감격) 와! 부탁했던 것을 완벽히 준비해 주었네요! 정말 대단한 단짝 친구입니다. 고이 간직해주길 바라는 마음에 가구를 선물할게요."`,
          };
        }
        return v;
      });

      return {
        ...prev,
        inventory: nextInventory,
        quests: updatedQuests,
        furnitureInventory: nextFurnitureInv,
        gold: prev.gold + extraGoldReward,
        villagers: updatedVillagers,
      };
    });

    // Special sound effect and celebratory screen trigger!
    playUpgrade();
    notify(`🔥 대경축! ${quest.title} 퀘스트 납품 성공! 은혜로운 보상 [${quest.rewardName}] 획득!`);
  };

  // --- SEASONAL MINIGAME EVENTS COMPLETE ACTIONS ---
  const handleFestivalComplete = (score: number, bonusGold: number) => {
    setGameState(prev => {
      playUpgrade();
      return {
        ...prev,
        gold: prev.gold + bonusGold,
        eventStatus: {
          playedToday: true,
          score,
        },
      };
    });
    notify(`🎖️ 계절 미니 게임 축제 완료! 등급 스코어: [${score}] 점! 보상 장려금 +${bonusGold}G를 선물로 받았습니다!`);
  };

  // --- DAY ADVANCEMENT TIME SIMULATOR ("하루 마무리하기") ---
  const handleAdvanceDay = () => {
    // Generate night logs
    const cropLogs: string[] = [];
    const animalLogs: string[] = [];
    const questLogs: string[] = [];

    setGameState(prev => {
      // 1. Grow Crops
      const updatedTiles = prev.tiles.map(tile => {
        if (tile.state === 'PLANTED' && tile.cropType) {
          const crop = CROPS[tile.cropType];
          if (tile.watered) {
            const nextProgress = Math.min(100, tile.growthProgress + Math.round(100 / crop.growthDays));
            const nextState = nextProgress >= 100 ? ('READY' as const) : ('PLANTED' as const);

            if (nextState === 'READY' && tile.growthProgress < 100) {
              cropLogs.push(`🌾 물을 머금은 [${crop.emoji} ${crop.name}]이(가) 수확 가능한 완숙 단계로 영글었습니다!`);
            } else {
              cropLogs.push(`🌱 [${crop.name}] 싹이 어여쁘게 쑥쑥 자라납니다. (성장률: ${nextProgress}%)`);
            }

            return {
              ...tile,
              growthProgress: nextProgress,
              state: nextState,
              watered: false, // dry out water state for next sun
            };
          } else {
            cropLogs.push(`🏜️ 물을 주지 않아 [${crop.name}]이(가) 하룻밤 동안 목마른 상태로 굳었습니다.`);
            return {
              ...tile,
              watered: false,
            };
          }
        }
        return { ...tile, watered: false };
      });

      // 2. Refresh Animals & feed/collect products
      let fedCount = 0;
      let starvationWarn = false;
      let hayUsed = 0;

      const updatedAnimals = prev.animals.map(ani => {
        let isFed = false;
        let nextHunger = ani.hunger;
        let nextHappiness = ani.happiness;
        let nextHasProduct = ani.hasProduct;
        let nextAge = ani.age + 1;
        let nextIsBaby = ani.isBaby;

        // Auto baby grow check at age 4
        if (ani.isBaby && nextAge >= 4) {
          nextIsBaby = false;
          animalLogs.push(`🐔 축하해요! [${ANIMALS[ani.type].emoji} ${ani.customName}]이(가) 건장한 청년 동물로 훌쩍 자랐습니다! 특산품 채집 가능.`);
        }

        // Auto feed if hay is available
        const currentHayInBarn = prev.hayCount - hayUsed;
        if (currentHayInBarn > 0) {
          isFed = true;
          hayUsed += 1;
          nextHunger = Math.max(0, ani.hunger - 30);
          nextHappiness = Math.min(100, ani.happiness + 15);
          fedCount += 1;

          // Adults produce products
          if (!nextIsBaby && !nextHasProduct) {
            nextHasProduct = true;
            animalLogs.push(`🥚 [${ani.customName}]이(가) 따스한 잠결에 최고급 [${ANIMALS[ani.type].productName}]을 곱게 빚어놓았습니다.`);
          }
        } else {
          nextHunger = Math.min(100, ani.hunger + 25);
          nextHappiness = Math.max(0, ani.happiness - 20);
          starvationWarn = true;
        }

        return {
          ...ani,
          age: nextAge,
          hunger: nextHunger,
          happiness: nextHappiness,
          hasProduct: nextHasProduct,
          isBaby: nextIsBaby,
          pettedToday: false, // reset petting love
        };
      });

      if (hayUsed > 0) {
        animalLogs.unshift(`🌾 목장 아기들의 밤새 사치스런 건초 만찬으로 다발 ${hayUsed}묶음을 급여했습니다.`);
      }
      if (starvationWarn) {
        animalLogs.push(`⚠️ 경고! 밤사이 건초가 모자라 굶어 지친 동물이 삐졌습니다. 서둘러 돌봐주세요.`);
      }

      // 3. Increment Seasons or days
      let nextDay = prev.day + 1;
      let nextSeason = prev.season;
      if (nextDay > 8) { // short seasons of 8 days makes it super engaging to see landscapes change dynamically!
        nextDay = 1;
        if (prev.season === 'SPRING') nextSeason = 'SUMMER';
        else if (prev.season === 'SUMMER') nextSeason = 'AUTUMN';
        else if (prev.season === 'AUTUMN') nextSeason = 'WINTER';
        else nextSeason = 'SPRING';

        cropLogs.push(`⭐ 축! 마을의 수레바퀴가 돌며 포근한 [${SEASON_CONFIG[nextSeason].label}] 계절의 막이 상쾌하게 올랐습니다! 텃밭 풍경이 변했어요.`);
      }

      // 4. Update Quest unlock statuses according to friendship checks!
      const nextQuests = prev.quests.map(q => {
        // Find corresponding villager
        const villager = prev.villagers.find(v => v.id === q.villagerId);
        if (villager && villager.friendship >= q.requiredFriendship && !q.isUnlocked) {
          questLogs.push(`📜 특별 알림! ${villager.name}님과의 친밀도가 깊어져 [${q.title}] 퀘스트의 의뢰 함이 활짝 열렸습니다! 광장을 방문해보세요.`);
          return { ...q, isUnlocked: true };
        }
        return q;
      });

      // Show night-diary popup report smoothly
      setTimeout(() => {
        setNightReportModal({
          open: true,
          dayAdvanced: prev.day,
          cropUpdateText: cropLogs.length > 0 ? cropLogs : ['아직 심어져 자라나는 작물이 정원에 보이지 않습니다.'],
          animalUpdateText: prev.animals.length > 0 ? (animalLogs.length > 0 ? animalLogs : ['동물들이 온순하고 느긋하게 단잠을 잤습니다.']) : ['외양간에 동물이 비어 있습니다.'],
          questUnlockText: questLogs.length > 0 ? questLogs : ['새롭게 발견된 특별 밀서나 촌장 조례는 없습니다.'],
        });
        playUpgrade();
      }, 500);

      // Reset today counters
      const nextVillagers = prev.villagers.map(v => ({
        ...v,
        hasTalkedToday: false,
        hasGiftedToday: false,
      }));

      return {
        ...prev,
        day: nextDay,
        season: nextSeason,
        tiles: updatedTiles,
        animals: updatedAnimals,
        villagers: nextVillagers,
        quests: nextQuests,
        hayCount: Math.max(0, prev.hayCount - hayUsed),
        eventStatus: {
          playedToday: false,
          score: 0,
        },
      };
    });
  };

  const activeConf = SEASON_CONFIG[gameState.season];

  return (
    <div
      id="fairy-homestead-root"
      className={`relative min-h-screen py-6 px-4 md:px-8 bg-gradient-to-br ${activeConf.bg} overflow-x-hidden transition-all duration-1000 select-none pb-20`}
    >
      {/* Visual Ambient Blur Orbs for elegant Frosted Glass effect */}
      <div className={`absolute top-10 left-10 w-72 h-72 rounded-full filter blur-3xl opacity-30 animate-float ${activeConf.spotColor1} pointer-events-none`} />
      <div className={`absolute bottom-20 right-10 w-96 h-96 rounded-full filter blur-3xl opacity-30 animate-float-delay ${activeConf.spotColor2} pointer-events-none`} />

      {/* Main Glassmorphic Container Wrapper */}
      <div className="max-w-6xl mx-auto relative z-10 space-y-6">
        
        {/* HEADER AREA */}
        <header
          id="homestead-header"
          className="backdrop-blur-xl bg-white/45 border-2 border-white/60 p-4 md:p-5 rounded-[2.5rem] shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:border-white/90"
        >
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <span className="text-4xl animate-bounce">🏡</span>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-[#333333] tracking-tight flex items-center gap-1.5">
                달콤코코 힐링 농장 <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-700 text-white shadow-xs">힐링 시뮬레이션 v1.4</span>
              </h1>
              <p className="text-[11px] text-zinc-500 font-bold flex items-center gap-1">
                <Flower className="w-3.5 h-3.5 text-[#5D9C68] animate-spin" style={{ animationDuration: '6s' }} />
                <span>따뜻하고 평화로운 농작물 재배 및 귀여운 아기 동물 목장 꾸미기 | {activeConf.musicEmotion}</span>
              </p>
            </div>
          </div>

          {/* Core Player Stats Bar */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Gold Badge */}
            <div
              id="stat-gold"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full backdrop-blur-md bg-white/80 border border-yellow-200 text-[#BFA00E] font-black text-sm shadow-inner cursor-help"
              title="농작물을 재배하여 판매하거나 퀘스트를 완료해 골드를 획득해 보세요."
            >
              <Coins className="w-4 h-4 text-yellow-500 animate-spin" style={{ animationDuration: '4s' }} />
              <span>{gameState.gold} G</span>
            </div>

            {/* Hay Feed Stock */}
            <div
              id="stat-hay"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50/80 border border-orange-200 text-amber-700 font-extrabold text-xs"
            >
              🌾 <span>건초 {gameState.hayCount}개</span>
            </div>

            {/* Day Badge */}
            <div
              id="stat-day"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-white/90 text-zinc-700 font-black text-xs"
            >
              <Moon className="w-3.5 h-3.5 text-indigo-500" />
              <span>농가살이 {gameState.day} 일차</span>
            </div>

            {/* Season Badge */}
            <div
              id="stat-season"
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-black text-xs border ${activeConf.badge} shadow-xs`}
            >
              <span>{activeConf.label}</span>
            </div>

            {/* Advance Day Action Call */}
            <button
              id="btn-next-day"
              onClick={handleAdvanceDay}
              className="bg-zinc-800 hover:bg-zinc-900 border-2 border-zinc-950 text-white font-black text-xs px-4 py-2 rounded-full cursor-pointer transition-all hover:scale-105 shadow-md flex items-center gap-1.5"
            >
              <Moon className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span>하루 마감하기 (다음날)</span>
            </button>
          </div>
        </header>

        {/* NOTIFY TOAST BANNER */}
        {notification && (
          <div
            id="homestead-toast"
            className="backdrop-blur-xl bg-gradient-to-r from-emerald-50/90 to-[#EAFCE9]/90 border-2 border-[#5D9C68]/60 p-3.5 rounded-2xl flex items-center gap-2.5 shadow-md animate-fade-in text-xs font-bold text-zinc-700 justify-center"
          >
            <Sparkles className="w-4 h-4 text-[#5D9C68] animate-bounce shrink-0" />
            <p className="leading-snug">{notification}</p>
          </div>
        )}

        {/* INTERACTIVE VILLAGE WORLD MAP */}
        <VillageMap
          activeSeason={gameState.season}
          activeTab={activeTab}
          onLocationReached={(tab) => {
            if (activeTab !== tab) {
              setActiveTab(tab);
            }
          }}
        />

        {/* TAB CONTROLLERS BAR */}
        <div
          id="homestead-tabs"
          className="flex flex-wrap gap-2.5 bg-white/20 backdrop-blur-md p-1.5 rounded-[1.8rem] border border-white/30 justify-center shadow-lg"
        >
          <button
            id="tab-farm"
            onClick={() => { setActiveTab('FARM'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'FARM'
                ? 'bg-[#5D9C68] text-white shadow-md scale-105'
                : 'bg-white/40 text-zinc-700 hover:bg-white/60'
            }`}
          >
            🌾 <span>달콤 농장 (Farm)</span>
          </button>

          <button
            id="tab-animals"
            onClick={() => { setActiveTab('ANIMALS'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'ANIMALS'
                ? 'bg-amber-500 text-white shadow-md scale-105'
                : 'bg-white/40 text-zinc-700 hover:bg-white/60'
            }`}
          >
            🐄 <span>꼬꼬 목장 (Pasture)</span>
          </button>

          <button
            id="tab-town"
            onClick={() => { setActiveTab('TOWN'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'TOWN'
                ? 'bg-pink-500 text-white shadow-md scale-105'
                : 'bg-white/40 text-zinc-700 hover:bg-white/60'
            }`}
          >
            🏛️ <span>코코 마을회관 (Town)</span>
          </button>

          <button
            id="tab-house"
            onClick={() => { setActiveTab('HOUSE'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'HOUSE'
                ? 'bg-indigo-500 text-white shadow-md scale-105'
                : 'bg-white/40 text-zinc-700 hover:bg-white/60'
            }`}
          >
            🏡 <span>마이 홈 (House)</span>
          </button>

          <button
            id="tab-shop"
            onClick={() => { setActiveTab('SHOP'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'SHOP'
                ? 'bg-[#D29D2B] text-white shadow-md scale-105'
                : 'bg-white/40 text-[#4A4A4A] hover:bg-white/60'
            }`}
          >
            🛒 <span>해피 상점 (Shop)</span>
          </button>

          <button
            id="tab-festival"
            onClick={() => { setActiveTab('FESTIVAL'); playSelect(); }}
            className={`flex items-center gap-1.5 px-5 py-3 rounded-full font-black text-xs tracking-tight transition-all cursor-pointer ${
              activeTab === 'FESTIVAL'
                ? 'bg-gradient-to-r from-red-400 to-pink-500 text-white shadow-md scale-105 border border-red-300'
                : 'bg-white/40 text-zinc-700 hover:bg-white/60'
            }`}
          >
            🎈 <span>마을 축제 (Festival)</span>
          </button>
        </div>

        {/* MAIN GAME INTERACTIVE VIEWS */}
        <main id="homestead-game-screen" className="relative transition-all duration-500">
          
          {/* TAB 1: FARMING GROUND */}
          {activeTab === 'FARM' && (
            <div className="space-y-4 animate-fade-in">
              <div className="backdrop-blur-md bg-white/40 border border-white/50 p-4 rounded-[2rem] shadow-md">
                <h2 className="text-sm font-black text-[#5D9C68] flex items-center gap-1.5 uppercase tracking-wide mb-1">
                  🌾 달콤 농장에서 정성껏 키우는 예쁜 채소밭
                </h2>
                <p className="text-[11px] text-zinc-500 font-bold mb-3">
                  흙을 일군 후 🌱 씨앗을 심고, 💧 물을 듬뿍 주면 무럭무럭 자라나요! 다 자란 작물은 낫으로 수확해 보세요!
                </p>
                
                {/* Embedded Stock indicators so player can see seed supply instantly on-the-spot without popping Shop */}
                <div className="flex flex-wrap items-center gap-2 mb-4 bg-white/50 p-2.5 rounded-2xl border border-white">
                  <span className="text-[10px] font-black text-zinc-600 uppercase shrink-0">🎒 소장 씨앗 목록:</span>
                  {Object.entries(gameState.inventory.seeds).map(([cropType, qty]) => (
                    <div
                      key={cropType}
                      className="flex items-center gap-1 text-[11px] bg-white border border-zinc-200/50 px-2.5 py-1 rounded-xl shadow-xs font-extrabold text-zinc-700"
                    >
                      <span>{CROPS[cropType as CropType].emoji}</span>
                      <span>{CROPS[cropType as CropType].name}</span>
                      <span className="text-emerald-600 font-black">{qty}개</span>
                    </div>
                  ))}
                </div>

                <FarmGrid
                  tiles={gameState.tiles}
                  seeds={gameState.inventory.seeds}
                  onTileAction={handleTileAction}
                  activeSeason={gameState.season}
                />
              </div>
            </div>
          )}

          {/* TAB 2: ANIMAL PEN */}
          {activeTab === 'ANIMALS' && (
            <div className="space-y-4 animate-fade-in">
              <div className="backdrop-blur-md bg-white/45 border border-white p-5 rounded-[2rem] shadow-lg">
                <h2 className="text-sm font-black text-amber-700 flex items-center gap-1.5 uppercase mb-1">
                  🐤 몽글몽글 목가적 아기 축사
                </h2>
                <p className="text-[11px] text-[#4A4A4A] font-semibold mb-4 leading-relaxed">
                  건초를 배식하여 공복를 달래주고, 사랑을 담아 매일 어루만져 주세요. 청년기로 단단해진 동물은 매일 아침 진귀한 축산품을 창조해냅니다.
                </p>

                {gameState.animals.length === 0 ? (
                  <div className="bg-white/40 p-10 rounded-2xl border border-white text-center">
                    <p className="text-xs font-bold text-zinc-500">목장에 뛰어노는 아기 가축들이 보이지 않습니다 🐑</p>
                    <button
                      onClick={() => { setActiveTab('SHOP'); playSelect(); }}
                      className="mt-3 bg-amber-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow cursor-pointer hover:bg-amber-600"
                    >
                      잡화점에 들러 가축 데려오기
                    </button>
                  </div>
                ) : (
                  <AnimalPen
                    animals={gameState.animals}
                    hayCount={gameState.hayCount}
                    onFeedAnimal={handleFeedAnimal}
                    onPetAnimal={handlePetAnimal}
                    onCollectProduct={handleCollectProduct}
                  />
                )}
              </div>
            </div>
          )}

          {/* TAB 3: VILLAGER INTERACTIONS & QUESTS */}
          {activeTab === 'TOWN' && (
            <div className="space-y-4 animate-fade-in">
              <TownSquare
                villagers={gameState.villagers}
                quests={gameState.quests}
                cropsInventory={gameState.inventory.crops}
                animalProductsInventory={gameState.inventory.animalProducts}
                onTalk={handleVillagerTalk}
                onGift={handleVillagerGift}
                onAcceptQuest={handleAcceptQuest}
                onCompleteQuest={handleCompleteQuest}
              />
            </div>
          )}

          {/* TAB 4: INTERIOR DECORATIONS & HOUSE LEVEL */}
          {activeTab === 'HOUSE' && (
            <div className="space-y-4 animate-fade-in font-semibold text-zinc-700">
              {/* Internal House Subtab Controllers */}
              <div className="flex bg-white/50 backdrop-blur p-1 rounded-2xl border border-zinc-200/65 gap-1.5 self-start w-fit">
                <button
                  id="house-subtab-decor"
                  onClick={() => { setHouseSubTab('DECOR'); playSelect(); }}
                  className={`px-4.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    houseSubTab === 'DECOR'
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-700 hover:bg-white/40'
                  }`}
                >
                  <span>🛋️ 아늑방 꾸미기</span>
                </button>
                <button
                  id="house-subtab-kitchen"
                  onClick={() => { setHouseSubTab('KITCHEN'); playSelect(); }}
                  className={`px-4.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer relative ${
                    houseSubTab === 'KITCHEN'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-orange-600 hover:bg-white/40'
                  }`}
                >
                  <span>🍳 소꿉놀이 주방</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 absolute top-1 right-1 animate-ping" />
                </button>
              </div>

              {houseSubTab === 'DECOR' ? (
                <HouseRoom
                  houseLevel={gameState.houseLevel}
                  ownedIds={gameState.furnitureInventory}
                  placedIds={gameState.placedFurniture}
                  furniturePositions={gameState.furniturePositions || {}}
                  gold={gameState.gold}
                  onPlaceFurniture={handlePlaceFurniture}
                  onUpgradeHouse={handleUpgradeHouse}
                />
              ) : (
                <CozyKitchen
                  inventory={gameState.inventory}
                  villagers={gameState.villagers}
                  gold={gameState.gold}
                  onUpdateInventoryAndGold={handleUpdateInventoryAndGoldFromKitchen}
                  onApplyFriendship={handleApplyFriendshipFromKitchen}
                />
              )}
            </div>
          )}

          {/* TAB 5: COZY FAIRYTALE SHOP */}
          {activeTab === 'SHOP' && (
            <div className="space-y-4 animate-fade-in">
              <ShopModal
                gold={gameState.gold}
                inventory={gameState.inventory}
                ownedFurnitureIds={gameState.furnitureInventory}
                activeSeason={gameState.season}
                onBuySeeds={handleBuySeeds}
                onBuyAnimal={handleBuyAnimal}
                onBuyHay={handleBuyHay}
                onBuyFurniture={handleBuyFurniture}
                onSellCrops={handleSellCrops}
                onSellProducts={handleSellProducts}
              />
            </div>
          )}

          {/* TAB 6: MINIGAME SEASON EVENT */}
          {activeTab === 'FESTIVAL' && (
            <div className="space-y-4 animate-fade-in">
              <SeasonEvent
                season={gameState.season}
                eventPlayedToday={gameState.eventStatus.playedToday}
                onEventComplete={handleFestivalComplete}
              />
            </div>
          )}
        </main>

        {/* BOTTOM REALTIME WAREHOUSE INVENTORY COUNTER BAR */}
        <section
          id="homestead-warehouse"
          className="backdrop-blur-xl bg-white/45 border border-white/60 p-4 rounded-[2.2rem] shadow-md space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-zinc-600 flex items-center gap-1">
              📦 우리 집 보물 창고 (소지품 현황)
            </h3>
            <span className="text-[10px] text-zinc-400 font-extrabold">수확한 작물과 생산품은 해피 상점에 팔아서 골드를 모을 수 있어요.</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Crops Ware */}
            <div className="bg-white/45 p-3 rounded-2xl border border-white/50">
              <p className="text-[10px] font-bold text-[#5D9C68] mb-2 uppercase tracking-wide">🌾 수확한 농작물</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(gameState.inventory.crops).map(cropKey => {
                  const qty = gameState.inventory.crops[cropKey as CropType] || 0;
                  const info = CROPS[cropKey as CropType];
                  return (
                    <div
                      key={cropKey}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        qty > 0 ? 'bg-white border-green-200' : 'bg-zinc-50 border-zinc-100 opacity-40'
                      }`}
                    >
                      <span className="text-lg">{info.emoji}</span>
                      <span>{info.name}</span>
                      <span className="font-extrabold text-green-700">({qty}개)</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Animal products Ware */}
            <div className="bg-white/45 p-3 rounded-2xl border border-white/50">
              <p className="text-[10px] font-bold text-amber-700 mb-2 uppercase tracking-wide">🥚 축사 특산 우량품</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { name: '신선한 달걀', emoji: '🥚' },
                  { name: '부드러운 양털', emoji: '🧶' },
                  { name: '고소한 우유', emoji: '🥛' },
                  { name: '영양만점 오리알', emoji: '🪺' },
                ].map(prod => {
                  const qty = gameState.inventory.animalProducts[prod.name] || 0;
                  return (
                    <div
                      key={prod.name}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                        qty > 0 ? 'bg-white border-amber-200' : 'bg-zinc-50 border-zinc-100 opacity-40'
                      }`}
                    >
                      <span className="text-lg">{prod.emoji}</span>
                      <span>{prod.name}</span>
                      <span className="font-extrabold text-amber-700">({qty}개)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* --- CUTE STARRY NIGHT PROGRESS REPORT DIARY MODAL --- */}
      {nightReportModal && (
        <div
          id="diary-modal-backdrop"
          className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in"
        >
          <div
            id="diary-modal-box"
            className="w-full max-w-lg backdrop-blur-2xl bg-zinc-900/90 text-white rounded-[3rem] border-2 border-indigo-300 p-6 shadow-2xl relative"
          >
            {/* Sparkly utility clock/sun decoration */}
            <div className="absolute -top-7 right-6 text-2xl animate-wiggle">☀️</div>
            <div className="absolute -top-11 right-12 text-3xl animate-float">⏰</div>

            {/* Modal Title */}
            <div className="text-center pb-4 border-b border-white/10">
              <h4 className="text-base font-black tracking-tight text-indigo-200 flex items-center justify-center gap-1.5">
                📝 일일 정밀 영농 일지 (Daily Farm Logbook)
              </h4>
              <p className="text-[10.5px] text-zinc-400 mt-1 font-semibold">
                영농 제 {nightReportModal.dayAdvanced}일째 경과가 기록되었으며 새로운 연구 실무일이 시작되었습니다.
              </p>
            </div>

            {/* Modal Contents Scroll Box */}
            <div className="my-5 space-y-4 max-h-[300px] overflow-y-auto pr-1">

              {/* Crop growth reports */}
              <div>
                <p className="text-xs font-extrabold text-green-300 mb-1.5 flex items-center gap-1">🌱 사구 경작지 실질 작황 보고</p>
                <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5 space-y-1">
                  {nightReportModal.cropUpdateText.map((t, idx) => (
                    <p key={idx} className="text-[11px] text-zinc-300 leading-snug">• {t}</p>
                  ))}
                </div>
              </div>

              {/* Animal health reports */}
              <div>
                <p className="text-xs font-extrabold text-amber-300 mb-1.5 flex items-center gap-1">🐔 외양간 소리</p>
                <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5 space-y-1">
                  {nightReportModal.animalUpdateText.map((t, idx) => (
                    <p key={idx} className="text-[11px] text-zinc-300 leading-snug">• {t}</p>
                  ))}
                </div>
              </div>

              {/* Quest / Friendship reports */}
              <div>
                <p className="text-xs font-extrabold text-pink-300 mb-1.5 flex items-center gap-1">📜 새로운 주민 서신</p>
                <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5 space-y-1">
                  {nightReportModal.questUnlockText.map((t, idx) => (
                    <p key={idx} className="text-[11px] text-zinc-300 leading-snug font-semibold bg-pink-950/20 px-2 py-1 rounded-lg border border-pink-900/30 text-pink-200">• {t}</p>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Close Action Button */}
            <button
              id="btn-close-diary"
              onClick={() => { setNightReportModal(null); playSelect(); }}
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-black text-xs w-full py-3.5 rounded-full shadow-md cursor-pointer transition-all hover:scale-105"
            >
              새 상쾌한 아침 시작하기! ☀️
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
