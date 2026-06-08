import React, { useState, useEffect, useRef } from 'react';
import { Season } from '../types';
import { playSelect, playHarvest, playUpgrade } from '../utils/audio';
import { Sparkles, Play, Award, Zap, Smile } from 'lucide-react';

interface SeasonEventProps {
  season: Season;
  eventPlayedToday: boolean;
  onEventComplete: (score: number, bonusGold: number) => void;
}

interface Petal {
  id: number;
  x: number;
  y: number;
  speed: number;
  size: number;
}

export const SeasonEvent: React.FC<SeasonEventProps> = ({
  season,
  eventPlayedToday,
  onEventComplete,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [gameResult, setGameResult] = useState<{ score: number; gold: number } | null>(null);

  // References and states for specific minigames
  const [petals, setPetals] = useState<Petal[]>([]);
  const gameIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Spring Minigame: Petal Spawn
  useEffect(() => {
    if (!isPlaying || season !== 'SPRING') return;

    // Spawn a cherry blossom petal every 300ms
    const spawnPetal = () => {
      setPetals(prev => [
        ...prev,
        {
          id: Math.random(),
          x: Math.random() * 90, // percent
          y: -10, // top offset
          speed: 2 + Math.random() * 4,
          size: 15 + Math.random() * 20,
        },
      ]);
    };

    const spawnInterval = setInterval(spawnPetal, 350);

    // Float petals down
    const physicsInterval = setInterval(() => {
      setPetals(prev =>
        prev
          .map(p => ({ ...p, y: p.y + p.speed }))
          .filter(p => p.y < 110) // keep until slightly past bottom
      );
    }, 50);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(physicsInterval);
    };
  }, [isPlaying, season]);

  // Summer Minigame: Giant Watermelon Splat local states
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [watermelonSmile, setWatermelonSmile] = useState(true);

  // Randomize button target every 800ms
  useEffect(() => {
    if (!isPlaying || season !== 'SUMMER') return;
    const interval = setInterval(() => {
      setTargetPos({
        x: 15 + Math.random() * 70,
        y: 20 + Math.random() * 60,
      });
      setWatermelonSmile(Math.random() > 0.3);
    }, 700);

    return () => clearInterval(interval);
  }, [isPlaying, season]);

  // Autumn Minigame: Acorn falling reaction
  const [activeAcorn, setActiveAcorn] = useState<{ type: 'GOLDEN' | 'ROTTEN'; x: number; y: number } | null>(null);
  useEffect(() => {
    if (!isPlaying || season !== 'AUTUMN') return;

    const interval = setInterval(() => {
      setActiveAcorn({
        type: Math.random() > 0.35 ? 'GOLDEN' : 'ROTTEN',
        x: 15 + Math.random() * 70,
        y: 20 + Math.random() * 60,
      });
    }, 650);

    return () => clearInterval(interval);
  }, [isPlaying, season]);

  // Winter Minigame: Wrap Color Matcher
  const [targetColor, setTargetColor] = useState<'RED' | 'BLUE' | 'GREEN'>('RED');
  useEffect(() => {
    if (!isPlaying || season !== 'WINTER') return;
    setTargetColor(['RED', 'BLUE', 'GREEN'][Math.floor(Math.random() * 3)] as any);
  }, [isPlaying, score, season]);

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(15);
    setGameResult(null);
    setPetals([]);
    playUpgrade();

    // Start 15s Countdown
    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endGame = () => {
    setIsPlaying(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    setScore(finalScore => {
      // Calculate Gold prize
      const multiplier = season === 'SPRING' ? 6 : season === 'SUMMER' ? 8 : season === 'AUTUMN' ? 5 : 12;
      const bonusGold = finalScore * multiplier;

      setGameResult({ score: finalScore, gold: bonusGold });
      onEventComplete(finalScore, bonusGold);
      return finalScore;
    });
    playUpgrade();
  };

  // Interaction handlers
  const handleSpringPetalClick = (id: number) => {
    setPetals(prev => prev.filter(p => p.id !== id));
    setScore(s => s + 1);
    playHarvest();
  };

  const handleSummerWatermelonClick = () => {
    setScore(s => s + 1);
    setWatermelonSmile(false);
    playHarvest();
    setTimeout(() => setWatermelonSmile(true), 250);
  };

  const handleAutumnAcornClick = (type: 'GOLDEN' | 'ROTTEN') => {
    if (type === 'GOLDEN') {
      setScore(s => s + 2);
      playHarvest();
    } else {
      setScore(s => Math.max(0, s - 3));
      playSelect();
    }
    setActiveAcorn(null);
  };

  const handleWinterGiftClick = (clickedColor: 'RED' | 'BLUE' | 'GREEN') => {
    if (clickedColor === targetColor) {
      setScore(s => s + 1);
      playHarvest();
    } else {
      setScore(s => Math.max(0, s - 1));
      playSelect();
    }
  };

  // Clean intervals
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const getEventTitle = () => {
    switch (season) {
      case 'SPRING': return '🌸 봄맞이 핑크 벚꽃잎 줍기 축제';
      case 'SUMMER': return '🍉 시원달달 수박 스매시 한바탕';
      case 'AUTUMN': return '🐿️ 가을 다람쥐 황금 도토리 골라내기';
      case 'WINTER': return '🎁 포근 겨울 루돌프 선물 상자 포장 대작전';
    }
  };

  const getEventDescription = () => {
    switch (season) {
      case 'SPRING': return '떨어지는 연분홍 벚꽃잎들을 클릭하여 신속하게 바구니에 주우세요! (벚꽃잎당 +6G)';
      case 'SUMMER': return '사방으로 뛰어오르는 해맑은 수박을 두드려 시원하게 가르세요! (수박당 +8G)';
      case 'AUTUMN': return '썩은 갈색 도토리는 피하고, 소중한 황금 도토리만 클릭하세요! (황금 +2점, 썩은것 -3점, 점수당 +5G)';
      case 'WINTER': return '가운데 제시되는 포장지와 동일한 색상의 선물 상자를 클릭해 발송하세요! (점수당 +12G)';
    }
  };

  const getThemeBg = () => {
    switch (season) {
      case 'SPRING': return 'bg-gradient-to-b from-pink-100 to-rose-200 border-rose-300';
      case 'SUMMER': return 'bg-gradient-to-b from-yellow-100 to-amber-200 border-amber-300';
      case 'AUTUMN': return 'bg-gradient-to-b from-orange-100 to-amber-200 border-amber-400';
      case 'WINTER': return 'bg-gradient-to-b from-blue-100 to-indigo-200 border-blue-300';
    }
  };

  return (
    <div id="season-event-container" className="bg-white/95 border-2 border-emerald-100 rounded-3xl p-5 shadow-inner">
      {/* Intro info */}
      <div className="text-center mb-4">
        <h3 className="text-base font-black text-zinc-800 flex justify-center items-center gap-1.5">
          {getEventTitle()} <Sparkles className="w-4.5 h-4.5 text-yellow-500 fill-current animate-spin" />
        </h3>
        <p className="text-xs text-zinc-500 max-w-lg mx-auto mt-1 leading-relaxed">
          {getEventDescription()}
        </p>

        {eventPlayedToday && !isPlaying && !gameResult && (
          <div className="mt-3.5 bg-[#fef08a] text-[#854d0e] border border-yellow-200 px-4 py-2 rounded-2xl text-xs font-black w-fit mx-auto">
            💤 오늘의 축제 참여 횟수를 모두 소모했습니다! 내일 아침 새 축제를 기다려 주세요.
          </div>
        )}
      </div>

      {/* Play Ground Screen */}
      {!isPlaying && !gameResult ? (
        <div className={`p-8 rounded-3xl border-4 ${getThemeBg()} flex flex-col items-center justify-center min-h-[260px] text-zinc-700`}>
          <span className="text-5xl animate-bounce mb-3">
            {season === 'SPRING' ? '🌸' : season === 'SUMMER' ? '🍉' : season === 'AUTUMN' ? '🐿️' : '🎁'}
          </span>
          <button
            id="start-event-btn"
            disabled={eventPlayedToday}
            onClick={startGame}
            className={`flex items-center gap-2 font-black py-3 px-6 rounded-2xl shadow-lg transition-all text-sm cursor-pointer ${
              eventPlayedToday
                ? 'bg-zinc-300 text-zinc-500 shadow-none cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-600 hover:scale-105 text-white'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            무료 축제 입장하기 (기회: 1일 1회)
          </button>
        </div>
      ) : isPlaying ? (
        <div className="relative p-4 rounded-3xl border-4 border-emerald-400 bg-zinc-900 w-full min-h-[280px] overflow-hidden select-none">
          {/* Game HUD */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-white font-black text-xs z-30 bg-black/60 px-3 py-1.5 rounded-xl border border-white/20">
            <span className="text-amber-300 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> 점수: {score}점
            </span>
            <span className="text-red-400 flex items-center gap-1">
              ⏳ 제한 시간: {timeLeft}초
            </span>
          </div>

          {/* SPRING: Cherry Blossoms falling catch */}
          {season === 'SPRING' && (
            <div className="absolute inset-0 z-10 pointer-events-auto">
              {petals.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleSpringPetalClick(p.id)}
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                  }}
                  className="absolute bg-pink-300/80 hover:bg-pink-400 border border-white rounded-full flex items-center justify-center animate-wiggle transition-shadow shadow cursor-pointer focus:outline-none"
                >
                  <span className="text-[10px] select-none">🌸</span>
                </button>
              ))}
            </div>
          )}

          {/* SUMMER: Giant Watermelon Splat */}
          {season === 'SUMMER' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={handleSummerWatermelonClick}
                style={{
                  left: `${targetPos.x}%`,
                  top: `${targetPos.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute bg-transparent border-none p-0 focus:outline-none scale-110 active:scale-95 transition-all cursor-pointer z-20"
              >
                <svg className="w-16 h-16" viewBox="0 0 40 40">
                  {/* Watermelon Body */}
                  <circle cx="20" cy="20" r="15" fill={watermelonSmile ? '#2d6a4f' : '#ef4444'} stroke="#fff" strokeWidth="1.5" />
                  {watermelonSmile ? (
                    <>
                      {/* Stripes */}
                      <path d="M 12,8 Q 18,20 12,32" stroke="#1b4332" strokeWidth="2" fill="none" />
                      <path d="M 28,8 Q 22,20 28,32" stroke="#1b4332" strokeWidth="2" fill="none" />
                      {/* Smile face */}
                      <circle cx="16" cy="18" r="1.5" fill="#fff" />
                      <circle cx="24" cy="18" r="1.5" fill="#fff" />
                      <path d="M 17,23 Q 20,25 23,23" stroke="#fff" strokeWidth="1.5" fill="none" />
                    </>
                  ) : (
                    <>
                      {/* Splattered seeds */}
                      <circle cx="15" cy="15" r="1" fill="#000" />
                      <circle cx="25" cy="15" r="1" fill="#000" />
                      <ellipse cx="20" cy="24" rx="4" ry="2" fill="#fff" />
                      <span className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-black font-black text-[9px] px-1 rounded">SPLAT!</span>
                    </>
                  )}
                </svg>
              </button>
            </div>
          )}

          {/* AUTUMN: Acorns reaction */}
          {season === 'AUTUMN' && (
            <div className="absolute inset-0 flex items-center justify-center">
              {activeAcorn && (
                <button
                  onClick={() => handleAutumnAcornClick(activeAcorn.type)}
                  style={{
                    left: `${activeAcorn.x}%`,
                    top: `${activeAcorn.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute bg-transparent border-none p-0 focus:outline-none scale-125 hover:scale-135 transition-all cursor-pointer z-20 animate-bounce"
                >
                  {activeAcorn.type === 'GOLDEN' ? (
                    <div className="flex flex-col items-center">
                      <span className="text-3xl filter drop-shadow">✨🌰✨</span>
                      <span className="text-[8px] bg-yellow-400 text-black font-black px-1 rounded leading-none mt-1">GOLDEN</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center opacity-70">
                      <span className="text-2xl">🍂</span>
                      <span className="text-[8px] bg-red-500 text-white font-black px-1 rounded leading-none mt-1">BOMB</span>
                    </div>
                  )}
                </button>
              )}
            </div>
          )}

          {/* WINTER: Gift wrap matching */}
          {season === 'WINTER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              {/* 제시어 */}
              <div className="bg-zinc-800 border-2 border-zinc-700 py-2.5 px-6 rounded-2xl flex flex-col items-center">
                <span className="text-[10px] text-zinc-300 font-extrabold mb-1">제시 상자 색상:</span>
                <span className={`text-base font-black px-4 py-1 rounded-xl ${
                  targetColor === 'RED' ? 'bg-red-500 text-white' : targetColor === 'BLUE' ? 'bg-blue-500 text-white' : 'bg-green-500 text-white'
                }`}>
                  {targetColor === 'RED' ? '🔴 빨간 선물' : targetColor === 'BLUE' ? '🔵 파란 선물' : '🟢 초록 선물'}
                </span>
              </div>

              {/* 삼색 선물 초이스 */}
              <div className="flex gap-4">
                <button
                  onClick={() => handleWinterGiftClick('RED')}
                  className="bg-red-500 hover:bg-red-600 hover:scale-105 active:scale-95 border-2 border-white rounded-2xl p-4 flex flex-col items-center transition-all cursor-pointer shadow-md"
                >
                  <span className="text-2xl">🎁</span>
                  <span className="text-[9px] text-white font-black mt-1">RED WRAP</span>
                </button>

                <button
                  onClick={() => handleWinterGiftClick('BLUE')}
                  className="bg-blue-500 hover:bg-blue-600 hover:scale-105 active:scale-95 border-2 border-white rounded-2xl p-4 flex flex-col items-center transition-all cursor-pointer shadow-md"
                >
                  <span className="text-2xl">🎁</span>
                  <span className="text-[9px] text-white font-black mt-1">BLUE WRAP</span>
                </button>

                <button
                  onClick={() => handleWinterGiftClick('GREEN')}
                  className="bg-green-500 hover:bg-green-600 hover:scale-105 active:scale-95 border-2 border-white rounded-2xl p-4 flex flex-col items-center transition-all cursor-pointer shadow-md"
                >
                  <span className="text-2xl">🎁</span>
                  <span className="text-[9px] text-white font-black mt-1">GREEN WRAP</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Result Screen */
        <div className={`p-8 rounded-3xl border-4 ${getThemeBg()} flex flex-col items-center justify-center min-h-[260px] text-zinc-700 animate-fade-in`}>
          <span className="text-5xl animate-bounce">🏆</span>
          <h4 className="text-lg font-black text-zinc-800 mt-2">축제 정산 점수 결과표</h4>
          <p className="text-sm font-extrabold text-indigo-900 mt-1">최종 획득: {gameResult?.score}점</p>
          
          <div className="bg-white/90 px-5 py-3 rounded-2xl border border-zinc-200 mt-3.5 flex flex-col items-center">
            <span className="text-[10.5px] text-zinc-400 font-extrabold">축제 리워드 보상금</span>
            <span id="event-reward-gold" className="text-xl font-black text-amber-600 flex items-center gap-1 animate-pulse">
              + {gameResult?.gold} G 코인 입금!
            </span>
          </div>

          <button
            onClick={() => { setGameResult(null); playSelect(); }}
            className="mt-5 text-xs font-black text-zinc-500 hover:text-zinc-800 border-b border-dashed border-zinc-400"
          >
            확인하고 나가기
          </button>
        </div>
      )}
    </div>
  );
};
