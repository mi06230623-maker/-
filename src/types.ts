export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export type CropType = 'STRAWBERRY' | 'WATERMELON' | 'PUMPKIN' | 'CABBAGE' | 'POTATO' | 'SUNFLOWER' | 'CARROT' | 'CORN' | 'SWEET_POTATO' | 'GRAPE';

export interface CropInfo {
  type: CropType;
  name: string;
  seedPrice: number;
  sellPrice: number;
  growthDays: number;
  seasons: Season[];
  color: string;
  emoji: string;
  stageColors: string[]; // [seed, sprout, medium, mature]
}

export const CROPS: Record<CropType, CropInfo> = {
  STRAWBERRY: {
    type: 'STRAWBERRY',
    name: '딸기',
    seedPrice: 15,
    sellPrice: 45,
    growthDays: 3,
    seasons: ['SPRING'],
    color: '#FF4D6D',
    emoji: '🍓',
    stageColors: ['#8E6C58', '#4CAF50', '#FF85A1', '#FF2A55'],
  },
  POTATO: {
    type: 'POTATO',
    name: '감자',
    seedPrice: 10,
    sellPrice: 28,
    growthDays: 2,
    seasons: ['SPRING', 'AUTUMN'],
    color: '#DDB892',
    emoji: '🥔',
    stageColors: ['#8E6C58', '#81C784', '#BCAAA4', '#8D6E63'],
  },
  WATERMELON: {
    type: 'WATERMELON',
    name: '수박',
    seedPrice: 30,
    sellPrice: 90,
    growthDays: 4,
    seasons: ['SUMMER'],
    color: '#2EC4B6',
    emoji: '🍉',
    stageColors: ['#8E6C58', '#4CAF50', '#A3E635', '#0F9D58'],
  },
  SUNFLOWER: {
    type: 'SUNFLOWER',
    name: '해바라기',
    seedPrice: 12,
    sellPrice: 38,
    growthDays: 3,
    seasons: ['SUMMER', 'AUTUMN'],
    color: '#FFB703',
    emoji: '🌻',
    stageColors: ['#8E6C58', '#4CAF50', '#F43F5E', '#EAB308'],
  },
  CORN: {
    type: 'CORN',
    name: '옥수수',
    seedPrice: 15,
    sellPrice: 48,
    growthDays: 3,
    seasons: ['SUMMER'],
    color: '#FFB703',
    emoji: '🌽',
    stageColors: ['#8E6C58', '#A3E635', '#FACC15', '#EAB308'],
  },
  PUMPKIN: {
    type: 'PUMPKIN',
    name: '호박',
    seedPrice: 25,
    sellPrice: 85,
    growthDays: 4,
    seasons: ['AUTUMN'],
    color: '#FB8500',
    emoji: '🎃',
    stageColors: ['#8E6C58', '#4CAF50', '#FB923C', '#EA580C'],
  },
  CARROT: {
    type: 'CARROT',
    name: '당근',
    seedPrice: 8,
    sellPrice: 24,
    growthDays: 2,
    seasons: ['SPRING', 'AUTUMN'],
    color: '#F97316',
    emoji: '🥕',
    stageColors: ['#8E6C58', '#4CAF50', '#FB923C', '#F97316'],
  },
  CABBAGE: {
    type: 'CABBAGE',
    name: '겨울 배추',
    seedPrice: 20,
    sellPrice: 65,
    growthDays: 4,
    seasons: ['WINTER'],
    color: '#A7F3D0',
    emoji: '🥬',
    stageColors: ['#8E6C58', '#6EE7B7', '#34D399', '#059669'],
  },
  SWEET_POTATO: {
    type: 'SWEET_POTATO',
    name: '꿀 고구마',
    seedPrice: 14,
    sellPrice: 42,
    growthDays: 3,
    seasons: ['AUTUMN', 'WINTER'],
    color: '#8D3B72',
    emoji: '🍠',
    stageColors: ['#8E6C58', '#4CAF50', '#A855F7', '#701A75'],
  },
  GRAPE: {
    type: 'GRAPE',
    name: '보랏빛 포도',
    seedPrice: 22,
    sellPrice: 70,
    growthDays: 4,
    seasons: ['SUMMER', 'AUTUMN'],
    color: '#701A75',
    emoji: '🍇',
    stageColors: ['#8E6C58', '#86EFAC', '#C084FC', '#6B21A8'],
  },
};

export type CropState = 'EMPTY' | 'PLOWED' | 'PLANTED' | 'READY';

export interface FarmTile {
  id: number;
  state: CropState;
  cropType?: CropType;
  growthProgress: number; // 0 to 100
  watered: boolean;
}

export type AnimalType = 'CHICKEN' | 'SHEEP' | 'COW' | 'DUCK';

