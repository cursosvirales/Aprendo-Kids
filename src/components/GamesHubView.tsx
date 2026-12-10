import React, { useState } from 'react';
import { ArrowRight, Trophy } from 'lucide-react';
import { APP_IMAGES, TABLE_THEMES } from '../data/tablesData';
import type { AppState, GameId } from '../types';
import { BalloonPopGame } from './games/BalloonPopGame';
import { MathMemoryGame } from './games/MathMemoryGame';
import { MathRaceGame } from './games/MathRaceGame';
import { MathTreasureGame } from './games/MathTreasureGame';
import { SpaceAdventureGame } from './games/SpaceAdventureGame';

interface GamesHubViewProps {
  state: AppState;
  onRecordGameResult: (
    gameId: GameId,
    gameTitle: string,
    score: number,
    levelReached: number,
    accuracy: number,
    starsEarned: number,
    durationSeconds: number,
    tables: number[]
  ) => void;
}

const GAMES: Array<{
  id: GameId;
  title: string;
  desc: string;
  accent: string;
  image?: string;
}> = [
  {
    id: 'balloons',
    title: 'Explota los globos',
    desc: 'Encuentra y explota el globo con el resultado correcto antes de perder tus vidas.',
    accent: '#0284C7',
  },
  {
    id: 'race',
    title: 'Carrera de multiplicaciones',
    desc: 'Acelera tu auto con cada respuesta correcta y cruza la meta en 3 pistas.',
    accent: '#E11D48',
  },
  {
    id: 'memory',
    title: 'Memoria matemática',
    desc: 'Encuentra las parejas que unen cada multiplicación con su resultado exacto.',
    accent: '#7C3AED',
  },
  {
    id: 'space',
    title: 'Aventura espacial',
    desc: 'Carga tu nave y desbloquea los 5 planetas de la galaxia multiplicando.',
    accent: '#4F46E5',
    image: APP_IMAGES.gameSpace,
  },
  {
    id: 'treasure',
    title: 'El tesoro matemático',
    desc: 'Consigue llaves doradas respondiendo operaciones y abre cofres con recompensas.',
    accent: '#B45309',
    image: APP_IMAGES.gameTreasure,
  },
];

const GameIllustration: React.FC<{ gameId: GameId; image?: string; title: string }> = ({
  gameId,
  image,
  title,
}) => {
  const [err, setErr] = useState(false);

  if (image && !err) {
    return (
      <img
        src={image}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setErr(true)}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
    );
  }

  if (gameId === 'balloons') {
    return (
      <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill="url(#skyG)" />
        <circle cx="60" cy="40" r="24" fill="#FFFFFF" opacity="0.7" />
        <circle cx="85" cy="44" r="20" fill="#FFFFFF" opacity="0.7" />
        <ellipse cx="95" cy="84" rx="28" ry="34" fill="#EF4444" />
        <text x="95" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700">12</text>
        <ellipse cx="165" cy="68" rx="31" ry="38" fill="#F59E0B" />
        <text x="165" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="700">24</text>
        <ellipse cx="235" cy="90" rx="27" ry="33" fill="#10B981" />
        <text x="235" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700">18</text>
        <path d="M95 118 Q98 145 92 165 M165 106 Q160 135 168 165 M235 123 Q240 145 232 165" stroke="#64748B" strokeWidth="2" fill="none" />
      </svg>
    );
  }

  if (gameId === 'race') {
    return (
      <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
        <rect width="320" height="180" fill="#DCFCE7" />
        <path d="M0 95 Q160 75 320 100 L320 160 Q160 135 0 155 Z" fill="#334155" />
        <path d="M10 125 Q160 105 310 130" stroke="#FDE047" strokeWidth="4" strokeDasharray="14 12" fill="none" />
        <g transform="translate(88, 92)">
          <rect x="0" y="14" width="76" height="22" rx="9" fill="#EF4444" />
          <path d="M18 14 L28 2 L54 2 L62 14 Z" fill="#FCA5A5" />
          <circle cx="18" cy="36" r="9" fill="#0F172A" />
          <circle cx="58" cy="36" r="9" fill="#0F172A" />
        </g>
        <g transform="translate(215, 68)">
          <rect x="0" y="14" width="60" height="18" rx="8" fill="#2563EB" />
          <circle cx="15" cy="32" r="7" fill="#0F172A" />
          <circle cx="46" cy="32" r="7" fill="#0F172A" />
        </g>
      </svg>
    );
  }

  // Memory cards banner
  return (
    <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
      <rect width="320" height="180" fill="#EDE9FE" />
      <rect x="34" y="34" width="76" height="106" rx="14" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
      <text x="72" y="96" textAnchor="middle" fill="#5B21B6" fontSize="22" fontWeight="700">4 × 7</text>
      <rect x="122" y="26" width="76" height="106" rx="14" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
      <text x="160" y="88" textAnchor="middle" fill="#92400E" fontSize="28" fontWeight="700">28</text>
      <rect x="210" y="42" width="76" height="106" rx="14" fill="#7C3AED" />
      <text x="248" y="106" textAnchor="middle" fill="#DDD6FE" fontSize="34" fontWeight="700">?</text>
    </svg>
  );
};

