import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, HelpCircle, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { getTableTheme, TABLE_THEMES } from '../data/tablesData';
import type { AppState } from '../types';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
  speakOperation,
} from '../utils/audio';
import { formatRepeatedAddition, shuffleCopy } from '../utils/mathEngine';
import { MultiGuideCard } from './MultiAvatar';

interface PythagoreanViewProps {
  state: AppState;
  onRecordAnswer: (a: number, b: number, isCorrect: boolean) => void;
  onCompleteChallenge: (score: number, accuracy: number, stars: number, durationSeconds: number) => void;
}

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const PythagoreanView: React.FC<PythagoreanViewProps> = ({
  state,
  onRecordAnswer,
  onCompleteChallenge,
}) => {
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 3, c: 4 });
  const [challengeMode, setChallengeMode] = useState(false);
  const [hiddenCount, setHiddenCount] = useState<10 | 20 | 30>(10);
  const [hiddenCells, setHiddenCells] = useState<string[]>([]);
  const [solvedCells, setSolvedCells] = useState<Record<string, number>>({});
  const [activeChallengeCell, setActiveChallengeCell] = useState<{ r: number; c: number } | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text: string } | null>(null);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [challengeFinished, setChallengeFinished] = useState(false);

  const startChallenge = (count: 10 | 20 | 30 = hiddenCount) => {
    const allKeys: string[] = [];
    for (const r of NUMBERS) {
      for (const c of NUMBERS) {
        allKeys.push(`${r}x${c}`);
      }
    }
    const picked = shuffleCopy(allKeys).slice(0, count);
    setHiddenCount(count);
    setHiddenCells(picked);
    setSolvedCells({});
    const [firstR, firstC] = picked[0].split('x').map(Number);
    setActiveChallengeCell({ r: firstR, c: firstC });
    setSelectedCell({ r: firstR, c: firstC });
    setAnswerInput('');
    setFeedback(null);
    setAttemptsCount(0);
    setCorrectCount(0);
    setStartTime(Date.now());
    setChallengeFinished(false);
    setChallengeMode(true);
  };

  const remainingHidden = useMemo(
    () => hiddenCells.filter((k) => solvedCells[k] === undefined),
    [hiddenCells, solvedCells]
  );

  const handleCellClick = (r: number, c: number) => {
    const key = `${r}x${c}`;
    setSelectedCell({ r, c });
    playClickSound(state.preferences.soundEnabled);

    if (challengeMode && hiddenCells.includes(key) && solvedCells[key] === undefined) {
      setActiveChallengeCell({ r, c });
      setAnswerInput('');
      setFeedback(null);
      return;
    }

    speakOperation(r, c, state.preferences.voiceEnabled, true);
  };

  const handleSubmitChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChallengeCell) return;
    const { r, c } = activeChallengeCell;
    const expected = r * c;
    const val = parseInt(answerInput.trim(), 10);
    if (Number.isNaN(val)) return;

    const nextAttempts = attemptsCount + 1;
    setAttemptsCount(nextAttempts);

    if (val === expected) {
      const key = `${r}x${c}`;
      const nextSolved = { ...solvedCells, [key]: expected };
      const nextCorrect = correctCount + 1;
      setSolvedCells(nextSolved);
      setCorrectCount(nextCorrect);
      onRecordAnswer(r, c, true);
      playCorrectSound(state.preferences.soundEnabled);
      speakOperation(r, c, state.preferences.voiceEnabled, true);
      setFeedback({ type: 'correct', text: `¡Excelente! ${r} × ${c} = ${expected}.` });
      setAnswerInput('');

      const nextRemaining = hiddenCells.filter((k) => nextSolved[k] === undefined);
      if (nextRemaining.length === 0) {
        setChallengeFinished(true);
        setActiveChallengeCell(null);
        const accuracy = Math.round((nextCorrect / nextAttempts) * 100);
        const duration = Math.max(5, Math.round((Date.now() - startTime) / 1000));
        const stars = hiddenCount >= 30 ? 5 : hiddenCount >= 20 ? 4 : 3;
        onCompleteChallenge(nextCorrect * 10, accuracy, stars, duration);
        playCelebrationSound(state.preferences.soundEnabled);
        if (!state.preferences.reducedMotion) {
          confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
        }
      } else {
        const [nr, nc] = nextRemaining[0].split('x').map(Number);
        setActiveChallengeCell({ r: nr, c: nc });
        setSelectedCell({ r: nr, c: nc });
      }
    } else {
      onRecordAnswer(r, c, false);
      playWrongSound(state.preferences.soundEnabled);
      setFeedback({
        type: 'wrong',
        text: `¡Inténtalo nuevamente! Pista: suma ${c} un total de ${r} veces (${Array.from({ length: r }, () => c).join(' + ')}).`,
      });
    }
  };

  const activeTheme = getTableTheme(selectedCell.r);
  const selectedKey = `${selectedCell.r}x${selectedCell.c}`;
  const isSelectedHidden =
    challengeMode && hiddenCells.includes(selectedKey) && solvedCells[selectedKey] === undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Tabla pitagórica interactiva
          </h1>
          <p className="mt-1 text-slate-600">
            Toca cualquier casilla para iluminar su fila y columna, escuchar el resultado y descubrir los cuadrados perfectos en la diagonal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/70">
            <button
              type="button"
              onClick={() => setChallengeMode(false)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                !challengeMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Modo exploración
            </button>
            <button
              type="button"
              onClick={() => startChallenge(hiddenCount)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                challengeMode ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Modo desafío
            </button>
          </div>
        </div>
      </div>

      {/* Challenge difficulty selector & status */}
      {challengeMode && (
        <div className="rounded-2xl bg-white border border-blue-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <p className="font-display text-lg font-bold text-slate-900">
              {challengeFinished
                ? '¡Desafío pitagórico completado!'
                : `Completa las casillas ocultas (${hiddenCells.length - remainingHidden.length} / ${hiddenCells.length})`}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Nivel de reto:</span>
              {([10, 20, 30] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => startChallenge(cnt)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    hiddenCount === cnt
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cnt === 10 ? 'Fácil (10)' : cnt === 20 ? 'Medio (20)' : 'Experto (30)'}
                </button>
              ))}
            </div>
          </div>

          {activeChallengeCell && !challengeFinished ? (
            <form onSubmit={handleSubmitChallenge} className="flex flex-wrap items-center gap-2.5">
              <span translate="no" className="notranslate font-display text-xl font-bold text-blue-700 tabular-nums">
                {`${activeChallengeCell.r} × ${activeChallengeCell.c} =`}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="?"
                aria-label={`Resultado de ${activeChallengeCell.r} por ${activeChallengeCell.c}`}
                className="w-24 rounded-xl border-2 border-blue-300 bg-blue-50/40 px-3 py-2 text-center font-display text-xl font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none tabular-nums"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
              >
                <Check className="w-4 h-4" />
                Comprobar
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => startChallenge(hiddenCount)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors self-start"
            >
              <RotateCcw className="w-4 h-4" />
              Nuevo desafío
            </button>
          )}
        </div>
      )}

      {feedback && (
        <MultiGuideCard
          accessory={state.equippedAccessory}
          tone={feedback.type === 'correct' ? 'success' : 'hint'}
          message={feedback.text}
        />
      )}

      {/* Selected Operation Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div
            translate="no"
            className="notranslate rounded-2xl px-4 py-2 font-display text-2xl sm:text-3xl font-bold tabular-nums"
            style={{ backgroundColor: activeTheme.lightHex, color: activeTheme.hex }}
          >
            {`${selectedCell.r} × ${selectedCell.c} = ${isSelectedHidden ? '?' : selectedCell.r * selectedCell.c}`}
          </div>
          <div className="text-sm text-slate-600">
            <p className="font-semibold text-slate-800">
              {selectedCell.r === selectedCell.c
                ? '★ ¡Cuadrado perfecto! Está en la diagonal principal.'
                : `Fila ${selectedCell.r} · Columna ${selectedCell.c}`}
            </p>
            {!isSelectedHidden && (
              <p className="font-mono text-xs sm:text-sm text-slate-500 tabular-nums mt-0.5">
                {formatRepeatedAddition(selectedCell.r, selectedCell.c)}
              </p>
            )}
          </div>
        </div>

        {!isSelectedHidden && (
          <button
            type="button"
            onClick={() =>
              speakOperation(selectedCell.r, selectedCell.c, state.preferences.voiceEnabled, true)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            Escuchar operación
          </button>
        )}
      </div>

      {/* 10x10 Pythagorean Matrix */}
      <div className="rounded-3xl bg-white border border-slate-200 p-3 sm:p-5 shadow-sm overflow-x-auto">
        <table className="w-full min-w-[620px] border-separate border-spacing-1.5 text-center select-none">
          <thead>
            <tr>
              <th
                scope="col"
                className="w-11 h-11 rounded-xl bg-slate-900 text-white font-display text-xl font-bold"
              >
                ×
              </th>
              {NUMBERS.map((col) => {
                const colTheme = TABLE_THEMES[col - 1];
                const isColActive = selectedCell.c === col;
                return (
                  <th
                    key={col}
                    scope="col"
                    className={`h-11 rounded-xl font-display text-lg font-bold text-white transition-transform tabular-nums ${
                      isColActive ? 'scale-105 ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                    style={{ backgroundColor: colTheme.hex }}
                  >
                    {col}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {NUMBERS.map((row) => {
              const rowTheme = TABLE_THEMES[row - 1];
              const isRowActive = selectedCell.r === row;
              return (
                <tr key={row}>
                  <th
                    scope="row"
                    className={`h-11 rounded-xl font-display text-lg font-bold text-white transition-transform tabular-nums ${
                      isRowActive ? 'scale-105 ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                    style={{ backgroundColor: rowTheme.hex }}
                  >
                    {row}
                  </th>

                  {NUMBERS.map((col) => {
                    const key = `${row}x${col}`;
                    const product = row * col;
                    const isSquare = row === col;
                    const isSelected = selectedCell.r === row && selectedCell.c === col;
                    const isInPath =
                      (row === selectedCell.r && col <= selectedCell.c) ||
                      (col === selectedCell.c && row <= selectedCell.r);
                    const isHidden =
                      challengeMode && hiddenCells.includes(key) && solvedCells[key] === undefined;
                    const isSolvedChallenge = challengeMode && solvedCells[key] !== undefined;

                    let bg = isSquare ? '#FEF3C7' : '#F8FAFC';
                    let text = isSquare ? '#92400E' : '#1E293B';
                    let border = isSquare ? '#F59E0B' : '#E2E8F0';

                    if (isInPath && !isSelected) {
                      bg = rowTheme.lightHex;
                      border = rowTheme.borderHex;
                    }
                    if (isSolvedChallenge) {
                      bg = '#DCFCE7';
                      text = '#166534';
                      border = '#86EFAC';
                    }
                    if (isHidden) {
                      bg = '#EFF6FF';
                      text = '#1D4ED8';
                      border = '#93C5FD';
                    }
                    if (isSelected) {
                      bg = rowTheme.hex;
                      text = '#FFFFFF';
                      border = rowTheme.hex;
                    }

                    return (
                      <td key={col} className="p-0">
                        <button
                          type="button"
                          onClick={() => handleCellClick(row, col)}
                          aria-label={
                            isHidden
                              ? `Casilla oculta ${row} por ${col}`
                              : `${row} por ${col} igual a ${product}${isSquare ? ', cuadrado perfecto' : ''}`
                          }
                          className={`relative w-full h-11 rounded-xl border font-display text-base sm:text-lg font-bold tabular-nums transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                            isSelected ? 'scale-105 shadow-md z-10' : 'hover:scale-105'
                          }`}
                          style={{
                            backgroundColor: bg,
                            color: text,
                            borderColor: border,
                          }}
                        >
                          {isHidden ? (
                            <HelpCircle className="w-4 h-4 mx-auto" />
                          ) : (
                            product
                          )}
                          {isSquare && !isHidden && (
                            <Star
                              className={`w-2.5 h-2.5 absolute top-1 right-1 ${
                                isSelected ? 'fill-amber-200 text-amber-200' : 'fill-amber-400 text-amber-500'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            Diagonal amarilla: cuadrados perfectos (1×1, 2×2, …, 10×10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Propiedad conmutativa: 3×4 da el mismo resultado que 4×3
          </span>
        </div>
      </div>
    </div>
  );
};
