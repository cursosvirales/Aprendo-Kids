import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Clock, Flame, Play, RotateCcw, Star, Trophy, Zap } from 'lucide-react';
import { getTableTheme, TABLE_THEMES } from '../data/tablesData';
import type { AppState } from '../types';
import {
  playCelebrationSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/audio';
import { createQuestion, MathQuestion } from '../utils/mathEngine';
import { MultiAvatar } from './MultiAvatar';

interface TimeChallengeViewProps {
  state: AppState;
  onRecordAnswer: (a: number, b: number, isCorrect: boolean) => void;
  onFinishChallenge: (
    duration: 30 | 60 | 120,
    score: number,
    correctCount: number,
    maxStreak: number
  ) => void;
}

const DURATIONS: Array<{ sec: 30 | 60 | 120; label: string; desc: string }> = [
  { sec: 30, label: '30 segundos', desc: 'Sprint relámpago de reflejos.' },
  { sec: 60, label: '60 segundos', desc: 'El reto clásico de un minuto.' },
  { sec: 120, label: '120 segundos', desc: 'Maratón de campeones matemáticos.' },
];

export const TimeChallengeView: React.FC<TimeChallengeViewProps> = ({
  state,
  onRecordAnswer,
  onFinishChallenge,
}) => {
  const [duration, setDuration] = useState<30 | 60 | 120>(60);
  const [selectedTables, setSelectedTables] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lastFlash, setLastFlash] = useState<'correct' | 'wrong' | null>(null);

  const statsRef = useRef({ score: 0, correctCount: 0, maxStreak: 0 });
  statsRef.current = { score, correctCount, maxStreak };

  const pickNextQuestion = (prev?: MathQuestion | null): MathQuestion => {
    const tables = selectedTables.length > 0 ? selectedTables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let a = tables[Math.floor(Math.random() * tables.length)];
    let b = Math.floor(Math.random() * 10) + 1;
    if (prev && prev.a === a && prev.b === b && tables.length > 1) {
      b = (b % 10) + 1;
    }
    return createQuestion(a, b);
  };

  const startChallenge = () => {
    setTimeLeft(duration);
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setMaxStreak(0);
    setLastFlash(null);
    setQuestion(pickNextQuestion(null));
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('summary');
      onFinishChallenge(
        duration,
        statsRef.current.score,
        statsRef.current.correctCount,
        statsRef.current.maxStreak
      );
      playCelebrationSound(state.preferences.soundEnabled);
      if (!state.preferences.reducedMotion) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [phase, timeLeft, duration, onFinishChallenge, state.preferences.soundEnabled, state.preferences.reducedMotion]);

  const handleChoose = (opt: number) => {
    if (!question || phase !== 'playing') return;
    const isCorrect = opt === question.answer;
    onRecordAnswer(question.a, question.b, isCorrect);

    if (isCorrect) {
      const nextStreak = streak + 1;
      const bonus = nextStreak >= 3 ? 5 : 0;
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 10 + bonus);
      setLastFlash('correct');
      playCorrectSound(state.preferences.soundEnabled);
    } else {
      setStreak(0);
      setWrongCount((w) => w + 1);
      setLastFlash('wrong');
      playWrongSound(state.preferences.soundEnabled);
    }

    setQuestion(pickNextQuestion(question));
  };

  const toggleTable = (t: number) => {
    setSelectedTables((prev) =>
      prev.includes(t)
        ? prev.length === 1
          ? prev
          : prev.filter((item) => item !== t)
        : [...prev, t].sort((a, b) => a - b)
    );
  };

  // SETUP
  if (phase === 'setup') {
    const record = state.timeChallengeRecords[duration];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Desafío contra reloj</h1>
          <p className="mt-1 text-slate-600">
            Responde la mayor cantidad de multiplicaciones correctas antes de que el reloj llegue a cero y bate tu récord personal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
                1. Elige la duración
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {DURATIONS.map((d) => {
                  const rec = state.timeChallengeRecords[d.sec];
                  return (
                    <button
                      key={d.sec}
                      type="button"
                      onClick={() => setDuration(d.sec)}
                      className={`rounded-2xl border-2 p-4 text-left transition-all ${
                        duration === d.sec
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Clock className={`w-5 h-5 ${duration === d.sec ? 'text-orange-600' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-500 tabular-nums">
                          Récord: {rec.bestCorrect}
                        </span>
                      </div>
                      <p className="font-display text-xl font-bold text-slate-900 mt-2">{d.label}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{d.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  2. Tablas incluidas
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedTables([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])}
                  className="text-xs font-bold text-blue-700 hover:underline"
                >
                  Seleccionar todas
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {TABLE_THEMES.map((t) => {
                  const active = selectedTables.includes(t.table);
                  return (
                    <button
                      key={t.table}
                      type="button"
                      onClick={() => toggleTable(t.table)}
                      className={`rounded-xl py-2.5 font-display text-lg font-bold transition-all tabular-nums ${
                        active
                          ? 'text-white shadow-xs'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                      style={active ? { backgroundColor: t.hex } : undefined}
                    >
                      {t.table}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-4">
              <MultiAvatar accessory={state.equippedAccessory} size="md" />
              <div>
                <p className="text-xs font-semibold text-orange-600">Tu récord en {duration} segundos</p>
                <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                  {record.bestScore} puntos
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {record.bestCorrect} aciertos · Racha máx. {record.bestStreak}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={startChallenge}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-600 px-6 py-4 text-lg font-bold text-white hover:bg-orange-700 transition-colors shadow-sm"
            >
              <Zap className="w-5 h-5 fill-current" />
              ¡Iniciar {duration} segundos!
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SUMMARY
  if (phase === 'summary') {
    const total = correctCount + wrongCount;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const record = state.timeChallengeRecords[duration];
    const isNewRecord = score > 0 && score >= record.bestScore;
    const starsEarned = correctCount >= 15 ? 4 : correctCount >= 8 ? 3 : correctCount >= 3 ? 2 : 1;

    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
        <div className="flex justify-center">
          <MultiAvatar accessory={state.equippedAccessory} size="lg" />
        </div>

        <div>
          {isNewRecord && (
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-600 mb-1">
              <Trophy className="w-4 h-4" />
              ¡Nuevo récord personal en {duration} segundos!
            </p>
          )}
          <h2 className="font-display text-3xl font-bold text-slate-900">¡Tiempo terminado!</h2>
          <p className="mt-1 text-slate-600">
            Respondiste <strong>{correctCount}</strong> multiplicaciones correctamente con una precisión del {accuracy}%.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Puntuación</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Aciertos</p>
            <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums">{correctCount}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Mejor racha</p>
            <p className="font-display text-2xl font-bold text-orange-600 tabular-nums">{maxStreak}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Estrellas</p>
            <p className="font-display text-2xl font-bold text-amber-500 tabular-nums flex items-center justify-center gap-1">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +{starsEarned}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startChallenge}
            className="inline-flex items-center gap-2 rounded-2xl bg-orange-600 px-6 py-3 text-base font-bold text-white hover:bg-orange-700 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Intentar superar récord
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-base font-bold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Play className="w-4 h-4" />
            Cambiar tiempo
          </button>
        </div>
      </div>
    );
  }

  // PLAYING
  if (!question) return null;
  const pct = (timeLeft / duration) * 100;
  const qTheme = getTableTheme(question.a);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Timer HUD */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Clock
              className={`w-6 h-6 ${timeLeft <= 10 ? 'text-rose-600' : 'text-orange-600'}`}
            />
            <span
              className={`font-display text-3xl font-bold tabular-nums ${
                timeLeft <= 10 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {timeLeft}s
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm font-bold">
            <span className="text-blue-700 tabular-nums">{score} pts</span>
            <span className="text-emerald-700 tabular-nums">{correctCount} aciertos</span>
            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 text-orange-600 tabular-nums">
                <Flame className="w-4 h-4 fill-orange-500" />
                ×{streak}
              </span>
            )}
          </div>
        </div>

        <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              timeLeft <= 10 ? 'bg-rose-500' : 'bg-orange-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Rapid Question Card */}
      <div
        className={`rounded-3xl bg-white border-2 p-6 sm:p-10 shadow-sm text-center space-y-8 transition-colors duration-150 ${
          lastFlash === 'correct'
            ? 'border-emerald-300'
            : lastFlash === 'wrong'
              ? 'border-amber-300'
              : 'border-slate-200'
        }`}
      >
        <div
          key={question.id}
          translate="no"
          className="notranslate inline-flex items-center gap-4 font-display text-5xl sm:text-6xl font-bold tabular-nums"
        >
          <span style={{ color: qTheme.hex }}>{question.a}</span>
          <span className="text-slate-400">×</span>
          <span className="text-slate-900">{question.b}</span>
          <span className="text-slate-400">=</span>
          <span className="text-blue-600">?</span>
        </div>

        <div className="grid grid-cols-2 gap-3.5 max-w-md mx-auto">
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleChoose(opt)}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-orange-500 hover:bg-orange-50 hover:text-orange-700 active:scale-95 transition-all tabular-nums"
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-semibold text-slate-400 hover:text-slate-700"
          >
            Cancelar desafío
          </button>
        </div>
      </div>
    </div>
  );
};
