import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Heart, Play, RotateCcw, Star } from 'lucide-react';
import type { AppState } from '../../types';
import {
  playCelebrationSound,
  playPopSound,
  playWrongSound,
  speakOperation,
} from '../../utils/audio';
import {
  createQuestion,
  generateSmartDistractors,
  MathQuestion,
  shuffleCopy,
} from '../../utils/mathEngine';

interface BalloonPopGameProps {
  state: AppState;
  tables: number[];
  onExit: () => void;
  onFinish: (score: number, levelReached: number, accuracy: number, stars: number, duration: number) => void;
}

const BALLOON_COLORS = [
  { fill: '#EF4444', shine: '#FCA5A5', dark: '#B91C1C' },
  { fill: '#F97316', shine: '#FDBA74', dark: '#C2410C' },
  { fill: '#0EA5E9', shine: '#7DD3FC', dark: '#0369A1' },
  { fill: '#8B5CF6', shine: '#C4B5FD', dark: '#6D28D9' },
  { fill: '#10B981', shine: '#6EE7B7', dark: '#047857' },
  { fill: '#EC4899', shine: '#F9A8D4', dark: '#BE185D' },
];

export const BalloonPopGame: React.FC<BalloonPopGameProps> = ({
  state,
  tables,
  onExit,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'gameover'>('intro');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [poppedInLevel, setPoppedInLevel] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [poppedWrongVal, setPoppedWrongVal] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string>('');
  const [startTime, setStartTime] = useState(Date.now());

  const targetPerLevel = 5;

  const makeQuestion = (lvl: number): MathQuestion => {
    const active = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = active[Math.floor(Math.random() * active.length)];
    const b = Math.floor(Math.random() * 10) + 1;
    const base = createQuestion(a, b);
    const balloonCount = lvl === 1 ? 4 : lvl === 2 ? 5 : 6;
    const distractors = generateSmartDistractors(a, b, balloonCount - 1);
    return { ...base, options: shuffleCopy([base.answer, ...distractors]) };
  };

  const startGame = () => {
    setLevel(1);
    setScore(0);
    setHearts(3);
    setPoppedInLevel(0);
    setAttempts(0);
    setCorrect(0);
    setPoppedWrongVal([]);
    setFeedback('');
    setStartTime(Date.now());
    const q = makeQuestion(1);
    setQuestion(q);
    setPhase('playing');
    speakOperation(q.a, q.b, state.preferences.voiceEnabled, false);
  };

  const endGame = (finalScore: number, finalLevel: number, finalCorrect: number, finalAttempts: number) => {
    setPhase('gameover');
    const accuracy = finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 100;
    const stars = finalLevel >= 3 ? 4 : finalLevel >= 2 ? 3 : finalCorrect >= 3 ? 2 : 1;
    const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
    onFinish(finalScore, finalLevel, accuracy, stars, duration);
    playCelebrationSound(state.preferences.soundEnabled);
    if (!state.preferences.reducedMotion && finalCorrect >= 4) {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
    }
  };

  const handlePop = (value: number) => {
    if (!question || phase !== 'playing' || poppedWrongVal.includes(value)) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (value === question.answer) {
      playPopSound(state.preferences.soundEnabled);
      const nextScore = score + 10 * level;
      const nextCorrect = correct + 1;
      const nextPopped = poppedInLevel + 1;
      setScore(nextScore);
      setCorrect(nextCorrect);
      setPoppedWrongVal([]);
      setFeedback(`¡Pum! ${question.a} × ${question.b} = ${question.answer}`);

      if (nextPopped >= targetPerLevel) {
        if (level >= 3) {
          endGame(nextScore + 30, 3, nextCorrect, nextAttempts);
          return;
        }
        const nextLvl = level + 1;
        setLevel(nextLvl);
        setPoppedInLevel(0);
        setFeedback(`¡Subiste al Nivel ${nextLvl}! Más globos en el cielo.`);
        const nextQ = makeQuestion(nextLvl);
        setQuestion(nextQ);
        if (!state.preferences.reducedMotion) {
          confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
        }
      } else {
        setPoppedInLevel(nextPopped);
        const nextQ = makeQuestion(level);
        setQuestion(nextQ);
      }
    } else {
      playWrongSound(state.preferences.soundEnabled);
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setPoppedWrongVal((prev) => [...prev, value]);
      setFeedback(`¡Casi! Ese globo era ${value}. Intenta con otro globo.`);
      if (nextHearts <= 0) {
        endGame(score, level, correct, nextAttempts);
      }
    }
  };

  const balloonOffsets = useMemo(
    () => [0, 14, -10, 18, -6, 12],
    []
  );

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a minijuegos
        </button>

        <div className="text-center space-y-3">
          <h1 className="font-display text-3xl font-bold text-slate-900">Explota los globos</h1>
          <p className="text-slate-600 max-w-md mx-auto">
            Observa la multiplicación en el cielo y explota el globo que tiene el resultado correcto. ¡Supera los 3 niveles sin perder tus 3 vidas!
          </p>
        </div>

        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 text-sm text-sky-950 space-y-1.5">
          <p className="font-bold">Cómo jugar:</p>
          <p>1. Lee la operación que aparece en la nube central.</p>
          <p>2. Toca o haz clic en el globo con la respuesta correcta para explotarlo.</p>
          <p>3. Cada 5 aciertos subes de nivel y ganas más puntos por globo.</p>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-8 py-4 text-lg font-bold text-white hover:bg-sky-700 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            ¡Empezar a explotar!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    const won = hearts > 0 && level >= 3;
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
        <h2 className="font-display text-3xl font-bold text-slate-900">
          {won ? '¡Cielo despejado, campeón!' : '¡Gran intento en el cielo!'}
        </h2>
        <p className="text-slate-600">
          Llegaste al <strong>Nivel {level}</strong> y explotaste <strong>{correct}</strong> globos correctos.
        </p>

        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Puntos</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Nivel</p>
            <p className="font-display text-2xl font-bold text-sky-600 tabular-nums">{level} / 3</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Estrellas</p>
            <p className="font-display text-2xl font-bold text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +{level >= 3 ? 4 : level >= 2 ? 3 : 2}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-6 py-3 text-base font-bold text-white hover:bg-sky-700"
          >
            <RotateCcw className="w-5 h-5" />
            Volver a jugar
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-2xl border border-slate-200 px-6 py-3 text-base font-bold text-slate-800 hover:bg-slate-50"
          >
            Otros juegos
          </button>
        </div>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Game HUD */}
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-sm font-bold">
          <span className="text-sky-700">Nivel {level}/3</span>
          <span className="text-slate-400">·</span>
          <span className="text-blue-700 tabular-nums">{score} pts</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 tabular-nums">
            Globos: {poppedInLevel}/{targetPerLevel}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1" aria-label={`${hearts} vidas restantes`}>
            {[1, 2, 3].map((h) => (
              <Heart
                key={h}
                className={`w-5 h-5 ${
                  h <= hearts ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            Salir
          </button>
        </div>
      </div>

      {/* Sky Arena */}
      <div className="relative rounded-3xl overflow-hidden border border-sky-200 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-50 p-6 sm:p-8 min-h-[420px] flex flex-col justify-between">
        {/* Target Multiplication Cloud */}
        <div className="mx-auto rounded-3xl bg-white/95 border-2 border-sky-200 px-8 py-4 shadow-sm text-center">
          <p className="text-xs font-semibold text-sky-700">Explota el resultado de:</p>
          <div
            key={question.id}
            translate="no"
            aria-label={`¿Cuánto es ${question.a} por ${question.b}?`}
            className="notranslate inline-flex items-center justify-center gap-3 font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums mt-1"
          >
            <span className="text-sky-700">{question.a}</span>
            <span className="text-slate-400">×</span>
            <span className="text-slate-900">{question.b}</span>
            <span className="text-slate-400">=</span>
            <span className="text-blue-600">?</span>
          </div>
        </div>

        {/* Balloons */}
        <div className="my-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
          {question.options.map((opt, idx) => {
            const palette = BALLOON_COLORS[idx % BALLOON_COLORS.length];
            const alreadyPopped = poppedWrongVal.includes(opt);
            return (
              <button
                key={`${question.id}-${opt}`}
                type="button"
                disabled={alreadyPopped}
                onClick={() => handlePop(opt)}
                style={{
                  transform: `translateY(${balloonOffsets[idx % balloonOffsets.length]}px)`,
                }}
                className={`group relative flex flex-col items-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-full ${
                  alreadyPopped
                    ? 'opacity-20 scale-75 pointer-events-none'
                    : 'hover:scale-110 active:scale-90'
                }`}
                aria-label={`Globo con el número ${opt}`}
              >
                <div
                  className="relative w-24 h-28 sm:w-28 sm:h-32 rounded-[50%_50%_48%_48%] shadow-md flex items-center justify-center border-2 border-white/40"
                  style={{ backgroundColor: palette.fill }}
                >
                  <div
                    className="absolute top-3 left-4 w-4 h-8 rounded-full opacity-55 -rotate-12"
                    style={{ backgroundColor: palette.shine }}
                  />
                  <span className="font-display text-3xl sm:text-4xl font-bold text-white drop-shadow-xs tabular-nums">
                    {opt}
                  </span>
                </div>
                <div
                  className="w-3 h-2 -mt-0.5 rounded-b-sm"
                  style={{ backgroundColor: palette.dark }}
                />
                <svg width="16" height="34" viewBox="0 0 16 34" className="text-slate-500" aria-hidden="true">
                  <path d="M8 0 Q13 10, 6 20 T9 34" stroke="currentColor" strokeWidth="1.8" fill="none" />
                </svg>
              </button>
            );
          })}
        </div>

        {/* Bottom feedback bar */}
        <div className="text-center min-h-[28px]">
          {feedback && (
            <p className="inline-block rounded-xl bg-white/90 px-4 py-1.5 text-sm font-bold text-slate-800 shadow-xs">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
