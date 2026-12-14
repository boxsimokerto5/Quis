import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  isNativeAndroidAdsAvailable,
  showInterstitialAd,
  showRewardedBonusAd,
} from './ads/topOnBridge';
import { soundEngine } from './audio/soundEngine';
import { GameHud } from './components/GameHud';
import { MissionsModal } from './components/MissionsModal';
import { SessionModal } from './components/SessionModal';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { StatsModal } from './components/StatsModal';
import { TitleScreen } from './components/TitleScreen';
import { WalletModal } from './components/WalletModal';
import { buildQuestionDeck } from './data/quizQuestions';
import { QuizArenaCanvas, QuizArenaHandle } from './three/QuizArenaCanvas';
import {
  AnswerFeedback,
  EWalletProvider,
  ExchangeTier,
  GameMode,
  GamePhase,
  GameSettings,
  PlayerProfile,
  QuizCategory,
  QuizQuestion,
  RedemptionRecord,
  SessionStats,
} from './types/game';

const WRONG_PENALTY = 30;
const BASE_REWARD = 50;

const STORAGE_BALANCE_KEY = 'koinkuis_coin_balance_v1';
const STORAGE_HISTORY_KEY = 'koinkuis_redemption_history_v1';
const STORAGE_PROFILE_KEY = 'koinkuis_player_profile_v1';
const STORAGE_SETTINGS_KEY = 'koinkuis_game_settings_v1';

const DEFAULT_PROFILE: PlayerProfile = {
  gamesPlayed: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreakEver: 0,
  totalCoinsEarned: 0,
  lastDailyClaimDate: null,
  dailyStreakDays: 0,
  claimedMissionIds: [],
};

const DEFAULT_SETTINGS: GameSettings = {
  questionDurationSec: 15,
};

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadInitialBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_BALANCE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed);
    }
  } catch {
    // ignore storage errors
  }
  return 100;
}

function loadInitialHistory(): RedemptionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadInitialProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PROFILE;
}

function loadInitialSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed?.questionDurationSec === 10 ||
        parsed?.questionDurationSec === 15 ||
        parsed?.questionDurationSec === 20
      ) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

const EMPTY_STATS: SessionStats = {
  answered: 0,
  correct: 0,
  wrong: 0,
  coinsEarned: 0,
  coinsLost: 0,
  bestStreak: 0,
};

type ActiveModal = 'none' | 'wallet' | 'missions' | 'stats' | 'settings';

