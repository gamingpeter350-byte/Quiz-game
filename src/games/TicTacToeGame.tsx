import React, { useEffect, useRef, useState, useCallback } from 'react';
import { RotateCcw } from 'lucide-react';
import { playSound } from '../utils/sound';

type Mark = 'X' | 'O';
type Cell = Mark | null;
type Difficulty = 'Casual' | 'Smart' | 'Unbeatable';

interface TicTacToeGameProps {
  muted: boolean;
  stats: { wins: number; draws: number; losses: number };
  onRecordOutcome: (outcome: 'win' | 'draw' | 'loss') => void;
}

const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateBoard(board: Cell[]): { winner: Mark | null; line: number[] | null; isDraw: boolean } {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c], isDraw: false };
    }
  }
  const isDraw = board.every((cell) => cell !== null);
  return { winner: null, line: null, isDraw };
}

function getAvailableMoves(board: Cell[]): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

function minimax(board: Cell[], depth: number, isMaximizing: boolean, aiMark: Mark, humanMark: Mark): number {
  const { winner, isDraw } = evaluateBoard(board);
  if (winner === aiMark) return 10 - depth;
  if (winner === humanMark) return depth - 10;
  if (isDraw) return 0;

  const moves = getAvailableMoves(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of moves) {
      board[idx] = aiMark;
      best = Math.max(best, minimax(board, depth + 1, false, aiMark, humanMark));
      board[idx] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of moves) {
      board[idx] = humanMark;
      best = Math.min(best, minimax(board, depth + 1, true, aiMark, humanMark));
      board[idx] = null;
    }
    return best;
  }
}

