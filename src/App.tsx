import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { DiplomaView } from './components/DiplomaView';
import { GamesHubView } from './components/GamesHubView';
import { HomeView } from './components/HomeView';
import { LearnTablesView } from './components/LearnTablesView';
import { PracticeView } from './components/PracticeView';
import { ProfileModal } from './components/ProfileModal';
import { ProgressPanelView } from './components/ProgressPanelView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { PythagoreanView } from './components/PythagoreanView';
import { SettingsModal } from './components/SettingsModal';
import { TimeChallengeView } from './components/TimeChallengeView';
import { APP_IMAGES, getLevelForProgress } from './data/tablesData';
import { useAppStore } from './store/useAppStore';
import type { AppView } from './types';
import {
  playClickSound,
  setBackgroundMusic,
  setPreferredVoiceURI,
  speakSpanish,
  stopSpeech,
} from './utils/audio';

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'home', label: 'Inicio' },
  { view: 'learn', label: 'Tablas' },
  { view: 'games', label: 'Jugar' },
  { view: 'practice', label: 'Practicar' },
  { view: 'progress', label: 'Progreso' },
];

const VIEW_META: Record<Exclude<AppView, 'home'>, { title: string; welcome: string }> = {
  learn: {
    title: 'Aprender las tablas',
    welcome:
      'Bienvenido al módulo para aprender las tablas del uno al diez. Selecciona una tabla y toca cada multiplicación para escucharla y ver los grupos de objetos.',
  },
  practice: {
    title: 'Practicar',
    welcome:
      '¡Hora de practicar! Elige una o varias tablas y escoge tu modalidad favorita para ganar estrellas y dominar cada tabla.',
  },
  games: {
    title: 'Juegos educativos',
    welcome:
      '¡A aprender jugando! Elige entre cinco minijuegos de multiplicaciones y supera nuevos niveles.',
  },
  'time-challenge': {
    title: 'Desafío contra reloj',
    welcome:
      'Prepárate para el desafío contra reloj. Elige treinta, sesenta o ciento veinte segundos y supera tu récord personal.',
  },
  pythagorean: {
    title: 'Tabla pitagórica',
    welcome:
      'Explora la tabla pitagórica interactiva. Toca cualquier casilla para resaltar su fila y columna, o activa el modo desafío.',
  },
  achievements: {
    title: 'Mis logros',
    welcome:
      'Aquí están tus medallas por tabla, trofeos de retos y los accesorios desbloqueables para vestir a Multi.',
  },
  progress: {
    title: 'Mi progreso',
    welcome:
      'Panel de progreso para padres y profesores. Revisa las tablas dominadas, el historial de actividades y los refuerzos sugeridos.',
  },
  diploma: {
    title: 'Mi diploma',
    welcome:
      '¡Tu diploma personalizado de Maestro de las tablas de multiplicar! Domina las diez tablas para descargarlo e imprimirlo.',
  },
};

