import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Flag, Play, RotateCcw, Star } from 'lucide-react';
import type { AppState } from '../../types';
import { playCelebrationSound, playCorrectSound, playWrongSound } from '../../utils/audio';
import { createQuestion, MathQuestion } from '../../utils/mathEngine';

interface MathRaceGameProps {
  state: AppState;
  tables: number[];
  onExit: () => void;
  onFinish: (score: number, levelReached: number, accuracy: number, stars: number, duration: number) => void;
}

const TRACKS = [
  { level: 1, name: 'Valle Soleado', rivalSpeed: 3.2, bg: 'from-emerald-100 to-sky-100' },
  { level: 2, name: 'Colinas Arcoíris', rivalSpeed: 4.5, bg: 'from-amber-100 to-rose-100' },
  { level: 3, name: 'Circuito Estelar', rivalSpeed: 5.8, bg: 'from-indigo-100 to-sky-100' },
];

export const MathRaceGame: React.FC<MathRaceGameProps> = ({
  state,
  tables,
  onExit,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'level-clear' | 'gameover'>('intro');
  const [level, setLevel] = useState(1);
  const [playerPos, setPlayerPos] = useState(0); // 0 to 100
  const [rivalPos, setRivalPos] = useState(0); // 0 to 100
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [turboMsg, setTurboMsg] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [wonRace, setWonRace] = useState(false);

  const nextQuestion = (prev?: MathQuestion | null): MathQuestion => {
    const active = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let a = active[Math.floor(Math.random() * active.length)];
    let b = Math.floor(Math.random() * 10) + 1;
    if (prev && prev.a === a && prev.b === b) {
      b = (b % 10) + 1;
    }
    return createQuestion(a, b);
  };

  const startLevel = (lvl: number, resetAll = false) => {
    setLevel(lvl);
    setPlayerPos(0);
    setRivalPos(0);
    if (resetAll) {
      setScore(0);
      setCorrect(0);
      setAttempts(0);
      setStartTime(Date.now());
    }
    setTurboMsg('');
    setQuestion(nextQuestion(null));
    setPhase('playing');
  };

  // Gentle rival kart movement every second
  useEffect(() => {
    if (phase !== 'playing') return;
    const track = TRACKS[level - 1];
    const id = window.setInterval(() => {
      setRivalPos((pos) => Math.min(100, pos + track.rivalSpeed));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, level]);

  // Handle rival reaching finish line cleanly outside state updater
  useEffect(() => {
    if (phase === 'playing' && rivalPos >= 100) {
      finishAll(score, level, correct, attempts, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rivalPos, phase]);

  const finishAll = (finalScore: number, lvlReached: number, finalCorrect: number, finalAttempts: number, victory: boolean) => {
    setWonRace(victory);
    setPhase('gameover');
    const accuracy = finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 100;
    const stars = victory ? (lvlReached >= 3 ? 4 : 3) : 2;
    const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
    onFinish(finalScore, lvlReached, accuracy, stars, duration);
    playCelebrationSound(state.preferences.soundEnabled);
    if (!state.preferences.reducedMotion && victory) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
    }
  };

  const handleAnswer = (opt: number) => {
    if (!question || phase !== 'playing') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (opt === question.answer) {
      playCorrectSound(state.preferences.soundEnabled);
      const nextScore = score + 15;
      const nextCorrect = correct + 1;
      const nextPos = Math.min(100, playerPos + 14.5); // ~7 correct answers wins a lap
      setScore(nextScore);
      setCorrect(nextCorrect);
      setPlayerPos(nextPos);
      setTurboMsg('¡Turbo activado! Tu auto acelera.');

      if (nextPos >= 100) {
        if (level >= 3) {
          finishAll(nextScore + 40, 3, nextCorrect, nextAttempts, true);
        } else {
          setPhase('level-clear');
          playCelebrationSound(state.preferences.soundEnabled);
          if (!state.preferences.reducedMotion) {
            confetti({ particleCount: 45, spread: 55, origin: { y: 0.65 } });
          }
        }
        return;
      }
      setQuestion(nextQuestion(question));
    } else {
      playWrongSound(state.preferences.soundEnabled);
      setTurboMsg(`¡Cuidado en la curva! ${question.a} × ${question.b} = ${question.answer}.`);
      setQuestion(nextQuestion(question));
    }
  };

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
          <h1 className="font-display text-3xl font-bold text-slate-900">Carrera de multiplicaciones</h1>
          <p className="text-slate-600 max-w-md mx-auto">
            Conduce tu auto rojo hasta la meta. Cada respuesta correcta activa el turbo para adelantar al auto azul en 3 pistas emocionantes.
          </p>
        </div>

        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-950 space-y-1.5">
          <p className="font-bold">Cómo jugar:</p>
          <p>1. Responde correctamente cada multiplicación para avanzar en la pista.</p>
          <p>2. Llega a la bandera a cuadros antes que tu rival.</p>
          <p>3. Gana las 3 pistas para conseguir el trofeo de campeón.</p>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => startLevel(1, true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-8 py-4 text-lg font-bold text-white hover:bg-rose-700 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            ¡Encender motores!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'level-clear') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-5">
        <h2 className="font-display text-3xl font-bold text-emerald-700">
          ¡Ganaste la pista {TRACKS[level - 1].name}!
        </h2>
        <p className="text-slate-600">
          Llevas <strong>{score} puntos</strong>. Prepárate para el siguiente circuito: <strong>{TRACKS[level].name}</strong>.
        </p>
        <button
          type="button"
          onClick={() => startLevel(level + 1, false)}
          className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-7 py-3.5 text-base font-bold text-white hover:bg-rose-700"
        >
          <Play className="w-5 h-5 fill-current" />
          Ir al Nivel {level + 1}
        </button>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
        <h2 className="font-display text-3xl font-bold text-slate-900">
          {wonRace ? '¡Campeón de las 3 pistas!' : '¡Buena carrera!'}
        </h2>
        <p className="text-slate-600">
          {wonRace
            ? 'Cruzaste primero la meta en todos los circuitos.'
            : `Llegaste hasta ${TRACKS[level - 1].name}. ¡Inténtalo nuevamente para ganar la copa!`}
        </p>
        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Puntos</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Aciertos</p>
            <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums">{correct}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Estrellas</p>
            <p className="font-display text-2xl font-bold text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +{wonRace ? 4 : 2}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startLevel(1, true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-base font-bold text-white hover:bg-rose-700"
          >
            <RotateCcw className="w-5 h-5" />
            Volver a correr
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
  const track = TRACKS[level - 1];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="text-rose-600">
            Nivel {level}/3 · {track.name}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-blue-700 tabular-nums">{score} pts</span>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="text-xs font-bold text-slate-500 hover:text-slate-900"
        >
          Salir
        </button>
      </div>

      {/* Visual Racetrack */}
      <div className={`rounded-3xl bg-gradient-to-b ${track.bg} border border-slate-200 p-5 sm:p-6 space-y-3`}>
        {/* Lane 1: Player */}
        <div className="relative h-16 rounded-2xl bg-slate-800 px-4 flex items-center overflow-hidden">
          <div className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-amber-300/60" />
          <div className="absolute right-4 inset-y-0 w-3 bg-[repeating-linear-gradient(180deg,#fff_0_8px,#0f172a_8px_16px)] opacity-90" />
          <span className="relative z-10 text-[11px] font-bold text-white/80 bg-slate-900/70 px-2 py-0.5 rounded">
            Tú ({state.studentName || 'Piloto'})
          </span>
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-300 z-20"
            style={{ left: `calc(${Math.min(86, playerPos * 0.86)}% + 8px)` }}
          >
            <svg width="64" height="34" viewBox="0 0 64 34" aria-label="Tu auto rojo">
              <rect x="6" y="12" width="46" height="14" rx="6" fill="#EF4444" />
              <path d="M18 12 L25 4 L41 4 L46 12 Z" fill="#F87171" />
              <rect x="26" y="6" width="12" height="5" rx="2" fill="#E0F2FE" />
              <circle cx="17" cy="26" r="6" fill="#0F172A" />
              <circle cx="17" cy="26" r="2.5" fill="#CBD5E1" />
              <circle cx="43" cy="26" r="6" fill="#0F172A" />
              <circle cx="43" cy="26" r="2.5" fill="#CBD5E1" />
            </svg>
          </div>
        </div>

        {/* Lane 2: Rival */}
        <div className="relative h-16 rounded-2xl bg-slate-700 px-4 flex items-center overflow-hidden">
          <div className="absolute inset-x-4 top-1/2 border-t-2 border-dashed border-white/30" />
          <div className="absolute right-4 inset-y-0 w-3 bg-[repeating-linear-gradient(180deg,#fff_0_8px,#0f172a_8px_16px)] opacity-90" />
          <span className="relative z-10 text-[11px] font-bold text-white/80 bg-slate-900/70 px-2 py-0.5 rounded">
            Auto Veloz
          </span>
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 z-20"
            style={{ left: `calc(${Math.min(86, rivalPos * 0.86)}% + 8px)` }}
          >
            <svg width="64" height="34" viewBox="0 0 64 34" aria-label="Auto rival azul">
              <rect x="6" y="12" width="46" height="14" rx="6" fill="#3B82F6" />
              <path d="M18 12 L25 4 L41 4 L46 12 Z" fill="#60A5FA" />
              <rect x="26" y="6" width="12" height="5" rx="2" fill="#E0F2FE" />
              <circle cx="17" cy="26" r="6" fill="#0F172A" />
              <circle cx="17" cy="26" r="2.5" fill="#CBD5E1" />
              <circle cx="43" cy="26" r="6" fill="#0F172A" />
              <circle cx="43" cy="26" r="2.5" fill="#CBD5E1" />
            </svg>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>{turboMsg || '¡Responde rápido para activar el turbo!'}</span>
          <span className="inline-flex items-center gap-1">
            <Flag className="w-3.5 h-3.5" /> Meta
          </span>
        </div>
      </div>

      {/* Controls Card */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm text-center space-y-6">
        <div
          key={question.id}
          translate="no"
          aria-label={`¿Cuánto es ${question.a} por ${question.b}?`}
          className="notranslate inline-flex items-center justify-center gap-3 sm:gap-4 font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums"
        >
          <span className="text-rose-600">{question.a}</span>
          <span className="text-slate-400">×</span>
          <span className="text-slate-900">{question.b}</span>
          <span className="text-slate-400">=</span>
          <span className="text-blue-600">?</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleAnswer(opt)}
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-all tabular-nums"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
