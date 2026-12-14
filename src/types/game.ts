export type QuizCategory =
  | 'Semua'
  | 'Pengetahuan Umum'
  | 'Sains & Teknologi'
  | 'Nusantara & Sejarah'
  | 'Logika & Angka'
  | 'Dunia & Budaya';

export interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'Semua'>;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type GameMode = 'classic' | 'marathon';

export type EWalletProvider = 'ewallet' | 'voucher' | 'bank' | 'gopay' | 'dana' | 'ovo';

export interface ExchangeTier {
  id: string;
  coins: number;
  idr: number;
  label: string;
}

export interface RedemptionRecord {
  id: string;
  provider: EWalletProvider;
  channelLabel?: string;
  phoneNumber: string;
  note?: string;
  coinsSpent: number;
  idrAmount: number;
  createdAt: string;
  referenceCode: string;
  status?: 'pending' | 'completed';
}

export interface AnswerFeedback {
  selectedIndex: number; // -1 if timeout
  correctIndex: number;
  isCorrect: boolean;
  coinDelta: number;
  explanation: string;
  isTimeout: boolean;
}

export interface SessionStats {
  answered: number;
  correct: number;
  wrong: number;
  coinsEarned: number;
  coinsLost: number;
  bestStreak: number;
}

export interface PlayerProfile {
  gamesPlayed: number;
  totalAnswered: number;
  totalCorrect: number;
  bestStreakEver: number;
  totalCoinsEarned: number;
  lastDailyClaimDate: string | null; // YYYY-MM-DD
  dailyStreakDays: number;
  claimedMissionIds: string[];
}

export interface GameSettings {
  questionDurationSec: 10 | 15 | 20;
}