export default function App() {
  const {
    state,
    profiles,
    selectProfile,
    createProfile,
    deleteProfile,
    setStudentName,
    setAgeGroup,
    updatePreferences,
    addPracticeTime,
    markFactStudied,
    recordAnswer,
    recordActivity,
    recordTimeChallenge,
    recordGameResult,
    equipAccessory,
    resetProgress,
  } = useAppStore();

  const [view, setView] = useState<AppView>('home');
  const [focusedTable, setFocusedTable] = useState<number | null>(null);
  const [startAdaptive, setStartAdaptive] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);

  const masteredCount = Object.values(state.tableStats).filter((t) => t.mastered).length;
  const levelInfo = getLevelForProgress(state.points, masteredCount);

  // Sync preferred voice URI
  useEffect(() => {
    setPreferredVoiceURI(state.preferences.voiceURI || null);
  }, [state.preferences.voiceURI]);

  // Sync optional background music loop
  useEffect(() => {
    setBackgroundMusic(state.preferences.musicEnabled && state.preferences.soundEnabled);
    return () => setBackgroundMusic(false);
  }, [state.preferences.musicEnabled, state.preferences.soundEnabled]);

  // Gently track active learning time every 15 seconds while in Learn / Pythagorean views
  useEffect(() => {
    if (view !== 'learn' && view !== 'pythagorean') return;
    const id = window.setInterval(() => {
      addPracticeTime(15);
    }, 15000);
    return () => window.clearInterval(id);
  }, [view, addPracticeTime]);

  const navigate = (nextView: AppView, options?: { table?: number; adaptive?: boolean }) => {
    stopSpeech();
    playClickSound(state.preferences.soundEnabled);
    setFocusedTable(options?.table ?? null);
    setStartAdaptive(Boolean(options?.adaptive));
    setView(nextView);
    window.scrollTo({ top: 0, behavior: state.preferences.reducedMotion ? 'auto' : 'smooth' });
  };

  const currentMeta = view !== 'home' ? VIEW_META[view] : null;

  return (
    <div translate="no" className="notranslate min-h-screen flex flex-col bg-[#F6F9FC] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-label="Aprendo Kids – Ir al inicio"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl py-1"
          >
            <img
              src={APP_IMAGES.logo}
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-12 sm:h-13 w-auto object-contain"
            />
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                view === item.view ||
                (item.view === 'home' &&
                  (view === 'time-challenge' ||
                    view === 'pythagorean' ||
                    view === 'achievements' ||
                    view === 'diploma'));
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => navigate(item.view)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    view === item.view
                      ? 'border-blue-600 text-blue-700'
                      : active
                        ? 'border-transparent text-slate-900 hover:text-blue-700'
                        : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Abrir sonido y ajustes"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {state.preferences.soundEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Sonido y ajustes</span>
            </button>
          </div>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-around gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => navigate(item.view)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                view === item.view ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Unified Sub-View Header Bar aligned with proyecto-aprendo */}
        {currentMeta && (
          <div className="no-print mb-6 pb-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Inicio</span>
              </button>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 tabular-nums truncate">
                  Nivel {levelInfo.level} · {state.stars} estrellas ·{' '}
                  {state.studentName || 'Estudiante'}
                </p>
                <p
                  translate="no"
                  className="notranslate font-display text-lg sm:text-xl font-bold text-slate-900 truncate"
                >
                  {currentMeta.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => speakSpanish(currentMeta.welcome, true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Escuchar bienvenida</span>
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={`${state.profileId}-${view}`}
            initial={state.preferences.reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={state.preferences.reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === 'home' && (
              <HomeView
                state={state}
                onSetName={setStudentName}
                onSetAgeGroup={setAgeGroup}
                onOpenProfiles={() => setProfilesOpen(true)}
                onNavigate={navigate}
              />
            )}

            {view === 'learn' && (
              <LearnTablesView
                state={state}
                initialTable={focusedTable}
                onMarkStudied={markFactStudied}
                onStartPractice={(table) => navigate('practice', { table })}
              />
            )}

            {view === 'practice' && (
              <PracticeView
                state={state}
                initialTable={focusedTable}
                initialAdaptive={startAdaptive}
                onRecordAnswer={recordAnswer}
                onCompleteSession={(entry) => recordActivity(entry)}
              />
            )}

            {view === 'games' && (
              <GamesHubView
                state={state}
                onRecordGameResult={recordGameResult}
              />
            )}

            {view === 'time-challenge' && (
              <TimeChallengeView
                state={state}
                onRecordAnswer={recordAnswer}
                onFinishChallenge={recordTimeChallenge}
              />
            )}

            {view === 'pythagorean' && (
              <PythagoreanView
                state={state}
                onRecordAnswer={recordAnswer}
                onCompleteChallenge={(score, accuracy, starsEarned, durationSeconds) =>
                  recordActivity({
                    type: 'pythagorean',
                    label: 'Desafío de la Tabla Pitagórica',
                    tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                    score,
                    accuracy,
                    starsEarned,
                    durationSeconds,
                  })
                }
              />
            )}

            {view === 'achievements' && (
              <AchievementsView
                state={state}
                onEquipAccessory={equipAccessory}
                onPracticeTable={(table) => navigate('practice', { table })}
              />
            )}

            {view === 'progress' && (
              <ProgressPanelView
                state={state}
                onStartAdaptivePractice={() => navigate('practice', { adaptive: true })}
                onPracticeTable={(table) => navigate('practice', { table })}
                onResetProgress={resetProgress}
              />
            )}

            {view === 'diploma' && (
              <DiplomaView
                state={state}
                onPracticeTable={(table) => navigate('practice', { table })}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Clean Quiet Footer aligned with proyecto-aprendo */}
      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <img
              src={APP_IMAGES.logo}
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-8 w-auto object-contain shrink-0"
            />
            <p>
              <strong>Aprendo Kids – La aventura de multiplicar</strong> · Complemento digital del
              Mural de las tablas del 1 al 10.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('pythagorean')}
              className="hover:text-slate-900 font-semibold"
            >
              Tabla pitagórica
            </button>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="hover:text-slate-900 font-semibold"
            >
              Mis logros
            </button>
            <button
              type="button"
              onClick={() => navigate('diploma')}
              className="hover:text-slate-900 font-semibold"
            >
              Mi diploma
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      {/* Modular Sound & Accessibility Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        state={state}
        profilesCount={profiles.length}
        onClose={() => setSettingsOpen(false)}
        onUpdatePreferences={updatePreferences}
        onOpenProfiles={() => setProfilesOpen(true)}
      />

      {/* Multi-Student Profile Switcher & Creator Modal */}
      <ProfileModal
        open={profilesOpen}
        profiles={profiles}
        activeProfileId={state.profileId}
        onClose={() => setProfilesOpen(false)}
        onSelectProfile={(id) => {
          selectProfile(id);
          setView('home');
        }}
        onCreateProfile={(name, ageGroup) => {
          createProfile(name, ageGroup);
          setView('home');
        }}
        onDeleteProfile={deleteProfile}
      />

      <OfflineIndicator />
    </div>
  );
}