export interface AnimalInfo {
  type: AnimalType;
  name: string;
  buyPrice: number;
  sellPrice: number;
  productName: string;
  productPrice: number;
  productEmoji: string;
  emoji: string;
  color: string;
}

export const ANIMALS: Record<AnimalType, AnimalInfo> = {
  CHICKEN: {
    type: 'CHICKEN',
    name: '귀요미 꼬꼬',
    buyPrice: 80,
    sellPrice: 40,
    productName: '신선한 달걀',
    productPrice: 15,
    productEmoji: '🥚',
    emoji: '🐓',
    color: '#FACC15',
  },
  SHEEP: {
    type: 'SHEEP',
    name: '몽실이 양',
    buyPrice: 180,
    sellPrice: 90,
    productName: '부드러운 양털',
    productPrice: 35,
    productEmoji: '🧶',
    emoji: '🐑',
    color: '#F3F4F6',
  },
  COW: {
    type: 'COW',
    name: '얼룩덜룩 젖소',
    buyPrice: 250,
    sellPrice: 130,
    productName: '고소한 우유',
    productPrice: 50,
    productEmoji: '🥛',
    emoji: '🐄',
    color: '#9CA3AF',
  },
  DUCK: {
    type: 'DUCK',
    name: '둥둥 노란 오리',
    buyPrice: 150,
    sellPrice: 75,
    productName: '영양만점 오리알',
    productPrice: 28,
    productEmoji: '🪺',
    emoji: '🦆',
    color: '#FCD34D',
  },
};

export interface AnimalInstance {
  id: string;
  type: AnimalType;
  customName: string;
  age: number; // in days
  happiness: number; // 0 to 100
  hunger: number; // 0 to 100 (0 = full, 100 = starving)
  hasProduct: boolean;
  isBaby: boolean;
  pettedToday: boolean;
  x: number;
  y: number;
}

export type FurnitureType = 'BED' | 'RUG' | 'PLUSH' | 'FIREPLACE' | 'PLANT' | 'DESK' | 'LAMP' | 'SOFA';

export interface FurnitureItem {
  id: string;
  type: FurnitureType;
  name: string;
  price: number;
  emoji: string;
  color: string;
}

export const FURNITURE: FurnitureItem[] = [
  { id: 'bed_straw', type: 'BED', name: '짚풀 침대', price: 100, emoji: '🛏️', color: 'bg-zinc-100 border-zinc-300' },
  { id: 'bed_royal', type: 'BED', name: '로열 푹신 침대', price: 300, emoji: '🛌', color: 'bg-amber-100 border-amber-850' },
  { id: 'rug_bear', type: 'RUG', name: '폭신 곰돌이 러그', price: 50, emoji: '🪵', color: 'bg-yellow-50 border-orange-200' },
  { id: 'rug_star', type: 'RUG', name: '별빛 별 러그', price: 120, emoji: '🧶', color: 'bg-indigo-50 border-zinc-300' },
  { id: 'plush_bunny', type: 'PLUSH', name: '말랑 토끼 인형', price: 40, emoji: '🐇', color: 'bg-zinc-100 border-zinc-300' },
  { id: 'plush_cat', type: 'PLUSH', name: '새침 고양이 인형', price: 45, emoji: '🐈', color: 'bg-neutral-100 border-neutral-300' },
  { id: 'fireplace_warm', type: 'FIREPLACE', name: '원목 벽난로', price: 200, emoji: '🔥', color: 'bg-red-50 border-red-350' },
  { id: 'plant_cozy', type: 'PLANT', name: '몬스테라 화분', price: 30, emoji: '🌿', color: 'bg-emerald-50 border-emerald-350' },
  { id: 'desk_wooden', type: 'DESK', name: '원목 책상', price: 150, emoji: '✍️', color: 'bg-amber-105 border-amber-850' },
  { id: 'lamp_classic', type: 'LAMP', name: '코지 원목 수면등', price: 70, emoji: '🪔', color: 'bg-yellow-50 border-yellow-200' },
  { id: 'sofa_relax', type: 'SOFA', name: '구름 폭신 1인용 소파', price: 180, emoji: '🛋️', color: 'bg-sky-50 border-sky-300' },
];

export interface Villager {
  id: string;
  name: string;
  avatar: string;
  greeting: string;
  story: string;
  lovedCrop: CropType;
  friendship: number; // 0 to 100
  giftCount: number;
  hasGiftedToday: boolean;
  hasTalkedToday: boolean;
  currentDialog: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  requiredFriendship: number;
  villagerId: string;
  reqType: 'CROP' | 'PRODUCT' | 'GOLD';
  reqItem: string; // e.g. "STRAWBERRY" or "고소한 우유"
  reqQty: number;
  rewardType: 'GOLD' | 'FURNITURE' | 'HAY' | 'SEED';
  rewardItem?: string; // e.g. "bed_straw" or "CORN" (for unique items)
  rewardQty?: number;
  rewardName: string;
  isUnlocked: boolean;
  isCompleted: boolean;
  isActive: boolean;
}

