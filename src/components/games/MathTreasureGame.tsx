import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Gem, KeyRound, LockOpen, Play, RotateCcw, Star } from 'lucide-react';
import { APP_IMAGES } from '../../data/tablesData';
import type { AppState } from '../../types';
import { playCelebrationSound, playCorrectSound, playWrongSound } from '../../utils/audio';
import { createQuestion, MathQuestion } from '../../utils/mathEngine';

interface MathTreasureGameProps {
  state: AppState;
  tables: number[];
  onExit: () => void;
  onFinish: (score: number, levelReached: number, accuracy: number, stars: number, duration: number) => void;
}

const CHESTS = [
  { level: 1, island: 'Playa Dorada', reward: 'Rubí de los Números (+30 pts)' },
  { level: 2, island: 'Cueva Esmeralda', reward: 'Zafiro Multiplicador (+45 pts)' },
  { level: 3, island: 'Isla del Capitán Multi', reward: 'Corona de Oro Legendaria (+60 pts)' },
];

export const MathTreasureGame: React.FC<MathTreasureGameProps> = ({
  state,
  tables,
  onExit,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'chest-ready' | 'gameover'>('intro');
  const [level, setLevel] = useState(1);
  const [keys, setKeys] = useState(0); // 3 keys opens chest
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [treasuresFound, setTreasuresFound] = useState<string[]>([]);
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [hintMsg, setHintMsg] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [imgErr, setImgErr] = useState(false);

  const keysNeeded = 3;

  const nextQuestion = (): MathQuestion => {
    const active = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = active[Math.floor(Math.random() * active.length)];
    const b = Math.floor(Math.random() * 10) + 1;
    return createQuestion(a, b);
  };

  const startGame = () => {
    setLevel(1);
    setKeys(0);
    setScore(0);
    setCorrect(0);
    setAttempts(0);
    setTreasuresFound([]);
    setHintMsg('Resuelve 3 multiplicaciones para conseguir las 3 llaves doradas.');
    setStartTime(Date.now());
    setQuestion(nextQuestion());
    setPhase('playing');
  };

  const handleAnswer = (opt: number) => {
    if (!question || phase !== 'playing') return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (opt === question.answer) {
      playCorrectSound(state.preferences.soundEnabled);
      const nextKeys = keys + 1;
      const nextCorrect = correct + 1;
      const nextScore = score + 15;
      setKeys(nextKeys);
      setCorrect(nextCorrect);
      setScore(nextScore);

      if (nextKeys >= keysNeeded) {
        setPhase('chest-ready');
        setHintMsg('¡Tienes las 3 llaves! Toca el cofre para abrir tu recompensa.');
      } else {
        setHintMsg(`¡Conseguiste una llave dorada! (${nextKeys}/${keysNeeded})`);
        setQuestion(nextQuestion());
      }
    } else {
      playWrongSound(state.preferences.soundEnabled);
      setHintMsg(`¡Sigue buscando! Pista: ${question.a} × ${question.b} es igual a sumar ${question.b} un total de ${question.a} veces.`);
    }
  };

  const handleOpenChest = () => {
    const chest = CHESTS[level - 1];
    const bonus = level === 1 ? 30 : level === 2 ? 45 : 60;
    const nextScore = score + bonus;
    const nextTreasures = [...treasuresFound, chest.reward];
    setScore(nextScore);
    setTreasuresFound(nextTreasures);
    playCelebrationSound(state.preferences.soundEnabled);
    if (!state.preferences.reducedMotion) {
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    }

    if (level >= CHESTS.length) {
      setPhase('gameover');
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 100;
      const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
      onFinish(nextScore, CHESTS.length, accuracy, 4, duration);
    } else {
      setLevel(level + 1);
      setKeys(0);
      setQuestion(nextQuestion());
      setHintMsg(`¡Abriste el cofre de ${chest.island}! Ahora busca 3 llaves en ${CHESTS[level].island}.`);
      setPhase('playing');
    }
  };

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-52 bg-amber-900 relative">
          {!imgErr && (
            <img
              src={APP_IMAGES.gameTreasure}
              alt="Cofre del tesoro lleno de monedas de oro"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-6 text-white">
            <h1 className="font-display text-3xl font-bold">El tesoro matemático</h1>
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
            Resuelve multiplicaciones para forjar llaves doradas y abrir 3 cofres llenos de gemas y recompensas virtuales.
          </p>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1.5">
            <p className="font-bold">Cómo jugar:</p>
            <p>1. Cada respuesta correcta te entrega una llave dorada.</p>
            <p>2. Con 3 llaves puedes abrir el cofre de la isla.</p>
            <p>3. Abre los 3 cofres legendarios para completar la búsqueda del tesoro.</p>
          </div>

          <button
            type="button"
            onClick={startGame}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-600 px-8 py-4 text-lg font-bold text-white hover:bg-amber-700 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            ¡Buscar el tesoro!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
        <h2 className="font-display text-3xl font-bold text-amber-700">
          ¡Todos los cofres abiertos!
        </h2>
        <p className="text-slate-600">Encontraste todos los tesoros de la isla matemática:</p>

        <ul className="space-y-2 text-left max-w-sm mx-auto">
          {treasuresFound.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-sm font-bold text-amber-950"
            >
              <Gem className="w-4 h-4 text-amber-600 shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Puntos totales</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Estrellas ganadas</p>
            <p className="font-display text-2xl font-bold text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +4
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-600 px-6 py-3 text-base font-bold text-white hover:bg-amber-700"
          >
            <RotateCcw className="w-5 h-5" />
            Jugar otra vez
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

  const chest = CHESTS[level - 1];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="text-amber-700">
            Cofre {level}/3 · {chest.island}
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

      {/* Keys Progress Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-center sm:text-left">
          <p className="font-display text-xl font-bold text-amber-950">
            Llaves doradas: {keys} / {keysNeeded}
          </p>
          <p className="text-sm text-amber-900/80">{hintMsg}</p>
        </div>

        <div className="flex items-center gap-3">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all ${
                k <= keys
                  ? 'bg-amber-400 border-amber-500 text-amber-950 scale-105 shadow-xs'
                  : 'bg-white/70 border-amber-200 text-amber-300'
              }`}
            >
              <KeyRound className="w-6 h-6" />
            </div>
          ))}
        </div>
      </div>

      {phase === 'chest-ready' ? (
        <div className="rounded-3xl bg-white border-2 border-amber-300 p-8 text-center space-y-5 shadow-sm">
          <p className="font-display text-2xl font-bold text-slate-900">
            ¡Cofre de {chest.island} listo para abrirse!
          </p>
          <p className="text-slate-600">Usa tus 3 llaves doradas para descubrir la recompensa oculta.</p>
          <button
            type="button"
            onClick={handleOpenChest}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-8 py-4 text-lg font-bold text-slate-950 hover:bg-amber-400 transition-colors shadow-sm"
          >
            <LockOpen className="w-6 h-6" />
            ¡Abrir cofre del tesoro!
          </button>
        </div>
      ) : (
        question && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
            <div
              key={question.id}
              translate="no"
              aria-label={`¿Cuánto es ${question.a} por ${question.b}?`}
              className="notranslate inline-flex items-center justify-center gap-3 sm:gap-4 font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums"
            >
              <span className="text-amber-700">{question.a}</span>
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
                  className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-800 transition-all tabular-nums"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
};
