import { useCallback, useEffect, useState } from 'react';
import { MULTI_ACCESSORIES } from '../data/tablesData';
import type {
  ActivityRecord,
  AppState,
  GameId,
  TableStat,
  UserPreferences,
} from '../types';
import { factKey } from '../utils/mathEngine';

const STORAGE_KEY = 'aprendo_kids_multiplicar_v1';

function createInitialTableStats(): Record<number, TableStat> {
  const stats: Record<number, TableStat> = {};
  for (let t = 1; t <= 10; t++) {
    stats[t] = {
      table: t,
      studiedFacts: [],
      evaluationScores: [],
      mastered: false,
      attempts: 0,
      correct: 0,
    };
  }
  return stats;
}

export function createInitialState(): AppState {
  return {
    studentName: '',
    points: 0,
    stars: 0,
    currentStreak: 0,
    bestStreak: 0,
    tableStats: createInitialTableStats(),
    factStats: {},
    timeChallengeRecords: {
      30: { bestScore: 0, bestCorrect: 0, bestStreak: 0 },
      60: { bestScore: 0, bestCorrect: 0, bestStreak: 0 },
      120: { bestScore: 0, bestCorrect: 0, bestStreak: 0 },
    },
    gameStats: {
      balloons: { bestScore: 0, highestLevel: 0, plays: 0 },
      race: { bestScore: 0, highestLevel: 0, plays: 0 },
      memory: { bestScore: 0, highestLevel: 0, plays: 0 },
      space: { bestScore: 0, highestLevel: 0, plays: 0 },
      treasure: { bestScore: 0, highestLevel: 0, plays: 0 },
    },
    unlockedTrophies: [],
    unlockedAccessories: ['explorer'],
    equippedAccessory: 'explorer',
    practiceTimeSeconds: 0,
    activityHistory: [],
    masteredAllDate: null,
    preferences: {
      soundEnabled: true,
      voiceEnabled: true,
      musicEnabled: false,
      reducedMotion:
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    },
  };
}

