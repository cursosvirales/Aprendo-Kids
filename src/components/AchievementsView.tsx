import React from 'react';
import {
  Award,
  Check,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Grid3X3,
  Lock,
  Medal,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  getLevelForProgress,
  LEVELS,
  MULTI_ACCESSORIES,
  TABLE_THEMES,
  TROPHIES,
} from '../data/tablesData';
import type { AppState } from '../types';
import { playClickSound } from '../utils/audio';
import { MultiAvatar } from './MultiAvatar';

interface AchievementsViewProps {
  state: AppState;
  onEquipAccessory: (accessoryId: string) => void;
  onPracticeTable: (table: number) => void;
}

const renderTrophyIcon = (icon: string, className: string) => {
  switch (icon) {
    case 'star':
      return <Star className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'medal':
      return <Medal className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'grid':
      return <Grid3X3 className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'crown':
    default:
      return <Crown className={className} />;
  }
};

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  state,
  onEquipAccessory,
  onPracticeTable,
}) => {
  const masteredCount = Object.values(state.tableStats).filter((t) => t.mastered).length;
  const currentLevel = getLevelForProgress(state.points, masteredCount);
  const nextLevel = LEVELS.find((l) => l.level === currentLevel.level + 1);
  const levelPct = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((state.points - currentLevel.minPoints) /
            (nextLevel.minPoints - currentLevel.minPoints)) *
            100
        )
      )
    : 100;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">Mis logros y recompensas</h1>
        <p className="mt-1 text-slate-600">
          Revisa tu nivel, las medallas de cada tabla, tus trofeos y desbloquea accesorios para vestir a Multi.
        </p>
      </div>

      {/* Level Ladder & Current Rank */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <MultiAvatar accessory={state.equippedAccessory} size="lg" />
            <div>
              <p className="text-sm font-semibold text-blue-700">
                Nivel {currentLevel.level} de 6
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {currentLevel.title}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                {state.points} puntos · {state.stars} estrellas · Mejor racha: {state.bestStreak}
              </p>
            </div>
          </div>

          {nextLevel && (
            <div className="sm:w-72 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Próximo nivel: {nextLevel.title}</span>
                <span className="tabular-nums">{levelPct}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${Math.max(5, levelPct)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Faltan {Math.max(0, nextLevel.minPoints - state.points)} puntos
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-4 border-t border-slate-100">
          {LEVELS.map((lvl) => {
            const reached = currentLevel.level >= lvl.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-2xl border p-3 text-center transition-colors ${
                  reached
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-white border-dashed border-slate-200 opacity-55'
                }`}
              >
                <p className="text-xs font-bold tabular-nums" style={{ color: lvl.color }}>
                  Nivel {lvl.level}
                </p>
                <p className="font-display text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                  {lvl.title}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">{lvl.minPoints}+ pts</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Vestidor de Multi */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Vestidor de Multi</h2>
            <p className="text-sm text-slate-600">
              Gana estrellas en prácticas y juegos para desbloquear accesorios para tu compañero.
            </p>
          </div>
          <span className="text-sm font-bold text-amber-600 tabular-nums inline-flex items-center gap-1">
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            Tienes {state.stars} estrellas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MULTI_ACCESSORIES.map((acc) => {
            const unlocked = state.unlockedAccessories.includes(acc.id);
            const equipped = state.equippedAccessory === acc.id;
            return (
              <div
                key={acc.id}
                className={`rounded-2xl border p-4 flex items-center gap-4 transition-all ${
                  equipped
                    ? 'border-blue-500 bg-blue-50/50'
                    : unlocked
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-50/70 opacity-75'
                }`}
              >
                <MultiAvatar accessory={acc.id} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-bold text-slate-900 truncate">
                    {acc.name}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{acc.description}</p>
                  <div className="mt-2.5">
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                        <Check className="w-3.5 h-3.5" />
                        Equipado ahora
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound(state.preferences.soundEnabled);
                          onEquipAccessory(acc.id);
                        }}
                        className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
                      >
                        Usar accesorio
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Lock className="w-3.5 h-3.5" />
                        Requiere {acc.unlockRequirement}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10 Table Mastery Medals */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Medallas por tabla ({masteredCount} / 10)
          </h2>
          <p className="text-sm text-slate-600">
            Para ganar la medalla de una tabla, obtén 90% o más en dos evaluaciones completas de 10 preguntas.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {TABLE_THEMES.map((theme) => {
            const stat = state.tableStats[theme.table];
            const passed = stat.evaluationScores.filter((s) => s >= 90).length;
            return (
              <div
                key={theme.table}
                className={`rounded-2xl border p-4 text-center flex flex-col items-center justify-between gap-2 ${
                  stat.mastered
                    ? 'bg-amber-50/70 border-amber-300'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    stat.mastered ? 'text-white shadow-xs' : 'bg-slate-200 text-slate-400'
                  }`}
                  style={stat.mastered ? { backgroundColor: theme.hex } : undefined}
                >
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-slate-900">{theme.name}</p>
                  <p className="text-xs font-semibold text-slate-500 tabular-nums mt-0.5">
                    {stat.mastered ? '¡Medalla ganada!' : `${Math.min(2, passed)}/2 evaluaciones`}
                  </p>
                </div>
                {!stat.mastered && (
                  <button
                    type="button"
                    onClick={() => onPracticeTable(theme.table)}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    Practicar tabla
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Challenge Trophies */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Trofeos de aventura ({state.unlockedTrophies.length} / {TROPHIES.length})
            </h2>
            <p className="text-sm text-slate-600">
              Completa retos especiales, juegos y rachas para coleccionar todos los trofeos.
            </p>
          </div>
          <Trophy className="w-7 h-7 text-amber-500 shrink-0 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TROPHIES.map((trophy) => {
            const unlocked = state.unlockedTrophies.includes(trophy.id);
            return (
              <div
                key={trophy.id}
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  unlocked
                    ? 'bg-white border-amber-200 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: unlocked ? trophy.color : '#94A3B8' }}
                >
                  {renderTrophyIcon(trophy.icon, 'w-5 h-5')}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {trophy.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {trophy.description}
                  </p>
                </div>
                <p className="text-[11px] font-bold text-slate-500">
                  {unlocked ? 'Desbloqueado' : 'Pendiente'}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
