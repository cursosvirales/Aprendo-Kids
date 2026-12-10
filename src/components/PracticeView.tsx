import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Delete,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  ENCOURAGING_MESSAGES,
  getTableTheme,
  POSITIVE_MESSAGES,
  TABLE_THEMES,
} from '../data/tablesData';
import type { AppState, PracticeMode } from '../types';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
  speakOperation,
  speakSpanish,
} from '../utils/audio';
import {
  generateFactorDistractors,
  generateQuestionSet,
  getWeakestFacts,
  MathQuestion,
  shuffleCopy,
} from '../utils/mathEngine';
import { MultiAvatar, MultiGuideCard } from './MultiAvatar';
import { MultiplicationGroupsVisualizer } from './VisualObjects';

interface PracticeViewProps {
  state: AppState;
  initialTable?: number | null;
  initialAdaptive?: boolean;
  onRecordAnswer: (a: number, b: number, isCorrect: boolean) => void;
  onCompleteSession: (entry: {
    type: 'practice' | 'evaluation';
    label: string;
    tables: number[];
    score: number;
    accuracy: number;
    starsEarned: number;
    durationSeconds: number;
    evaluationTable?: number;
    evaluationAccuracy?: number;
  }) => void;
}

const PRACTICE_MODES: Array<{ id: PracticeMode; title: string; desc: string }> = [
  { id: 'multiple-choice', title: '4 alternativas', desc: 'Elige la respuesta correcta entre cuatro opciones.' },
  { id: 'type-answer', title: 'Escribir resultado', desc: 'Escribe o toca el número en el teclado.' },
  { id: 'missing-factor', title: 'Número faltante', desc: 'Descubre qué factor falta en la multiplicación.' },
  { id: 'match-pairs', title: 'Unir parejas', desc: 'Conecta cada multiplicación con su resultado.' },
  { id: 'sort-multiples', title: 'Ordenar tabla', desc: 'Ordena los resultados de una tabla de menor a mayor.' },
];

