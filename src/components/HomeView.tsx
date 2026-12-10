import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  Edit3,
  Gamepad2,
  Grid3X3,
  GraduationCap,
  Star,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { APP_IMAGES, getLevelForProgress, TABLE_THEMES } from '../data/tablesData';
import type { AgeGroup, AppState, AppView } from '../types';
import { getWeakestFacts } from '../utils/mathEngine';
import { MultiAvatar } from './MultiAvatar';

interface HomeViewProps {
  state: AppState;
  onSetName: (name: string) => void;
  onSetAgeGroup: (ageGroup: AgeGroup) => void;
  onOpenProfiles: () => void;
  onNavigate: (view: AppView, options?: { table?: number; adaptive?: boolean }) => void;
}

type CategoryFilter = 'todos' | 'aprender' | 'jugar' | 'progreso';

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'aprender', label: 'Aprender' },
  { id: 'jugar', label: 'Jugar' },
  { id: 'progreso', label: 'Progreso' },
];

const AGE_GROUPS: AgeGroup[] = ['6-7', '8-9', '10-12'];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onSetName,
  onSetAgeGroup,
  onOpenProfiles,
  onNavigate,
}) => {
  const [nameInput, setNameInput] = useState(state.studentName);
  const [onboardingAge, setOnboardingAge] = useState<AgeGroup>(state.ageGroup);
  const [editingInlineName, setEditingInlineName] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('todos');
  const [heroImgError, setHeroImgError] = useState(false);

  // Keep local draft synced when active profile changes
  useEffect(() => {
    setNameInput(state.studentName);
    setOnboardingAge(state.ageGroup);
    setEditingInlineName(false);
  }, [state.profileId, state.studentName, state.ageGroup]);

  const masteredCount = Object.values(state.tableStats).filter((t) => t.mastered).length;
  const studiedCount = Object.values(state.tableStats).filter((t) => t.studiedFacts.length > 0).length;
  const levelInfo = getLevelForProgress(state.points, masteredCount);
  const overallPercent = Math.round(
    (masteredCount * 100 +
      Object.values(state.tableStats).reduce(
        (acc, t) =>
          acc +
          (t.mastered
            ? 0
            : Math.min(
                80,
                t.studiedFacts.length * 5 + (t.evaluationScores.some((s) => s >= 90) ? 30 : 0)
              )),
        0
      )) /
      10
  );

  const nextUnmasteredTable =
    TABLE_THEMES.find((t) => !state.tableStats[t.table]?.mastered)?.table || 1;
  const weakestFacts = getWeakestFacts(state.factStats, 3);

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSetAgeGroup(onboardingAge);
    onSetName(trimmed);
  };

  const handleInlineNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSetName(trimmed);
    setEditingInlineName(false);
  };

  const menuCards: Array<{
    view: AppView;
    category: Exclude<CategoryFilter, 'todos'>;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentBg: string;
    accentColor: string;
    meta: string;
  }> = [
    {
      view: 'learn',
      category: 'aprender',
      title: 'Aprender las tablas',
      subtitle: 'Explora del 1 al 10 con grupos de objetos, suma repetida y voz en español.',
      icon: <BookOpen className="w-6 h-6" />,
      accentBg: '#EFF6FF',
      accentColor: '#2563EB',
      meta: `${studiedCount} de 10 exploradas`,
    },
    {
      view: 'games',
      category: 'jugar',
      title: 'Juegos educativos',
      subtitle: 'Globos, carreras, memoria, aventura espacial y el tesoro matemático.',
      icon: <Gamepad2 className="w-6 h-6" />,
      accentBg: '#F5F3FF',
      accentColor: '#7C3AED',
      meta: '5 minijuegos con niveles',
    },
    {
      view: 'practice',
      category: 'aprender',
      title: 'Practicar',
      subtitle: '5 modalidades interactivas, pistas visuales y sesiones adaptativas.',
      icon: <Brain className="w-6 h-6" />,
      accentBg: '#ECFDF5',
      accentColor: '#059669',
      meta: `${masteredCount} de 10 dominadas`,
    },
    {
      view: 'time-challenge',
      category: 'jugar',
      title: 'Desafío contra reloj',
      subtitle: 'Supera tu récord respondiendo en 30, 60 o 120 segundos.',
      icon: <Zap className="w-6 h-6" />,
      accentBg: '#FFF7ED',
      accentColor: '#EA580C',
      meta: `Récord 60s: ${state.timeChallengeRecords[60].bestCorrect} aciertos`,
    },
    {
      view: 'pythagorean',
      category: 'aprender',
      title: 'Tabla pitagórica',
      subtitle: 'Interactiva con diagonal de cuadrados perfectos y modo desafío.',
      icon: <Grid3X3 className="w-6 h-6" />,
      accentBg: '#F0FDFA',
      accentColor: '#0D9488',
      meta: 'Cuadrícula 10 × 10',
    },
    {
      view: 'achievements',
      category: 'progreso',
      title: 'Mis logros',
      subtitle: 'Medallas por tabla, trofeos de retos y accesorios para vestir a Multi.',
      icon: <Trophy className="w-6 h-6" />,
      accentBg: '#FEFCE8',
      accentColor: '#CA8A04',
      meta: `${state.unlockedTrophies.length} trofeos · ${state.stars} estrellas`,
    },
    {
      view: 'progress',
      category: 'progreso',
      title: 'Mi progreso',
      subtitle: 'Panel para padres y profesores con gráficos, refuerzos e informe imprimible.',
      icon: <BarChart3 className="w-6 h-6" />,
      accentBg: '#FDF2F8',
      accentColor: '#DB2777',
      meta: `${state.activityHistory.length} actividades registradas`,
    },
    {
      view: 'diploma',
      category: 'progreso',
      title: 'Mi diploma',
      subtitle: 'Certificado personalizado de Maestro de las tablas listo para imprimir y PDF.',
      icon: <GraduationCap className="w-6 h-6" />,
      accentBg: '#FFFBEB',
      accentColor: '#B45309',
      meta:
        masteredCount === 10
          ? '¡Diploma desbloqueado!'
          : `${masteredCount}/10 tablas para desbloquear`,
    },
  ];

  const visibleCards =
    categoryFilter === 'todos'
      ? menuCards
      : menuCards.filter((card) => card.category === categoryFilter);

  // Welcome onboarding screen on first visit (when studentName is empty)
  if (!state.studentName) {
    return (
      <section className="mx-auto max-w-5xl py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm items-stretch">
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[460px] bg-blue-600">
            {!heroImgError ? (
              <img
                src={APP_IMAGES.heroWorld}
                alt="Isla de la aventura de multiplicar de Aprendo Kids"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
              <p className="text-sm font-semibold text-amber-300">Aprendo Kids</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-balance mt-1">
                La aventura de multiplicar
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-100 leading-relaxed max-w-md">
                ¡Aprende, juega y conviértete en un maestro de las multiplicaciones!
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
            <div className="mb-5">
              <img
                src={APP_IMAGES.logo}
                alt="Aprendo Kids"
                referrerPolicy="no-referrer"
                className="h-20 sm:h-24 w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-4">
              <MultiAvatar accessory={state.equippedAccessory} size="lg" />
              <div>
                <p className="text-sm font-semibold text-blue-700">¡Hola! Soy Multi</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                  ¿Cómo te llamas?
                </h2>
              </div>
            </div>

            <p className="mt-4 text-slate-600 leading-relaxed">
              Escribe tu nombre o apodo para guardar tus estrellas, medallas y preparar tu diploma
              personalizado. No pedimos ningún otro dato personal.
            </p>

            <form onSubmit={handleOnboardingSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="student-name-input"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  Tu nombre o apodo
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  maxLength={28}
                  required
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ej. Sofía, Mateo, Campeón..."
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-600 mb-2">
                  Rango de edad (opcional)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {AGE_GROUPS.map((group) => {
                    const selected = onboardingAge === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setOnboardingAge(group)}
                        className={`rounded-xl border py-2 text-xs sm:text-sm font-bold transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {group} años
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white hover:bg-blue-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  ¡Comenzar aventura!
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Student Overview Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <MultiAvatar accessory={state.equippedAccessory} size="lg" />
                <div className="min-w-0 flex-1">
                  {editingInlineName ? (
                    <form
                      onSubmit={handleInlineNameSubmit}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <input
                        type="text"
                        maxLength={28}
                        required
                        autoFocus
                        aria-label="Editar nombre o apodo"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="w-48 sm:w-56 rounded-xl border-2 border-blue-500 bg-white px-3 py-1.5 font-display text-lg font-bold text-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNameInput(state.studentName);
                          setEditingInlineName(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancelar
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 truncate">
                        ¡Hola, {state.studentName}!
                      </h1>
                      <button
                        type="button"
                        onClick={() => {
                          setNameInput(state.studentName);
                          setEditingInlineName(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                        title="Cambiar nombre o apodo"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={onOpenProfiles}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors"
                      >
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        Perfiles ({state.ageGroup} años)
                      </button>
                    </div>
                  )}
                  <p className="mt-1 text-sm sm:text-base text-slate-600">
                    ¡Aprende, juega y conviértete en un maestro de las multiplicaciones!
                  </p>
                </div>
              </div>

              {/* Clean unboxed KPI metrics with tabular-nums */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
                <div>
                  <p className="text-xs font-medium text-slate-500">Nivel actual</p>
                  <p className="mt-0.5 font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">
                    Nv. {levelInfo.level} · {levelInfo.title}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Estrellas acumuladas</p>
                  <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-amber-600 tabular-nums flex items-center gap-1.5">
                    <Star
                      className="w-5 h-5 fill-amber-400 text-amber-500 shrink-0"
                      aria-hidden="true"
                    />
                    {state.stars}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Puntos totales</p>
                  <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-blue-700 tabular-nums">
                    {state.points}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Tablas dominadas</p>
                  <p className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-emerald-700 tabular-nums flex items-center gap-1.5">
                    <Award className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    {masteredCount} / 10
                  </p>
                </div>
              </div>
            </div>

            {/* General progress bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                <span>Progreso general hacia el diploma</span>
                <span className="tabular-nums text-blue-700">{overallPercent}%</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, overallPercent)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] bg-sky-100">
            {!heroImgError ? (
              <img
                src={APP_IMAGES.heroWorld}
                alt="Mundo ilustrado de Aprendo Kids"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sky-400 to-blue-600" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent p-6 flex flex-col justify-end text-white">
              <p className="text-xs font-semibold text-amber-300">Misión sugerida por Multi</p>
              {weakestFacts.length >= 2 ? (
                <>
                  <p className="font-display text-lg font-bold mt-0.5">
                    Refuerza tus multiplicaciones clave (
                    {weakestFacts.map((f) => `${f.a}×${f.b}`).join(', ')})
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('practice', { adaptive: true })}
                    className="mt-3 self-start inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                  >
                    Practicar refuerzo adaptativo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <p className="font-display text-lg font-bold mt-0.5">
                    Explora y domina la Tabla del {nextUnmasteredTable}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', { table: nextUnmasteredTable })}
                    className="mt-3 self-start inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                  >
                    Ir a la Tabla del {nextUnmasteredTable}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main 8-button Navigation Grid with Category Filter Bar */}
      <section aria-labelledby="main-activities-heading">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2
              id="main-activities-heading"
              className="font-display text-2xl font-bold text-slate-900"
            >
              ¿Qué quieres hacer hoy?
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Todas las tablas del 1 al 10 están abiertas desde el primer día
            </p>
          </div>

          {/* Segmented category filter bar aligned with proyecto-aprendo */}
          <div
            role="tablist"
            aria-label="Filtrar actividades"
            className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleCards.map((card) => (
            <button
              key={card.view}
              type="button"
              onClick={() => onNavigate(card.view)}
              className="group text-left rounded-2xl bg-white border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <div>
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-150 group-hover:scale-105"
                  style={{ backgroundColor: card.accentBg, color: card.accentColor }}
                >
                  {card.icon}
                </div>
                <h3
                  translate="no"
                  className="notranslate font-display text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors"
                >
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{card.subtitle}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-500 tabular-nums truncate">
                  {card.meta}
                </span>
                <span
                  className="inline-flex items-center gap-1 font-bold shrink-0"
                  style={{ color: card.accentColor }}
                >
                  Entrar
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
