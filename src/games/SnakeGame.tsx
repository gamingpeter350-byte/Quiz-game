import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { playSound } from '../utils/sound';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type SnakeState = 'READY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
type SpeedTier = 'Slow' | 'Normal' | 'Fast';
type WallMode = 'Solid' | 'Wrap';

interface SnakeGameProps {
  muted: boolean;
  bestScore: number;
  onRecordScore: (score: number) => void;
}

const GRID_SIZE = 20;
const CANVAS_PX = 480;
const SPEED_MS: Record<SpeedTier, number> = {
  Slow: 145,
  Normal: 102,
  Fast: 70,
};

const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
};

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

function spawnFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupied.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

export default function SnakeGame({ muted, bestScore, onRecordScore }: SnakeGameProps) {
  const [gameState, setGameState] = useState<SnakeState>('READY');
  const [speedTier, setSpeedTier] = useState<SpeedTier>('Normal');
  const [wallMode, setWallMode] = useState<WallMode>('Solid');
  const [score, setScore] = useState(0);
  const [length, setLength] = useState(INITIAL_SNAKE.length);
  const [deathReason, setDeathReason] = useState<'wall' | 'self' | 'victory' | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snakeRef = useRef<Point[]>([...INITIAL_SNAKE]);
  const foodRef = useRef<Point>({ x: 15, y: 10 });
  const currentDirRef = useRef<Direction>('RIGHT');
  const dirQueueRef = useRef<Direction[]>([]);
  const scoreRef = useRef(0);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const targetSize = CANVAS_PX * dpr;
    if (canvas.width !== targetSize || canvas.height !== targetSize) {
      canvas.width = targetSize;
      canvas.height = targetSize;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const cell = CANVAS_PX / GRID_SIZE;

    // Dark slate arena background
    ctx.fillStyle = '#14191F';
    ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

    // Subtle grid lines
    ctx.strokeStyle = '#1E2631';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i++) {
      const pos = i * cell;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, CANVAS_PX);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(CANVAS_PX, pos);
      ctx.stroke();
    }

    // Draw food (coral apple with tiny stem)
    const food = foodRef.current;
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(fx, fy + 1, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, fy - cell * 0.24);
    ctx.lineTo(fx + 3, fy - cell * 0.42);
    ctx.stroke();

    // Draw snake segments
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const pad = i === 0 ? 1.5 : 2.5;
      const sx = seg.x * cell + pad;
      const sy = seg.y * cell + pad;
      const size = cell - pad * 2;
      const radius = i === 0 ? 6 : 5;

      ctx.fillStyle = i === 0 ? '#34D399' : i % 2 === 0 ? '#10B981' : '#059669';
      ctx.beginPath();
      ctx.roundRect(sx, sy, size, size, radius);
      ctx.fill();

      // Eyes on head
      if (i === 0) {
        ctx.fillStyle = '#0F172A';
        const dir = currentDirRef.current;
        const cx = seg.x * cell + cell / 2;
        const cy = seg.y * cell + cell / 2;
        let e1: Point = { x: cx + 3, y: cy - 3 };
        let e2: Point = { x: cx + 3, y: cy + 3 };

        if (dir === 'LEFT') {
          e1 = { x: cx - 3, y: cy - 3 };
          e2 = { x: cx - 3, y: cy + 3 };
        } else if (dir === 'UP') {
          e1 = { x: cx - 3, y: cy - 3 };
          e2 = { x: cx + 3, y: cy - 3 };
        } else if (dir === 'DOWN') {
          e1 = { x: cx - 3, y: cy + 3 };
          e2 = { x: cx + 3, y: cy + 3 };
        }

        ctx.beginPath();
        ctx.arc(e1.x, e1.y, 2, 0, Math.PI * 2);
        ctx.arc(e2.x, e2.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }, []);

  const resetAndStart = useCallback(() => {
    playSound('click', mutedRef.current);
    const freshSnake = INITIAL_SNAKE.map((p) => ({ ...p }));
    snakeRef.current = freshSnake;
    foodRef.current = spawnFood(freshSnake);
    currentDirRef.current = 'RIGHT';
    dirQueueRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    setLength(freshSnake.length);
    setDeathReason(null);
    setGameState('PLAYING');
    drawBoard();
  }, [drawBoard]);

  const queueDirection = useCallback((nextDir: Direction) => {
    const queue = dirQueueRef.current;
    const referenceDir = queue.length > 0 ? queue[queue.length - 1] : currentDirRef.current;
    if (nextDir === referenceDir || OPPOSITE[referenceDir] === nextDir) return;
    if (queue.length < 2) {
      queue.push(nextDir);
    }
  }, []);

  // Initial draw
  useEffect(() => {
    drawBoard();
  }, [drawBoard]);

  // Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
        if (gameState === 'PLAYING' || gameState === 'PAUSED') {
          e.preventDefault();
        }
      }

      if (key === ' ' && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
        playSound('click', mutedRef.current);
        setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        return;
      }

      if (gameState !== 'PLAYING') return;

      if (key === 'ArrowUp' || key === 'w' || key === 'W') queueDirection('UP');
      else if (key === 'ArrowDown' || key === 's' || key === 'S') queueDirection('DOWN');
      else if (key === 'ArrowLeft' || key === 'a' || key === 'A') queueDirection('LEFT');
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') queueDirection('RIGHT');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, queueDirection]);

  // Game tick loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const interval = window.setInterval(() => {
      if (dirQueueRef.current.length > 0) {
        currentDirRef.current = dirQueueRef.current.shift()!;
      }

      const snake = snakeRef.current;
      const head = snake[0];
      let nextX = head.x;
      let nextY = head.y;

      switch (currentDirRef.current) {
        case 'UP':
          nextY -= 1;
          break;
        case 'DOWN':
          nextY += 1;
          break;
        case 'LEFT':
          nextX -= 1;
          break;
        case 'RIGHT':
          nextX += 1;
          break;
      }

      if (wallMode === 'Wrap') {
        nextX = (nextX + GRID_SIZE) % GRID_SIZE;
        nextY = (nextY + GRID_SIZE) % GRID_SIZE;
      } else {
        if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
          playSound('gameover', mutedRef.current);
          setDeathReason('wall');
          setGameState('GAME_OVER');
          onRecordScore(scoreRef.current);
          return;
        }
      }

      const food = foodRef.current;
      const willEat = nextX === food.x && nextY === food.y;

      // Tail moves out of the way unless eating
      const bodyToCheck = willEat ? snake : snake.slice(0, -1);
      const hitSelf = bodyToCheck.some((seg) => seg.x === nextX && seg.y === nextY);
      if (hitSelf) {
        playSound('gameover', mutedRef.current);
        setDeathReason('self');
        setGameState('GAME_OVER');
        onRecordScore(scoreRef.current);
        return;
      }

      const nextSnake = [{ x: nextX, y: nextY }, ...snake];
      if (!willEat) {
        nextSnake.pop();
      } else {
        const nextScore = scoreRef.current + 10;
        scoreRef.current = nextScore;
        setScore(nextScore);
        setLength(nextSnake.length);
        playSound('eat', mutedRef.current);

        if (nextSnake.length === GRID_SIZE * GRID_SIZE) {
          snakeRef.current = nextSnake;
          drawBoard();
          playSound('win', mutedRef.current);
          setDeathReason('victory');
          setGameState('GAME_OVER');
          onRecordScore(nextScore);
          return;
        }

        foodRef.current = spawnFood(nextSnake);
      }

      snakeRef.current = nextSnake;
      drawBoard();
    }, SPEED_MS[speedTier]);

    return () => window.clearInterval(interval);
  }, [drawBoard, gameState, onRecordScore, speedTier, wallMode]);

  const displayedBest = Math.max(bestScore, score);

  return (
    <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
      {/* Header & Score HUD */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E4E2DA]">
        <div>
          <p className="text-xs font-medium text-slate-500">Arcade · 20×20 Grid</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Classic Snake
          </h2>
        </div>

        <div className="flex items-center gap-5 text-sm font-mono tabular-nums text-slate-600">
          <span>
            Score: <strong className="text-slate-900">{score}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Length: <strong className="text-slate-900">{length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Best: <strong className="text-emerald-700">{displayedBest}</strong>
          </span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
            {(['Slow', 'Normal', 'Fast'] as SpeedTier[]).map((tier) => (
              <button
                key={tier}
                type="button"
                disabled={gameState === 'PLAYING'}
                onClick={() => {
                  playSound('click', muted);
                  setSpeedTier(tier);
                }}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  speedTier === tier
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
            {(['Solid', 'Wrap'] as WallMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                disabled={gameState === 'PLAYING'}
                onClick={() => {
                  playSound('click', muted);
                  setWallMode(mode);
                }}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  wallMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode} Walls
              </button>
            ))}
          </div>
        </div>

        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <button
            type="button"
            onClick={() => {
              playSound('click', muted);
              setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-[#F6F5F0] hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {gameState === 'PLAYING' ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Resume
              </>
            )}
          </button>
        )}
      </div>

      {/* Arena Canvas + Overlay */}
      <div className="mt-6 flex flex-col items-center">
        <div className="relative w-full max-w-[440px] aspect-square rounded-xl overflow-hidden border border-slate-800 bg-[#14191F]">
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label="Snake Game Arena"
          />

          {gameState !== 'PLAYING' && (
            <div className="absolute inset-0 bg-[#14191F]/85 flex flex-col items-center justify-center p-6 text-center animate-pop-in">
              {gameState === 'READY' && (
                <>
                  <h3 className="text-2xl font-bold text-white">Ready to Play</h3>
                  <p className="text-sm text-slate-300 mt-2 max-w-xs">
                    Use Arrow keys, WASD, or the directional pad below. Press Space to pause anytime.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="mt-5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Game
                  </button>
                </>
              )}

              {gameState === 'PAUSED' && (
                <>
                  <h3 className="text-2xl font-bold text-white">Game Paused</h3>
                  <p className="text-sm text-slate-300 mt-2">
                    Score: <span className="font-mono tabular-nums font-semibold">{score}</span>
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('click', muted);
                        setGameState('PLAYING');
                      }}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Resume
                    </button>
                    <button
                      type="button"
                      onClick={resetAndStart}
                      className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Restart
                    </button>
                  </div>
                </>
              )}

              {gameState === 'GAME_OVER' && (
                <>
                  <h3 className="text-2xl font-bold text-white">
                    {deathReason === 'victory' ? 'Board Cleared!' : 'Game Over'}
                  </h3>
                  <p className="text-sm text-slate-300 mt-1.5">
                    {deathReason === 'wall' && 'Hit the arena boundary.'}
                    {deathReason === 'self' && 'Collided with the snake body.'}
                    {deathReason === 'victory' && 'You filled the entire grid!'}
                  </p>
                  <p className="text-lg font-mono tabular-nums font-semibold text-emerald-400 mt-3">
                    Final Score: {score}
                  </p>
                  <button
                    type="button"
                    onClick={resetAndStart}
                    className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Play Again
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Touch & Mouse Directional Pad */}
        <div className="mt-5 grid grid-cols-3 gap-2 w-44" aria-label="Directional Controls">
          <div />
          <button
            type="button"
            onClick={() => queueDirection('UP')}
            aria-label="Move Up"
            className="h-12 rounded-lg bg-[#F6F5F0] hover:bg-slate-200/80 active:bg-slate-300 border border-[#E4E2DA] flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => queueDirection('LEFT')}
            aria-label="Move Left"
            className="h-12 rounded-lg bg-[#F6F5F0] hover:bg-slate-200/80 active:bg-slate-300 border border-[#E4E2DA] flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('DOWN')}
            aria-label="Move Down"
            className="h-12 rounded-lg bg-[#F6F5F0] hover:bg-slate-200/80 active:bg-slate-300 border border-[#E4E2DA] flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('RIGHT')}
            aria-label="Move Right"
            className="h-12 rounded-lg bg-[#F6F5F0] hover:bg-slate-200/80 active:bg-slate-300 border border-[#E4E2DA] flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
