import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import { playSound } from '../utils/sound';

type RangePreset = 50 | 100 | 500;
type RoundStatus = 'PLAYING' | 'WON' | 'LOST';

interface GuessEntry {
  value: number;
  direction: 'low' | 'high' | 'exact';
  proximity: string;
}

interface NumberGuessGameProps {
  muted: boolean;
  bestTries: number | null;
  onRecordWin: (tries: number) => void;
}

const MAX_ATTEMPTS: Record<RangePreset, number> = {
  50: 6,
  100: 7,
  500: 9,
};

function pickSecret(max: number): number {
  return Math.floor(Math.random() * max) + 1;
}

function getProximityLabel(diff: number): string {
  if (diff === 0) return 'Exact Match';
  if (diff <= 3) return 'Boiling Hot';
  if (diff <= 10) return 'Warm';
  if (diff <= 25) return 'Cool';
  return 'Cold';
}

function buildHint(secret: number): string {
  const parity = secret % 2 === 0 ? 'even' : 'odd';
  const digits = String(secret)
    .split('')
    .reduce((sum, ch) => sum + Number(ch), 0);

  if (secret % 5 === 0) {
    return `Hint: The secret number is ${parity} and divisible by 5.`;
  }
  if (secret % 3 === 0) {
    return `Hint: The secret number is ${parity} and divisible by 3.`;
  }
  return `Hint: The secret number is ${parity}, and its digits add up to ${digits}.`;
}

