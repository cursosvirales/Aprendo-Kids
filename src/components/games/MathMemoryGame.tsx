import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowLeft, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import type { AppState } from '../../types';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
  speakOperation,
} from '../../utils/audio';
import { shuffleCopy } from '../../utils/mathEngine';

interface MathMemoryGameProps {
  state: AppState;
  tables: number[];
  onExit: () => void;
  onFinish: (score: number, levelReached: number, accuracy: number, stars: number, duration: number) => void;
}

interface MemoryCard {
  id: string;
  pairId: string;
  kind: 'op' | 'res';
  label: string;
  a: number;
  b: number;
}

export const MathMemoryGame: React.FC<MathMemoryGameProps> = ({
  state,
  tables,
  onExit,
  onFinish,
}) => {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'level-clear' | 'gameover'>('intro');
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const buildDeck = (lvl: number): MemoryCard[] => {
    const pairCount = lvl === 1 ? 4 : lvl === 2 ? 6 : 8;
    const active = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const usedProducts = new Set<number>();
    const deck: MemoryCard[] = [];

    let guard = 0;
    while (deck.length < pairCount * 2 && guard < 200) {
      guard += 1;
      const a = active[Math.floor(Math.random() * active.length)];
      const b = Math.floor(Math.random() * 10) + 1;
      const prod = a * b;
      // Avoid duplicate products on the same board so pairs are unambiguous!
      if (usedProducts.has(prod)) continue;
      usedProducts.add(prod);
      const pairId = `${a}x${b}`;
      deck.push(
        { id: `${pairId}-op`, pairId, kind: 'op', label: `${a} × ${b}`, a, b },
        { id: `${pairId}-res`, pairId, kind: 'res', label: String(prod), a, b }
      );
    }

    return shuffleCopy(deck);
  };

  const startLevel = (lvl: number, resetAll = false) => {
    setLevel(lvl);
    setCards(buildDeck(lvl));
    setFlippedIds([]);
    setMatchedPairIds([]);
    if (resetAll) {
      setScore(0);
      setMoves(0);
      setStartTime(Date.now());
    }
    setLocked(false);
    setPhase('playing');
  };

  const handleFlip = (card: MemoryCard) => {
    if (locked || flippedIds.includes(card.id) || matchedPairIds.includes(card.pairId)) return;
    playClickSound(state.preferences.soundEnabled);

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.id === nextFlipped[0])!;
      const second = card;

      if (first.pairId === second.pairId) {
        const nextMatched = [...matchedPairIds, first.pairId];
        const nextScore = score + 20;
        setMatchedPairIds(nextMatched);
        setScore(nextScore);
        playCorrectSound(state.preferences.soundEnabled);
        speakOperation(first.a, first.b, state.preferences.voiceEnabled, true);

        window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);

          if (nextMatched.length === cards.length / 2) {
            if (level >= 3) {
              setPhase('gameover');
              const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
              onFinish(nextScore + 40, 3, 95, 4, duration);
              playCelebrationSound(state.preferences.soundEnabled);
              if (!state.preferences.reducedMotion) {
                confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
              }
            } else {
              setPhase('level-clear');
              playCelebrationSound(state.preferences.soundEnabled);
              if (!state.preferences.reducedMotion) {
                confetti({ particleCount: 40, spread: 55, origin: { y: 0.65 } });
              }
            }
          }
        }, 420);
      } else {
        playWrongSound(state.preferences.soundEnabled);
        window.setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 780);
      }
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
          <h1 className="font-display text-3xl font-bold text-slate-900">Memoria matemática</h1>
          <p className="text-slate-600 max-w-md mx-auto">
            Da vuelta dos tarjetas para unir cada multiplicación con su resultado exacto. ¡Entrena tu mente en 3 tableros cada vez más grandes!
          </p>
        </div>

        <div className="rounded-2xl bg-violet-50 border border-violet-200 p-4 text-sm text-violet-950 space-y-1.5">
          <p className="font-bold">Cómo jugar:</p>
          <p>1. Toca dos cartas para voltearlas.</p>
          <p>2. Si coinciden (por ejemplo, 3 × 5 y 15), se quedan descubiertas.</p>
          <p>3. Nivel 1: 4 parejas · Nivel 2: 6 parejas · Nivel 3: 8 parejas.</p>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => startLevel(1, true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-8 py-4 text-lg font-bold text-white hover:bg-violet-700 transition-colors"
          >
            <Play className="w-5 h-5 fill-current" />
            ¡Comenzar memoria!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'level-clear') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-5">
        <h2 className="font-display text-3xl font-bold text-violet-700">
          ¡Tablero del Nivel {level} completado!
        </h2>
        <p className="text-slate-600">
          Encontraste todas las parejas. Ahora vamos al Nivel {level + 1} con más tarjetas.
        </p>
        <button
          type="button"
          onClick={() => startLevel(level + 1, false)}
          className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-7 py-3.5 text-base font-bold text-white hover:bg-violet-700"
        >
          <Play className="w-5 h-5 fill-current" />
          Jugar Nivel {level + 1}
        </button>
      </div>
    );
  }

  if (phase === 'gameover') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6">
        <h2 className="font-display text-3xl font-bold text-slate-900">
          ¡Memoria de genio matemático!
        </h2>
        <p className="text-slate-600">
          Completaste los 3 niveles en un total de <strong>{moves} movimientos</strong>.
        </p>
        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Puntos</p>
            <p className="font-display text-2xl font-bold text-blue-700 tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Movimientos</p>
            <p className="font-display text-2xl font-bold text-violet-700 tabular-nums">{moves}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Estrellas</p>
            <p className="font-display text-2xl font-bold text-amber-500 flex items-center justify-center gap-1 tabular-nums">
              <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
              +4
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startLevel(1, true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 text-base font-bold text-white hover:bg-violet-700"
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

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="text-violet-700">Nivel {level}/3</span>
          <span className="text-slate-400">·</span>
          <span className="text-blue-700 tabular-nums">{score} pts</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 tabular-nums">
            Parejas: {matchedPairIds.length}/{cards.length / 2}
          </span>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="text-xs font-bold text-slate-500 hover:text-slate-900"
        >
          Salir
        </button>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto">
          {cards.map((card) => {
            const isMatched = matchedPairIds.includes(card.pairId);
            const isFlipped = isMatched || flippedIds.includes(card.id);

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(card)}
                disabled={isMatched}
                aria-label={isFlipped ? card.label : 'Tarjeta boca abajo'}
                className={`h-24 sm:h-28 rounded-2xl border-2 font-display text-2xl sm:text-3xl font-bold transition-all duration-200 flex flex-col items-center justify-center tabular-nums ${
                  isMatched
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : isFlipped
                      ? card.kind === 'op'
                        ? 'border-violet-500 bg-violet-50 text-violet-900'
                        : 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-violet-200 bg-violet-600 text-white hover:bg-violet-700 shadow-xs'
                }`}
              >
                {isFlipped ? (
                  <>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider opacity-65 mb-0.5">
                      {card.kind === 'op' ? 'Operación' : 'Resultado'}
                    </span>
                    <span>{card.label}</span>
                  </>
                ) : (
                  <Sparkles className="w-7 h-7 text-violet-200" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
