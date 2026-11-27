import React, { useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import {
  QuizIllustration,
  TicTacToeIllustration,
  SnakeIllustration,
  NumberGuessIllustration,
} from './components/GameIllustrations';
import QuizGame from './games/QuizGame';
import TicTacToeGame from './games/TicTacToeGame';
import SnakeGame from './games/SnakeGame';
import NumberGuessGame from './games/NumberGuessGame';
import { loadStats, saveStats, type GameId, type GameStats } from './utils/storage';
import { playSound } from './utils/sound';

interface GameCatalogItem {
  id: GameId;
  navLabel: string;
  title: string;
  meta: string;
  description: string;
  renderIllustration: () => React.ReactNode;
}

const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'quiz',
    navLabel: 'Quiz',
    title: 'Quiz Challenge',
    meta: 'Trivia · 4 Topics · Timed or Relaxed',
    description:
      'Test your knowledge across science, history, logic, and arts with streak multipliers and detailed answer explanations.',
    renderIllustration: () => <QuizIllustration />,
  },
  {
    id: 'tictactoe',
    navLabel: 'Tic-Tac-Toe',
    title: 'Tic-Tac-Toe AI',
    meta: 'Strategy · 3×3 Board · 3 AI Tiers',
    description:
      'Play as X or O against Casual, Smart, or Unbeatable Minimax opponents with automatic turn pacing and session tracking.',
    renderIllustration: () => <TicTacToeIllustration />,
  },
  {
    id: 'snake',
    navLabel: 'Snake',
    title: 'Classic Snake',
    meta: 'Arcade · 20×20 Arena · Keyboard & Touch',
    description:
      'Guide the snake across the grid, collect apples to grow longer, and choose between solid or wrap-around arena walls.',
    renderIllustration: () => <SnakeIllustration />,
  },
  {
    id: 'number-guess',
    navLabel: 'Number Guess',
    title: 'Number Guesser',
    meta: 'Deduction · 1–500 · Window Tracker',
    description:
      'Pinpoint the hidden number using a live narrowing range bar, temperature proximity clues, and an optional digit hint.',
    renderIllustration: () => <NumberGuessIllustration />,
  },
];

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [stats, setStats] = useState<GameStats>(() => loadStats());

  const updateStats = useCallback((updater: (prev: GameStats) => GameStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  }, []);

  const toggleMute = () => {
    updateStats((prev) => {
      const nextMuted = !prev.soundMuted;
      if (!nextMuted) {
        playSound('click', false);
      }
      return { ...prev, soundMuted: nextMuted };
    });
  };

  const selectGame = (gameId: GameId | null) => {
    playSound('click', stats.soundMuted);
    setActiveGame(gameId);
  };

  const handleQuizResult = useCallback(
    (score: number) => {
      updateStats((prev) => ({
        ...prev,
        quizBestScore: Math.max(prev.quizBestScore, score),
        quizRoundsPlayed: prev.quizRoundsPlayed + 1,
      }));
    },
    [updateStats]
  );

  const handleTicTacToeOutcome = useCallback(
    (outcome: 'win' | 'draw' | 'loss') => {
      updateStats((prev) => ({
        ...prev,
        tttWins: prev.tttWins + (outcome === 'win' ? 1 : 0),
        tttDraws: prev.tttDraws + (outcome === 'draw' ? 1 : 0),
        tttLosses: prev.tttLosses + (outcome === 'loss' ? 1 : 0),
      }));
    },
    [updateStats]
  );

  const handleSnakeScore = useCallback(
    (score: number) => {
      updateStats((prev) => ({
        ...prev,
        snakeBestScore: Math.max(prev.snakeBestScore, score),
        snakeGamesPlayed: prev.snakeGamesPlayed + 1,
      }));
    },
    [updateStats]
  );

  const handleNumberWin = useCallback(
    (tries: number) => {
      updateStats((prev) => ({
        ...prev,
        numberGuessBestTries:
          prev.numberGuessBestTries === null
            ? tries
            : Math.min(prev.numberGuessBestTries, tries),
        numberGuessWins: prev.numberGuessWins + 1,
      }));
    },
    [updateStats]
  );

  const handleResetRecords = () => {
    playSound('click', stats.soundMuted);
    updateStats((prev) => ({
      quizBestScore: 0,
      quizRoundsPlayed: 0,
      tttWins: 0,
      tttDraws: 0,
      tttLosses: 0,
      snakeBestScore: 0,
      snakeGamesPlayed: 0,
      numberGuessBestTries: null,
      numberGuessWins: 0,
      soundMuted: prev.soundMuted,
    }));
  };

  const getRecordLine = (id: GameId): string => {
    switch (id) {
      case 'quiz':
        return stats.quizRoundsPlayed > 0
          ? `Best: ${stats.quizBestScore} pts`
          : 'No rounds played';
      case 'tictactoe':
        return stats.tttWins + stats.tttDraws + stats.tttLosses > 0
          ? `Record: ${stats.tttWins}W – ${stats.tttDraws}D – ${stats.tttLosses}L`
          : 'No matches played';
      case 'snake':
        return stats.snakeGamesPlayed > 0
          ? `Best: ${stats.snakeBestScore} pts`
          : 'No runs played';
      case 'number-guess':
        return stats.numberGuessBestTries !== null
          ? `Fewest tries: ${stats.numberGuessBestTries}`
          : 'No wins yet';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] text-[#18181B]">
      {/* 3-Zone Top Navigation Bar */}
      <header className="bg-white border-b border-[#E4E2DA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => selectGame(null)}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Playroom Four
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Games">
            <button
              type="button"
              onClick={() => selectGame(null)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeGame === null
                  ? 'text-slate-900 border-blue-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              All Games
            </button>
            {GAME_CATALOG.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => selectGame(game.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeGame === game.id
                    ? 'text-slate-900 border-blue-600'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {game.navLabel}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!stats.soundMuted}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E4E2DA] bg-[#F6F5F0] hover:bg-slate-200/70 text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {stats.soundMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  Sound Off
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-blue-600" />
                  Sound On
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeGame === null ? (
          <div>
            {/* Lobby Intro */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-7 border-b border-[#E4E2DA]">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                  Four Classic Games
                </h1>
                <p className="text-base text-slate-600 mt-2 max-w-2xl">
                  Pick any of the four games below to start playing immediately. Your personal bests are saved locally in your browser.
                </p>
              </div>
              <div className="text-xs sm:text-sm font-mono tabular-nums text-slate-600 shrink-0">
                Quiz Best: <strong className="text-slate-900">{stats.quizBestScore}</strong>
                <span aria-hidden="true"> · </span>
                Snake Best: <strong className="text-slate-900">{stats.snakeBestScore}</strong>
              </div>
            </div>

            {/* 2x2 Optional Games Grid */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {GAME_CATALOG.map((game) => (
                <article
                  key={game.id}
                  className="group bg-white border border-[#E4E2DA] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-slate-400"
                >
                  <button
                    type="button"
                    onClick={() => selectGame(game.id)}
                    className="w-full aspect-[16/9] overflow-hidden border-b border-[#E4E2DA] block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    aria-label={`Open ${game.title}`}
                  >
                    <div className="w-full h-full transition-transform duration-200 group-hover:scale-[1.02]">
                      {game.renderIllustration()}
                    </div>
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{game.meta}</p>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mt-1">
                        {game.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed mt-2">
                        {game.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-600">
                        {getRecordLine(game.id)}
                      </span>
                      <button
                        type="button"
                        onClick={() => selectGame(game.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Play Game
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {/* Active Game Navigation Strip */}
            <div className="max-w-3xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => selectGame(null)}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900 py-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to All Games
              </button>

              {/* Mobile game switcher */}
              <div className="flex md:hidden items-center gap-1 bg-white border border-[#E4E2DA] rounded-lg p-1 overflow-x-auto">
                {GAME_CATALOG.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => selectGame(game.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      activeGame === game.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {game.navLabel}
                  </button>
                ))}
              </div>
            </div>

            {activeGame === 'quiz' && (
              <QuizGame
                muted={stats.soundMuted}
                bestScore={stats.quizBestScore}
                onRecordResult={handleQuizResult}
              />
            )}

            {activeGame === 'tictactoe' && (
              <TicTacToeGame
                muted={stats.soundMuted}
                stats={{
                  wins: stats.tttWins,
                  draws: stats.tttDraws,
                  losses: stats.tttLosses,
                }}
                onRecordOutcome={handleTicTacToeOutcome}
              />
            )}

            {activeGame === 'snake' && (
              <SnakeGame
                muted={stats.soundMuted}
                bestScore={stats.snakeBestScore}
                onRecordScore={handleSnakeScore}
              />
            )}

            {activeGame === 'number-guess' && (
              <NumberGuessGame
                muted={stats.soundMuted}
                bestTries={stats.numberGuessBestTries}
                onRecordWin={handleNumberWin}
              />
            )}
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E4E2DA] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Playroom Four · Local Arcade Collection</span>
          <button
            type="button"
            onClick={handleResetRecords}
            className="text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
          >
            Reset Local Records
          </button>
        </div>
      </footer>
    </div>
  );
}