export const GamesHubView: React.FC<GamesHubViewProps> = ({ state, onRecordGameResult }) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [selectedTables, setSelectedTables] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  const toggleTable = (t: number) => {
    setSelectedTables((prev) =>
      prev.includes(t)
        ? prev.length === 1
          ? prev
          : prev.filter((x) => x !== t)
        : [...prev, t].sort((a, b) => a - b)
    );
  };

  if (activeGame === 'balloons') {
    return (
      <BalloonPopGame
        state={state}
        tables={selectedTables}
        onExit={() => setActiveGame(null)}
        onFinish={(score, lvl, acc, stars, dur) =>
          onRecordGameResult('balloons', 'Explota los globos', score, lvl, acc, stars, dur, selectedTables)
        }
      />
    );
  }
  if (activeGame === 'race') {
    return (
      <MathRaceGame
        state={state}
        tables={selectedTables}
        onExit={() => setActiveGame(null)}
        onFinish={(score, lvl, acc, stars, dur) =>
          onRecordGameResult('race', 'Carrera de multiplicaciones', score, lvl, acc, stars, dur, selectedTables)
        }
      />
    );
  }
  if (activeGame === 'memory') {
    return (
      <MathMemoryGame
        state={state}
        tables={selectedTables}
        onExit={() => setActiveGame(null)}
        onFinish={(score, lvl, acc, stars, dur) =>
          onRecordGameResult('memory', 'Memoria matemática', score, lvl, acc, stars, dur, selectedTables)
        }
      />
    );
  }
  if (activeGame === 'space') {
    return (
      <SpaceAdventureGame
        state={state}
        tables={selectedTables}
        onExit={() => setActiveGame(null)}
        onFinish={(score, lvl, acc, stars, dur) =>
          onRecordGameResult('space', 'Aventura espacial', score, lvl, acc, stars, dur, selectedTables)
        }
      />
    );
  }
  if (activeGame === 'treasure') {
    return (
      <MathTreasureGame
        state={state}
        tables={selectedTables}
        onExit={() => setActiveGame(null)}
        onFinish={(score, lvl, acc, stars, dur) =>
          onRecordGameResult('treasure', 'El tesoro matemático', score, lvl, acc, stars, dur, selectedTables)
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">Juegos educativos</h1>
        <p className="mt-1 text-slate-600">
          Elige las tablas con las que quieres jugar y diviértete en los cinco minijuegos educativos de Aprendo Kids.
        </p>
      </div>

      {/* Filter tables for minigames */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-slate-700 mr-1">Tablas activas:</span>
          {TABLE_THEMES.map((t) => {
            const active = selectedTables.includes(t.table);
            return (
              <button
                key={t.table}
                type="button"
                onClick={() => toggleTable(t.table)}
                className={`w-9 h-9 rounded-xl font-display font-bold text-sm transition-all tabular-nums ${
                  active ? 'text-white shadow-xs' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
                style={active ? { backgroundColor: t.hex } : undefined}
              >
                {t.table}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setSelectedTables([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])}
          className="text-xs font-bold text-blue-700 hover:underline whitespace-nowrap"
        >
          Usar todas (1–10)
        </button>
      </div>

      {/* 5 Minigames Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {GAMES.map((game) => {
          const stats = state.gameStats[game.id];
          return (
            <div
              key={game.id}
              className="group rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <GameIllustration gameId={game.id} image={game.image} title={game.title} />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{game.title}</h2>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{game.desc}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      Mejor: {stats.bestScore} pts
                    </span>
                    <span>Nivel máx.: {stats.highestLevel || '—'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveGame(game.id)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: game.accent }}
                  >
                    Jugar ahora
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
