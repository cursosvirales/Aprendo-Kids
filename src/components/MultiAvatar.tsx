import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { APP_IMAGES } from '../data/tablesData';

interface MultiAvatarProps {
  accessory?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
  xl: 'w-36 h-36',
};

export const MultiAvatar: React.FC<MultiAvatarProps> = ({
  accessory = 'explorer',
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative shrink-0 rounded-3xl bg-[#FDF6EA] border-2 border-amber-200/80 shadow-sm overflow-visible select-none ${SIZE_MAP[size]} ${className}`}
    >
      <div className="w-full h-full rounded-[22px] overflow-hidden flex items-center justify-center bg-[#FDF6EA]">
        {!imgError ? (
          <img
            src={APP_IMAGES.mascot}
            alt="Multi, la mascota búho explorador de Aprendo Kids"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 120 120" className="w-full h-full p-2" aria-label="Multi">
            <circle cx="60" cy="64" r="42" fill="#2563EB" />
            <circle cx="46" cy="54" r="13" fill="#FFFFFF" />
            <circle cx="74" cy="54" r="13" fill="#FFFFFF" />
            <circle cx="47" cy="54" r="6" fill="#1E293B" />
            <circle cx="73" cy="54" r="6" fill="#1E293B" />
            <polygon points="60,60 53,70 67,70" fill="#F59E0B" />
            <rect x="28" y="76" width="64" height="14" rx="7" fill="#F97316" />
          </svg>
        )}
      </div>

      {/* Equipped accessory SVG overlay */}
      {accessory === 'crown' && (
        <svg
          viewBox="0 0 64 40"
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-[56%] drop-shadow-sm pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M8 34 L4 10 L20 22 L32 6 L44 22 L60 10 L56 34 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="24" r="4" fill="#EF4444" />
          <circle cx="18" cy="26" r="3" fill="#2563EB" />
          <circle cx="46" cy="26" r="3" fill="#16A34A" />
        </svg>
      )}

      {accessory === 'pirate' && (
        <svg
          viewBox="0 0 80 42"
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-[74%] drop-shadow-sm pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M6 34 C14 10, 66 10, 74 34 Q40 28 6 34 Z"
            fill="#1E293B"
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
          <path d="M32 22 L48 22 M40 16 L40 28" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {accessory === 'astronaut' && (
        <div
          className="absolute -inset-1 rounded-[26px] border-2 border-sky-400/80 bg-sky-300/10 pointer-events-none"
          aria-hidden="true"
        >
          <span className="absolute -top-2 -right-2 flex items-center justify-center w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-bold shadow">
            ★
          </span>
        </div>
      )}

      {accessory === 'superhero' && (
        <svg
          viewBox="0 0 80 28"
          className="absolute top-[34%] left-1/2 -translate-x-1/2 w-[66%] drop-shadow-sm pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M6 12 Q22 2 40 10 Q58 2 74 12 L70 22 Q54 26 40 18 Q26 26 10 22 Z"
            fill="#E11D48"
            fillOpacity="0.92"
          />
          <ellipse cx="26" cy="14" rx="8" ry="5" fill="#FFFFFF" />
          <ellipse cx="54" cy="14" rx="8" ry="5" fill="#FFFFFF" />
        </svg>
      )}

      {accessory === 'bowtie' && (
        <svg
          viewBox="0 0 60 30"
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[48%] drop-shadow-sm pointer-events-none"
          aria-hidden="true"
        >
          <polygon points="6,4 28,15 6,26" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
          <polygon points="54,4 32,15 54,26" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
          <circle cx="30" cy="15" r="6" fill="#FBBF24" stroke="#9F1239" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};

interface MultiGuideCardProps {
  message: string;
  subtext?: string;
  accessory?: string;
  onSpeak?: () => void;
  tone?: 'neutral' | 'success' | 'hint';
}

export const MultiGuideCard: React.FC<MultiGuideCardProps> = ({
  message,
  subtext,
  accessory = 'explorer',
  onSpeak,
  tone = 'neutral',
}) => {
  const toneClasses =
    tone === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
      : tone === 'hint'
        ? 'bg-amber-50 border-amber-200 text-amber-950'
        : 'bg-white border-slate-200 text-slate-900';

  return (
    <div className={`flex items-center gap-4 rounded-2xl border p-4 shadow-xs ${toneClasses}`}>
      <MultiAvatar accessory={accessory} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="font-display text-base sm:text-lg font-semibold leading-snug">{message}</p>
        {subtext && <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">{subtext}</p>}
      </div>
      {onSpeak && (
        <button
          type="button"
          onClick={onSpeak}
          aria-label="Escuchar mensaje de Multi"
          className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