export default function NumberGuessGame({ muted, bestTries, onRecordWin }: NumberGuessGameProps) {
  const [rangeMax, setRangeMax] = useState<RangePreset>(100);
  const [secret, setSecret] = useState<number>(() => pickSecret(100));
  const [lowBound, setLowBound] = useState(1);
  const [highBound, setHighBound] = useState(100);
  const [guesses, setGuesses] = useState<GuessEntry[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [status, setStatus] = useState<RoundStatus>('PLAYING');
  const [hintText, setHintText] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const maxAttempts = MAX_ATTEMPTS[rangeMax];
  const attemptsLeft = maxAttempts - guesses.length;

  useEffect(() => {
    if (status === 'PLAYING') {
      inputRef.current?.focus();
    }
  }, [status, rangeMax]);

  const startNewRound = useCallback(
    (nextMax: RangePreset = rangeMax) => {
      playSound('click', muted);
      setRangeMax(nextMax);
      setSecret(pickSecret(nextMax));
      setLowBound(1);
      setHighBound(nextMax);
      setGuesses([]);
      setInputValue('');
      setErrorMsg(null);
      setHintText(null);
      setStatus('PLAYING');
    },
    [muted, rangeMax]
  );

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'PLAYING') return;

    const parsed = Number.parseInt(inputValue.trim(), 10);
    if (Number.isNaN(parsed) || parsed < 1 || parsed > rangeMax) {
      setErrorMsg(`Enter a whole number between 1 and ${rangeMax}.`);
      return;
    }

    if (guesses.some((g) => g.value === parsed)) {
      setErrorMsg(`You already guessed ${parsed}. Try a different number.`);
      return;
    }

    setErrorMsg(null);
    setInputValue('');

    const diff = Math.abs(parsed - secret);
    const direction: GuessEntry['direction'] =
      parsed === secret ? 'exact' : parsed < secret ? 'low' : 'high';
    const nextGuesses: GuessEntry[] = [
      { value: parsed, direction, proximity: getProximityLabel(diff) },
      ...guesses,
    ];
    setGuesses(nextGuesses);

    if (direction === 'exact') {
      playSound('win', muted);
      setStatus('WON');
      onRecordWin(nextGuesses.length);
      return;
    }

    if (direction === 'low') {
      setLowBound((prev) => Math.max(prev, parsed + 1));
    } else {
      setHighBound((prev) => Math.min(prev, parsed - 1));
    }

    if (nextGuesses.length >= maxAttempts) {
      playSound('gameover', muted);
      setStatus('LOST');
    } else {
      playSound('move', muted);
    }
  };

  const revealHint = () => {
    if (hintText || status !== 'PLAYING') return;
    playSound('click', muted);
    setHintText(buildHint(secret));
  };

  const windowStartPct = ((lowBound - 1) / rangeMax) * 100;
  const windowWidthPct = Math.max(((highBound - lowBound + 1) / rangeMax) * 100, 2);

  return (
    <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E4E2DA]">
        <div>
          <p className="text-xs font-medium text-slate-500">Logic &amp; Deduction</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Number Guesser
          </h2>
        </div>

        <div className="flex items-center gap-4 text-sm font-mono tabular-nums text-slate-600">
          <span>
            Tries Left: <strong className="text-slate-900">{attemptsLeft}</strong> / {maxAttempts}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Best:{' '}
            <strong className="text-emerald-700">
              {bestTries !== null ? `${bestTries} tries` : '—'}
            </strong>
          </span>
        </div>
      </div>

      {/* Range Mode Selector */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
          {([50, 100, 500] as RangePreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => startNewRound(preset)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rangeMax === preset
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1–{preset} ({MAX_ATTEMPTS[preset]} tries)
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={Boolean(hintText) || status !== 'PLAYING'}
            onClick={revealHint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Lightbulb className="w-4 h-4" />
            {hintText ? 'Hint Used' : 'Reveal Hint'}
          </button>

          <button
            type="button"
            onClick={() => startNewRound(rangeMax)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-[#F6F5F0] hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            New Number
          </button>
        </div>
      </div>

      {/* Live Number Window Bar */}
      <div className="mt-6 p-4 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg">
        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 mb-2">
          <span>1</span>
          <span className="font-semibold text-slate-900">
            Active Window: {lowBound} – {highBound}
          </span>
          <span>{rangeMax}</span>
        </div>
        <div className="relative h-3 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-emerald-600 rounded-full transition-all duration-200"
            style={{
              left: `${windowStartPct}%`,
              width: `${windowWidthPct}%`,
            }}
          />
        </div>
        {hintText && (
          <p className="text-xs sm:text-sm font-medium text-amber-800 mt-3">{hintText}</p>
        )}
      </div>

      {/* Guess Input or End Banner */}
      {status === 'PLAYING' ? (
        <form onSubmit={handleGuessSubmit} className="mt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={inputRef}
              type="number"
              min={1}
              max={rangeMax}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={`Enter a number (${lowBound}–${highBound})`}
              aria-label="Your number guess"
              className="flex-1 px-4 py-3 text-base font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Submit Guess
            </button>
          </div>
          {errorMsg && (
            <p className="text-sm text-rose-600 mt-2" role="alert">
              {errorMsg}
            </p>
          )}
        </form>
      ) : (
        <div
          className={`mt-6 p-5 rounded-lg border flex flex-wrap items-center justify-between gap-4 animate-pop-in ${
            status === 'WON'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div>
            <h3 className="text-lg font-bold">
              {status === 'WON'
                ? `Found ${secret} in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}!`
                : `Out of Tries — The number was ${secret}`}
            </h3>
            <p className="text-sm opacity-85 mt-0.5">
              {status === 'WON'
                ? 'Sharp deduction across the active window.'
                : 'Start a fresh round to take another shot.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startNewRound(rangeMax)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
        </div>
      )}

      {/* Guess History Log */}
      <div className="mt-6">
        <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
          Guess History ({guesses.length})
        </h3>
        {guesses.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 border-t border-slate-100">
            No guesses yet. Pick a midpoint like {Math.ceil(rangeMax / 2)} to split the range in half.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {guesses.map((entry, idx) => (
              <li
                key={entry.value}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-400 w-6">
                    #{guesses.length - idx}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-base text-slate-900">
                    {entry.value}
                  </span>
                </div>

                <div className="flex items-center gap-2 font-medium">
                  {entry.direction === 'exact' && (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Exact Match
                    </span>
                  )}
                  {entry.direction === 'low' && (
                    <span className="inline-flex items-center gap-1.5 text-blue-700">
                      <ArrowUp className="w-4 h-4" />
                      Too Low · {entry.proximity}
                    </span>
                  )}
                  {entry.direction === 'high' && (
                    <span className="inline-flex items-center gap-1.5 text-amber-700">
                      <ArrowDown className="w-4 h-4" />
                      Too High · {entry.proximity}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
