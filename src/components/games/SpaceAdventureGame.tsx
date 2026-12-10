import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, CheckCircle2, Play, Rocket, RotateCcw, Shield, Star } from 'lucide-react';
import { APP_IMAGES } from '../../data/tablesData';
import type { AppState } from '../../types';
import { playCelebrationSound, playCorrectSound, playWrongSound } from '../../utils/audio';
import { createQuestion, MathQuestion } from '../../utils/mathEngine';

interface SpaceAdventureGameProps {
  state: AppState;
  tables: number[];
  onExit: () => void;
  onFinish: (score: number, levelReached: number, accuracy: number, stars: number, duration: number) => void;
}

const PLANETS = [
  { name: 'Luna Brisa', color: '#38BDF8', ring: false },
  { name: 'Marte Rojo', color: '#FB7185', ring: false },
  { name: 'Saturno Dorado', color: '#FBBF24', ring: true },
  { name: 'Neptuno Azul', color: '#818CF8', ring: true },
  { name: 'Estrella Maestra', color: '#34D399', ring: false },
];

export const SpaceAdventureGame: React.FC<SpaceAdventureGameProps> = ({
  state,
  tables,
  onExit,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'gameover'>('intro');
  const [planetIdx, setPlanetIdx] = useState(0);
  const [fuel, setFuel] = useState(0); // 3 correct answers unlocks current planet
  const [shields, setShields] = useState(3);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [imgErr, setImgErr] = useState(false);

  const fuelNeeded = 3;

  const nextQuestion = (): MathQuestion => {
    const active = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = active[Math.floor(Math.random() * active.length)];
    const b = Math.floor(Math.random() * 10) + 1;
    return createQuestion(a, b);
  };

  const startGame = () => {
    setPlanetIdx(0);
    setFuel(0);
    setShields(3);
    setScore(0);
    setCorrect(0);
    setAttempts(0);
    setStatusMsg('¡Motores listos! Resuelve 3 multiplicaciones para aterrizar en Luna Brisa.');
    setStartTime(Date.now());
    setQuestion(nextQuestion());
    setPhase('playing');
  };

  const finishMission = (
    finalScore: number,
    planetsUnlocked: number,
    finalCorrect: number,
    finalAttempts: number
  ) => {
    setPhase('gameover');
    const accuracy = finalAttempts > 0 ? Math.round((finalCorrect / finalAttempts) * 100) : 100;
    const stars = planetsUnlocked >= PLANETS.length ? 4 : planetsUnlocked >= 3 ? 3 : 2;
    const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
    onFinish(finalScore, Math.max(1, planetsUnlocked), accuracy, stars, duration);
    playCelebrationSound(state.preferences.soundEnabled);
    if (!state.preferences.reducedMotion && planetsUnlocked >= 3) {
      confetti({ particleCount: 85, spread: 75, origin: { y: 0.6 } });
    }
  };

  const handleAnswer = (opt: number) => {
    if (!question || phase !== 'playing') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (opt === question.answer) {
      playCorrectSound(state.preferences.soundEnabled);
      const nextCorrect = correct + 1;
      const nextFuel = fuel + 1;
      const nextScore = score + 15;
      setCorrect(nextCorrect);
      setScore(nextScore);

      if (nextFuel >= fuelNeeded) {
        const nextPlanet = planetIdx + 1;
        if (nextPlanet >= PLANETS.length) {
          setPlanetIdx(nextPlanet);
          finishMission(nextScore + 50, PLANETS.length, nextCorrect, nextAttempts);
          return;
        }
        setPlanetIdx(nextPlanet);
        setFuel(0);
        setStatusMsg(`¡Planeta ${PLANETS[nextPlanet - 1].name} desbloqueado! Rumbo a ${PLANETS[nextPlanet].name}.`);
        if (!state.preferences.reducedMotion) {
          confetti({ particleCount: 35, spread: 50, origin: { y: 0.65 } });
        }
      } else {
        setFuel(nextFuel);
        setStatusMsg(`¡Propulsor cargado (${nextFuel}/${fuelNeeded})! ${question.a} × ${question.b} = ${question.answer}.`);
      }
      setQuestion(nextQuestion());
    } else {
      playWrongSound(state.preferences.soundEnabled);
      const nextShields = shields - 1;
      setShields(nextShields);
      setStatusMsg(`¡Asteroide esquivado! Recuerda: ${question.a} × ${question.b} = ${question.answer}.`);
      if (nextShields <= 0) {
        finishMission(score, planetIdx, correct, nextAttempts);
      } else {
        setQuestion(nextQuestion());
      }
    }
  };

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-52 bg-indigo-950 relative">
          {!imgErr && (
            <img
              src={APP_IMAGES.gameSpace}
              alt="Cohete espacial viajando entre planetas"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-6 text-white">
            <h1 className="font-display text-3xl font-bold">Aventura espacial</h1>
          </div>
        </div>
        <div className="p-6 sm:p-8 space-y-5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a minijuegos
          </button>

          <p className="text-slate-600">
            Pilota tu nave espacial y desbloquea los 5 planetas de la galaxia resolviendo multiplicaciones para cargar tus propulsores.
          </p>

          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-950 space-y-1.5">
            <p className="font-bold">Cómo jugar:</p>
            <p>1. Resuelve 3 multiplicaciones seguidas para desbloquear cada planeta.</p>
            <p>2. Tienes 3 escudos protectores contra asteroides.</p>
            <p>3. Conquista los 5 planetas para completar la misión galáctica.</p>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-8 py-4 text-lg font-bold text-white hover:bg-indigo-700 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            ¡Despegar nave!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    const won = planetIdx >= PLANETS.length;
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
        <h2 className="font-display text-3xl font-bold text-slate-900">
          {won ? '¡Galaxia explorada por completo!' : '¡Regreso seguro a la estación!'}
        </h2>
        <p className="text-slate-600">
          Desbloqueaste <strong>{planetIdx} de {PLANETS.length}</strong> planetas con <strong>{correct}</strong> multiplicaciones resueltas.
        </p>
        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Puntos</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Planetas</p>
            <p className="font-display text-2xl font-bold text-indigo-700 tabular-nums">
              {planetIdx}/{PLANETS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Estrellas</p>
            <p className="font-display text-2xl font-bold text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +{won ? 4 : 2}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-base font-bold text-white hover:bg-indigo-700"
          >
            <RotateCcw className="w-5 h-5" />
            Nueva misión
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
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="text-indigo-700">
            Planeta {Math.min(PLANETS.length, planetIdx + 1)}/{PLANETS.length} ·{' '}
            {PLANETS[Math.min(PLANETS.length - 1, planetIdx)].name}
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-blue-700 tabular-nums">{score} pts</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1" aria-label={`${shields} escudos restantes`}>
            {[1, 2, 3].map((s) => (
              <Shield
                key={s}
                className={`w-5 h-5 ${
                  s <= shields ? 'fill-sky-400 text-sky-600' : 'text-slate-300'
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

      {/* Galaxy Route Map */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-6 text-white space-y-5">
        <div className="grid grid-cols-5 gap-2 items-center relative">
          {PLANETS.map((planet, idx) => {
            const unlocked = idx < planetIdx;
            const current = idx === planetIdx;
            return (
              <div key={planet.name} className="flex flex-col items-center text-center relative">
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 relative ${
                    unlocked
                      ? 'scale-100 ring-2 ring-emerald-400'
                      : current
                        ? 'scale-110 ring-4 ring-amber-300'
                        : 'opacity-45'
                  }`}
                  style={{ backgroundColor: planet.color }}
                >
                  {unlocked ? (
                    <CheckCircle2 className="w-6 h-6 text-slate-950" />
                  ) : current ? (
                    <Rocket className="w-6 h-6 text-slate-950" />
                  ) : null}
                </div>
                <span className="mt-2 text-[11px] sm:text-xs font-semibold text-indigo-100 leading-tight">
                  {planet.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Fuel bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-indigo-200">
            <span>{statusMsg}</span>
            <span className="font-bold tabular-nums">
              Energía: {fuel}/{fuelNeeded}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-300"
              style={{ width: `${(fuel / fuelNeeded) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Answer Panel */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
        <div
          key={question.id}
          translate="no"
          aria-label={`¿Cuánto es ${question.a} por ${question.b}?`}
          className="notranslate inline-flex items-center justify-center gap-3 sm:gap-4 font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums"
        >
          <span className="text-indigo-600">{question.a}</span>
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
              className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all tabular-nums"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