export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'luna_quest_1',
    title: '🍓 루나의 오순도순 수제 딸기잼 만들기',
    description: '루나가 달코미 수제 딸기잼을 만드는데 달콤한 봄 딸기가 필요하대요! 싱싱한 봄 딸기를 가득 전달해 줄까요?',
    requiredFriendship: 30,
    villagerId: 'luna',
    reqType: 'CROP',
    reqItem: 'STRAWBERRY',
    reqQty: 5,
    rewardType: 'FURNITURE',
    rewardItem: 'bed_straw',
    rewardName: '짚풀 침대 🛏️',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'luna_quest_2',
    title: '🍰 루나의 고소한 전유 생크림 컵케이크',
    description: '루나가 마법처럼 부드러운 전유 컵케이크를 개발하고 있어요. 건강한 젖소에게서 갓 짠 신선하고 뽀얀 우유를 선물해 주세요!',
    requiredFriendship: 60,
    villagerId: 'luna',
    reqType: 'PRODUCT',
    reqItem: '고소한 우유',
    reqQty: 3,
    rewardType: 'FURNITURE',
    rewardItem: 'plush_cat',
    rewardName: '새침 고양이 인형 🐈',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'oliver_quest_1',
    title: '🥔 올리버 할아버지의 간식 감자 구이',
    description: '올리버 할아버지가 일을 하다 출출하대요. 달콤하게 쪄 먹을 수 있는 뽀송한 햇감자를 가져다 드려요!',
    requiredFriendship: 30,
    villagerId: 'oliver',
    reqType: 'CROP',
    reqItem: 'POTATO',
    reqQty: 10,
    rewardType: 'FURNITURE',
    rewardItem: 'plant_cozy',
    rewardName: '몬스테라 화분 🌿 + 150G',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'oliver_quest_2',
    title: '🎃 올리버 할아버지의 대왕 호박 수프',
    description: '가을을 맞아 올리버 할아버지가 대왕 호박 수프를 끓인대요. 탐스럽게 익은 달콤한 호박을 전달해 드려요!',
    requiredFriendship: 60,
    villagerId: 'oliver',
    reqType: 'CROP',
    reqItem: 'PUMPKIN',
    reqQty: 5,
    rewardType: 'FURNITURE',
    rewardItem: 'bed_royal',
    rewardName: '로열 푹신 침대 🛌 + 300G',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'chloe_quest_1',
    title: '🌻 클로에의 노란 해바라기 물감',
    description: '초보 연금술사 클로에가 해바라기를 우려 꽃 물감을 만든대요. 생기 가득한 싱싱한 해바라기를 전해 줄까요?',
    requiredFriendship: 30,
    villagerId: 'chloe',
    reqType: 'CROP',
    reqItem: 'SUNFLOWER',
    reqQty: 6,
    rewardType: 'FURNITURE',
    rewardItem: 'rug_star',
    rewardName: '별빛 별 러그 🧶 + 100G',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
  {
    id: 'chloe_quest_2',
    title: '🥬 클로에의 따뜻한 겨울 만두 국',
    description: '눈 내리는 겨울날, 클로에가 따끈한 배추 만두 국을 끓여 주민들과 나눠 먹고 싶대요! 아삭한 배추를 조달해 볼까요?',
    requiredFriendship: 60,
    villagerId: 'chloe',
    reqType: 'CROP',
    reqItem: 'CABBAGE',
    reqQty: 4,
    rewardType: 'FURNITURE',
    rewardItem: 'fireplace_warm',
    rewardName: '원목 벽난로 🔥 + 250G',
    isUnlocked: false,
    isCompleted: false,
    isActive: false,
  },
];

export interface GameState {
  gold: number;
  day: number;
  season: Season;
  tiles: FarmTile[];
  animals: AnimalInstance[];
  furnitureInventory: string[]; // owned furniture ids
  placedFurniture: string[]; // list of owned furniture ids that are currently displayed
  furniturePositions?: Record<string, { col: number; row: number; flipped?: boolean }>; // 3D/Isometric grid coordinates (0-4)
  villagers: Villager[];
  quests: Quest[];
  houseLevel: number; // 1: Tent, 2: Cottage, 3: Villa
  hayCount: number;
  inventory: {
    seeds: Record<CropType, number>;
    crops: Record<CropType, number>;
    animalProducts: Record<string, number>; // productName -> qty
    cookedDishes?: Record<string, number>; // dishName -> qty
  };
  eventStatus: {
    playedToday: boolean;
    score: number;
  };
}
