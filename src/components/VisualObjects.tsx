import React from 'react';
import { getTableTheme } from '../data/tablesData';
import type { TableTheme } from '../types';
import { formatRepeatedAddition } from '../utils/mathEngine';

interface ObjectIconProps {
  type: TableTheme['objectKey'];
  className?: string;
}

export const ObjectIcon: React.FC<ObjectIconProps> = ({ type, className = 'w-6 h-6' }) => {
  switch (type) {
    case 'apple':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 9 C16 5, 20 3, 22 4" stroke="#78350F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M17 7 C21 5, 24 7, 22 10 C19 10, 17 9, 17 7 Z" fill="#16A34A" />
          <path d="M16 10 C11 8, 6 12, 6 18 C6 24, 11 29, 16 28 C21 29, 26 24, 26 18 C26 12, 21 8, 16 10 Z" fill="#E11D48" />
          <ellipse cx="11.5" cy="15.5" rx="2" ry="3.5" fill="#FDA4AF" opacity="0.65" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <polygon
            points="16,3 20,11.5 29,12.8 22.5,19 24,28 16,23.6 8,28 9.5,19 3,12.8 12,11.5"
            fill="#F97316"
            stroke="#C2410C"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon points="16,7 18.2,12 23,12.8 19.5,16.5 20.5,21.5 16,19" fill="#FDBA74" opacity="0.55" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M7 24 C14 27, 25 20, 26 8 C26 7, 24 6, 23 7 C20 15, 13 20, 7 21 C5.5 21.5, 5.5 23.5, 7 24 Z"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="7" r="1.5" fill="#78350F" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill="#22C55E" />
          <circle cx="20" cy="12" r="6" fill="#16A34A" />
          <circle cx="16" cy="18" r="6" fill="#15803D" />
          <path d="M16 22 L16 29" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <polygon points="4,16 10,10 10,22" fill="#0F766E" />
          <ellipse cx="18" cy="16" rx="10" ry="7" fill="#14B8A6" />
          <circle cx="23" cy="14" r="1.8" fill="#FFFFFF" />
          <circle cx="23.5" cy="14" r="0.9" fill="#0F172A" />
          <path d="M15 12 Q17 16 15 20" stroke="#99F6E4" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'balloon':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="13" rx="8.5" ry="10" fill="#0284C7" />
          <ellipse cx="13" cy="10" rx="2.2" ry="3.8" fill="#7DD3FC" opacity="0.7" />
          <polygon points="16,23 13.5,25.5 18.5,25.5" fill="#0369A1" />
          <path d="M16 25.5 Q18 28 15 30" stroke="#64748B" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 4 C21 9, 22 17, 20 23 L12 23 C10 17, 11 9, 16 4 Z" fill="#2563EB" />
          <polygon points="11,18 6,24 12,23" fill="#EF4444" />
          <polygon points="21,18 26,24 20,23" fill="#EF4444" />
          <circle cx="16" cy="13" r="3" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="1.4" />
          <polygon points="13,23 16,29 19,23" fill="#F59E0B" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="10" cy="12" rx="6" ry="5" fill="#8B5CF6" />
          <ellipse cx="22" cy="12" rx="6" ry="5" fill="#8B5CF6" />
          <ellipse cx="11" cy="20" rx="4.5" ry="4" fill="#A78BFA" />
          <ellipse cx="21" cy="20" rx="4.5" ry="4" fill="#A78BFA" />
          <rect x="14.5" y="9" width="3" height="15" rx="1.5" fill="#4C1D95" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="9" r="5" fill="#EC4899" />
          <circle cx="22.5" cy="14" r="5" fill="#EC4899" />
          <circle cx="20" cy="21.5" r="5" fill="#EC4899" />
          <circle cx="12" cy="21.5" r="5" fill="#EC4899" />
          <circle cx="9.5" cy="14" r="5" fill="#EC4899" />
          <circle cx="16" cy="16" r="4.5" fill="#FACC15" />
        </svg>
      );
    case 'coin':
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="11" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <circle cx="16" cy="16" r="7.5" fill="#FDE047" />
          <text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">
            10
          </text>
        </svg>
      );
  }
};

interface MultiplicationGroupsVisualizerProps {
  a: number;
  b: number;
  showResult?: boolean;
  compact?: boolean;
}

export const MultiplicationGroupsVisualizer: React.FC<MultiplicationGroupsVisualizerProps> = ({
  a,
  b,
  showResult = true,
  compact = false,
}) => {
  const theme = getTableTheme(a);
  const objectLabel = b === 1 ? theme.objectSingular : theme.objectPlural;
  const groups = Array.from({ length: a }, (_, idx) => idx);
  const items = Array.from({ length: b }, (_, idx) => idx);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>
          <strong className="text-slate-900">{a}</strong> {a === 1 ? 'grupo' : 'grupos'} de{' '}
          <strong className="text-slate-900">{b}</strong> {objectLabel}
        </span>
        <span className="font-mono text-xs sm:text-sm font-semibold text-slate-700 tabular-nums">
          {showResult ? formatRepeatedAddition(a, b) : `${Array.from({ length: a }, () => b).join(' + ')} = ?`}
        </span>
      </div>

      <div
        className={`grid gap-2.5 ${
          a <= 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : a <= 4
              ? 'grid-cols-2'
              : a <= 6
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
        }`}
      >
        {groups.map((groupIdx) => (
          <div
            key={groupIdx}
            className={`rounded-2xl border p-2.5 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5`}
            style={{
              backgroundColor: theme.lightHex,
              borderColor: theme.borderHex,
            }}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5" style={{ color: theme.textHex }}>
              <span>Grupo {groupIdx + 1}</span>
              <span className="tabular-nums">{b}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1 min-h-[36px]">
              {items.map((itemIdx) => (
                <ObjectIcon
                  key={itemIdx}
                  type={theme.objectKey}
                  className={compact || b > 7 ? 'w-5 h-5' : 'w-6 h-6'}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
