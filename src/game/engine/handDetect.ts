/**
 * Poker Hand Detection for Balatro.
 * Supports all 13 hand types including Balatro-specific ones.
 * Handles wild cards, stone cards, and modifier jokers (Four Fingers, Shortcut).
 */
import type { PlayingCard, HandType, HandResult, Suit, Rank } from '../types';
import { HAND_RANK_ORDER } from '../types';
import { HAND_BASE } from '../constants';

interface HandMods {
  fourFingers?: boolean;
  shortcut?: boolean;
}

// ---- Rank counting helpers ----

function getEffectiveRank(card: PlayingCard): Rank | null {
  if (card.enhancement === 'stone' || card.debuffed) return null;
  return card.rank;
}

type EffectiveSuit = Suit | 'wild';

function getEffectiveSuit(card: PlayingCard): EffectiveSuit | null {
  if (card.enhancement === 'stone') return null;
  if (card.enhancement === 'wild') return 'wild'; // special marker
  return card.suit;
}

function countRanks(cards: PlayingCard[]): Map<Rank, number> {
  const counts = new Map<Rank, number>();
  for (const c of cards) {
    const r = getEffectiveRank(c);
    if (r) counts.set(r, (counts.get(r) ?? 0) + 1);
  }
  return counts;
}

function countSuits(cards: PlayingCard[]): Map<EffectiveSuit, number> {
  const counts = new Map<EffectiveSuit, number>();
  let wildCount = 0;
  for (const c of cards) {
    if (c.enhancement === 'wild') {
      wildCount++;
      continue;
    }
    const s = getEffectiveSuit(c);
    if (s !== null && s !== 'wild') {
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
  }
  if (wildCount > 0) counts.set('wild', wildCount);
  return counts;
}

// ---- Straight detection ----

const RANK_INDICES: Record<string, number> = {
  'A': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6,
  '8': 7, '9': 8, '10': 9, 'J': 10, 'Q': 11, 'K': 12,
};

type StraightResult = { ranks: string[]; cards: PlayingCard[] } | null;

function detectStraight(cards: PlayingCard[], mods: HandMods): StraightResult {
  const activeCards = cards.filter(c => getEffectiveRank(c) !== null);
  const wildCards = cards.filter(c => c.enhancement === 'wild');
  const totalWilds = wildCards.length;

  // Build a set of ranks present
  const rankSet = new Set<string>();
  const cardsByRank = new Map<string, PlayingCard[]>();
  for (const c of activeCards) {
    const r = getEffectiveRank(c)!;
    rankSet.add(r);
    if (!cardsByRank.has(r)) cardsByRank.set(r, []);
    cardsByRank.get(r)!.push(c);
  }

  // Windows: ["A","2","3","4","5"] through ["10","J","Q","K","A"]
  const windows: string[][] = [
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

  const minCards = mods.fourFingers ? 4 : 5;

  for (const window of windows) {
    let missing = 0;
    const usedCards: PlayingCard[] = [];
    const usedRanks: string[] = [];

    for (const rank of window) {
      if (rankSet.has(rank)) {
        usedCards.push(cardsByRank.get(rank)![0]);
        usedRanks.push(rank);
      } else {
        missing++;
      }
    }

    // For shortcut: allow skipping one rank (extra wild needed)
    const neededWilds = mods.shortcut ? missing - 1 : missing;
    const effectiveMissing = Math.max(0, neededWilds);

    if (effectiveMissing <= totalWilds) {
      // Use wilds to fill gaps, but we need at least minCards non-wild cards
      if (usedCards.length >= minCards) {
        // Add wild cards to round out to 5
        const result = [...usedCards, ...wildCards.slice(0, effectiveMissing)];
        const resultRanks = [...usedRanks];
        // Wild cards fill the missing ranks
        let wi = 0;
        for (let i = 0; i < window.length && resultRanks.length < 5; i++) {
          if (!resultRanks.includes(window[i])) {
            resultRanks.push(window[i]);
            wi++;
          }
        }
        return { ranks: resultRanks, cards: result.slice(0, 5) };
      }
    }
  }

  return null;
}

// ---- Main detection ----

export function detectBestHand(
  selected: PlayingCard[],
  mods: HandMods = {},
): HandResult {
  if (selected.length === 0) {
    return {
      type: 'high_card',
      scoredCards: [],
      baseChips: HAND_BASE.high_card.chips,
      baseMult: HAND_BASE.high_card.mult,
    };
  }

  const cards = [...selected];
  const rankCounts = countRanks(cards);
  const suitCounts = countSuits(cards);

  // Sort rank counts by frequency desc, then by rank desc
  const sortedRankCounts = [...rankCounts.entries()]
    .sort((a, b) => b[1] - a[1] || RANK_INDICES[b[0]] - RANK_INDICES[a[0]]);

  const maxCount = sortedRankCounts.length > 0 ? sortedRankCounts[0][1] : 0;
  const secondCount = sortedRankCounts.length > 1 ? sortedRankCounts[1][1] : 0;

  // Suit analysis (ignore wilds for now, they help)
  const wildCount = suitCounts.get('wild') ?? 0;
  suitCounts.delete('wild');
  const maxSuitCount = suitCounts.size > 0 ? Math.max(...suitCounts.values()) : 0;
  const flushPossible = maxSuitCount + wildCount >= 5;
  const isFlush = flushPossible && cards.length >= 5;

  // Straight detection
  const straightResult = cards.length >= 5 ? detectStraight(cards, mods) : null;
  const isStraight = straightResult !== null;

  // Card selection helpers
  const getCardsOfRank = (rank: Rank): PlayingCard[] =>
    cards.filter(c => getEffectiveRank(c) === rank);
  const getCardsNotOfRanks = (ranks: Rank[]): PlayingCard[] =>
    cards.filter(c => {
      const r = getEffectiveRank(c);
      return r !== null && !ranks.includes(r);
    });

  // ---- Determine hand type (check from highest to lowest) ----

  // Flush Five
  if (isFlush && maxCount >= 5) {
    const cards = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 5);
    return makeResult('flush_five', cards);
  }

  // Flush House
  if (isFlush && maxCount >= 3 && secondCount >= 2) {
    const trips = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 3);
    const pair = getCardsOfRank(sortedRankCounts[1][0]).slice(0, 2);
    return makeResult('flush_house', [...trips, ...pair]);
  }

  // Five of a Kind
  if (maxCount >= 5) {
    const cards = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 5);
    return makeResult('five_of_a_kind', cards);
  }

  // Royal Flush (A-K-Q-J-10 straight flush)
  if (isFlush && isStraight && straightResult) {
    const royalRanks = ['10', 'J', 'Q', 'K', 'A'];
    const isRoyal = royalRanks.every(r => straightResult.ranks.includes(r));
    if (isRoyal) {
      return makeResult('royal_flush', straightResult.cards.slice(0, 5));
    }
  }

  // Straight Flush
  if (isFlush && isStraight && straightResult) {
    return makeResult('straight_flush', straightResult.cards.slice(0, 5));
  }

  // Four of a Kind
  if (maxCount >= 4) {
    const quads = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 4);
    const kickers = getCardsNotOfRanks([sortedRankCounts[0][0]]).slice(0, 1);
    return makeResult('four_of_a_kind', [...quads, ...kickers]);
  }

  // Full House
  if (maxCount >= 3 && secondCount >= 2) {
    const trips = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 3);
    const pair = getCardsOfRank(sortedRankCounts[1][0]).slice(0, 2);
    return makeResult('full_house', [...trips, ...pair]);
  }

  // Flush
  if (isFlush) {
    // Return the 5 highest-ranked cards that make the flush
    const flushSuit = [...suitCounts.entries()]
      .sort((a, b) => b[1] - a[1])[0][0];
    const flushCards = cards
      .filter(c => getEffectiveSuit(c) === flushSuit || c.enhancement === 'wild')
      .sort((a, b) => RANK_INDICES[b.rank] - RANK_INDICES[a.rank])
      .slice(0, 5);
    return makeResult('flush', flushCards);
  }

  // Straight
  if (isStraight && straightResult) {
    return makeResult('straight', straightResult.cards.slice(0, 5));
  }

  // Three of a Kind
  if (maxCount >= 3) {
    const trips = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 3);
    const kickers = getCardsNotOfRanks([sortedRankCounts[0][0]])
      .sort((a, b) => RANK_INDICES[b.rank] - RANK_INDICES[a.rank])
      .slice(0, 2);
    return makeResult('three_of_a_kind', [...trips, ...kickers]);
  }

  // Two Pair
  if (maxCount >= 2 && secondCount >= 2) {
    const pair1 = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 2);
    const pair2 = getCardsOfRank(sortedRankCounts[1][0]).slice(0, 2);
    const kickers = getCardsNotOfRanks([sortedRankCounts[0][0], sortedRankCounts[1][0]]).slice(0, 1);
    return makeResult('two_pair', [...pair1, ...pair2, ...kickers]);
  }

  // Pair
  if (maxCount >= 2) {
    const pair = getCardsOfRank(sortedRankCounts[0][0]).slice(0, 2);
    const kickers = getCardsNotOfRanks([sortedRankCounts[0][0]])
      .sort((a, b) => RANK_INDICES[b.rank] - RANK_INDICES[a.rank])
      .slice(0, 3);
    return makeResult('pair', [...pair, ...kickers]);
  }

  // High Card — return the highest card
  const highCards = cards
    .filter(c => getEffectiveRank(c) !== null)
    .sort((a, b) => RANK_INDICES[b.rank] - RANK_INDICES[a.rank])
    .slice(0, Math.min(5, cards.length));

  return makeResult('high_card', highCards.length > 0 ? highCards : cards.slice(0, 1));
}

function makeResult(type: HandType, scoredCards: PlayingCard[]): HandResult {
  const base = HAND_BASE[type];
  return {
    type,
    scoredCards,
    baseChips: base.chips,
    baseMult: base.mult,
  };
}

/** Get the hand type rank (for comparing two hands) */
export function handTypeRank(type: HandType): number {
  return HAND_RANK_ORDER.indexOf(type);
}
