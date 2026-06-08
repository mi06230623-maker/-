import React, { useState } from 'react';
import { Villager, CropType, CROPS, Quest } from '../types';
import { Heart, MessageCircle, Gift, Info, Calendar, Sparkles } from 'lucide-react';
import { playPet, playSelect, playUpgrade } from '../utils/audio';

interface TownSquareProps {
  villagers: Villager[];
  quests: Quest[];
  cropsInventory: Record<CropType, number>;
  animalProductsInventory: Record<string, number>;
  onTalk: (villagerId: string) => void;
  onGift: (villagerId: string, itemType: 'CROP' | 'PRODUCT', name: string) => void;
  onAcceptQuest: (questId: string) => void;
  onCompleteQuest: (questId: string) => void;
}

export const TownSquare: React.FC<TownSquareProps> = ({
  villagers,
  quests,
  cropsInventory,
  animalProductsInventory,
  onTalk,
  onGift,
  onAcceptQuest,
  onCompleteQuest,
}) => {
  const [selectedVillagerId, setSelectedVillagerId] = useState<string>(villagers[0]?.id || '');
  const [giftPickerOpen, setGiftPickerOpen] = useState(false);

  const activeVillager = villagers.find(v => v.id === selectedVillagerId);

  // Lists of draft-able items to gift
  const cropsList = Object.keys(cropsInventory).map(key => ({
    type: 'CROP',
    key: key as CropType,
    name: CROPS[key as CropType].name,
    emoji: CROPS[key as CropType].emoji,
    qty: cropsInventory[key as CropType],
  })).filter(i => i.qty > 0);

  const productsList = Object.keys(animalProductsInventory).map(key => {
    let emoji = '🥚';
    if (key.includes('우유')) emoji = '🥛';
    if (key.includes('양털')) emoji = '🧶';
    return {
      type: 'PRODUCT',
      key,
      name: key,
      emoji,
      qty: animalProductsInventory[key],
    };
  }).filter(i => i.qty > 0);

  const allGiftOptions = [...cropsList, ...productsList];

  const handleTalkClick = () => {
    if (!activeVillager) return;
    onTalk(activeVillager.id);
    playPet();
  };

  const handleGiftClick = (giftType: 'CROP' | 'PRODUCT', name: string) => {
    if (!activeVillager) return;
    onGift(activeVillager.id, giftType, name);
    playUpgrade();
    setGiftPickerOpen(false);
  };

  // Helper to calculate ingredient possession
  const getQuestProgress = (quest: Quest) => {
    if (quest.reqType === 'CROP') {
      return cropsInventory[quest.reqItem as CropType] || 0;
    } else if (quest.reqType === 'PRODUCT') {
      return animalProductsInventory[quest.reqItem] || 0;
    }
    return 0;
  };

  // Filter quests relevant to the active villager
  const villagerQuests = quests.filter(q => q.villagerId === selectedVillagerId);

  // Cute hand-drawn villager avatars
  const renderVillagerAvatar = (id: string, color: string) => {
    return (
      <div id={`villager-avatar-${id}`} className={`relative w-20 h-20 rounded-2xl border-4 ${color} flex items-center justify-center shadow-inner overflow-hidden animate-wiggle`}>
        {id === 'luna' && (
          <svg className="w-16 h-16" viewBox="0 0 40 40">
            {/* Pastel Luna avatar */}
            <circle cx="20" cy="22" r="11" fill="#ffe0b2" />
            {/* Hair pink */}
            <path d="M 8,16 C 8,6 32,6 32,16 C 32,18 31,22 30,22 Q 20,12 10,22 C 9,22 8,18 8,16" fill="#f48fb1" />
            <rect x="7" y="14" width="4" height="12" rx="2" fill="#f48fb1" />
            <rect x="29" y="14" width="4" height="12" rx="2" fill="#f48fb1" />
            {/* Cute eyes */}
            <circle cx="16" cy="21" r="1.5" fill="#000" />
            <circle cx="24" cy="21" r="1.5" fill="#000" />
            {/* blush */}
            <circle cx="13" cy="24" r="2" fill="#ff4d6d" opacity="0.6" />
            <circle cx="27" cy="24" r="2" fill="#ff4d6d" opacity="0.6" />
            {/* Chef hat */}
            <path d="M 14,8 Q 20,2 26,8" fill="#fff" stroke="#f48fb1" strokeWidth="1.5" />
            <rect x="15" y="8" width="10" height="3" fill="#fff" />
            <path d="M 19,25 Q 20,26 21,25" stroke="#db2777" strokeWidth="1.5" fill="none" />
          </svg>
        )}

        {id === 'oliver' && (
          <svg className="w-16 h-16" viewBox="0 0 40 40">
            {/* Carpenter beardy old Oliver */}
            <circle cx="20" cy="22" r="11" fill="#ffe0b2" />
            {/* hair brown */}
            <path d="M 9,15 C 9,8 31,8 31,15" fill="#bcaaa4" />
            {/* cute beard gray */}
            <path d="M 12,25 C 12,32 28,32 28,25 Z" fill="#cfd8dc" />
            <ellipse cx="20" cy="28" rx="4" ry="2" fill="#cfd8dc" />
            {/* Spectacles */}
            <circle cx="16" cy="19" r="3" stroke="#5d4037" strokeWidth="1.5" fill="none" />
            <circle cx="24" cy="19" r="3" stroke="#5d4037" strokeWidth="1.5" fill="none" />
            <line x1="19" y1="19" x2="21" y2="19" stroke="#5d4037" strokeWidth="2" />
            {/* eyes */}
            <circle cx="16" cy="19" r="1" fill="#000" />
            <circle cx="24" cy="19" r="1" fill="#000" />
            <ellipse cx="20" cy="23" rx="2" ry="1" fill="#ff8a80" />
          </svg>
        )}

        {id === 'chloe' && (
          <svg className="w-16 h-16" viewBox="0 0 40 40">
            {/* Magical wizard researcher Chloe */}
            <circle cx="20" cy="22" r="11" fill="#ffe0b2" />
            {/* Purple Hair */}
            <path d="M 8,16 C 8,5 32,5 32,16" fill="#b39ddb" />
            <path d="M 8,16 L 10,26 L 13,18 Z" fill="#b39ddb" />
            <path d="M 32,16 L 30,26 L 27,18 Z" fill="#b39ddb" />
            {/* Witch Hat */}
            <polygon points="12,10 20,1 28,10" fill="#311b92" />
            <ellipse cx="20" cy="10" rx="11" ry="2.5" fill="#5e35b1" />
            {/* Eyes sparkling */}
            <path d="M 14,20 Q 16,18 18,20" stroke="#000" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M 22,20 Q 24,18 26,20" stroke="#000" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Smile */}
            <path d="M 19,23 Q 20,25 21,23" stroke="#000" strokeWidth="1.2" fill="none" />
            <circle cx="13" cy="22" r="1" fill="#f48fb1" />
            <circle cx="27" cy="22" r="1" fill="#f48fb1" />
          </svg>
        )}
      </div>
    );
  };

  return (
    <div id="town-square-container" className="flex flex-col md:flex-row gap-5 items-stretch">
      {/* Villagers Sidebar Selectors */}
      <div className="md:w-1/3 p-4 rounded-[2rem] backdrop-blur-md bg-white/40 border border-white/50 flex md:flex-col gap-3 justify-start shrink-0 overflow-x-auto shadow-lg">
        <h3 className="text-xs font-black text-[#5D9C68] uppercase tracking-wider mb-1 hidden md:block">🏡 우리 동네 사랑방 주민들</h3>
        {villagers.map(v => (
          <button
            key={v.id}
            id={`select-villager-${v.id}`}
            onClick={() => { setSelectedVillagerId(v.id); playSelect(); }}
            className={`flex items-center gap-3 p-2.5 rounded-2xl w-full text-left transition-all border-2 ${
              selectedVillagerId === v.id
                ? 'bg-white/80 border-pink-300 shadow-md scale-105'
                : 'bg-white/30 border-white/40 hover:bg-white/50'
            }`}
          >
            {renderVillagerAvatar(v.id, v.id === 'luna' ? 'bg-pink-100 border-pink-300' : v.id === 'oliver' ? 'bg-amber-100 border-amber-300' : 'bg-violet-100 border-violet-300')}
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-[#4A4A4A]">{v.name}</p>
              <div className="flex items-center gap-0.5 mt-1">
                <Heart className="w-3.5 h-3.5 fill-red-400 stroke-red-500 animate-pulse" />
                <span className="text-xs text-red-600 font-extrabold">{v.friendship}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Selected Action Panel */}
      {activeVillager && (
        <div className="flex-1 backdrop-blur-xl bg-white/60 border-2 border-white/80 p-5 rounded-[2.5rem] shadow-2xl flex flex-col justify-between min-h-[360px]">
          {/* Villager Intro Card */}
          <div>
            <div className="flex items-start gap-4">
              {renderVillagerAvatar(activeVillager.id, activeVillager.id === 'luna' ? 'bg-pink-100/50 border-pink-300' : activeVillager.id === 'oliver' ? 'bg-amber-100/50 border-amber-300' : 'bg-violet-100/50 border-violet-300')}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-black text-[#4A4A4A]">{activeVillager.name}</h4>
                  <span className="text-[10px] px-2.5 py-0.5 font-bold rounded-full bg-white/80 text-pink-500 shadow-sm border border-white">
                    {activeVillager.story}
                  </span>
                </div>
                <p className="text-xs text-[#555] mt-1.5 leading-relaxed font-semibold">
                  🧁 <strong>가장 가슴뛰는 선물</strong>: {CROPS[activeVillager.lovedCrop].emoji} {CROPS[activeVillager.lovedCrop].name} (지급 시 호감도 대폭 상승!)
                </p>
                <div className="flex items-center gap-1.5 mt-2 bg-pink-100/40 border border-white px-3 py-1 rounded-full w-fit shadow-xs">
                  <span className="text-xs font-bold text-pink-600">친화력 단계: {activeVillager.friendship} / 100</span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: Math.min(5, Math.ceil(activeVillager.friendship / 20)) }).map((_, i) => (
                      <span key={i} className="text-xs">💖</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Dialog Balloon */}
            <div className="mt-5 bg-white/50 border border-white/70 p-4 rounded-2xl relative shadow-sm">
              <div className="absolute top-4 -left-2 w-4 h-4 bg-white/50 border-b border-l border-white/70 transform rotate-45" />
              <p className="text-xs font-bold text-zinc-700 leading-relaxed italic whitespace-pre-line animate-fade-in">
                "{activeVillager.currentDialog}"
              </p>
            </div>

            {/* Special Villager Quests Section (New Requested Feature!) */}
            <div className="mt-5 border-t border-white/50 pt-4">
              <h5 className="text-xs font-black text-[#5D9C68] flex items-center gap-1.5 uppercase tracking-wider mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                {activeVillager.name}님의 정겨운 부탁 (이웃 퀘스트)
              </h5>

              {villagerQuests.length === 0 ? (
                <p className="text-[11px] text-zinc-500 italic">현재 이 주민의 의뢰가 등록되어 있지 않습니다.</p>
              ) : (
                <div className="space-y-3">
                  {villagerQuests.map(q => {
                    // Check if player has locked (not enough friendship)
                    const isLocked = activeVillager.friendship < q.requiredFriendship;
                    const possession = getQuestProgress(q);
                    const canComplete = !isLocked && q.isActive && possession >= q.reqQty;

                    let statusBadge = "잠금됨 🔒";
                    let badgeClass = "bg-zinc-200/50 text-zinc-500";
                    if (q.isCompleted) {
                      statusBadge = "완료 성공 🎉";
                      badgeClass = "bg-green-100/70 text-green-700 border border-green-200";
                    } else if (q.isActive) {
                      statusBadge = canComplete ? "납품 대기중 ✨" : "재배 진행중 🌾";
                      badgeClass = canComplete ? "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse" : "bg-blue-100 text-blue-800 border border-blue-200";
                    } else if (!isLocked) {
                      statusBadge = "의뢰 수락 가능 💬";
                      badgeClass = "bg-pink-100 text-pink-700 border border-pink-200";
                    }

                    return (
                      <div
                        key={q.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          q.isCompleted
                            ? 'bg-white/20 border-white/30 opacity-60'
                            : isLocked
                            ? 'bg-zinc-100/40 border-zinc-200/30'
                            : q.isActive
                            ? 'bg-white/80 border-blue-200 shadow-xs'
                            : 'bg-white/80 border-pink-200 shadow-md hover:scale-[1.01]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <h6 className="text-xs font-extrabold text-zinc-800 flex items-center gap-1">
                            {q.title}
                          </h6>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${badgeClass}`}>
                            {statusBadge}
                          </span>
                        </div>

                        <p className="text-[11px] text-zinc-600 mb-2 leading-relaxed">
                          {q.description}
                        </p>

                        {!q.isCompleted && (
                          <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/40 p-2 rounded-xl">
                            {/* Requirements & Rewards stats */}
                            <div className="text-[10px] text-zinc-600 font-bold space-y-0.5">
                              <div>
                                📌 목표: {' '}
                                <span className={possession >= q.reqQty ? "text-green-600 font-black" : "text-amber-700"}>
                                  {q.reqType === 'CROP' ? CROPS[q.reqItem as CropType]?.emoji : '🥛'} {q.reqType === 'CROP' ? CROPS[q.reqItem as CropType]?.name : q.reqItem} ({possession}/{q.reqQty}개 보유)
                                </span>
                              </div>
                              <div className="text-emerald-700">
                                🎁 완료 특전: {q.rewardName}
                              </div>
                            </div>

                            {/* State button triggers */}
                            {isLocked ? (
                              <button
                                disabled
                                className="bg-zinc-200 text-zinc-400 font-extrabold text-[10px] px-3 py-1.5 rounded-lg text-center"
                              >
                                호감도 {q.requiredFriendship} 필요
                              </button>
                            ) : !q.isActive ? (
                              <button
                                id={`accept-quest-${q.id}`}
                                onClick={() => { onAcceptQuest(q.id); playSelect(); }}
                                className="bg-pink-400 hover:bg-pink-500 text-white font-black text-[10px] px-3.5 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all hover:scale-105"
                              >
                                의뢰 수락하기
                              </button>
                            ) : (
                              <button
                                id={`deliver-quest-${q.id}`}
                                disabled={possession < q.reqQty}
                                onClick={() => { onCompleteQuest(q.id); playUpgrade(); }}
                                className={`font-black text-[10px] px-3.5 py-1.5 rounded-lg border transition-all ${
                                  possession >= q.reqQty
                                    ? 'bg-green-500 hover:bg-green-600 text-white shadow-sm hover:scale-105 cursor-pointer border-green-600'
                                    : 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                                }`}
                              >
                                {possession >= q.reqQty ? '납품 완료하기' : '소지품 부족'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-5 flex flex-col gap-3">
            {giftPickerOpen && (
              <div className="bg-white/80 border border-white shadow-md rounded-2xl p-3 animate-fade-in">
                <p className="text-xs font-bold text-zinc-700 mb-2">🎁 선물 보따리에서 전달할 아이템을 골라주세요:</p>
                {allGiftOptions.length === 0 ? (
                  <p className="text-[11px] text-zinc-500 text-center py-2">수확한 작물과 축산품이 비어 있습니다 😢</p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-[140px] overflow-y-auto">
                    {allGiftOptions.map(opt => (
                      <button
                        key={opt.key}
                        id={`gift-opt-${opt.key}`}
                        onClick={() => handleGiftClick(opt.type as any, opt.key)}
                        className="bg-white border-2 hover:bg-pink-50 border-zinc-200 hover:border-pink-300 py-1.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all text-zinc-700 shrink-0 shadow-sm"
                      >
                        <span className="text-sm">{opt.emoji}</span>
                        <span>{opt.name}</span>
                        <span className="text-[10px] text-zinc-400 font-semibold">(재고: {opt.qty}개)</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex justify-end mt-2">
                  <button
                    onClick={() => { setGiftPickerOpen(false); playSelect(); }}
                    className="text-[10px] font-extrabold text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  >
                    선물 취소
                  </button>
                </div>
              </div>
            )}

            {!giftPickerOpen && (
              <div className="flex gap-3">
                <button
                  id="btn-talk"
                  disabled={activeVillager.hasTalkedToday}
                  onClick={handleTalkClick}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl font-black text-xs border transition-all cursor-pointer ${
                    activeVillager.hasTalkedToday
                      ? 'bg-zinc-200/50 text-zinc-400 border-zinc-200 pointer-events-none'
                      : 'bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 border-[#5D9C68] text-white shadow-md scale-100 hover:scale-[1.02]'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  {activeVillager.hasTalkedToday ? '오늘 대화 완료 💤' : '정겹게 말 걸기 (+5친밀)'}
                </button>

                <button
                  id="btn-gift-picker"
                  disabled={activeVillager.hasGiftedToday}
                  onClick={() => { setGiftPickerOpen(true); playSelect(); }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-2xl font-black text-xs border transition-all cursor-pointer ${
                    activeVillager.hasGiftedToday
                      ? 'bg-zinc-200/50 text-zinc-400 border-zinc-200 pointer-events-none'
                      : 'bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 border-pink-300 text-white shadow-md scale-100 hover:scale-[1.02]'
                  }`}
                >
                  <Gift className="w-4 h-4" />
                  {activeVillager.hasGiftedToday ? '오늘 선물 지급 완료 💝' : '소중한 선물 주기 (+15친밀)'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
