import React, { useEffect, useState, useCallback, useRef } from 'react';
import { CheckCircle2, XCircle, Clock, RotateCcw, ArrowRight } from 'lucide-react';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS, type QuizCategory, type QuizQuestion } from '../data/quizQuestions';
import { playSound } from '../utils/sound';

type QuizState = 'MENU' | 'PLAYING' | 'FEEDBACK' | 'SUMMARY';
type PaceMode = 'relaxed' | 'timed';

interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
  pointsEarned: number;
}

interface QuizGameProps {
  muted: boolean;
  bestScore: number;
  onRecordResult: (score: number) => void;
}

const QUESTION_TIME_LIMIT = 15;

function shuffleQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function QuizGame({ muted, bestScore, onRecordResult }: QuizGameProps) {
  const [gameState, setGameState] = useState<QuizState>('MENU');
  const [selectedCategory, setSelectedCategory] = useState<'All Topics' | QuizCategory>('All Topics');
  const [paceMode, setPaceMode] = useState<PaceMode>('timed');

  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [history, setHistory] = useState<AnswerRecord[]>([]);

  const recordedRoundRef = useRef(false);

  const currentQuestion = deck[currentIndex] ?? null;

  const startRound = useCallback(() => {
    playSound('click', muted);
    const pool =
      selectedCategory === 'All Topics'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.category === selectedCategory);
    const roundSize = selectedCategory === 'All Topics' ? 10 : pool.length;
    const prepared = shuffleQuestions(pool).slice(0, roundSize);

    setDeck(prepared);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setSelectedOption(null);
    setHistory([]);
    recordedRoundRef.current = false;
    setGameState('PLAYING');
  }, [muted, selectedCategory]);

  const submitAnswer = useCallback(
    (optionIndex: number | null) => {
      if (gameState !== 'PLAYING' || !currentQuestion) return;

      const isCorrect = optionIndex !== null && optionIndex === currentQuestion.correctIndex;
      const nextStreak = isCorrect ? streak + 1 : 0;
      const timeBonus = isCorrect && paceMode === 'timed' ? timeLeft * 4 : 0;
      const streakBonus = isCorrect ? Math.min(streak * 15, 60) : 0;
      const pointsEarned = isCorrect ? 100 + timeBonus + streakBonus : 0;

      playSound(isCorrect ? 'correct' : 'wrong', muted);

      setSelectedOption(optionIndex);
      setScore((prev) => prev + pointsEarned);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      setHistory((prev) => [
        ...prev,
        {
          question: currentQuestion,
          selectedIndex: optionIndex,
          isCorrect,
          pointsEarned,
        },
      ]);
      setGameState('FEEDBACK');
    },
    [currentQuestion, gameState, muted, paceMode, streak, timeLeft]
  );

  const goNext = useCallback(() => {
    playSound('click', muted);
    if (currentIndex + 1 >= deck.length) {
      setGameState('SUMMARY');
      if (!recordedRoundRef.current) {
        recordedRoundRef.current = true;
        onRecordResult(score);
        playSound('win', muted);
      }
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setGameState('PLAYING');
  }, [currentIndex, deck.length, muted, onRecordResult, score]);

  // Countdown timer when in Timed PLAYING state
  useEffect(() => {
    if (gameState !== 'PLAYING' || paceMode !== 'timed') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [gameState, paceMode, currentIndex]);

  useEffect(() => {
    if (gameState === 'PLAYING' && paceMode === 'timed' && timeLeft === 0) {
      submitAnswer(null);
    }
  }, [gameState, paceMode, timeLeft, submitAnswer]);

  // Keyboard shortcuts: 1-4 to answer, Enter/Space to advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState === 'PLAYING') {
        if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          submitAnswer(Number(e.key) - 1);
        }
      } else if (gameState === 'FEEDBACK') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goNext();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, goNext, submitAnswer]);

  const correctCount = history.filter((item) => item.isCorrect).length;
  const accuracy = history.length > 0 ? Math.round((correctCount / history.length) * 100) : 0;

  if (gameState === 'MENU') {
    return (
      <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[#E4E2DA]">
          <div>
            <p className="text-xs font-medium text-slate-500">Trivia &amp; Knowledge</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Quiz Challenge
            </h2>
          </div>
          <div className="text-sm text-slate-600 font-mono tabular-nums">
            Best Score: <span className="font-semibold text-slate-900">{bestScore}</span>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Select Topic
            </label>
            <div className="flex flex-wrap gap-2">
              {QUIZ_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      playSound('click', muted);
                      setSelectedCategory(category);
                    }}
                    className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#F6F5F0] text-slate-700 border-[#E4E2DA] hover:bg-slate-100'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Round Pace
            </label>
            <div className="inline-flex p-1 bg-[#F6F5F0] border border-[#E4E2DA] rounded-lg gap-1">
              <button
                type="button"
                onClick={() => {
                  playSound('click', muted);
                  setPaceMode('timed');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  paceMode === 'timed'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Timed (15s / question)
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('click', muted);
                  setPaceMode('relaxed');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  paceMode === 'relaxed'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Relaxed (No timer)
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E2DA] flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              {selectedCategory === 'All Topics' ? '10 mixed questions' : `6 questions in ${selectedCategory}`}
              <span aria-hidden="true"> · </span>
              Use keys 1–4 to answer
            </p>
            <button
              type="button"
              onClick={startRound}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Start Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'SUMMARY') {
    return (
      <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4E2DA]">
          <div>
            <p className="text-xs font-medium text-slate-500">Round Complete · {selectedCategory}</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Final Score: <span className="font-mono tabular-nums">{score}</span>
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playSound('click', muted);
                setGameState('MENU');
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-[#F6F5F0] hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Change Topic
            </button>
            <button
              type="button"
              onClick={startRound}
              className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 py-5 border-b border-[#E4E2DA] text-center sm:text-left">
          <div>
            <div className="text-xs text-slate-500">Accuracy</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {correctCount}/{history.length} ({accuracy}%)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Best Streak</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {bestStreak}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">All-Time Best</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
              {Math.max(bestScore, score)}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3 max-h-80 overflow-y-auto pr-1">
          {history.map((item, idx) => (
            <div
              key={item.question.id}
              className="flex items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0"
            >
              <div className="flex items-start gap-3 min-w-0">
                {item.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-label="Correct" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-label="Incorrect" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {idx + 1}. {item.question.prompt}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Correct answer: <span className="font-semibold text-slate-800">{item.question.options[item.question.correctIndex]}</span>
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 shrink-0">
                +{item.pointsEarned}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const optionLabels = ['A', 'B', 'C', 'D'];
  const isFeedback = gameState === 'FEEDBACK';
  const lastRecord = isFeedback ? history[history.length - 1] : null;

  return (
    <div className="bg-white border border-[#E4E2DA] rounded-xl p-6 sm:p-8 max-w-3xl mx-auto">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4E2DA]">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <span className="font-semibold text-slate-900 font-mono tabular-nums">
            Question {currentIndex + 1} / {deck.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentQuestion.category}</span>
        </div>

        <div className="flex items-center gap-5 text-sm font-mono tabular-nums">
          <span className="text-slate-600">
            Streak: <strong className="text-slate-900">{streak}</strong>
          </span>
          <span className="text-slate-600">
            Score: <strong className="text-slate-900">{score}</strong>
          </span>
          {paceMode === 'timed' && (
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                timeLeft <= 5 && !isFeedback ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {/* Progress hairline */}
      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden mt-4">
        <div
          className="h-full bg-blue-600 transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${(currentIndex + (isFeedback ? 1 : 0)) / deck.length})` }}
        />
      </div>

      {/* Question Prompt */}
      <div className="mt-6">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
          {currentQuestion.prompt}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {currentQuestion.options.map((option, idx) => {
          const isCorrectOption = idx === currentQuestion.correctIndex;
          const isSelectedOption = idx === selectedOption;

          let cardStyle =
            'bg-[#F6F5F0] border-[#E4E2DA] text-slate-900 hover:bg-slate-100 hover:border-slate-300';
          if (isFeedback) {
            if (isCorrectOption) {
              cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
            } else if (isSelectedOption) {
              cardStyle = 'bg-rose-50 border-rose-400 text-rose-950';
            } else {
              cardStyle = 'bg-slate-50 border-slate-200 text-slate-400';
            }
          }

          return (
            <button
              key={option}
              type="button"
              disabled={isFeedback}
              onClick={() => submitAnswer(idx)}
              className={`flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-left rounded-lg border transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${cardStyle}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center text-xs font-mono font-semibold text-slate-700 shrink-0">
                  {optionLabels[idx]}
                </span>
                <span className="text-sm sm:text-base font-medium leading-snug">{option}</span>
              </div>
              {isFeedback && isCorrectOption && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
              {isFeedback && isSelectedOption && !isCorrectOption && (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Bar */}
      {isFeedback && lastRecord && (
        <div className="mt-6 pt-5 border-t border-[#E4E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {lastRecord.isCorrect ? (
                <span className="text-emerald-700">
                  Correct (+{lastRecord.pointsEarned} pts)
                </span>
              ) : selectedOption === null ? (
                <span className="text-rose-700">
                  Time Up — Correct answer: {currentQuestion.options[currentQuestion.correctIndex]}
                </span>
              ) : (
                <span className="text-rose-700">
                  Incorrect — Correct answer: {currentQuestion.options[currentQuestion.correctIndex]}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600">{currentQuestion.explanation}</p>
          </div>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentIndex + 1 >= deck.length ? 'View Summary' : 'Next Question'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
