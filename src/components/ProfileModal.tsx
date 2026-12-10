import React, { useState } from 'react';
import { Star, Trash2, UserCheck, UserPlus, Users, X } from 'lucide-react';
import type { AgeGroup, AppState } from '../types';
import { MultiAvatar } from './MultiAvatar';

interface ProfileModalProps {
  open: boolean;
  profiles: AppState[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, ageGroup: AgeGroup) => void;
  onDeleteProfile: (profileId: string) => void;
}

const AGE_GROUPS: Array<{ value: AgeGroup; label: string; hint: string }> = [
  { value: '6-7', label: '6 a 7 años', hint: 'Primeros pasos' },
  { value: '8-9', label: '8 a 9 años', hint: 'Práctica activa' },
  { value: '10-12', label: '10 a 12 años', hint: 'Retos rápidos' },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
}) => {
  const [newName, setNewName] = useState('');
  const [newAgeGroup, setNewAgeGroup] = useState<AgeGroup>('8-9');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateProfile(trimmed, newAgeGroup);
    setNewName('');
    setNewAgeGroup('8-9');
    setConfirmDeleteId(null);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 p-6 shadow-xl space-y-6 my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="profile-modal-title" className="font-display text-xl font-bold text-slate-900">
                Perfiles de estudiantes
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Cambia entre estudiantes o crea un nuevo perfil en este dispositivo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar perfiles"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Profiles List */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Perfiles guardados ({profiles.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
            {profiles.map((profile) => {
              const isActive = profile.profileId === activeProfileId;
              const masteredCount = Object.values(profile.tableStats).filter((t) => t.mastered).length;
              const isConfirming = confirmDeleteId === profile.profileId;

              return (
                <div
                  key={profile.profileId}
                  className={`rounded-2xl border p-3.5 transition-all flex flex-col justify-between gap-2.5 ${
                    isActive
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(profile.profileId);
                        setConfirmDeleteId(null);
                        onClose();
                      }}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl"
                    >
                      <MultiAvatar accessory={profile.equippedAccessory} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="font-display font-bold text-slate-900 truncate">
                            {profile.studentName || 'Nuevo estudiante'}
                          </p>
                          {isActive && (
                            <UserCheck
                              className="w-4 h-4 text-blue-600 shrink-0"
                              aria-label="Perfil activo"
                            />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 tabular-nums mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <span>{profile.ageGroup} años</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                            {profile.stars}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{masteredCount}/10 tablas</span>
                        </p>
                      </div>
                    </button>

                    {profiles.length > 1 && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(profile.profileId)}
                        aria-label={`Eliminar perfil de ${profile.studentName || 'estudiante'}`}
                        className="shrink-0 rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {isConfirming && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-200/70 text-xs">
                      <span className="font-semibold text-rose-700">¿Eliminar este perfil?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProfile(profile.profileId);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white hover:bg-rose-700"
                        >
                          Sí, eliminar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Create New Profile Form */}
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Crear nuevo perfil
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-7">
              <label
                htmlFor="new-profile-name"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Nombre o apodo
              </label>
              <input
                id="new-profile-name"
                type="text"
                maxLength={28}
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Sofía, Mateo, Campeón..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <span className="block text-xs font-bold text-slate-700 mb-1.5">Edad</span>
              <div className="grid grid-cols-3 gap-1.5">
                {AGE_GROUPS.map((group) => {
                  const selected = newAgeGroup === group.value;
                  return (
                    <button
                      key={group.value}
                      type="button"
                      onClick={() => setNewAgeGroup(group.value)}
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {group.value}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              Cada perfil guarda sus propias estrellas, medallas y diploma localmente.
            </p>
            <button
              type="submit"
              disabled={!newName.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Crear perfil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
