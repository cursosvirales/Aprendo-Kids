import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { getTableTheme, TABLE_THEMES } from '../data/tablesData';
import type { AppState } from '../types';
import { playClickSound, speakOperation, speakSpanish } from '../utils/audio';
import { MultiGuideCard } from './MultiAvatar';
import { MultiplicationGroupsVisualizer } from './VisualObjects';

interface LearnTablesViewProps {
  state: AppState;
  initialTable?: number | null;
  onMarkStudied: (table: number, multiplier: number) => void;
  onStartPractice: (table: number) => void;
}

export const LearnTablesView: React.FC<LearnTablesViewProps> = ({
  state,
  initialTable = null,
  onMarkStudied,
  onStartPractice,
}) => {
  const [selectedTable, setSelectedTable] = useState<number | null>(initialTable);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [revealResult, setRevealResult] = useState<boolean>(true);

  useEffect(() => {
    if (initialTable) {
      setSelectedTable(initialTable);
      setMultiplier(1);
    }
  }, [initialTable]);

  // Mark studied and speak when inspecting a multiplication
  useEffect(() => {
    if (selectedTable !== null) {
      onMarkStudied(selectedTable, multiplier);
      speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, revealResult);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTable, multiplier]);

  // Keyboard navigation while studying a table
  useEffect(() => {
    if (selectedTable === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setMultiplier((m) => (m < 10 ? m + 1 : 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setMultiplier((m) => (m > 1 ? m - 1 : 10));
      } else if (e.key === ' ') {
        e.preventDefault();
        setRevealResult((r) => !r);
      } else if (e.key.toLowerCase() === 'r') {
        speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, revealResult);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedTable, multiplier, revealResult, state.preferences.voiceEnabled]);

  const handleSelectFact = (table: number, mult: number) => {
    playClickSound(state.preferences.soundEnabled);
    setSelectedTable(table);
    setMultiplier(mult);
    setRevealResult(true);
  };

  if (selectedTable !== null) {
    const theme = getTableTheme(selectedTable);
    const result = selectedTable * multiplier;
    const tableStat = state.tableStats[selectedTable];

    return (
      <div className="space-y-6">
        {/* Top bar for table study */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedTable(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver las 10 tablas
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {TABLE_THEMES.map((t) => (
              <button
                key={t.table}
                type="button"
                onClick={() => {
                  setSelectedTable(t.table);
                  setMultiplier(1);
                }}
                className={`w-9 h-9 rounded-xl font-display font-bold text-sm transition-all shrink-0 ${
                  t.table === selectedTable
                    ? 'text-white shadow-sm scale-105'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
                style={t.table === selectedTable ? { backgroundColor: t.hex } : undefined}
                aria-label={`Cambiar a tabla del ${t.table}`}
              >
                {t.table}
              </button>
            ))}
          </div>
        </div>

        {/* Two-zone interactive learning sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Primary Interactive Stage */}
          <div className="lg:col-span-8 space-y-5">
            <div
              className="rounded-3xl bg-white border p-6 sm:p-8 shadow-sm"
              style={{ borderColor: theme.borderHex }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div>
                  <p className="text-sm font-semibold" style={{ color: theme.hex }}>
                    {theme.name} · Exploración visual
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tableStat.studiedFacts.length} de 10 multiplicaciones estudiadas
                    {tableStat.mastered ? ' · ¡Tabla dominada!' : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next = !revealResult;
                    setRevealResult(next);
                    playClickSound(state.preferences.soundEnabled);
                    if (next) {
                      speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, true);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  {revealResult ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {revealResult ? 'Ocultar resultado' : 'Revelar resultado'}
                </button>
              </div>

              {/* Big Equation Display */}
              <div translate="no" className="notranslate my-6 flex flex-col items-center justify-center text-center">
                <div
                  key={`${selectedTable}x${multiplier}`}
                  className="inline-flex items-center gap-3 sm:gap-5 font-display text-5xl sm:text-6xl font-bold tabular-nums"
                >
                  <span style={{ color: theme.hex }}>{selectedTable}</span>
                  <span className="text-slate-400">×</span>
                  <span className="text-slate-900">{multiplier}</span>
                  <span className="text-slate-400">=</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!revealResult) {
                        setRevealResult(true);
                        speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, true);
                      } else {
                        speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, true);
                      }
                    }}
                    className="min-w-[88px] px-4 py-1.5 rounded-2xl border-2 transition-all"
                    style={{
                      backgroundColor: revealResult ? theme.lightHex : '#F1F5F9',
                      borderColor: revealResult ? theme.hex : '#CBD5E1',
                      color: revealResult ? theme.hex : '#64748B',
                    }}
                    title={revealResult ? 'Escuchar operación' : 'Toca para revelar el resultado'}
                  >
                    {revealResult ? result : '?'}
                  </button>
                </div>
                <p className="mt-3 text-sm sm:text-base text-slate-600">
                  Multiplicar es sumar el mismo número varias veces:
                </p>
              </div>

              {/* Visual Object Groups & Repeated Addition */}
              <div className="rounded-2xl bg-slate-50/70 border border-slate-100 p-4 sm:p-5">
                <MultiplicationGroupsVisualizer
                  a={selectedTable}
                  b={multiplier}
                  showResult={revealResult}
                />
              </div>

              {/* Playback & Navigation Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakOperation(selectedTable, multiplier, state.preferences.voiceEnabled, revealResult)
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                    Escuchar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakSpanish(
                        `${selectedTable} por ${multiplier} es igual a ${result}. Son ${selectedTable} grupos de ${multiplier}.`,
                        state.preferences.voiceEnabled
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Repetir explicación
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMultiplier((m) => (m > 1 ? m - 1 : 10))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiplier((m) => (m < 10 ? m + 1 : 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
                  >
                    Siguiente
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <MultiGuideCard
              accessory={state.equippedAccessory}
              message={`Truco de Multi para la ${theme.name}:`}
              subtext={theme.tip}
              onSpeak={() => speakSpanish(theme.tip, state.preferences.voiceEnabled)}
            />
          </div>

          {/* Right Deck: All 10 operations of this table + Start Practice */}
          <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">{theme.name}</h2>
              {tableStat.mastered && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Award className="w-4 h-4" />
                  Dominada
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => {
                const isSelected = m === multiplier;
                const isStudied = tableStat.studiedFacts.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectFact(selectedTable, m)}
                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-semibold transition-all tabular-nums ${
                      isSelected ? 'text-white shadow-xs' : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`}
                    style={isSelected ? { backgroundColor: theme.hex } : undefined}
                  >
                    <span translate="no" className="notranslate">
                      {`${selectedTable} × ${m} = ${revealResult || !isSelected ? selectedTable * m : '?'}`}
                    </span>
                    {isStudied && (
                      <CheckCircle2
                        className={`w-4 h-4 ${isSelected ? 'text-white/90' : 'text-emerald-600'}`}
                        aria-label="Estudiada"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onStartPractice(selectedTable)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Brain className="w-5 h-5" />
              Comenzar a practicar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Overview Mural of all 10 tables
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Mural interactivo de las tablas del 1 al 10
          </h1>
          <p className="mt-1 text-slate-600">
            Toca cualquier multiplicación para escucharla en español, ver sus grupos de objetos y descubrir la suma repetida.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {TABLE_THEMES.map((theme) => {
          const stat = state.tableStats[theme.table];
          return (
            <div
              key={theme.table}
              className="rounded-2xl bg-white border overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              style={{ borderColor: theme.borderHex }}
            >
              <div
                className="px-4 py-3 text-white flex items-center justify-between"
                style={{ backgroundColor: theme.hex }}
              >
                <button
                  type="button"
                  onClick={() => handleSelectFact(theme.table, 1)}
                  className="font-display text-lg font-bold hover:underline text-left"
                >
                  {theme.name}
                </button>
                {stat.mastered ? (
                  <Award className="w-5 h-5 text-amber-200 shrink-0" aria-label="Tabla dominada" />
                ) : (
                  <span className="text-xs font-semibold text-white/90 tabular-nums">
                    {stat.studiedFacts.length}/10
                  </span>
                )}
              </div>

              <div className="p-2.5 flex-1 space-y-1" style={{ backgroundColor: theme.lightHex }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectFact(theme.table, m)}
                    className="w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 bg-white/80 hover:bg-white transition-colors tabular-nums"
                  >
                    <span>
                      {theme.table} × {m}
                    </span>
                    <span className="font-bold" style={{ color: theme.hex }}>
                      = {theme.table * m}
                    </span>
                  </button>
                ))}
              </div>

              <div className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectFact(theme.table, 1)}
                  className="flex-1 rounded-xl py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Estudiar
                </button>
                <button
                  type="button"
                  onClick={() => onStartPractice(theme.table)}
                  className="flex-1 rounded-xl py-2 text-xs font-bold text-white transition-colors"
                  style={{ backgroundColor: theme.hex }}
                >
                  Practicar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
