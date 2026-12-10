import React, { useEffect, useState } from 'react';
import {
  Music,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import type { AppState, UserPreferences } from '../types';
import {
  getBestSpanishVoice,
  getSpanishVoices,
  setPreferredVoiceURI,
  speakSpanish,
  stopSpeech,
} from '../utils/audio';
import { PWAInstallButton } from './PWAControls';

interface SettingsModalProps {
  open: boolean;
  state: AppState;
  profilesCount: number;
  onClose: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onOpenProfiles: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  state,
  profilesCount,
  onClose,
  onUpdatePreferences,
  onOpenProfiles,
}) => {
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!open) return;
    const syncVoices = () => setAvailableVoices(getSpanishVoices());
    syncVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return undefined;
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-5 my-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h2 id="settings-modal-title" className="font-display text-xl font-bold text-slate-900">
              Sonido y ajustes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Student Profiles Quick Entry (aligned with proyecto-aprendo) */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <Users className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  Perfiles ({state.studentName || 'Estudiante'})
                </p>
                <p className="text-xs text-slate-500">
                  {state.ageGroup} años · {profilesCount}{' '}
                  {profilesCount === 1 ? 'perfil guardado' : 'perfiles guardados'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfiles();
              }}
              className="shrink-0 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors"
            >
              Abrir
            </button>
          </div>

          {/* Sound Effects */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-900">Efectos de sonido</p>
                <p className="text-xs text-slate-500">Sonidos alegres al responder y celebrar.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={state.preferences.soundEnabled}
              onChange={(e) => onUpdatePreferences({ soundEnabled: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          {/* Spanish Narration (Latin American female voice prioritized) */}
          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Narración en español (voz femenina latina)
                  </p>
                  <p className="text-xs text-slate-500">Lee en voz alta las multiplicaciones.</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={state.preferences.voiceEnabled}
                onChange={(e) => {
                  if (!e.target.checked) stopSpeech();
                  onUpdatePreferences({ voiceEnabled: e.target.checked });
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
                    onUpdatePreferences({ voiceURI: uri || undefined });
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
              <Music className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-900">Música infantil de fondo</p>
                <p className="text-xs text-slate-500">Melodía suave y alegre opcional.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={state.preferences.musicEnabled}
              onChange={(e) => onUpdatePreferences({ musicEnabled: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          {/* Reduced Motion */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-900">Reducir animaciones</p>
                <p className="text-xs text-slate-500">Desactiva confeti y transiciones móviles.</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={state.preferences.reducedMotion}
              onChange={(e) => onUpdatePreferences({ reducedMotion: e.target.checked })}
              className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
