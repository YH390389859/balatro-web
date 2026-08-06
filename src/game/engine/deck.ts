import type { PlayingCard, Rank } from '../types';
import { SUITS, RANKS, RANK_VALUES } from '../types';
import type { RNGManager } from '../rng';

let cardUidCounter = 0;

export function generateCardUid(): string {
  return `card_${++cardUidCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Create a standard 52-card deck */
export function createDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        uid: generateCardUid(),
        suit,
        rank,
        enhancement: null,
        seal: null,
        debuffed: false,
      });
    }
  }
  return deck;
}

/** Get base chip value of a card rank */
export function cardChips(rank: Rank): number {
  return RANK_VALUES[rank];
}

/** Get chip value accounting for enhancements */
export function cardScoreValue(card: PlayingCard): number {
  if (card.enhancement === 'stone') return 50;
  if (card.debuffed) return 0;
  let chips = cardChips(card.rank);
  if (card.enhancement === 'bonus') chips += 30;
  return chips;
}

/** Get mult value from card enhancements */
export function cardMultValue(card: PlayingCard): number {
  if (card.debuffed) return 0;
  if (card.enhancement === 'mult') return 4;
  return 0;
}

/** Check if a card is a face card */
export function isFaceCard(card: PlayingCard): boolean {
  return ['J', 'Q', 'K'].includes(card.rank);
}

/** Check if a card is an Ace */
export function isAce(card: PlayingCard): boolean {
  return card.rank === 'A';
}

/** Draw cards from the deck */
export function drawCards(deck: PlayingCard[], count: number): { drawn: PlayingCard[]; remaining: PlayingCard[] } {
  const drawn = deck.slice(0, Math.min(count, deck.length));
  const remaining = deck.slice(Math.min(count, deck.length));
  return { drawn, remaining };
}

/** Shuffle and return a new array */
export function shuffleDeck(rng: RNGManager, deck: PlayingCard[]): PlayingCard[] {
  return rng.shuffle('deck_shuffle', deck);
}

/** Add cards to the discard pile and shuffle into deck when deck is empty */
export function reshuffleFromDiscard(
  deck: PlayingCard[],
  discardPile: PlayingCard[],
  rng: RNGManager,
): { deck: PlayingCard[]; discardPile: PlayingCard[] } {
  if (deck.length > 0) return { deck, discardPile };
  if (discardPile.length === 0) return { deck, discardPile };
  const shuffled = rng.shuffle('discard_reshuffle', [...discardPile]);
  return { deck: shuffled, discardPile: [] };
}
