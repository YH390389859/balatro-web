import type { HandType } from './types';

// ---- Hand base values [chips, mult] ----
export const HAND_BASE: Record<HandType, { chips: number; mult: number }> = {
  high_card:        { chips: 5,   mult: 1 },
  pair:             { chips: 10,  mult: 2 },
  two_pair:         { chips: 20,  mult: 2 },
  three_of_a_kind:  { chips: 30,  mult: 3 },
  straight:         { chips: 30,  mult: 4 },
  flush:            { chips: 35,  mult: 4 },
  full_house:       { chips: 40,  mult: 4 },
  four_of_a_kind:   { chips: 60,  mult: 7 },
  straight_flush:   { chips: 100, mult: 8 },
  royal_flush:      { chips: 100, mult: 8 },
  five_of_a_kind:   { chips: 120, mult: 12 },
  flush_house:      { chips: 140, mult: 14 },
  flush_five:       { chips: 160, mult: 16 },
};

// Level scaling: chips = baseChips + 30*(level-1), mult = baseMult + (level-1) for most hands
export function getHandLevelChips(baseChips: number, level: number): number {
  return baseChips + (level - 1) * (baseChips >= 100 ? 40 : 30);
}

export function getHandLevelMult(baseMult: number, level: number): number {
  return baseMult + (level - 1) * (baseMult >= 8 ? 4 : baseMult >= 4 ? 2 : 1);
}

// ---- Ante scaling ----
// Base requirement for Small Blind at each ante
export const ANTE_BASE_SCORES: number[] = [
  200,    // Ante 1 — beatable with Pair/Two Pair
  600,    // Ante 2
  1500,   // Ante 3
  3000,   // Ante 4
  5500,   // Ante 5
  10000,  // Ante 6
  18000,  // Ante 7
  32000,  // Ante 8
];

export const BLIND_MULTIPLIERS = { small: 1.0, big: 1.5, boss: 2.0 };
export const BLIND_REWARDS = { small: 3, big: 4, boss: 5 };

// ---- Economy ----
export const INTEREST_RATE = 5;    // $1 per $5 held
export const BASE_INTEREST_CAP = 5;
export const HAND_PAYOUT = 1;      // $1 per remaining hand
export const DISCARD_PAYOUT = 0;   // $0 per remaining discard (base)
export const BASE_REROLL_COST = 5;
export const CONSUMABLE_COST = 3;

// ---- Starting values ----
export const STARTING_HANDS = 4;
export const STARTING_DISCARDS = 3;
export const STARTING_HAND_SIZE = 8;
export const STARTING_JOKER_SLOTS = 5;
export const STARTING_CONSUMABLE_SLOTS = 2;

// ---- Rarity weights (shop generation) ----
export const RARITY_WEIGHTS: Record<string, number> = {
  common: 70,
  uncommon: 20,
  rare: 8,
  legendary: 2,
};

// ---- Ranks for straights ----
export const RANK_ORDER: string[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const STRAIGHT_WINDOWS: string[][] = [
  ['A', '2', '3', '4', '5'],
  ['2', '3', '4', '5', '6'],
  ['3', '4', '5', '6', '7'],
  ['4', '5', '6', '7', '8'],
  ['5', '6', '7', '8', '9'],
  ['6', '7', '8', '9', '10'],
  ['7', '8', '9', '10', 'J'],
  ['8', '9', '10', 'J', 'Q'],
  ['9', '10', 'J', 'Q', 'K'],
  ['10', 'J', 'Q', 'K', 'A'],
];

// ---- Planet card level-up amounts ----
export const PLANET_LEVEL_BOOST = 1;