export const PracticeView: React.FC<PracticeViewProps> = ({
  state,
  initialTable = null,
  initialAdaptive = false,
  onRecordAnswer,
  onCompleteSession,
}) => {
  // Configuration state
  const [selectedTables, setSelectedTables] = useState<number[]>(
    initialTable ? [initialTable] : [2, 3, 4]
  );
  const [adaptiveMode, setAdaptiveMode] = useState<boolean>(initialAdaptive);
  const [mode, setMode] = useState<PracticeMode>('multiple-choice');
  const [isEvaluation, setIsEvaluation] = useState<boolean>(false);
  const [useOptionalTimer, setUseOptionalTimer] = useState<boolean>(false);

  // Active session state
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [hadWrongOnCurrent, setHadWrongOnCurrent] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: 'correct' | 'wrong';
    message: string;
    showHint: boolean;
  } | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Match-pairs sub-state (2 rounds of 5 pairs)
  const [matchRound, setMatchRound] = useState(0);
  const [matchLeftSelected, setMatchLeftSelected] = useState<string | null>(null);
  const [matchSolvedIds, setMatchSolvedIds] = useState<string[]>([]);
  const [matchRightItems, setMatchRightItems] = useState<Array<{ id: string; value: number }>>([]);
  const [matchWrongCount, setMatchWrongCount] = useState(0);

  // Sort-multiples sub-state
  const [sortTable, setSortTable] = useState<number>(initialTable || 2);
  const [sortPool, setSortPool] = useState<number[]>([]);
  const [sortPlaced, setSortPlaced] = useState<number[]>([]);
  const [sortWrongCount, setSortWrongCount] = useState(0);

  const weakestFacts = useMemo(() => getWeakestFacts(state.factStats, 6), [state.factStats]);

  useEffect(() => {
    if (initialTable) {
      setSelectedTables([initialTable]);
      setSortTable(initialTable);
      setAdaptiveMode(false);
      setPhase('setup');
    } else if (initialAdaptive) {
      setAdaptiveMode(true);
      setSelectedTables([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      setPhase('setup');
    }
  }, [initialTable, initialAdaptive]);

  // Optional stopwatch timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const toggleTable = (t: number) => {
    setAdaptiveMode(false);
    setSelectedTables((prev) => {
      if (prev.includes(t)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== t);
      }
      return [...prev, t].sort((a, b) => a - b);
    });
  };

  const setupMatchRound = (allQs: MathQuestion[], roundIdx: number) => {
    const slice = allQs.slice(roundIdx * 5, roundIdx * 5 + 5);
    setMatchRound(roundIdx);
    setMatchLeftSelected(null);
    setMatchSolvedIds([]);
    setMatchRightItems(shuffleCopy(slice.map((q) => ({ id: q.id, value: q.answer }))));
  };

  const startSession = () => {
    const tablesToUse = adaptiveMode
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      : selectedTables.length > 0
        ? selectedTables
        : [2];

    const evalActive = isEvaluation && tablesToUse.length === 1 && !adaptiveMode && mode !== 'sort-multiples';
    const generated = generateQuestionSet({
      tables: tablesToUse,
      count: 10,
      factStats: state.factStats,
      adaptive: adaptiveMode || !evalActive,
      exactSingleTableEvaluation: evalActive,
    });

    setQuestions(generated);
    setCurrentIndex(0);
    setTypedValue('');
    setFirstTryCorrectCount(0);
    setHadWrongOnCurrent(false);
    setSessionScore(0);
    setSessionStreak(0);
    setFeedback(null);
    setAnsweredCorrectly(false);
    setElapsedSeconds(0);
    setMatchWrongCount(0);
    setSortWrongCount(0);

    if (mode === 'match-pairs') {
      setupMatchRound(generated, 0);
    } else if (mode === 'sort-multiples') {
      const targetT = tablesToUse[0];
      setSortTable(targetT);
      const multiples = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => m * targetT);
      setSortPool(shuffleCopy(multiples));
      setSortPlaced([]);
    }

    setPhase('playing');
    playClickSound(state.preferences.soundEnabled);
    if (generated[0] && (mode === 'multiple-choice' || mode === 'type-answer')) {
      speakOperation(generated[0].a, generated[0].b, state.preferences.voiceEnabled, false);
    }
  };

  const finishSession = (correctFirstTry: number, totalQuestions: number, finalScore: number) => {
    const accuracy = Math.max(0, Math.min(100, Math.round((correctFirstTry / totalQuestions) * 100)));
    const starsEarned = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const evalActive =
      isEvaluation && selectedTables.length === 1 && !adaptiveMode && mode !== 'sort-multiples';

    const modeTitle = PRACTICE_MODES.find((m) => m.id === mode)?.title || 'Práctica';
    const label = evalActive
      ? `Evaluación Tabla del ${selectedTables[0]} (${accuracy}%)`
      : adaptiveMode
        ? `Refuerzo adaptativo · ${modeTitle}`
        : `Práctica (${selectedTables.join(', ')}) · ${modeTitle}`;

    onCompleteSession({
      type: evalActive ? 'evaluation' : 'practice',
      label,
      tables: adaptiveMode ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : selectedTables,
      score: finalScore,
      accuracy,
      starsEarned,
      durationSeconds: Math.max(5, elapsedSeconds),
      evaluationTable: evalActive ? selectedTables[0] : undefined,
      evaluationAccuracy: evalActive ? accuracy : undefined,
    });

    setPhase('summary');
    playCelebrationSound(state.preferences.soundEnabled);
    if (!state.preferences.reducedMotion) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const currentQuestion = questions[currentIndex];

  const missingFactorOptions = useMemo(() => {
    if (!currentQuestion || mode !== 'missing-factor') return [];
    const expected = currentQuestion.missingPosition === 'a' ? currentQuestion.a : currentQuestion.b;
    return shuffleCopy([expected, ...generateFactorDistractors(expected, 3)]);
  }, [currentQuestion, mode]);

  const handleCheckAnswer = (submittedValue: number) => {
    if (!currentQuestion || answeredCorrectly) return;
    const expected =
      mode === 'missing-factor'
        ? currentQuestion.missingPosition === 'a'
          ? currentQuestion.a
          : currentQuestion.b
        : currentQuestion.answer;

    if (submittedValue === expected) {
      const nextStreak = sessionStreak + 1;
      const bonus = nextStreak > 0 && nextStreak % 3 === 0 ? 5 : 0;
      const nextScore = sessionScore + 10 + bonus;
      const nextFirstTry = firstTryCorrectCount + (hadWrongOnCurrent ? 0 : 1);

      setSessionStreak(nextStreak);
      setSessionScore(nextScore);
      setFirstTryCorrectCount(nextFirstTry);
      setAnsweredCorrectly(true);
      onRecordAnswer(currentQuestion.a, currentQuestion.b, !hadWrongOnCurrent);
      playCorrectSound(state.preferences.soundEnabled);

      const praise = POSITIVE_MESSAGES[Math.floor(Math.random() * POSITIVE_MESSAGES.length)];
      setFeedback({
        type: 'correct',
        message: `${praise} ${currentQuestion.a} × ${currentQuestion.b} = ${currentQuestion.answer}.`,
        showHint: false,
      });

      if (!state.preferences.reducedMotion && nextStreak % 3 === 0) {
        confetti({ particleCount: 30, spread: 55, origin: { y: 0.7 } });
      }
    } else {
      setHadWrongOnCurrent(true);
      setSessionStreak(0);
      onRecordAnswer(currentQuestion.a, currentQuestion.b, false);
      playWrongSound(state.preferences.soundEnabled);
      const encourage =
        ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
      setFeedback({
        type: 'wrong',
        message: `${encourage} Observa los grupos para descubrir cuánto es ${currentQuestion.a} × ${currentQuestion.b}.`,
        showHint: true,
      });
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      finishSession(firstTryCorrectCount, questions.length, sessionScore);
      return;
    }
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setTypedValue('');
    setHadWrongOnCurrent(false);
    setAnsweredCorrectly(false);
    setFeedback(null);
    const nextQ = questions[nextIdx];
    if (nextQ && (mode === 'multiple-choice' || mode === 'type-answer')) {
      speakOperation(nextQ.a, nextQ.b, state.preferences.voiceEnabled, false);
    }
  };

  // Match-pairs click handler
  const handleMatchRightClick = (rightItem: { id: string; value: number }) => {
    if (!matchLeftSelected) return;
    const roundSlice = questions.slice(matchRound * 5, matchRound * 5 + 5);
    const leftQ = roundSlice.find((q) => q.id === matchLeftSelected);
    if (!leftQ) return;

    if (leftQ.answer === rightItem.value) {
      const nextSolved = [...matchSolvedIds, leftQ.id];
      const nextScore = sessionScore + 10;
      setMatchSolvedIds(nextSolved);
      setSessionScore(nextScore);
      setMatchLeftSelected(null);
      onRecordAnswer(leftQ.a, leftQ.b, true);
      playCorrectSound(state.preferences.soundEnabled);
      setFeedback({
        type: 'correct',
        message: `¡Excelente trabajo! ${leftQ.a} × ${leftQ.b} = ${leftQ.answer}.`,
        showHint: false,
      });

      if (nextSolved.length === roundSlice.length) {
        if (matchRound === 0 && questions.length >= 10) {
          window.setTimeout(() => {
            setupMatchRound(questions, 1);
            setFeedback(null);
          }, 650);
        } else {
          const effectiveCorrect = Math.max(0, 10 - matchWrongCount);
          window.setTimeout(() => {
            finishSession(effectiveCorrect, 10, nextScore);
          }, 650);
        }
      }
    } else {
      setMatchWrongCount((w) => w + 1);
      onRecordAnswer(leftQ.a, leftQ.b, false);
      playWrongSound(state.preferences.soundEnabled);
      setFeedback({
        type: 'wrong',
        message: `¡Inténtalo nuevamente! ${leftQ.a} × ${leftQ.b} no es ${rightItem.value}. Suma ${leftQ.b} un total de ${leftQ.a} veces.`,
        showHint: false,
      });
    }
  };

  // Sort-multiples handler
  const handleSortPick = (value: number) => {
    const expectedNext = (sortPlaced.length + 1) * sortTable;
    if (value === expectedNext) {
      const nextPlaced = [...sortPlaced, value];
      const nextScore = sessionScore + 10;
      setSortPlaced(nextPlaced);
      setSortPool((prev) => prev.filter((n) => n !== value));
      setSessionScore(nextScore);
      onRecordAnswer(sortTable, nextPlaced.length, true);
      playCorrectSound(state.preferences.soundEnabled);
      setFeedback({
        type: 'correct',
        message: `¡Una estrella más para ti! ${sortTable} × ${nextPlaced.length} = ${value}.`,
        showHint: false,
      });

      if (nextPlaced.length === 10) {
        const effectiveCorrect = Math.max(0, 10 - sortWrongCount);
        window.setTimeout(() => {
          finishSession(effectiveCorrect, 10, nextScore);
        }, 650);
      }
    } else {
      setSortWrongCount((w) => w + 1);
      onRecordAnswer(sortTable, sortPlaced.length + 1, false);
      playWrongSound(state.preferences.soundEnabled);
      setFeedback({
        type: 'wrong',
        message: `¡Cada intento te ayuda a aprender! Busca ahora el resultado de ${sortTable} × ${sortPlaced.length + 1}.`,
        showHint: false,
      });
    }
  };

  // SETUP SCREEN
  if (phase === 'setup') {
    const canEvaluateSingle = selectedTables.length === 1 && !adaptiveMode && mode !== 'sort-multiples';
    const singleTableStat = selectedTables.length === 1 ? state.tableStats[selectedTables[0]] : null;
    const passingEvals = singleTableStat
      ? singleTableStat.evaluationScores.filter((s) => s >= 90).length
      : 0;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Modo práctica</h1>
          <p className="mt-1 text-slate-600">
            Elige qué tablas quieres entrenar, la modalidad de ejercicios y si deseas hacer una evaluación oficial para dominar una tabla.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Table Selector */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900">1. Elige las tablas</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdaptiveMode(false);
                    setSelectedTables([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Todas (1 al 10)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdaptiveMode(true);
                    setIsEvaluation(false);
                    setSelectedTables([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    adaptiveMode
                      ? 'bg-blue-600 text-white'
                      : 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Refuerzo adaptativo
                </button>
              </div>
            </div>

            {adaptiveMode ? (
              <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-950">
                <p className="font-bold">Sesión inteligente personalizada activada</p>
                <p className="mt-1 text-blue-800">
                  {weakestFacts.length > 0
                    ? `Multi incluirá más ejercicios de tus multiplicaciones con mayor dificultad: ${weakestFacts
                        .map((f) => `${f.a}×${f.b}`)
                        .join(', ')}.`
                    : 'Multi combinará todas las tablas y ajustará la dificultad automáticamente según tus respuestas.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {TABLE_THEMES.map((t) => {
                  const active = selectedTables.includes(t.table);
                  const mastered = state.tableStats[t.table].mastered;
                  return (
                    <button
                      key={t.table}
                      type="button"
                      onClick={() => toggleTable(t.table)}
                      className={`relative rounded-2xl border-2 p-3 text-center transition-all ${
                        active ? 'text-white shadow-sm' : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: t.hex, borderColor: t.hex }
                          : undefined
                      }
                    >
                      <span className="font-display text-2xl font-bold block tabular-nums">{t.table}</span>
                      <span className={`text-xs font-semibold ${active ? 'text-white/90' : 'text-slate-500'}`}>
                        {mastered ? 'Dominada' : `Tabla ${t.table}`}
                      </span>
                      {mastered && (
                        <Award
                          className={`w-4 h-4 absolute top-2 right-2 ${active ? 'text-amber-200' : 'text-emerald-600'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Mode selector */}
            <div className="pt-4 border-t border-slate-100">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-3">
                2. Elige la modalidad
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PRACTICE_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id);
                      if (m.id === 'sort-multiples') setIsEvaluation(false);
                    }}
                    className={`rounded-2xl border-2 p-3.5 text-left transition-all ${
                      mode === m.id
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="font-display text-base font-bold text-slate-900">{m.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Options & Launch */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900">3. Ajustes y comienzo</h2>

            {/* Mastery Evaluation Option */}
            <label
              className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors ${
                canEvaluateSingle
                  ? 'border-emerald-200 bg-emerald-50/50 cursor-pointer'
                  : 'border-slate-200 bg-slate-50 opacity-65 cursor-not-allowed'
              }`}
            >
              <input
                type="checkbox"
                checked={isEvaluation && canEvaluateSingle}
                disabled={!canEvaluateSingle}
                onChange={(e) => setIsEvaluation(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
              />
              <div className="text-sm">
                <p className="font-bold text-slate-900">
                  Evaluación de dominio (10 preguntas)
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {canEvaluateSingle
                    ? `Obtén al menos 90% en dos evaluaciones de la Tabla del ${selectedTables[0]} para dominarla (llevas ${Math.min(2, passingEvals)}/2).`
                    : 'Selecciona una sola tabla (sin modo ordenar) para activar la evaluación de dominio.'}
                </p>
              </div>
            </label>

            {/* Optional timer */}
            <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={useOptionalTimer}
                onChange={(e) => setUseOptionalTimer(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <div className="text-sm">
                <p className="font-bold text-slate-900">Mostrar cronómetro opcional</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Desactivado por defecto para que practiques con calma y sin presión.
                </p>
              </div>
            </label>

            <button
              type="button"
              onClick={startSession}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-lg font-bold text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Play className="w-5 h-5 fill-current" />
              ¡Comenzar práctica!
            </button>
          </div>
        </div>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (phase === 'summary') {
    const accuracy = Math.round((firstTryCorrectCount / 10) * 100);
    const starsEarned = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const evalTable =
      isEvaluation && selectedTables.length === 1 && !adaptiveMode ? selectedTables[0] : null;
    const tableMasteredNow = evalTable ? state.tableStats[evalTable].mastered : false;

    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-6">
        <div className="flex justify-center">
          <MultiAvatar accessory={state.equippedAccessory} size="lg" />
        </div>

        <div>
          <h2 className="font-display text-3xl font-bold text-slate-900">
            {accuracy >= 90
              ? '¡Excelente trabajo!'
              : accuracy >= 70
                ? '¡Lo estás haciendo genial!'
                : '¡Cada intento te ayuda a aprender!'}
          </h2>
          <p className="mt-1 text-slate-600">
            {evalTable && tableMasteredNow
              ? `¡Felicidades! Has dominado oficialmente la Tabla del ${evalTable} y ganaste su medalla.`
              : evalTable && accuracy >= 90
                ? `¡Gran evaluación en la Tabla del ${evalTable}! Solo te falta una evaluación más con 90% para dominarla.`
                : 'Has completado tu sesión de práctica y sumado nuevas estrellas.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Precisión</p>
            <p className="font-display text-3xl font-bold text-emerald-700 tabular-nums">{accuracy}%</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Puntos</p>
            <p className="font-display text-3xl font-bold text-blue-700 tabular-nums">+{sessionScore}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Estrellas</p>
            <p className="font-display text-3xl font-bold text-amber-500 tabular-nums flex items-center justify-center gap-1">
              <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
              +{starsEarned}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startSession}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-700 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            Practicar de nuevo
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3 text-base font-bold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Cambiar tablas o modo
          </button>
        </div>
      </div>
    );
  }

  // PLAYING SCREEN — MATCH PAIRS MODE
  if (mode === 'match-pairs') {
    const roundSlice = questions.slice(matchRound * 5, matchRound * 5 + 5);
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-4 text-sm font-semibold text-slate-700">
            <span>Ronda {matchRound + 1} de 2</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-blue-700">{sessionScore} puntos</span>
            {useOptionalTimer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-slate-600">
                  <Clock className="w-4 h-4" />
                  {elapsedSeconds}s
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            Salir
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Une cada multiplicación con su resultado
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Primero toca una operación a la izquierda y luego su resultado a la derecha.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-8 max-w-2xl mx-auto">
            <div className="space-y-3">
              {roundSlice.map((q) => {
                const solved = matchSolvedIds.includes(q.id);
                const selected = matchLeftSelected === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setMatchLeftSelected(q.id);
                      playClickSound(state.preferences.soundEnabled);
                    }}
                    className={`w-full rounded-2xl border-2 py-3.5 px-4 font-display text-xl sm:text-2xl font-bold tabular-nums transition-all ${
                      solved
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-70'
                        : selected
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-blue-300'
                    }`}
                  >
                    <span translate="no" className="notranslate">
                      {`${q.a} × ${q.b}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              {matchRightItems.map((item) => {
                const matchingQ = roundSlice.find((q) => q.id === item.id);
                const solved = matchingQ ? matchSolvedIds.includes(matchingQ.id) : false;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={solved || !matchLeftSelected}
                    onClick={() => handleMatchRightClick(item)}
                    className={`w-full rounded-2xl border-2 py-3.5 px-4 font-display text-xl sm:text-2xl font-bold tabular-nums transition-all ${
                      solved
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-70'
                        : matchLeftSelected
                          ? 'border-amber-300 bg-amber-50/70 text-slate-900 hover:border-amber-500 hover:bg-amber-100'
                          : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {item.value}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {feedback && (
          <MultiGuideCard
            accessory={state.equippedAccessory}
            tone={feedback.type === 'correct' ? 'success' : 'hint'}
            message={feedback.message}
          />
        )}
      </div>
    );
  }

  // PLAYING SCREEN — SORT MULTIPLES MODE
  if (mode === 'sort-multiples') {
    const theme = getTableTheme(sortTable);
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-4 text-sm font-semibold text-slate-700">
            <span>Ordena la {theme.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-blue-700">{sortPlaced.length} / 10 ordenados</span>
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            Salir
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Toca los resultados de la {theme.name} de menor a mayor
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Siguiente paso: <strong translate="no" className="notranslate">{`${sortTable} × ${Math.min(10, sortPlaced.length + 1)}`}</strong>
            </p>
          </div>

          {/* Ordered Slots */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => {
              const val = sortPlaced[idx - 1];
              const isNext = idx === sortPlaced.length + 1;
              return (
                <div
                  key={idx}
                  className={`rounded-xl border-2 py-2.5 text-center transition-all ${
                    val !== undefined
                      ? 'text-white border-transparent'
                      : isNext
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-dashed border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                  style={val !== undefined ? { backgroundColor: theme.hex } : undefined}
                >
                  <div className="text-[10px] font-semibold opacity-80">×{idx}</div>
                  <div className="font-display text-lg font-bold tabular-nums">
                    {val !== undefined ? val : '?'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shuffled choices */}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {sortPool.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleSortPick(val)}
                className="min-w-[68px] rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 font-display text-2xl font-bold text-slate-900 hover:border-blue-500 hover:bg-blue-50 transition-all tabular-nums shadow-xs"
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <MultiGuideCard
            accessory={state.equippedAccessory}
            tone={feedback.type === 'correct' ? 'success' : 'hint'}
            message={feedback.message}
          />
        )}
      </div>
    );
  }

  // PLAYING SCREEN — MULTIPLE CHOICE, TYPE ANSWER, MISSING FACTOR
  if (!currentQuestion) return null;
  const qTheme = getTableTheme(currentQuestion.a);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Progress & Stats HUD */}
      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <span className="tabular-nums">
            Pregunta {currentIndex + 1} de {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-blue-700">{sessionScore} pts</span>
          {sessionStreak >= 2 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-orange-600 tabular-nums">
                <Flame className="w-4 h-4 fill-orange-500" />
                Racha {sessionStreak}
              </span>
            </>
          )}
          {useOptionalTimer && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-slate-600">
                <Clock className="w-4 h-4" />
                {elapsedSeconds}s
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="text-sm font-semibold text-slate-500 hover:text-slate-800"
        >
          Cambiar modo
        </button>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${((currentIndex + (answeredCorrectly ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold" style={{ color: qTheme.hex }}>
            {qTheme.name}
          </span>
          <button
            type="button"
            onClick={() =>
              mode === 'missing-factor'
                ? speakSpanish(
                    currentQuestion.missingPosition === 'a'
                      ? `¿Qué número multiplicado por ${currentQuestion.b} da ${currentQuestion.answer}?`
                      : `¿${currentQuestion.a} por qué número es igual a ${currentQuestion.answer}?`,
                    state.preferences.voiceEnabled
                  )
                : speakOperation(currentQuestion.a, currentQuestion.b, state.preferences.voiceEnabled, false)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            Escuchar
          </button>
        </div>

        {/* Equation prompt */}
        <div key={currentQuestion.id} translate="no" className="notranslate text-center py-2">
          {mode === 'missing-factor' ? (
            <div className="inline-flex items-center gap-3 sm:gap-5 font-display text-5xl sm:text-6xl font-bold tabular-nums">
              {currentQuestion.missingPosition === 'a' ? (
                <span className="px-4 py-1 rounded-2xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700">
                  {answeredCorrectly ? currentQuestion.a : '?'}
                </span>
              ) : (
                <span style={{ color: qTheme.hex }}>{currentQuestion.a}</span>
              )}
              <span className="text-slate-400">×</span>
              {currentQuestion.missingPosition === 'b' ? (
                <span className="px-4 py-1 rounded-2xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700">
                  {answeredCorrectly ? currentQuestion.b : '?'}
                </span>
              ) : (
                <span className="text-slate-900">{currentQuestion.b}</span>
              )}
              <span className="text-slate-400">=</span>
              <span className="text-slate-900">{currentQuestion.answer}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 sm:gap-5 font-display text-5xl sm:text-6xl font-bold tabular-nums">
              <span style={{ color: qTheme.hex }}>{currentQuestion.a}</span>
              <span className="text-slate-400">×</span>
              <span className="text-slate-900">{currentQuestion.b}</span>
              <span className="text-slate-400">=</span>
              <span className="min-w-[82px] px-4 py-1 rounded-2xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700">
                {answeredCorrectly ? currentQuestion.answer : typedValue || '?'}
              </span>
            </div>
          )}
        </div>

        {/* Answer Controls */}
        {!answeredCorrectly && mode === 'multiple-choice' && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleCheckAnswer(opt)}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-all tabular-nums"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {!answeredCorrectly && mode === 'missing-factor' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {missingFactorOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleCheckAnswer(opt)}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-4 font-display text-3xl font-bold text-slate-900 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-all tabular-nums"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {!answeredCorrectly && mode === 'type-answer' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = parseInt(typedValue, 10);
              if (!Number.isNaN(num)) handleCheckAnswer(num);
            }}
            className="max-w-sm mx-auto space-y-4"
          >
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              autoFocus
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value.slice(0, 3))}
              placeholder="Escribe el resultado"
              aria-label="Escribe el resultado"
              className="w-full rounded-2xl border-2 border-blue-300 bg-slate-50 px-4 py-3 text-center font-display text-3xl font-bold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none tabular-nums"
            />
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => setTypedValue((v) => (v + String(digit)).slice(0, 3))}
                  className="rounded-xl border border-slate-200 bg-white py-3 font-display text-xl font-bold text-slate-800 hover:bg-slate-50"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTypedValue((v) => v.slice(0, -1))}
                aria-label="Borrar"
                className="rounded-xl border border-slate-200 bg-slate-100 py-3 flex items-center justify-center text-slate-700 hover:bg-slate-200"
              >
                <Delete className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setTypedValue((v) => (v + '0').slice(0, 3))}
                className="rounded-xl border border-slate-200 bg-white py-3 font-display text-xl font-bold text-slate-800 hover:bg-slate-50"
              >
                0
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 py-3 flex items-center justify-center text-white font-bold hover:bg-blue-700"
              >
                <Check className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}

        {/* Continue button once answered */}
        {answeredCorrectly && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={handleNextQuestion}
              autoFocus
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-8 py-3.5 text-lg font-bold text-white hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-5 h-5" />
              {currentIndex + 1 >= questions.length ? 'Ver mis resultados' : 'Siguiente pregunta'}
            </button>
          </div>
        )}
      </div>

      {/* Feedback & Visual Hint */}
      {feedback && (
        <div className="space-y-4">
          <MultiGuideCard
            accessory={state.equippedAccessory}
            tone={feedback.type === 'correct' ? 'success' : 'hint'}
            message={feedback.message}
          />
          {feedback.showHint && !answeredCorrectly && (
            <div className="rounded-3xl bg-white border border-amber-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
                <HelpCircle className="w-4 h-4" />
                Pista visual de Multi (cuenta los grupos para encontrar el resultado)
              </div>
              <MultiplicationGroupsVisualizer
                a={currentQuestion.a}
                b={currentQuestion.b}
                showResult={false}
                compact
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
