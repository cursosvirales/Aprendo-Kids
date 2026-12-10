import type { FactStat } from '../types';

export interface MathQuestion {
  id: string;
  a: number;
  b: number;
  answer: number;
  options: number[];
  missingPosition?: 'a' | 'b'; // used for missing-factor mode
}

export function factKey(a: number, b: number): string {
  return `${a}x${b}`;
}

export function generateSmartDistractors(a: number, b: number, count = 3): number[] {
  const correct = a * b;
  const candidates = new Set<number>();

  // Nearby multiples of a or b
  const offsets = [a, -a, b, -b, 1, -1, 2, -2, a + 1, b + 1, 10, -10];
  for (const offset of offsets) {
    const val = correct + offset;
    if (val > 0 && val <= 100 && val !== correct) {
      candidates.add(val);
    }
  }

  // Nearby products
  for (let da = -1; da <= 1; da++) {
    for (let db = -1; db <= 1; db++) {
      const na = a + da;
      const nb = b + db;
      if (na >= 1 && na <= 10 && nb >= 1 && nb <= 10) {
        const val = na * nb;
        if (val !== correct) candidates.add(val);
      }
    }
  }

  const pool = Array.from(candidates);
  shuffleInPlace(pool);

  const selected = pool.slice(0, count);
  // Safety fallback if pool is small
  let fallback = 1;
  while (selected.length < count) {
    if (fallback !== correct && !selected.includes(fallback)) {
      selected.push(fallback);
    }
    fallback += 1;
  }

  return selected;
}

export function generateFactorDistractors(correctFactor: number, count = 3): number[] {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== correctFactor);
  shuffleInPlace(pool);
  return pool.slice(0, count);
}

export function shuffleInPlace<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function shuffleCopy<T>(array: T[]): T[] {
  return shuffleInPlace([...array]);
}

/**
 * Computes weakness weight for adaptive question selection.
 * Higher weight = student needs more reinforcement on this multiplication.
 */
export function getFactDifficultyWeight(stat?: FactStat): number {
  if (!stat || stat.attempts === 0) return 2.2; // Encourage exploring unpracticed facts
  const accuracy = stat.correct / stat.attempts;
  const wrongFactor = Math.min(stat.wrong * 1.8, 9);
  const accuracyPenalty = (1 - accuracy) * 6;
  return Math.max(0.6, 1 + wrongFactor + accuracyPenalty);
}

/**
 * Generates a balanced, non-repeating sequence of multiplication questions.
 * When `adaptive` is true, heavily prioritizes facts with lower accuracy or frequent mistakes.
 */
export function generateQuestionSet(options: {
  tables: number[];
  count: number;
  factStats?: Record<string, FactStat>;
  adaptive?: boolean;
  exactSingleTableEvaluation?: boolean;
}): MathQuestion[] {
  const { tables, count, factStats = {}, adaptive = false, exactSingleTableEvaluation = false } = options;
  const activeTables = tables.length > 0 ? tables : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // For single-table 10-question evaluation, cover all 10 multipliers (1..10) in shuffled order
  if (exactSingleTableEvaluation && activeTables.length === 1 && count === 10) {
    const t = activeTables[0];
    const multipliers = shuffleCopy([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    return multipliers.map((b, idx) => createQuestion(t, b, idx));
  }

  // Build candidate pairs
  const allPairs: Array<{ a: number; b: number; weight: number }> = [];
  for (const a of activeTables) {
    for (let b = 1; b <= 10; b++) {
      const stat = factStats[factKey(a, b)];
      const weight = adaptive ? getFactDifficultyWeight(stat) : 1;
      allPairs.push({ a, b, weight });
    }
  }

  const chosen: Array<{ a: number; b: number }> = [];
  const usedKeys = new Set<string>();

  if (adaptive) {
    // Weighted sampling without replacement first
    const remaining = [...allPairs];
    while (chosen.length < count && remaining.length > 0) {
      const totalWeight = remaining.reduce((sum, item) => sum + item.weight, 0);
      let roll = Math.random() * totalWeight;
      let pickedIdx = 0;
      for (let i = 0; i < remaining.length; i++) {
        roll -= remaining[i].weight;
        if (roll <= 0) {
          pickedIdx = i;
          break;
        }
      }
      const picked = remaining.splice(pickedIdx, 1)[0];
      chosen.push({ a: picked.a, b: picked.b });
      usedKeys.add(factKey(picked.a, picked.b));
    }
  } else {
    shuffleInPlace(allPairs);
    for (const pair of allPairs) {
      if (chosen.length >= count) break;
      chosen.push({ a: pair.a, b: pair.b });
      usedKeys.add(factKey(pair.a, pair.b));
    }
  }

  // If count > available unique pairs, fill while avoiding consecutive duplicates
  while (chosen.length < count) {
    const prev = chosen[chosen.length - 1];
    const fallback = allPairs[Math.floor(Math.random() * allPairs.length)];
    if (!prev || fallback.a !== prev.a || fallback.b !== prev.b || allPairs.length === 1) {
      chosen.push({ a: fallback.a, b: fallback.b });
    }
  }

  return chosen.map((pair, idx) => createQuestion(pair.a, pair.b, idx));
}

export function createQuestion(a: number, b: number, index = 0): MathQuestion {
  const answer = a * b;
  const distractors = generateSmartDistractors(a, b, 3);
  const options = shuffleCopy([answer, ...distractors]);
  const missingPosition: 'a' | 'b' = Math.random() > 0.5 ? 'b' : 'a';
  return {
    id: `${a}x${b}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    a,
    b,
    answer,
    options,
    missingPosition,
  };
}

export function getWeakestFacts(factStats: Record<string, FactStat>, limit = 8): FactStat[] {
  return Object.values(factStats)
    .filter((f) => f.wrong > 0 && f.attempts > 0)
    .sort((x, y) => {
      const accX = x.correct / x.attempts;
      const accY = y.correct / y.attempts;
      if (accX !== accY) return accX - accY;
      return y.wrong - x.wrong;
    })
    .slice(0, limit);
}

export function formatRepeatedAddition(a: number, b: number): string {
  // Show a groups of b: e.g., 3 × 4 -> 4 + 4 + 4 = 12
  return `${Array.from({ length: a }, () => b).join(' + ')} = ${a * b}`;
}