function loadState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const initial = createInitialState();
    const mergedTableStats = { ...initial.tableStats };
    if (parsed.tableStats) {
      for (let t = 1; t <= 10; t++) {
        if (parsed.tableStats[t]) {
          mergedTableStats[t] = { ...mergedTableStats[t], ...parsed.tableStats[t], table: t };
        }
      }
    }
    return {
      ...initial,
      ...parsed,
      tableStats: mergedTableStats,
      timeChallengeRecords: {
        ...initial.timeChallengeRecords,
        ...(parsed.timeChallengeRecords || {}),
      },
      gameStats: {
        ...initial.gameStats,
        ...(parsed.gameStats || {}),
      },
      preferences: {
        ...initial.preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

function computeUnlockedTrophies(state: AppState): string[] {
  const trophies = new Set(state.unlockedTrophies);
  const masteredCount = Object.values(state.tableStats).filter((t) => t.mastered).length;

  if (state.stars >= 1) trophies.add('first-star');
  if (state.bestStreak >= 10) trophies.add('streak-10');
  if (masteredCount >= 1) trophies.add('first-table-master');
  if (masteredCount >= 5) trophies.add('halfway-hero');
  if (masteredCount >= 10) trophies.add('grand-master');

  const maxTimedCorrect = Math.max(
    state.timeChallengeRecords[30].bestCorrect,
    state.timeChallengeRecords[60].bestCorrect,
    state.timeChallengeRecords[120].bestCorrect
  );
  if (maxTimedCorrect >= 15) trophies.add('speed-champion');

  const allGamesPlayed = (['balloons', 'race', 'memory', 'space', 'treasure'] as GameId[]).every(
    (g) => state.gameStats[g].plays > 0
  );
  if (allGamesPlayed) trophies.add('all-games-played');

  if (state.activityHistory.some((a) => a.type === 'pythagorean')) {
    trophies.add('pythagorean-explorer');
  }

  return Array.from(trophies);
}

function computeUnlockedAccessories(state: AppState): string[] {
  const set = new Set(state.unlockedAccessories);
  for (const acc of MULTI_ACCESSORIES) {
    if (acc.autoUnlock || state.stars >= acc.costStars) {
      set.add(acc.id);
    }
  }
  return Array.from(set);
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(() => loadState());

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Apply reduced-motion class to root element
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', state.preferences.reducedMotion);
  }, [state.preferences.reducedMotion]);

  const setStudentName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, studentName: name.trim() }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const addPracticeTime = useCallback((seconds: number) => {
    if (seconds <= 0) return;
    setState((prev) => ({
      ...prev,
      practiceTimeSeconds: prev.practiceTimeSeconds + seconds,
    }));
  }, []);

  const markFactStudied = useCallback((table: number, multiplier: number) => {
    setState((prev) => {
      const current = prev.tableStats[table];
      if (!current || current.studiedFacts.includes(multiplier)) return prev;
      const studiedFacts = [...current.studiedFacts, multiplier].sort((a, b) => a - b);
      const justCompletedTable = studiedFacts.length === 10;
      const nextStars = prev.stars + (justCompletedTable ? 2 : 0);
      const nextPoints = prev.points + (justCompletedTable ? 20 : 2);
      const nextState: AppState = {
        ...prev,
        stars: nextStars,
        points: nextPoints,
        tableStats: {
          ...prev.tableStats,
          [table]: { ...current, studiedFacts },
        },
      };
      nextState.unlockedTrophies = computeUnlockedTrophies(nextState);
      nextState.unlockedAccessories = computeUnlockedAccessories(nextState);
      return nextState;
    });
  }, []);

  const recordAnswer = useCallback((a: number, b: number, isCorrect: boolean) => {
    setState((prev) => {
      const key = factKey(a, b);
      const existingFact = prev.factStats[key] || {
        a,
        b,
        attempts: 0,
        correct: 0,
        wrong: 0,
        lastSeen: Date.now(),
      };
      const updatedFact = {
        ...existingFact,
        attempts: existingFact.attempts + 1,
        correct: existingFact.correct + (isCorrect ? 1 : 0),
        wrong: existingFact.wrong + (isCorrect ? 0 : 1),
        lastSeen: Date.now(),
      };

      const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
      // 10 points per correct answer + streak bonus every 3 consecutive correct answers
      const streakBonus = isCorrect && nextStreak > 0 && nextStreak % 3 === 0 ? 5 : 0;
      const addedPoints = isCorrect ? 10 + streakBonus : 0;

      const tableStat = prev.tableStats[a];
      const updatedTableStat: TableStat = {
        ...tableStat,
        attempts: tableStat.attempts + 1,
        correct: tableStat.correct + (isCorrect ? 1 : 0),
      };

      const nextState: AppState = {
        ...prev,
        points: prev.points + addedPoints,
        currentStreak: nextStreak,
        bestStreak: nextBestStreak,
        factStats: {
          ...prev.factStats,
          [key]: updatedFact,
        },
        tableStats: {
          ...prev.tableStats,
          [a]: updatedTableStat,
        },
      };
      nextState.unlockedTrophies = computeUnlockedTrophies(nextState);
      nextState.unlockedAccessories = computeUnlockedAccessories(nextState);
      return nextState;
    });
  }, []);

  const recordActivity = useCallback(
    (
      entry: Omit<ActivityRecord, 'id' | 'date'> & {
        evaluationTable?: number;
        evaluationAccuracy?: number;
      }
    ) => {
      setState((prev) => {
        const record: ActivityRecord = {
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: new Date().toISOString(),
          type: entry.type,
          label: entry.label,
          tables: entry.tables,
          score: entry.score,
          accuracy: entry.accuracy,
          starsEarned: entry.starsEarned,
          durationSeconds: entry.durationSeconds,
        };

        const nextTableStats = { ...prev.tableStats };
        if (
          entry.type === 'evaluation' &&
          entry.evaluationTable &&
          typeof entry.evaluationAccuracy === 'number'
        ) {
          const t = entry.evaluationTable;
          const prevStat = nextTableStats[t];
          const evaluationScores = [...prevStat.evaluationScores, entry.evaluationAccuracy];
          const passingCount = evaluationScores.filter((s) => s >= 90).length;
          const mastered = prevStat.mastered || passingCount >= 2;
          nextTableStats[t] = {
            ...prevStat,
            evaluationScores,
            mastered,
          };
        }

        const masteredCount = Object.values(nextTableStats).filter((s) => s.mastered).length;
        const masteredAllDate =
          masteredCount === 10
            ? prev.masteredAllDate || new Date().toISOString()
            : prev.masteredAllDate;

        const nextState: AppState = {
          ...prev,
          stars: prev.stars + entry.starsEarned,
          practiceTimeSeconds: prev.practiceTimeSeconds + entry.durationSeconds,
          tableStats: nextTableStats,
          masteredAllDate,
          activityHistory: [record, ...prev.activityHistory].slice(0, 60),
        };
        nextState.unlockedTrophies = computeUnlockedTrophies(nextState);
        nextState.unlockedAccessories = computeUnlockedAccessories(nextState);
        return nextState;
      });
    },
    []
  );

  const recordTimeChallenge = useCallback(
    (duration: 30 | 60 | 120, score: number, correctCount: number, maxStreak: number) => {
      setState((prev) => {
        const prevRec = prev.timeChallengeRecords[duration];
        const starsEarned = correctCount >= 15 ? 4 : correctCount >= 8 ? 3 : correctCount >= 3 ? 2 : 1;
        const record: ActivityRecord = {
          id: `tc-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'time-challenge',
          label: `Contra reloj (${duration}s) · ${correctCount} aciertos`,
          tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
          score,
          accuracy: 100,
          starsEarned,
          durationSeconds: duration,
        };

        const nextState: AppState = {
          ...prev,
          stars: prev.stars + starsEarned,
          practiceTimeSeconds: prev.practiceTimeSeconds + duration,
          timeChallengeRecords: {
            ...prev.timeChallengeRecords,
            [duration]: {
              bestScore: Math.max(prevRec.bestScore, score),
              bestCorrect: Math.max(prevRec.bestCorrect, correctCount),
              bestStreak: Math.max(prevRec.bestStreak, maxStreak),
            },
          },
          activityHistory: [record, ...prev.activityHistory].slice(0, 60),
        };
        nextState.unlockedTrophies = computeUnlockedTrophies(nextState);
        nextState.unlockedAccessories = computeUnlockedAccessories(nextState);
        return nextState;
      });
    },
    []
  );

  const recordGameResult = useCallback(
    (
      gameId: GameId,
      gameTitle: string,
      score: number,
      levelReached: number,
      accuracy: number,
      starsEarned: number,
      durationSeconds: number,
      tables: number[]
    ) => {
      setState((prev) => {
        const prevGame = prev.gameStats[gameId];
        const record: ActivityRecord = {
          id: `game-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'game',
          label: `${gameTitle} · Nivel ${levelReached}`,
          tables,
          score,
          accuracy,
          starsEarned,
          durationSeconds,
        };

        const nextState: AppState = {
          ...prev,
          stars: prev.stars + starsEarned,
          practiceTimeSeconds: prev.practiceTimeSeconds + durationSeconds,
          gameStats: {
            ...prev.gameStats,
            [gameId]: {
              bestScore: Math.max(prevGame.bestScore, score),
              highestLevel: Math.max(prevGame.highestLevel, levelReached),
              plays: prevGame.plays + 1,
            },
          },
          activityHistory: [record, ...prev.activityHistory].slice(0, 60),
        };
        nextState.unlockedTrophies = computeUnlockedTrophies(nextState);
        nextState.unlockedAccessories = computeUnlockedAccessories(nextState);
        return nextState;
      });
    },
    []
  );

  const equipAccessory = useCallback((accessoryId: string) => {
    setState((prev) => {
      if (!prev.unlockedAccessories.includes(accessoryId)) return prev;
      return { ...prev, equippedAccessory: accessoryId };
    });
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      studentName: prev.studentName,
      preferences: prev.preferences,
    }));
  }, []);

  return {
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
  };
}
