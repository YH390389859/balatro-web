import { describe, it, expect } from 'vitest';
import { detectBestHand } from '../game/engine/handDetect';
import type { PlayingCard } from '../game/types';

function card(suit: 'hearts' | 'diamonds' | 'clubs' | 'spades', rank: '2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K'|'A', extras?: Partial<PlayingCard>): PlayingCard {
  return {
    uid: `${rank}_${suit}`,
    suit,
    rank,
    enhancement: null,
    seal: null,
    debuffed: false,
    ...extras,
  };
}

describe('detectBestHand', () => {
  it('detects a Pair', () => {
    const hand = [
      card('hearts', 'A'),
      card('spades', 'A'),
      card('hearts', '5'),
      card('diamonds', '3'),
      card('clubs', '7'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('pair');
  });

  it('detects Two Pair', () => {
    const hand = [
      card('hearts', 'K'),
      card('spades', 'K'),
      card('hearts', '5'),
      card('diamonds', '5'),
      card('clubs', '7'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('two_pair');
  });

  it('detects Three of a Kind', () => {
    const hand = [
      card('hearts', 'Q'),
      card('spades', 'Q'),
      card('diamonds', 'Q'),
      card('hearts', '5'),
      card('clubs', '7'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('three_of_a_kind');
  });

  it('detects a Straight', () => {
    const hand = [
      card('hearts', '5'),
      card('spades', '6'),
      card('diamonds', '7'),
      card('clubs', '8'),
      card('hearts', '9'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('straight');
  });

  it('detects a Flush', () => {
    const hand = [
      card('hearts', '2'),
      card('hearts', '5'),
      card('hearts', '8'),
      card('hearts', 'J'),
      card('hearts', 'A'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('flush');
  });

  it('detects a Full House', () => {
    const hand = [
      card('hearts', 'K'),
      card('spades', 'K'),
      card('diamonds', 'K'),
      card('hearts', '9'),
      card('clubs', '9'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('full_house');
  });

  it('detects Four of a Kind', () => {
    const hand = [
      card('hearts', '7'),
      card('spades', '7'),
      card('diamonds', '7'),
      card('clubs', '7'),
      card('hearts', '2'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('four_of_a_kind');
  });

  it('detects a Straight Flush', () => {
    const hand = [
      card('spades', '5'),
      card('spades', '6'),
      card('spades', '7'),
      card('spades', '8'),
      card('spades', '9'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('straight_flush');
  });

  it('detects a Royal Flush', () => {
    const hand = [
      card('hearts', '10'),
      card('hearts', 'J'),
      card('hearts', 'Q'),
      card('hearts', 'K'),
      card('hearts', 'A'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('royal_flush');
  });

  it('detects High Card', () => {
    const hand = [
      card('hearts', '2'),
      card('spades', '5'),
      card('diamonds', '8'),
      card('clubs', 'J'),
      card('hearts', 'A'),
    ];
    const result = detectBestHand(hand);
    expect(result.type).toBe('high_card');
  });
});
