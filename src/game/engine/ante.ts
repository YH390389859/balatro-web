/**
 * Ante & Blind generation system.
 */
import type { BlindState, BossEffect } from '../types';
import { ANTE_BASE_SCORES, BLIND_MULTIPLIERS, BLIND_REWARDS } from '../constants';
import type { RNGManager } from '../rng';

// Boss blind definitions
const BOSS_DEFS: Array<{
  id: string;
  name: string;
  effect: BossEffect;
}> = [
  {
    id: 'the_hook', name: 'The Hook',
    effect: { description: 'Discard 2 random cards after each hand played', discardRandomAfterPlay: true },
  },
  {
    id: 'the_ox', name: 'The Ox',
    effect: { description: 'Playing your most played hand sets money to $0', setMoneyTo0: true },
  },
  {
    id: 'the_wall', name: 'The Wall',
    effect: { description: 'Very large blind', extraLargeBlind: 4 },
  },
  {
    id: 'the_wheel', name: 'The Wheel',
    effect: { description: '1 in 7 cards drawn face down', faceDownCards: true },
  },
  {
    id: 'the_arm', name: 'The Arm',
    effect: { description: 'Decrease level of played poker hand', decreaseHandLevel: true },
  },
  {
    id: 'the_fish', name: 'The Fish',
    effect: { description: 'Cards drawn face down after each hand played', faceDownCards: true },
  },
  {
    id: 'the_flint', name: 'The Flint',
    effect: { description: 'Base chips and mult are halved', extraLargeBlind: 2 },
  },
  {
    id: 'the_needle', name: 'The Needle',
    effect: { description: 'Play only 1 hand', onlyOneHand: true },
  },
  {
    id: 'the_mouth', name: 'The Mouth',
    effect: { description: 'Play only 1 hand type', noRepeatHandTypes: true },
  },
  {
    id: 'the_eye', name: 'The Eye',
    effect: { description: 'No repeat hand types', noRepeatHandTypes: true },
  },
  {
    id: 'the_plant', name: 'The Plant',
    effect: { description: 'All face cards are debuffed', debuffSuit: 'hearts' as any },
  },
  {
    id: 'the_serpent', name: 'The Serpent',
    effect: { description: 'After playing or discarding, always draw 3 cards', flipAndShuffle: true },
  },
  {
    id: 'the_pillar', name: 'The Pillar',
    effect: { description: 'Cards played this ante are debuffed', debuffAllPrevious: true },
  },
  {
    id: 'the_house', name: 'The House',
    effect: { description: 'Must play 5 cards', mustPlay5: true },
  },
  {
    id: 'the_mark', name: 'The Mark',
    effect: { description: 'All Diamond cards are debuffed', debuffSuit: 'diamonds' },
  },
  {
    id: 'the_head', name: 'The Head',
    effect: { description: 'All Heart cards are debuffed', debuffSuit: 'hearts' },
  },
  {
    id: 'the_club', name: 'The Club',
    effect: { description: 'All Spade cards are debuffed', debuffSuit: 'spades' },
  },
  {
    id: 'the_window', name: 'The Window',
    effect: { description: 'All Club cards are debuffed', debuffSuit: 'clubs' },
  },
  {
    id: 'the_tooth', name: 'The Tooth',
    effect: { description: 'Lose $1 per card played', handSizeMinus1PerHand: true },
  },
  {
    id: 'the_water', name: 'The Water',
    effect: { description: 'Start with 0 discards', noDiscards: true },
  },
];

/** Generate blinds for all 8 antes */
export function generateBlinds(rng: RNGManager): BlindState[][] {
  const blindsPerAnte: BlindState[][] = [];

  for (let ante = 1; ante <= 8; ante++) {
    const baseScore = ANTE_BASE_SCORES[ante - 1];
    const bossDef = rng.pickRandom(`boss_ante_${ante}`, BOSS_DEFS);

    const smallBlind: BlindState = {
      id: `ante${ante}_small`,
      name: `Small Blind`,
      type: 'small',
      scoreRequired: Math.floor(baseScore * BLIND_MULTIPLIERS.small),
      reward: BLIND_REWARDS.small,
    };

    const bigBlind: BlindState = {
      id: `ante${ante}_big`,
      name: `Big Blind`,
      type: 'big',
      scoreRequired: Math.floor(baseScore * BLIND_MULTIPLIERS.big),
      reward: BLIND_REWARDS.big,
    };

    const bossMultiplier = bossDef.effect.extraLargeBlind ?? BLIND_MULTIPLIERS.boss;
    const bossBlind: BlindState = {
      id: `ante${ante}_boss`,
      name: bossDef.name,
      type: 'boss',
      scoreRequired: Math.floor(baseScore * bossMultiplier),
      reward: BLIND_REWARDS.boss + ante, // higher antes give slightly more
      bossEffect: bossDef.effect,
    };

    blindsPerAnte.push([smallBlind, bigBlind, bossBlind]);
  }

  return blindsPerAnte;
}

/** Get the current blind state for a given ante and blind index */
export function getCurrentBlind(allBlinds: BlindState[][], ante: number, blindIndex: number): BlindState {
  return allBlinds[ante - 1]?.[blindIndex] ?? allBlinds[0][0];
}
