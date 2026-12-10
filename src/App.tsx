import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Music,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { DiplomaView } from './components/DiplomaView';
import { GamesHubView } from './components/GamesHubView';
import { HomeView } from './components/HomeView';
import { LearnTablesView } from './components/LearnTablesView';
import { PracticeView } from './components/PracticeView';
import { ProgressPanelView } from './components/ProgressPanelView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { PythagoreanView } from './components/PythagoreanView';
import { TimeChallengeView } from './components/TimeChallengeView';
import { APP_IMAGES } from './data/tablesData';
import { useAppStore } from './store/useAppStore';
import type { AppView } from './types';
import {
  getBestSpanishVoice,
  getSpanishVoices,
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

export default function App() {
  const {
    state,
    setStudentName,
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
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Sync preferred voice and refresh when browser finishes loading voices
  useEffect(() => {
    setPreferredVoiceURI(state.preferences.voiceURI || null);
  }, [state.preferences.voiceURI]);

  useEffect(() => {
    const syncVoices = () => setAvailableVoices(getSpanishVoices());
    syncVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return undefined;
  }, [settingsOpen]);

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
              aria-label="Abrir sonido y accesibilidad"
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
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={state.preferences.reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={state.preferences.reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === 'home' && (
              <HomeView
                state={state}
                onSetName={setStudentName}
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

      {/* Clean Quiet Footer */}
      <footer className="no-print border-t border-slate-200 bg-white mt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <img
              src={APP_IMAGES.logo}
              alt="Aprendo Kids"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain shrink-0"
            />
            <p>
              <strong>Aprendo Kids – La aventura de multiplicar</strong> · Complemento digital del Mural de las tablas del 1 al 10.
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

      {/* Sound, Accessibility & PWA Install Drawer/Modal */}
      {settingsOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <h2 id="settings-modal-title" className="font-display text-xl font-bold text-slate-900">
                  Sonido y accesibilidad
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Cerrar ajustes"
                className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Sound Effects */}
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Efectos de sonido</p>
                    <p className="text-xs text-slate-500">Sonidos alegres al responder y celebrar.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={state.preferences.soundEnabled}
                  onChange={(e) => updatePreferences({ soundEnabled: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>

              {/* Spanish Narration */}
              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3">
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">Narración en español (voz femenina latina)</p>
                      <p className="text-xs text-slate-500">Lee en voz alta las multiplicaciones.</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.preferences.voiceEnabled}
                    onChange={(e) => {
                      if (!e.target.checked) stopSpeech();
                      updatePreferences({ voiceEnabled: e.target.checked });
                    }}
                    className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                </label>

                {state.preferences.voiceEnabled && (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <select
                      aria-label="Seleccionar voz en español"
                      value={state.preferences.voiceURI || getBestSpanishVoice()?.voiceURI || ''}
                      onChange={(e) => {
                        const uri = e.target.value;
                        setPreferredVoiceURI(uri || null);
                        updatePreferences({ voiceURI: uri || undefined });
                      }}
                      className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                    >
                      {availableVoices.length === 0 ? (
                        <option value="">Voz femenina latina (es-MX)</option>
                      ) : (
                        availableVoices.map((v) => (
                          <option key={v.voiceURI} value={v.voiceURI}>
                            {v.name} ({v.lang})
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        speakSpanish(
                          '¡Hola! Soy Multi. Tres por cuatro es igual a doce.',
                          true
                        )
                      }
                      className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      Probar voz
                    </button>
                  </div>
                )}
              </div>

              {/* Optional Kids Background Music */}
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Music className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Música infantil de fondo</p>
                    <p className="text-xs text-slate-500">Melodía suave y alegre opcional.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={state.preferences.musicEnabled}
                  onChange={(e) => updatePreferences({ musicEnabled: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>

              {/* Reduced Motion */}
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-violet-600 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Reducir animaciones</p>
                    <p className="text-xs text-slate-500">Desactiva confeti y transiciones móviles.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={state.preferences.reducedMotion}
                  onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
                  className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="ml-auto rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
