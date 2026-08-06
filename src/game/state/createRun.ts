/**
 * Create a new run state.
 */
import type { RunState, HandType } from '../types';
import {
  STARTING_HANDS, STARTING_DISCARDS, STARTING_HAND_SIZE,
  STARTING_JOKER_SLOTS, STARTING_CONSUMABLE_SLOTS,
} from '../constants';
import { createDeck, shuffleDeck, drawCards } from '../engine/deck';
import { generateBlinds } from '../engine/ante';
import { RNGManager } from '../rng';

export function createRun(seed: string): RunState {
  const rng = new RNGManager(seed);

  // Create and shuffle deck
  let deck = createDeck();
  deck = shuffleDeck(rng, deck);

  // Draw initial hand
  const { drawn: hand, remaining } = drawCards(deck, STARTING_HAND_SIZE);
  deck = remaining;

  // Generate blinds
  const allBlinds = generateBlinds(rng);
  const ante = 1;
  const blindIndex: 0 | 1 | 2 = 0;
  const firstBlind = allBlinds[0][0];

  // Initialize poker hand levels
  const handTypes: HandType[] = [
    'high_card', 'pair', 'two_pair', 'three_of_a_kind',
    'straight', 'flush', 'full_house', 'four_of_a_kind',
    'straight_flush', 'royal_flush',
    'five_of_a_kind', 'flush_house', 'flush_five',
  ];
  const pokerHands = {} as RunState['pokerHands'];
  for (const ht of handTypes) {
    pokerHands[ht] = { level: 1, played: 0 };
  }

  const state: RunState = {
    seed,
    ante,
    round: 1,
    blindIndex,
    blinds: allBlinds[0],

    money: 0,
    hands: STARTING_HANDS,
    handsTotal: STARTING_HANDS,
    discards: STARTING_DISCARDS,
    discardsTotal: STARTING_DISCARDS,
    handSize: STARTING_HAND_SIZE,
    jokerSlots: STARTING_JOKER_SLOTS,
    consumableSlots: STARTING_CONSUMABLE_SLOTS,

    deck,
    hand,
    discardPile: [],

    jokers: [],
    consumables: [null, null],

    pokerHands,
    playedHandsThisRound: [],
    mostPlayedHand: null,

    shop: null,
    vouchers: [],

    currentScore: { chips: 0, mult: 0, total: 0, handType: null },
    requiredScore: firstBlind.scoreRequired,
    selectedCards: [],

    runStats: {
      roundsWon: 0,
      biggestHand: { type: null, score: 0 },
      cardsBought: 0,
      moneyEarned: 0,
      handsPlayed: 0,
      discardsUsed: 0,
    },

    phase: 'blind_select',
    screen: 'run',
    simSteps: [],
    message: null,
    blindDefeated: false,
  };

  return state;
}
