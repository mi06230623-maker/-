import React, { useState, useEffect } from 'react';
import { GameState, CropType, CROPS } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { playCooking, playSelect, playHarvest } from '../utils/audio';
import { 
  ChefHat, BookOpen, Flame, Utensils, Sparkles, Check, Play, ShoppingBag, 
  Smile, Award, Coffee, RefreshCw, Star, Info, ChevronRight, CheckCircle
} from 'lucide-react';

export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  description: string;
  requiredCrops: { type: CropType; name: string; qty: number }[];
  requiredProducts: { key: 'egg' | 'milk'; name: string; emoji: string; qty: number }[];
  sellPrice: number;
}

export const RECIPES: Recipe[] = [
  {
    id: 'souffle',
    name: '딸기 생크림 수플레',
    emoji: '🍰',
    description: '갓 수확한 봄 딸기와 젖소 생크림이 만난 도톰하고 폭신폭신한 스위트 디저트.',
    requiredCrops: [{ type: 'STRAWBERRY', name: '딸기', qty: 2 }],
    requiredProducts: [
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 },
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 1 }
    ],
    sellPrice: 180,
  },
  {
    id: 'pumpkin_soup',
    name: '달코미 호박 한대접 수프',
    emoji: '🥣',
    description: '가을 햇살 아래 달콤하게 잘 익은 늙은 호박을 정성껏 쑤어 뽀얗게 갈아낸 보약 수프.',
    requiredCrops: [{ type: 'PUMPKIN', name: '호박', qty: 2 }],
    requiredProducts: [
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 220,
  },
  {
    id: 'potato_pancake',
    name: '바삭바삭 봄 감자전',
    emoji: '🥞',
    description: '봄과 가을에 자란 밭감자를 곱게 갈아 아삭쫄깃 노릇하게 기름 가득 지진 황금빛 전.',
    requiredCrops: [{ type: 'POTATO', name: '감자', qty: 3 }],
    requiredProducts: [
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 1 }
    ],
    sellPrice: 120,
  },
  {
    id: 'roasted_corn',
    name: '우유 버터 통옥수수 구이',
    emoji: '🌽',
    description: '여름 뙤약볕 속 달콤하게 잘 여문 옥수수에 생고소 우유 버터를 듬뿍 발라 노릇하게 오븐 구이한 요리.',
    requiredCrops: [{ type: 'CORN', name: '옥수수', qty: 2 }],
    requiredProducts: [
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 150,
  },
  {
    id: 'cabbage_pancake',
    name: '아삭 단맛 배춧잎전',
    emoji: '🥬',
    description: '매서운 겨울 바람 속 살얼음 젖은 서리를 맞고 단맛이 가득 올라간 배춧잎으로 구워낸 고소 아삭한 전.',
    requiredCrops: [{ type: 'CABBAGE', name: '겨울 배추', qty: 2 }],
    requiredProducts: [
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 1 }
    ],
    sellPrice: 160,
  },
  {
    id: 'carrot_juice',
    name: '당근 생긋 비타민 샤베트',
    emoji: '🍹',
    description: '수분이 가만 찬 달짝지근한 주황 당근과 상큼한 딸기알을 곱게 갈아낸 헬시 슬러시 에이드.',
    requiredCrops: [
      { type: 'CARROT', name: '당근', qty: 2 },
      { type: 'STRAWBERRY', name: '딸기', qty: 1 }
    ],
    requiredProducts: [],
    sellPrice: 110,
  },
  {
    id: 'watermelon_punch',
    name: '과일 듬뿍 설레임 수박 화채',
    emoji: '🍉',
    description: '한여름 시원한 수박 속에 뽀얀 목장 낙농 우유와 달콤딸기를 사뿐하게 띄워 식힌 무더위 해소 디저트.',
    requiredCrops: [
      { type: 'WATERMELON', name: '수박', qty: 1 },
      { type: 'STRAWBERRY', name: '딸기', qty: 2 }
    ],
    requiredProducts: [
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 240,
  },
  {
    id: 'sunflower_cookie',
    name: '해바라기 씨앗 버터 쿠키',
    emoji: '🍪',
    description: '노랗고 커다랗게 핀 해바라기 씨앗을 바삭 달달고소한 아몬드 비스킷 도우에 고명처럼 박아 구워낸 간식.',
    requiredCrops: [{ type: 'SUNFLOWER', name: '해바라기', qty: 2 }],
    requiredProducts: [
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 1 },
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 180,
  },
  {
    id: 'fluffy_omelette',
    name: '프랑스풍 포근 오믈렛',
    emoji: '🍳',
    description: '달걀을 구름 촉감처럼 수천 번 머랭 쳐 입에 넣으면 사르르 솜사탕처럼 녹는 에그 요리.',
    requiredCrops: [],
    requiredProducts: [
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 3 },
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 110,
  },
  {
    id: 'sweet_potato_latte',
    name: '달콤 꿀고구마 라떼',
    emoji: '🍠',
    description: '가을 밭에서 갓 캔 황금 꿀 고구마를 곱게 삶아 스팀 우유와 은은하게 믹스해 낸 달콤 고소 따스한 한 잔.',
    requiredCrops: [{ type: 'SWEET_POTATO', name: '꿀 고구마', qty: 2 }],
    requiredProducts: [
      { key: 'milk', name: '우유', emoji: '🥛', qty: 1 }
    ],
    sellPrice: 170,
  },
  {
    id: 'grape_tart',
    name: '머스캣 포도 푸딩 타르트',
    emoji: '🍇',
    description: '한껏 무르익은 보랏빛 포도의 과즙과 몽글탱글한 달걀 커스터드를 가득 얹어 바삭하게 구워낸 고급 디저트 타르트.',
    requiredCrops: [{ type: 'GRAPE', name: '보랏빛 포도', qty: 2 }],
    requiredProducts: [
      { key: 'egg', name: '달걀', emoji: '🥚', qty: 1 }
    ],
    sellPrice: 220,
  }
];