function chooseAiMove(board: Cell[], difficulty: Difficulty, aiMark: Mark, humanMark: Mark): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  // Immediate winning move check (used by Smart and Unbeatable)
  if (difficulty !== 'Casual') {
    for (const idx of available) {
      board[idx] = aiMark;
      if (evaluateBoard(board).winner === aiMark) {
        board[idx] = null;
        return idx;
      }
      board[idx] = null;
    }
  }

  // Immediate block check (used by Smart and Unbeatable)
  if (difficulty === 'Unbeatable' || (difficulty === 'Smart' && Math.random() < 0.85)) {
    for (const idx of available) {
      board[idx] = humanMark;
      if (evaluateBoard(board).winner === humanMark) {
        board[idx] = null;
        return idx;
      }
      board[idx] = null;
    }
  }

  if (difficulty === 'Casual') {
    // Occasional tactical awareness, mostly relaxed
    if (Math.random() < 0.35) {
      for (const idx of available) {
        board[idx] = aiMark;
        if (evaluateBoard(board).winner === aiMark) {
          board[idx] = null;
          return idx;
        }
        board[idx] = null;
      }
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  if (difficulty === 'Smart' && Math.random() < 0.35) {
    if (board[4] === null) return 4;
    return available[Math.floor(Math.random() * available.length)];
  }

  // Full Minimax for Unbeatable (and remaining Smart turns)
  if (available.length === 9) {
    // Crisp opening variety among center & corners
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  for (const idx of available) {
    board[idx] = aiMark;
    const score = minimax(board, 0, false, aiMark, humanMark);
    board[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export default function TicTacToeGame({ muted, stats, onRecordOutcome }: TicTacToeGameProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('Smart');
  const [humanMark, setHumanMark] = useState<Mark>('X');
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>('X');
  const [aiThinking, setAiThinking] = useState(false);

  const aiMark: Mark = humanMark === 'X' ? 'O' : 'X';
  const { winner, line, isDraw } = evaluateBoard(board);
  const isGameOver = Boolean(winner) || isDraw;

  const outcomeRecordedRef = useRef(false);
  const aiTimerRef = useRef<number | null>(null);

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  }, []);

  const resetRound = useCallback(
    (nextHumanMark: Mark = humanMark, nextDifficulty: Difficulty = difficulty) => {
      clearAiTimer();
      playSound('click', muted);
      setHumanMark(nextHumanMark);
      setDifficulty(nextDifficulty);
      setBoard(Array(9).fill(null));
      setTurn('X');
      setAiThinking(false);
      outcomeRecordedRef.current = false;
    },
    [clearAiTimer, difficulty, humanMark, muted]
  );

  // Record outcome once per game
  useEffect(() => {
    if (!isGameOver || outcomeRecordedRef.current) return;
    outcomeRecordedRef.current = true;
    if (winner === humanMark) {
      playSound('win', muted);
      onRecordOutcome('win');
    } else if (winner === aiMark) {
      playSound('gameover', muted);
      onRecordOutcome('loss');
    } else if (isDraw) {
      playSound('draw', muted);
      onRecordOutcome('draw');
    }
  }, [aiMark, humanMark, isDraw, isGameOver, muted, onRecordOutcome, winner]);

  // Trigger AI move automatically when it's AI's turn
  useEffect(() => {
    if (isGameOver || turn !== aiMark) {
      setAiThinking(false);
      return;
    }

    setAiThinking(true);
    aiTimerRef.current = window.setTimeout(() => {
      setBoard((prev) => {
        if (evaluateBoard(prev).winner || evaluateBoard(prev).isDraw) return prev;
        const copy = [...prev];
        const move = chooseAiMove(copy, difficulty, aiMark, humanMark);
        if (move === -1) return prev;
        copy[move] = aiMark;
        playSound('move', muted);
        return copy;
      });
      setTurn(humanMark);
      setAiThinking(false);
    }, 450);

    return () => clearAiTimer();
  }, [aiMark, clearAiTimer, difficulty, humanMark, isGameOver, muted, turn]);

  const handleCellClick = (index: number) => {
    if (isGameOver || aiThinking || turn !== humanMark || board[index] !== null) return;
    playSound('move', muted);
    const next = [...board];
    next[index] = humanMark;
    setBoard(next);
    setTurn(aiMark);
  };

  let statusText = '';
  let statusColor = 'text-slate-700';
  if (winner === humanMark) {
    statusText = `You Won (${humanMark})`;
    statusColor = 'text-emerald-700';
  } else if (winner === aiMark) {
    statusText = `AI Wins (${aiMark})`;
    statusColor = 'text-rose-700';
  } else if (isDraw) {
    statusText = 'Draw Game — Well Played';
    statusColor = 'text-amber-700';
  } else if (aiThinking) {
    statusText = `AI (${aiMark}) is thinking...`;
    statusColor = 'text-slate-600';
  } else {
    statusText = `Your Turn (${humanMark})`;
    statusColor = 'text-blue-700';
  }

  return (
    <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E4E2DA]">
        <div>
          <p className="text-xs font-medium text-slate-500">Strategy · 3×3 Grid</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Tic-Tac-Toe AI
          </h2>
        </div>

        <div className="flex items-center gap-4 text-sm font-mono tabular-nums text-slate-600">
          <span>
            Wins: <strong className="text-emerald-700">{stats.wins}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Draws: <strong className="text-slate-900">{stats.draws}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Losses: <strong className="text-rose-700">{stats.losses}</strong>
          </span>
        </div>
      </div>

      {/* Controls row */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
            {(['Casual', 'Smart', 'Unbeatable'] as Difficulty[]).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => resetRound(humanMark, tier)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  difficulty === tier
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
            {(['X', 'O'] as Mark[]).map((mark) => (
              <button
                key={mark}
                type="button"
                onClick={() => resetRound(mark, difficulty)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  humanMark === mark
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Play as {mark}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => resetRound(humanMark, difficulty)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-[#F6F5F0] hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Board
        </button>
      </div>

      {/* Board + Turn Status */}
      <div className="mt-8 flex flex-col items-center">
        <div className={`text-base font-semibold mb-5 ${statusColor}`}>{statusText}</div>

        <div
          className="grid grid-cols-3 gap-2.5 sm:gap-3 bg-[#E4E2DA] p-2.5 sm:p-3 rounded-xl"
          role="grid"
          aria-label="Tic-Tac-Toe Board"
        >
          {board.map((cell, idx) => {
            const isWinCell = line?.includes(idx) ?? false;
            const row = Math.floor(idx / 3) + 1;
            const col = (idx % 3) + 1;
            return (
              <button
                key={idx}
                type="button"
                disabled={isGameOver || aiThinking || cell !== null || turn !== humanMark}
                onClick={() => handleCellClick(idx)}
                aria-label={`Row ${row}, Column ${col}: ${cell ?? 'Empty'}`}
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isWinCell
                    ? winner === humanMark
                      ? 'bg-emerald-50 ring-2 ring-emerald-500'
                      : 'bg-rose-50 ring-2 ring-rose-500'
                    : cell === null && !isGameOver && !aiThinking && turn === humanMark
                    ? 'bg-white hover:bg-slate-50 cursor-pointer'
                    : 'bg-white cursor-default'
                }`}
              >
                {cell === 'X' && (
                  <svg viewBox="0 0 48 48" className="w-12 h-12 animate-pop-in" aria-hidden="true">
                    <path
                      d="M11 11L37 37M37 11L11 37"
                      stroke="#2563EB"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {cell === 'O' && (
                  <svg viewBox="0 0 48 48" className="w-12 h-12 animate-pop-in" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r="14"
                      stroke="#DC2626"
                      strokeWidth="5"
                      fill="none"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {isGameOver && (
          <div className="mt-6 flex items-center gap-3 animate-pop-in">
            <button
              type="button"
              onClick={() => resetRound(humanMark, difficulty)}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