export default function App() {
  const arenaRef = useRef<QuizArenaHandle | null>(null);

  const [showSplash, setShowSplash] = useState(true);
  const [phase, setPhase] = useState<GamePhase>('title');
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('Semua');

  const [coinBalance, setCoinBalance] = useState<number>(loadInitialBalance);
  const [history, setHistory] = useState<RedemptionRecord[]>(loadInitialHistory);
  const [profile, setProfile] = useState<PlayerProfile>(loadInitialProfile);
  const [settings, setSettings] = useState<GameSettings>(loadInitialSettings);
  const [lastCoinDelta, setLastCoinDelta] = useState<{ amount: number; key: number } | null>(null);

  const [deck, setDeck] = useState<QuizQuestion[]>(() => buildQuestionDeck('Semua', 10));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number>(settings.questionDurationSec);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);

  const [hoveredPedestal, setHoveredPedestal] = useState<number | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());

  const todayStr = getTodayDateString();

  // Persist state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BALANCE_KEY, String(coinBalance));
    } catch {
      // ignore
    }
  }, [coinBalance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const hasClaimableReward = useMemo(() => {
    if (profile.lastDailyClaimDate !== todayStr) return true;
    const checks: [string, boolean][] = [
      ['m-correct-5', profile.totalCorrect >= 5],
      ['m-streak-3', profile.bestStreakEver >= 3],
      ['m-games-3', profile.gamesPlayed >= 3],
      ['m-correct-25', profile.totalCorrect >= 25],
      ['m-redeem-1', history.length >= 1],
    ];
    return checks.some(([id, done]) => done && !profile.claimedMissionIds.includes(id));
  }, [profile, history.length, todayStr]);

  const currentQuestion = deck[questionIndex] ?? deck[0];

  const startSession = useCallback(
    (mode: GameMode = selectedMode, category: QuizCategory = selectedCategory) => {
      const count = mode === 'classic' ? 10 : 50;
      const newDeck = buildQuestionDeck(category, count);
      setDeck(newDeck);
      setQuestionIndex(0);
      setTimeLeft(settings.questionDurationSec);
      setStreak(0);
      setFeedback(null);
      setStats(EMPTY_STATS);
      setDockCollapsed(false);
      setPhase('playing');
      arenaRef.current?.resetPedestals();
      arenaRef.current?.resetCamera();
      soundEngine.playPress();
    },
    [selectedMode, selectedCategory, settings.questionDurationSec]
  );

  const handleAnswer = useCallback(
    (selectedIndex: number, isTimeout = false) => {
      if (phase !== 'playing' || feedback !== null || !currentQuestion) return;

      soundEngine.playPress();
      const isCorrect = !isTimeout && selectedIndex === currentQuestion.correctIndex;

      if (isCorrect) {
        const nextStreak = streak + 1;
        const reward = BASE_REWARD;

        setStreak(nextStreak);
        setCoinBalance((prev) => prev + reward);
        setLastCoinDelta({ amount: reward, key: Date.now() });
        setStats((prev) => ({
          answered: prev.answered + 1,
          correct: prev.correct + 1,
          wrong: prev.wrong,
          coinsEarned: prev.coinsEarned + reward,
          coinsLost: prev.coinsLost,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        }));
        setProfile((prev) => ({
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + 1,
          bestStreakEver: Math.max(prev.bestStreakEver, nextStreak),
          totalCoinsEarned: prev.totalCoinsEarned + reward,
        }));
        setFeedback({
          selectedIndex,
          correctIndex: currentQuestion.correctIndex,
          isCorrect: true,
          coinDelta: reward,
          explanation: currentQuestion.explanation,
          isTimeout: false,
        });

        arenaRef.current?.triggerCorrect(selectedIndex, nextStreak);
        soundEngine.playCorrect(nextStreak);
      } else {
        setStreak(0);
        setCoinBalance((prev) => Math.max(0, prev - WRONG_PENALTY));
        setLastCoinDelta({ amount: -WRONG_PENALTY, key: Date.now() });
        setStats((prev) => ({
          answered: prev.answered + 1,
          correct: prev.correct,
          wrong: prev.wrong + 1,
          coinsEarned: prev.coinsEarned,
          coinsLost: prev.coinsLost + WRONG_PENALTY,
          bestStreak: prev.bestStreak,
        }));
        setProfile((prev) => ({
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
        }));
        setFeedback({
          selectedIndex,
          correctIndex: currentQuestion.correctIndex,
          isCorrect: false,
          coinDelta: -WRONG_PENALTY,
          explanation: currentQuestion.explanation,
          isTimeout,
        });

        arenaRef.current?.triggerWrong(isTimeout ? currentQuestion.correctIndex : selectedIndex);
        soundEngine.playWrong();
      }
    },
    [phase, feedback, currentQuestion, streak]
  );

  const handleNextQuestion = useCallback(() => {
    soundEngine.playPress();
    if (questionIndex + 1 < deck.length) {
      setQuestionIndex((i) => i + 1);
      setTimeLeft(settings.questionDurationSec);
      setFeedback(null);
      arenaRef.current?.resetPedestals();
    } else {
      setProfile((prev) => ({
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
      }));
      setPhase('gameover');
      arenaRef.current?.resetPedestals();
      soundEngine.playVictory();
      void showInterstitialAd();
    }
  }, [questionIndex, deck.length, settings.questionDurationSec]);

  // Question countdown timer
  useEffect(() => {
    if (showSplash || phase !== 'playing' || feedback !== null || activeModal !== 'none') return;

    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setTimeLeft((prev) => {
        const next = prev - dt;
        if (next <= 0) {
          window.clearInterval(id);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(id);
  }, [showSplash, phase, feedback, activeModal]);

  // Trigger timeout when timer hits 0
  useEffect(() => {
    if (phase === 'playing' && feedback === null && timeLeft <= 0) {
      handleAnswer(-1, true);
    }
  }, [phase, feedback, timeLeft, handleAnswer]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (showSplash) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          setShowSplash(false);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (activeModal !== 'none') {
          setActiveModal('none');
          return;
        }
        if (phase === 'playing') {
          setPhase('paused');
        } else if (phase === 'paused') {
          setPhase('playing');
        }
        return;
      }

      if (activeModal !== 'none') return;

      if (phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startSession();
        return;
      }

      if (phase === 'playing') {
        if (e.key.toLowerCase() === 'h') {
          setDockCollapsed((c) => !c);
          return;
        }

        if (feedback) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNextQuestion();
          }
          return;
        }

        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          '2': 1,
          b: 1,
          '3': 2,
          c: 2,
          '4': 3,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined) {
          e.preventDefault();
          handleAnswer(idx, false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSplash, phase, activeModal, feedback, startSession, handleAnswer, handleNextQuestion]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleRedeem = (
    provider: EWalletProvider,
    channelLabel: string,
    phoneNumber: string,
    tier: ExchangeTier,
    note?: string
  ): RedemptionRecord | null => {
    if (coinBalance < tier.coins) return null;

    const record: RedemptionRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      provider,
      channelLabel,
      phoneNumber,
      note: note?.trim() || undefined,
      coinsSpent: tier.coins,
      idrAmount: tier.idr,
      createdAt: new Date().toISOString(),
      referenceCode: `KK-${provider.toUpperCase().slice(0, 2)}-${Math.floor(
        100000 + Math.random() * 900000
      )}`,
      status: 'pending',
    };

    setCoinBalance((prev) => Math.max(0, prev - tier.coins));
    setHistory((prev) => [record, ...prev]);
    soundEngine.playExchange();
    return record;
  };

  const handleClaimDaily = () => {
    if (profile.lastDailyClaimDate === todayStr) return;
    const reward = 150 + Math.min(profile.dailyStreakDays, 6) * 25;
    setCoinBalance((prev) => prev + reward);
    setProfile((prev) => ({
      ...prev,
      lastDailyClaimDate: todayStr,
      dailyStreakDays: prev.dailyStreakDays + 1,
      totalCoinsEarned: prev.totalCoinsEarned + reward,
    }));
    soundEngine.playCorrect(2);
  };

  const handleClaimMission = (missionId: string, reward: number) => {
    if (profile.claimedMissionIds.includes(missionId)) return;
    setCoinBalance((prev) => prev + reward);
    setProfile((prev) => ({
      ...prev,
      claimedMissionIds: [...prev.claimedMissionIds, missionId],
      totalCoinsEarned: prev.totalCoinsEarned + reward,
    }));
    soundEngine.playCorrect(3);
  };

  const handleWatchBonusAd = useCallback(async (): Promise<{
    rewarded: boolean;
    error?: string;
  }> => {
    const res = await showRewardedBonusAd();
    if (res.rewarded) {
      const adBonus = 100;
      setCoinBalance((prev) => prev + adBonus);
      setLastCoinDelta({ amount: adBonus, key: Date.now() });
      setProfile((prev) => ({
        ...prev,
        totalCoinsEarned: prev.totalCoinsEarned + adBonus,
      }));
      soundEngine.playCorrect(3);
    }
    return res;
  }, []);

  const handleResetProgress = () => {
    setCoinBalance(100);
    setHistory([]);
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem('koinkuis_recent_question_ids_v1');
    } catch {
      // ignore
    }
    soundEngine.playPress();
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#0b0e17]">
      {/* Isolated Full-Viewport 3D Three.js Arena */}
      <QuizArenaCanvas
        ref={arenaRef}
        phase={phase}
        canAnswer={!showSplash && phase === 'playing' && feedback === null && activeModal === 'none'}
        onSelectPedestal={(idx) => handleAnswer(idx, false)}
        onHoverPedestal={setHoveredPedestal}
      />

      {/* Animated Splash Screen */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Title Screen */}
      {!showSplash && phase === 'title' && (
        <TitleScreen
          coinBalance={coinBalance}
          selectedMode={selectedMode}
          selectedCategory={selectedCategory}
          muted={muted}
          hasClaimableReward={hasClaimableReward}
          onSelectMode={setSelectedMode}
          onSelectCategory={setSelectedCategory}
          onStart={() => startSession(selectedMode, selectedCategory)}
          onOpenWallet={() => setActiveModal('wallet')}
          onOpenMissions={() => setActiveModal('missions')}
          onOpenStats={() => setActiveModal('stats')}
          onOpenSettings={() => setActiveModal('settings')}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Playing HUD */}
      {!showSplash && phase === 'playing' && currentQuestion && (
        <GameHud
          coinBalance={coinBalance}
          lastCoinDelta={lastCoinDelta}
          streak={streak}
          questionIndex={questionIndex}
          totalQuestions={deck.length}
          question={currentQuestion}
          timeLeft={timeLeft}
          maxTime={settings.questionDurationSec}
          feedback={feedback}
          hoveredPedestal={hoveredPedestal}
          dockCollapsed={dockCollapsed}
          muted={muted}
          onSelectAnswer={(idx) => handleAnswer(idx, false)}
          onHoverOption={(idx) => {
            setHoveredPedestal(idx);
            arenaRef.current?.setExternalHover(idx);
          }}
          onNextQuestion={handleNextQuestion}
          onToggleDock={() => setDockCollapsed((c) => !c)}
          onPause={() => setPhase('paused')}
          onOpenWallet={() => setActiveModal('wallet')}
          onToggleMute={handleToggleMute}
          onResetCamera={() => arenaRef.current?.resetCamera()}
        />
      )}

      {/* Pause / Gameover Modal */}
      {!showSplash && (phase === 'paused' || phase === 'gameover') && activeModal === 'none' && (
        <SessionModal
          mode={phase}
          coinBalance={coinBalance}
          stats={stats}
          canWatchBonusAd={isNativeAndroidAdsAvailable()}
          onWatchBonusAd={handleWatchBonusAd}
          onResume={() => setPhase('playing')}
          onRestart={() => startSession(selectedMode, selectedCategory)}
          onOpenWallet={() => setActiveModal('wallet')}
          onExitToTitle={() => {
            void showInterstitialAd();
            setPhase('title');
            arenaRef.current?.resetPedestals();
          }}
        />
      )}

      {/* Brand-Neutral Wallet & Reward Redemption Modal */}
      {activeModal === 'wallet' && (
        <WalletModal
          coinBalance={coinBalance}
          history={history}
          onRedeem={handleRedeem}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Daily Missions & Bonus Modal */}
      {activeModal === 'missions' && (
        <MissionsModal
          profile={profile}
          history={history}
          todayStr={todayStr}
          onClaimDaily={handleClaimDaily}
          onClaimMission={handleClaimMission}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Lifetime Stats & Badges Modal */}
      {activeModal === 'stats' && (
        <StatsModal
          coinBalance={coinBalance}
          profile={profile}
          history={history}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Settings & Guide Modal */}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          muted={muted}
          onUpdateSettings={setSettings}
          onToggleMute={handleToggleMute}
          onResetProgress={handleResetProgress}
          onClose={() => setActiveModal('none')}
        />
      )}
    </main>
  );
}