// Helper functions for eggs and milk counts
export const getEggCount = (products: Record<string, number>): number => {
  return (products['신선한 달걀'] || 0) + (products['영양만점 오리알'] || 0);
};

export const getMilkCount = (products: Record<string, number>): number => {
  return (products['고소한 우유'] || 0) + (products['신선한 낙농 우유'] || 0);
};

interface CozyKitchenProps {
  inventory: GameState['inventory'];
  villagers: GameState['villagers'];
  gold: number;
  onUpdateInventoryAndGold: (nextInventory: GameState['inventory'], goldChange: number) => void;
  onApplyFriendship: (villagerId: string, gain: number, dialog: string) => void;
}

export const CozyKitchen: React.FC<CozyKitchenProps> = ({
  inventory,
  villagers,
  gold,
  onUpdateInventoryAndGold,
  onApplyFriendship
}) => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe>(RECIPES[0]);
  const [isCooking, setIsCooking] = useState<boolean>(false);
  const [showFinishedEffect, setShowFinishedEffect] = useState<boolean>(false);
  const [finishedDish, setFinishedDish] = useState<string | null>(null);
  const [finishedEmoji, setFinishedEmoji] = useState<string>('🥞');
  const [cookedCabinet, setCookedCabinet] = useState<Record<string, number>>({});

  // Daily requested orders of villagers (regenerated or static based on current cabinet state)
  const [deliveryOrders, setDeliveryOrders] = useState<Array<{
    id: string;
    villagerId: string;
    dishId: string;
    dishName: string;
    emoji: string;
    goldReward: number;
    friendshipReward: number;
    completed: boolean;
  }>>([]);

  // Synergize cooked dishes record
  useEffect(() => {
    if (inventory.cookedDishes) {
      setCookedCabinet(inventory.cookedDishes);
    }
  }, [inventory.cookedDishes]);

  // Generate 2 funny delivery orders from villagers
  useEffect(() => {
    // We formulate orders based on recipes
    if (deliveryOrders.length === 0 && villagers.length > 0) {
      const orders = [
        {
          id: 'order_1',
          villagerId: 'luna', // Luna
          dishId: 'souffle',
          dishName: '딸기 생크림 수플레',
          emoji: '🍰',
          goldReward: 270, // 1.5x price
          friendshipReward: 15,
          completed: false
        },
        {
          id: 'order_2',
          villagerId: 'oliver', // Oliver
          dishId: 'potato_pancake',
          dishName: '바삭바삭 봄 감자전',
          emoji: '🥞',
          goldReward: 180, // 1.5x price
          friendshipReward: 15,
          completed: false
        }
      ];
      setDeliveryOrders(orders);
    }
  }, [villagers]);

  // Check if player has ingredients for a recipe
  const hasIngredients = (recipe: Recipe): boolean => {
    // Check crops
    for (const crop of recipe.requiredCrops) {
      const playerQty = inventory.crops[crop.type] || 0;
      if (playerQty < crop.qty) return false;
    }
    // Check products
    for (const prod of recipe.requiredProducts) {
      if (prod.key === 'egg') {
        if (getEggCount(inventory.animalProducts) < prod.qty) return false;
      }
      if (prod.key === 'milk') {
        if (getMilkCount(inventory.animalProducts) < prod.qty) return false;
      }
    }
    return true;
  };

  // Cooking button handler
  const handleCook = () => {
    if (!hasIngredients(selectedRecipe)) {
      alert('⚠️ 재료가 부족하여 예쁜 요리를 지을 수 수 없습니다. 밭에 작물을 심고 동물을 돌봐서 수확해 보세요!');
      return;
    }

    playSelect();
    setIsCooking(true);
    playCooking();

    // Sizzling action
    setTimeout(() => {
      setIsCooking(false);
      setFinishedDish(selectedRecipe.name);
      setFinishedEmoji(selectedRecipe.emoji);
      setShowFinishedEffect(true);
      playHarvest();

      // Deduct ingredients and add cooked dish in inventory
      const nextCrops = { ...inventory.crops };
      for (const crop of selectedRecipe.requiredCrops) {
        nextCrops[crop.type] = Math.max(0, (nextCrops[crop.type] || 0) - crop.qty);
      }

      let nextAnimalProducts = { ...inventory.animalProducts };
      for (const prod of selectedRecipe.requiredProducts) {
        if (prod.key === 'egg') {
          let remaining = prod.qty;
          const e1 = nextAnimalProducts['신선한 달걀'] || 0;
          if (e1 >= remaining) {
            nextAnimalProducts['신선한 달걀'] = e1 - remaining;
            remaining = 0;
          } else {
            nextAnimalProducts['신선한 달걀'] = 0;
            remaining -= e1;
          }
          if (remaining > 0) {
            const e2 = nextAnimalProducts['영양만점 오리알'] || 0;
            nextAnimalProducts['영양만점 오리알'] = Math.max(0, e2 - remaining);
          }
        }
        if (prod.key === 'milk') {
          let remaining = prod.qty;
          const u1 = nextAnimalProducts['고소한 우유'] || 0;
          if (u1 >= remaining) {
            nextAnimalProducts['고소한 우유'] = u1 - remaining;
            remaining = 0;
          } else {
            nextAnimalProducts['고소한 우유'] = 0;
            remaining -= u1;
          }
          if (remaining > 0) {
            const u2 = nextAnimalProducts['신선한 낙농 우유'] || 0;
            nextAnimalProducts['신선한 낙농 우유'] = Math.max(0, u2 - remaining);
          }
        }
      }

      const nextCooked = { ...(inventory.cookedDishes || cookedCabinet) };
      nextCooked[selectedRecipe.name] = (nextCooked[selectedRecipe.name] || 0) + 1;

      // Update state
      onUpdateInventoryAndGold({
        ...inventory,
        crops: nextCrops,
        animalProducts: nextAnimalProducts,
        cookedDishes: nextCooked
      }, 0);

    }, 2200);
  };

  // Deliver dish to villager
  const handleDeliver = (order: typeof deliveryOrders[0]) => {
    const cabinet = inventory.cookedDishes || cookedCabinet;
    const ownedQty = cabinet[order.dishName] || 0;

    if (ownedQty <= 0) {
      alert(`⚠️ 수납장에 [${order.dishName}] 이(가) 없습니다! 스토브 화로에서 먼저 요리를 완성하고 오세요.`);
      return;
    }

    playHarvest();
    const targetVillager = villagers.find(v => v.id === order.villagerId);
    const smileName = targetVillager ? targetVillager.name : '이웃';

    // Deduct dish
    const nextCooked = { ...cabinet };
    nextCooked[order.dishName] = Math.max(0, ownedQty - 1);

    // Apply gold and inventory change
    onUpdateInventoryAndGold({
      ...inventory,
      cookedDishes: nextCooked
    }, order.goldReward);

    // Apply friendship
    const gratitudeDialog = `"(와구와구)... 허억! 너무 달콤하고 영양이 듬뿍 느껴지는 정성 가득 요리야! 따뜻한 마음 정말 고마워요. 호감도가 폭발할 것 같아요!"`;
    onApplyFriendship(order.villagerId, order.friendshipReward, gratitudeDialog);

    // Set order completed
    setDeliveryOrders(prev => prev.map(o => o.id === order.id ? { ...o, completed: true } : o));

    alert(`💖 [배달 성공] ${smileName}님에게 따뜻한 수제 요리 배달 완료!\n💰 배달 보상: +${order.goldReward}G\n⭐ 친밀도 지수: +${order.friendshipReward}P!`);
  };

  // Eat cooked dish
  const handleEat = (dishName: string, emoji: string) => {
    const cabinet = inventory.cookedDishes || cookedCabinet;
    const ownedQty = cabinet[dishName] || 0;

    if (ownedQty <= 0) return;

    playHarvest();

    // Deduct dish
    const nextCooked = { ...cabinet };
    nextCooked[dishName] = Math.max(0, ownedQty - 1);

    // Give a neat gift when eating (such as a random seed: STRAWBERRY or POTATO)
    const seedGifts: CropType[] = ['STRAWBERRY', 'POTATO', 'CORN', 'CARROT'];
    const randomSeed = seedGifts[Math.floor(Math.random() * seedGifts.length)];
    
    const nextSeeds = { ...inventory.seeds };
    nextSeeds[randomSeed] = (nextSeeds[randomSeed] || 0) + 1;

    onUpdateInventoryAndGold({
      ...inventory,
      seeds: nextSeeds,
      cookedDishes: nextCooked
    }, 0);

    alert(`🍽️ 냠냠... 욤욤... 마이 홈 탁자에서 [${emoji} ${dishName}]을 아주 든든하게 한 점 먹었습니다!\n\n✨ 기운이 솟구치며 주머니를 뒤적이다 보니, ${CROPS[randomSeed].emoji} [${CROPS[randomSeed].name} 씨앗 1개]을 보너스로 기적적으로 획득했습니다! `);
  };

  const handleSellDish = (dishName: string, price: number) => {
    const cabinet = inventory.cookedDishes || cookedCabinet;
    const ownedQty = cabinet[dishName] || 0;

    if (ownedQty <= 0) return;

    playSelect();

    // Deduct dish
    const nextCooked = { ...cabinet };
    nextCooked[dishName] = Math.max(0, ownedQty - 1);

    // Give gold
    onUpdateInventoryAndGold({
      ...inventory,
      cookedDishes: nextCooked
    }, price);

    alert(`💰 [거래 성립] 갓 수확해 요리한 [${dishName}] 1그릇을 이웃 상인에게 판매하고 +${price}G를 벌었습니다!`);
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Upper header section */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-5 rounded-3xl border-2 border-orange-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center text-4xl border border-orange-200">
            🧑‍🍳
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] bg-orange-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                Home Kitchen
              </span>
              <span className="text-[10px] text-zinc-500 font-bold">마이 주방 오븐 스토브</span>
            </div>
            <h3 className="text-base font-black text-zinc-800 mt-1">소꿉놀이 아기자기 쿠킹 허브</h3>
            <p className="text-xs text-zinc-500 font-semibold mt-0.5">내가 열심히 정성스레 수확한 농산물과 축산품들로 맛깔나는 특산 요리를 해보세요!</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-orange-100 shadow-sm self-stretch md:self-auto justify-center">
          <ChefHat className="w-5 h-5 text-orange-550 animate-bounce" />
          <span className="text-xs font-black text-orange-600">스위트 요리 컬렉션 (총 9종)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Column: Recipe Selection Cabinet (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-5 rounded-3xl border-2 border-zinc-100 shadow-sm">
            <h4 className="text-xs font-black text-zinc-800 mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-600" />
              <span>할머니의 비밀 가든 레시피 책</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {RECIPES.map((recipe) => {
                const canCookThis = hasIngredients(recipe);
                const isSelected = selectedRecipe.id === recipe.id;
                
                return (
                  <button
                    key={recipe.id}
                    onClick={() => {
                      setSelectedRecipe(recipe);
                      playSelect();
                    }}
                    className={`p-3 rounded-2xl border text-left flex gap-3 transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-orange-500 bg-orange-50/40 ring-2 ring-orange-500/20' 
                        : 'border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50/50'
                    }`}
                  >
                    <span className="text-3xl bg-white p-2 rounded-xl border border-zinc-100 flex items-center justify-center self-start shadow-sm shadow-zinc-100">
                      {recipe.emoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-black text-zinc-800 truncate">{recipe.name}</h5>
                      <p className="text-[10px] text-zinc-400 font-semibold mt-0.5 line-clamp-1">{recipe.description}</p>
                      
                      {/* Requirements summary info badge */}
                      <div className="flex flex-wrap items-center gap-1 mt-1.5">
                        {canCookThis ? (
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> 제작 가능
                          </span>
                        ) : (
                          <span className="text-[8px] bg-zinc-100 text-zinc-500 font-bold px-1.5 py-0.5 rounded-md">
                            재료 부족
                          </span>
                        )}
                        <span className="text-[8px] bg-amber-50 text-amber-700 font-bold px-1.5 py-0.5 rounded-md">
                          💰 납품가 {recipe.sellPrice}G
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deliver Orders Sub section */}
          <div className="bg-white p-5 rounded-3xl border-2 border-pink-100/85 shadow-sm">
            <h4 className="text-xs font-black text-zinc-850 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-pink-600">
                <ShoppingBag className="w-4 h-4" />
                <span>💌 오늘의 하이라이트 마을 요리 납품 의뢰</span>
              </span>
              <span className="text-[9px] bg-pink-100 text-pink-700 font-black px-2 py-0.5 rounded-full animate-pulse">
                보상 1.5배!
              </span>
            </h4>

            <div className="space-y-2.5">
              {deliveryOrders.map(order => {
                const targetVillager = villagers.find(v => v.id === order.villagerId);
                const hasInCabinet = (inventory.cookedDishes || cookedCabinet)[order.dishName] > 0;
                
                return (
                  <div 
                    key={order.id} 
                    className={`p-3.5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                      order.completed 
                        ? 'bg-zinc-50 border-zinc-100 opacity-60' 
                        : 'bg-pink-50/15 border-pink-100 hover:border-pink-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl bg-white w-10 h-10 rounded-xl border border-pink-100 flex items-center justify-center shadow-inner">
                        {targetVillager?.avatar || '👤'}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-zinc-800">{targetVillager?.name || '이웃'}의 배달 요청</span>
                          <span className="text-[9px] text-pink-600 font-bold">친밀도 +{order.friendshipReward}</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">
                          뜨듯한 <span className="text-orange-600 font-bold">{order.emoji} {order.dishName}</span> 1그릇을 수집 납품해 주세요!
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 self-stretch md:self-auto">
                      <div className="text-right">
                        <div className="text-xs font-black text-amber-700">💰 {order.goldReward}G</div>
                        <div className="text-[8px] text-zinc-400">보상 골드</div>
                      </div>
                      
                      {order.completed ? (
                        <button disabled className="bg-zinc-200 text-zinc-500 font-extrabold text-[10px] px-3.5 py-2 rounded-xl flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> 완료됨
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDeliver(order)}
                          className={`font-black text-[10px] px-3.5 py-2 rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-1 ${
                            hasInCabinet 
                              ? 'bg-pink-600 hover:bg-pink-700 text-white hover:scale-105 active:scale-95' 
                              : 'bg-zinc-100 text-zinc-400 border border-zinc-200'
                          }`}
                        >
                          <span>배달 납품하기</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Stove Burner & Cabinet (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Active Stove Burner Panel */}
          <div className="bg-[#1c1b26] p-5 rounded-[2.5rem] border border-zinc-850 text-white relative overflow-hidden flex flex-col items-center">
            
            {/* Background heat fire ambiance glow */}
            <div className={`absolute bottom-0 inset-x-0 h-40 bg-radial-gradient ${isCooking ? 'from-orange-600/30' : 'from-orange-950/15'} to-transparent pointer-events-none transition-all duration-1000`} />
            
            <h4 className="text-xs font-black text-orange-400 flex items-center gap-1.5 self-start mb-4">
              <Flame className={`w-4 h-4 ${isCooking ? 'animate-bounce text-red-500' : 'text-orange-500'}`} />
              <span>마법 무쇠 돌솥 스토브 화로</span>
            </h4>

            {/* Cooker Burner Visualization Frame */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              
              {/* Steams arising */}
              <AnimatePresence>
                {isCooking && (
                  <div className="absolute top-0 inset-x-0 flex justify-center gap-3">
                    <motion.span 
                      initial={{ y: 20, opacity: 0, scale: 0.5 }}
                      animate={{ y: -30, opacity: [0, 0.8, 0], scale: [0.5, 1.2, 0.7] }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}
                      className="text-2xl select-none filter blur-[1px]"
                    >
                      ☁️
                    </motion.span>
                    <motion.span 
                      initial={{ y: 20, opacity: 0, scale: 0.5 }}
                      animate={{ y: -35, opacity: [0, 0.6, 0], scale: [0.5, 1.3, 0.6] }}
                      transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
                      className="text-xl select-none filter blur-[1px]"
                    >
                      🍲
                    </motion.span>
                    <motion.span 
                      initial={{ y: 20, opacity: 0, scale: 0.5 }}
                      animate={{ y: -32, opacity: [0, 0.7, 0], scale: [0.5, 1.1, 0.8] }}
                      transition={{ repeat: Infinity, duration: 1.0, delay: 0.2 }}
                      className="text-2xl select-none filter blur-[1px]"
                    >
                      ☁️
                    </motion.span>
                  </div>
                )}
              </AnimatePresence>

              {/* Cooking pan/pot body logic */}
              <motion.div 
                animate={isCooking ? { 
                  y: [0, -4, 0, -4, 0], 
                  rotate: [0, 2, -2, 2, 0],
                  scale: [1, 1.02, 0.98, 1.02, 1] 
                } : {}}
                transition={{ repeat: Infinity, duration: 0.6 }}
                className="z-10 relative"
              >
                {/* SVG isometric kettle or frying pan */}
                <svg className="w-28 h-28 filter drop-shadow-[0_12px_15px_rgba(0,0,0,0.5)]" viewBox="0 0 100 100">
                  {/* Grill Rack */}
                  <ellipse cx="50" cy="72" rx="35" ry="8" fill="#111" />
                  <ellipse cx="50" cy="70" rx="30" ry="6" fill="#2d2a3a" />
                  <line x1="25" y1="70" x2="75" y2="70" stroke="#444" strokeWidth="2" />
                  <line x1="32" y1="67" x2="68" y2="67" stroke="#444" strokeWidth="1.5" />
                  <line x1="32" y1="73" x2="68" y2="73" stroke="#444" strokeWidth="1.5" />

                  {/* Flame burner */}
                  {isCooking ? (
                    <g>
                      <path d="M 40,70 Q 50,42 60,70" fill="#FF5722" className="animate-pulse" />
                      <path d="M 45,70 Q 50,48 55,70" fill="#FFEB3B" className="animate-pulse" />
                      <circle cx="50" cy="68" r="8" fill="#FF3D00" opacity="0.3" className="animate-ping" />
                    </g>
                  ) : (
                    <ellipse cx="50" cy="69" rx="10" ry="2" fill="#555" />
                  )}

                  {/* The Pan/Casserole Pot */}
                  <rect x="22" y="32" width="56" height="28" rx="8" fill={isCooking ? "#8D6E63" : "#37474F"} stroke="#263238" strokeWidth="2" />
                  <ellipse cx="50" cy="32" rx="28" ry="8" fill={isCooking ? "#A1887F" : "#455A64"} stroke="#263238" strokeWidth="2" />
                  
                  {/* Soup or stew inside */}
                  {isCooking ? (
                    <ellipse cx="50" cy="32" rx="24" ry="5" fill="#FFB74D" />
                  ) : (
                    <ellipse cx="50" cy="32" rx="24" ry="5" fill="#263238" />
                  )}

                  {/* Left & Right Pot ears */}
                  <path d="M 16,40 Q 12,46 22,46" fill="none" stroke="#263238" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 84,40 Q 88,46 78,46" fill="none" stroke="#263238" strokeWidth="3" strokeLinecap="round" />
                </svg>

                {/* Floating selected recipe emoji inside pan */}
                <div className="absolute top-8 left-12 text-3xl select-none">
                  {selectedRecipe.emoji}
                </div>
              </motion.div>
            </div>

            {/* Ingredient dashboard status summary */}
            <div className="w-full mt-3 bg-zinc-900/80 border border-zinc-800 p-4 rounded-2xl flex flex-col gap-2.5">
              <h5 className="text-[11px] text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 uppercase tracking-wider">
                요리 명칭: {selectedRecipe.name}
              </h5>
              
              <div className="space-y-1.5">
                {/* Crops requirements */}
                {selectedRecipe.requiredCrops.map(crop => {
                  const owned = inventory.crops[crop.type] || 0;
                  const satisfied = owned >= crop.qty;
                  
                  return (
                    <div key={crop.type} className="flex justify-between items-center text-xs">
                      <span className="text-zinc-300 font-semibold flex items-center gap-1.5">
                        <span>{CROPS[crop.type].emoji}</span>
                        <span>{crop.name}</span>
                        <span className="text-[9px] text-zinc-500 font-bold">({crop.qty}개 필요)</span>
                      </span>
                      <span className={`font-black ${satisfied ? 'text-green-400' : 'text-rose-400'}`}>
                        {owned} / {crop.qty}
                      </span>
                    </div>
                  );
                })}

                {/* Products requirements */}
                {selectedRecipe.requiredProducts.map(prod => {
                  const owned = prod.key === 'egg' 
                    ? getEggCount(inventory.animalProducts) 
                    : getMilkCount(inventory.animalProducts);
                  const satisfied = owned >= prod.qty;

                  return (
                    <div key={prod.key} className="flex justify-between items-center text-xs">
                      <span className="text-zinc-300 font-semibold flex items-center gap-1.5">
                        <span>{prod.emoji}</span>
                        <span>{prod.name}</span>
                        <span className="text-[9px] text-zinc-500 font-bold">({prod.qty}개 필요)</span>
                      </span>
                      <span className={`font-black ${satisfied ? 'text-green-400' : 'text-rose-400'}`}>
                        {owned} / {prod.qty}
                      </span>
                    </div>
                  );
                })}

                {selectedRecipe.requiredCrops.length === 0 && selectedRecipe.requiredProducts.length === 0 && (
                  <div className="text-[10px] text-zinc-500 italic py-1 text-center font-bold">
                    재료 준비가 무료로 완료된 기초 조리법입니다.
                  </div>
                )}
              </div>

              {/* Cook button */}
              <button
                disabled={isCooking || !hasIngredients(selectedRecipe)}
                onClick={handleCook}
                className={`w-full mt-2 font-black text-xs py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow transition-all ${
                  isCooking 
                    ? 'bg-zinc-850 text-zinc-500 cursor-not-allowed' 
                    : hasIngredients(selectedRecipe)
                      ? 'bg-orange-500 hover:bg-orange-600 text-white hover:scale-[1.02] active:scale-95'
                      : 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed'
                }`}
              >
                <ChefHat className={`w-4 h-4 ${isCooking ? 'animate-spin' : ''}`} />
                <span>{isCooking ? '보글보글 지글지글 쿠킹 중...' : '스토브 점화! 요리하기'}</span>
              </button>
            </div>
          </div>

          {/* Socking kitchen cabinet storage dashboard */}
          <div className="bg-white p-5 rounded-3xl border-2 border-zinc-100 shadow-sm">
            <h4 className="text-xs font-black text-zinc-800 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-orange-600">
                <Utensils className="w-4 h-4" />
                <span>🥞 마이 요리 보관 타자 수납장</span>
              </span>
              <span className="text-[10px] text-zinc-400 font-bold">
                소유 요리: {(Object.values(inventory.cookedDishes || cookedCabinet || {}) as number[]).reduce((sum, val) => sum + val, 0)}가지
              </span>
            </h4>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {Object.keys(inventory.cookedDishes || cookedCabinet).filter(key => (inventory.cookedDishes || cookedCabinet)[key] > 0).length === 0 ? (
                <div className="text-center py-6 border-2 border-dashed border-zinc-100 rounded-2xl text-zinc-400 text-[10px] font-bold">
                  <div>🥐 🍳 🥣</div>
                  <div className="mt-1">수납장이 현재 텅 비어 있습니다.</div>
                  <div className="text-[9px] text-zinc-300 mt-0.5">밭작물로 맛깔난 요리를 스토브에서 직접 지어보세요!</div>
                </div>
              ) : (
                Object.keys(inventory.cookedDishes || cookedCabinet).map(dishName => {
                  const qty = (inventory.cookedDishes || cookedCabinet)[dishName] || 0;
                  if (qty <= 0) return null;
                  
                  // Find recipe emoji
                  const rObj = RECIPES.find(r => r.name === dishName);
                  const emoji = rObj?.emoji || '🍛';

                  return (
                    <div key={dishName} className="border border-zinc-100 p-2.5 rounded-xl flex items-center justify-between gap-1 hover:bg-zinc-50 transition-colors">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-2xl bg-zinc-50 w-8 h-8 rounded-lg flex items-center justify-center border border-zinc-100 shadow-inner">
                          {emoji}
                        </span>
                        <div className="min-w-0">
                          <h5 className="text-[11px] font-black text-zinc-805 truncate">{dishName}</h5>
                          <p className="text-[9px] text-amber-700 font-bold">개당 {rObj?.sellPrice || 110}G 상당</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 mt-1 flex-shrink-0">
                        <span className="text-xs font-black text-zinc-700 bg-zinc-100 px-2 py-1.5 rounded-lg">
                          {qty}그릇
                        </span>
                        <button
                          onClick={() => handleEat(dishName, emoji)}
                          className="bg-orange-150 text-orange-700 hover:bg-orange-200 border border-orange-200 text-[9px] font-black px-2 py-1.5 rounded-lg cursor-pointer transition-all active:scale-95"
                        >
                          냠냠 먹기 🍽️
                        </button>
                        <button
                          onClick={() => handleSellDish(dishName, rObj?.sellPrice || 110)}
                          className="bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 text-[9px] font-black px-2 py-1.5 rounded-lg cursor-pointer transition-all active:scale-95"
                          title="상점 납품 판매"
                        >
                          상점 판매 💰
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Sweet celebratory animation popup layout */}
      <AnimatePresence>
        {showFinishedEffect && finishedDish && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="w-full max-w-sm bg-white border-4 border-amber-400 rounded-3xl p-6 shadow-2xl relative text-center flex flex-col items-center"
            >
              <div className="absolute -top-10 text-6xl">
                🧑‍🍳🎉
              </div>
              
              <div className="text-5xl mt-4 w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center border border-amber-300 shadow-md">
                {finishedEmoji}
              </div>

              <h4 className="text-base font-black text-amber-800 mt-4 flex items-center gap-1">
                <span>요리 성공!</span>
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
              </h4>

              <h3 className="text-sm font-black text-zinc-800 mt-1">
                [{finishedDish}] 이(가) 완성되었습니다.
              </h3>

              <p className="text-[11px] text-zinc-400 font-semibold mt-2 px-4 leading-relaxed">
                정성 가득한 햇빛 오라가 뿜어 나옵니다! 수납장에 맛있게 보관되었습니다. 이웃들에게 납품배달하거나 직접 상점에 판매하여 골드를 벌고, 혼자 냠냠 먹어도 좋습니다.
              </p>

              <button
                onClick={() => {
                  setShowFinishedEffect(false);
                  setFinishedDish(null);
                  playSelect();
                }}
                className="w-full mt-5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs py-2.5 rounded-2xl shadow hover:scale-102 cursor-pointer transition-all"
              >
                기쁘게 수납함에 보관하기 🥞
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
