/**
 * Seeded PRNG for deterministic runs.
 * Uses mulberry32 algorithm with FNV-1a string hash for seed → number conversion.
 */

// FNV-1a hash: string → 32-bit number
function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Mulberry32 PRNG
function mulberry32(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Create a seeded RNG
export function createRNG(seed: string): () => number {
  return mulberry32(hashString(seed));
}

// Namespace RNG: deterministic per-context randomness
export class RNGManager {
  private baseRNG: () => number;
  private namespaces: Map<string, () => number> = new Map();

  constructor(seed: string) {
    this.baseRNG = createRNG(seed);
  }

  /** Get a namespaced RNG (same seed + same namespace = same sequence) */
  rng(namespace: string): () => number {
    if (!this.namespaces.has(namespace)) {
      // Use base RNG to generate a sub-seed for this namespace
      const subSeed = Math.floor(this.baseRNG() * 4294967296);
      this.namespaces.set(namespace, mulberry32(subSeed));
    }
    return this.namespaces.get(namespace)!;
  }

  /** Random integer in [min, max] inclusive */
  randomInt(namespace: string, min: number, max: number): number {
    const r = this.rng(namespace)();
    return min + Math.floor(r * (max - min + 1));
  }

  /** Random float in [0, 1) */
  random(namespace: string): number {
    return this.rng(namespace)();
  }

  /** Shuffle array (Fisher-Yates) using given RNG */
  shuffle<T>(namespace: string, arr: T[]): T[] {
    const result = [...arr];
    const rng = this.rng(namespace);
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  /** Pick random element */
  pickRandom<T>(namespace: string, arr: T[]): T {
    const idx = this.randomInt(namespace, 0, arr.length - 1);
    return arr[idx];
  }

  /** Weighted random pick */
  weightedPick<T>(namespace: string, items: T[], weights: number[]): T {
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let r = this.random(namespace) * totalWeight;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }
}
