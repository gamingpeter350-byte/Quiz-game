export type GameId = 'quiz' | 'tictactoe' | 'snake' | 'number-guess';

export interface GameStats {
  quizBestScore: number;
  quizRoundsPlayed: number;
  tttWins: number;
  tttDraws: number;
  tttLosses: number;
  snakeBestScore: number;
  snakeGamesPlayed: number;
  numberGuessBestTries: number | null;
  numberGuessWins: number;
  soundMuted: boolean;
}

const STORAGE_KEY = 'playroom_four_stats_v1';

const DEFAULT_STATS: GameStats = {
  quizBestScore: 0,
  quizRoundsPlayed: 0,
  tttWins: 0,
  tttDraws: 0,
  tttLosses: 0,
  snakeBestScore: 0,
  snakeGamesPlayed: 0,
  numberGuessBestTries: null,
  numberGuessWins: 0,
  soundMuted: false,
};

export function loadStats(): GameStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats>;
    return {
      ...DEFAULT_STATS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(next: GameStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}
