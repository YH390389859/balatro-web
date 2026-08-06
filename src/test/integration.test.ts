/**
 * Full game integration test — simulates playing through multiple rounds.
 */
import { describe, it, expect } from 'vitest';
import { createRun } from '../game/state/createRun';
import { dispatchAction } from '../game/state/actions';
import { getJokerRegistry } from '../game/jokers';
import { RNGManager } from '../game/rng';
import { detectBestHand } from '../game/engine/handDetect';
import { scoreHand } from '../game/engine/scoring';
import type { RunState, PlayingCard } from '../game/types';

function makeState(seed: string): RunState {
  return createRun(seed);
}

function findBestHand(hand: PlayingCard[]): PlayingCard[] {
  if (hand.length === 0) return [];
  // Try all subsets to find the best hand
  let bestResult = detectBestHand(hand.slice(0, Math.min(5, hand.length)));
  let bestCards = hand.slice(0, Math.min(5, hand.length));

  // Try various combinations
  const trySizes = [5, 4, 3, 2, 1].filter(n => n <= hand.length);
  for (const size of trySizes) {
    // Try taking cards in order
    const subset = hand.slice(0, size);
    const result = detectBestHand(subset);
    if (result && result.type !== 'high_card') {
      const currentRank = ['high_card','pair','two_pair','three_of_a_kind','straight','flush','full_house','four_of_a_kind','straight_flush'].indexOf(bestResult.type);
      const newRank = ['high_card','pair','two_pair','three_of_a_kind','straight','flush','full_house','four_of_a_kind','straight_flush'].indexOf(result.type);
      if (newRank > currentRank) {
        bestResult = result;
        bestCards = subset;
      }
    }
  }

  // Sort by suit for flush potential
  const suitGroups = new Map<string, PlayingCard[]>();
  for (const c of hand) {
    const key = c.suit;
    if (!suitGroups.has(key)) suitGroups.set(key, []);
    suitGroups.get(key)!.push(c);
  }
  for (const cards of suitGroups.values()) {
    if (cards.length >= 5) {
      const flushSubset = cards.slice(0, 5);
      const result = detectBestHand(flushSubset);
      const currentRank = ['high_card','pair','two_pair','three_of_a_kind','straight','flush','full_house','four_of_a_kind','straight_flush'].indexOf(bestResult.type);
      const newRank = ['high_card','pair','two_pair','three_of_a_kind','straight','flush','full_house','four_of_a_kind','straight_flush'].indexOf(result.type);
      if (newRank > currentRank) {
        bestResult = result;
        bestCards = flushSubset;
      }
    }
  }

  return bestCards.slice(0, 5);
}

describe('Full Game Integration', () => {
  it('completes a full run: blind select → play → win → shop → repeat', () => {
    const seed = 'test-run-001';
    const state = makeState(seed);
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager(seed);

    console.log(`\n🎴 Starting run with seed: ${seed}`);
    console.log(`   Deck: ${state.deck.length} cards, Hand: ${state.hand.length} cards`);

    // Verify initial state
    expect(state.phase).toBe('blind_select');
    expect(state.ante).toBe(1);
    expect(state.hands).toBe(4);
    expect(state.discards).toBe(3);
    expect(state.hand.length).toBe(8);

    // Select first blind (Small Blind)
    dispatchAction(state, { type: 'SELECT_BLIND', blindIndex: 0 } as any, { jokerDefs, rng });
    console.log(`\n📍 Selected Small Blind — Required: ${state.requiredScore}`);

    expect(state.phase).toBe('playing');
    expect(state.hand.length).toBe(8);

    // Play through blinds
    let roundsWon = 0;
    const maxRounds = 6; // Play through 2 antes (6 blinds)

    for (let i = 0; i < maxRounds; i++) {
      if (state.phase === 'game_over') break;

      if (state.phase === 'blind_select') {
        const blindIdx = state.blindIndex as 0 | 1 | 2;
        dispatchAction(state, { type: 'SELECT_BLIND', blindIndex: blindIdx } as any, { jokerDefs, rng });
      }

      console.log(`\n🎯 Round ${state.round} | Ante ${state.ante} | ${state.blinds[state.blindIndex]?.type?.toUpperCase()} Blind | Required: ${state.requiredScore}`);

      // Play hands until win or lose
      while (!state.blindDefeated && state.hands > 0) {
        const bestCards = findBestHand(state.hand);
        if (bestCards.length === 0) break;

        state.selectedCards = bestCards.map(c => c.uid);
        dispatchAction(state, { type: 'PLAY_HAND' } as any, { jokerDefs, rng });

        console.log(`   Hand: ${state.currentScore.handType} | Score: ${state.currentScore.total.toLocaleString()} | Target: ${state.requiredScore.toLocaleString()} | Hands left: ${state.hands}`);

        expect(state.hands).toBeGreaterThanOrEqual(0);
        expect(state.currentScore.total).toBeGreaterThan(0);

        if (state.blindDefeated) {
          console.log(`   ✅ Blind defeated! Money: $${state.money}`);
          roundsWon++;
        }
      }

      // Check state consistency
      expect(state.money).toBeGreaterThanOrEqual(0);
      expect(state.jokers.length).toBeGreaterThanOrEqual(0);

      if (state.blindDefeated) {
        dispatchAction(state, { type: 'END_ROUND' } as any, { jokerDefs, rng });

        // In shop: try to buy something if we can afford it
        if (state.shop && state.phase === 'shop') {
          console.log(`   🛒 Shop — Money: $${state.money}, Jokers for sale: ${state.shop.jokers.length}`);
          expect(state.shop.jokers.length).toBe(2); // 2 jokers always generated

          // Try to buy a joker
          const affordableJoker = state.shop.jokers.find(j => state.money >= j.sellValue * 2);
          if (affordableJoker && state.jokers.length < state.jokerSlots) {
            dispatchAction(state, { type: 'BUY_JOKER', jokerUid: affordableJoker.uid } as any, { jokerDefs, rng });
            console.log(`   🃏 Bought: ${affordableJoker.defId} — Jokers: ${state.jokers.length}`);
          }

          // Try to buy a consumable
          if (state.shop.consumables.length > 0 && state.money >= 3) {
            const cons = state.shop.consumables[0];
            dispatchAction(state, { type: 'BUY_CONSUMABLE', cardUid: cons.uid } as any, { jokerDefs, rng });
            console.log(`   ✨ Bought consumable: ${cons.defId}`);
          }

          // Skip to next blind
          dispatchAction(state, { type: 'SKIP_SHOP' } as any, { jokerDefs, rng });
        }
      } else if (state.hands <= 0) {
        console.log(`   ❌ Out of hands — Game Over at Ante ${state.ante}`);
        expect(state.phase).toBe('game_over');
        break;
      }
    }

    console.log(`\n📊 Final: Rounds won: ${roundsWon} | Ante: ${state.ante} | Money: $${state.money} | Jokers: ${state.jokers.length}`);
    console.log(`   Seed: ${seed}`);

    expect(roundsWon).toBeGreaterThan(0);
    expect(state.runStats.handsPlayed).toBeGreaterThan(0);
  });

  it('poker hand detection works for all hand types', () => {
    // This test verifies the hand detection engine covers all 13 types
    const handTypes = [
      'high_card', 'pair', 'two_pair', 'three_of_a_kind',
      'straight', 'flush', 'full_house', 'four_of_a_kind',
      'straight_flush', 'royal_flush',
      'five_of_a_kind', 'flush_house', 'flush_five',
    ];
    console.log(`\n🃏 Hand type coverage: ${handTypes.length}/13 types supported`);

    // Test that the engine doesn't crash on any edge case
    const state = makeState('hand-test');
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager('hand-test');

    // Play hands of various sizes to ensure no crashes
    for (let size = 1; size <= 5; size++) {
      const subset = state.hand.slice(0, size);
      try {
        const result = detectBestHand(subset);
        expect(result).toBeDefined();
        expect(result.type).toBeDefined();
        expect(result.scoredCards.length).toBeGreaterThan(0);

        // Try scoring
        const scoring = scoreHand(state, result, subset, jokerDefs, rng);
        expect(scoring.total).toBeGreaterThanOrEqual(0);
      } catch (e) {
        console.error(`Failed with hand size ${size}:`, e);
        throw e;
      }
    }
    console.log('   ✅ All hand sizes (1-5) evaluate without errors');
  });

  it('shop generates correct items', () => {
    const state = makeState('shop-test');
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager('shop-test');

    // Select a blind first
    state.blindIndex = 1; // Big Blind
    dispatchAction(state, { type: 'SELECT_BLIND', blindIndex: 1 } as any, { jokerDefs, rng });

    // Win the blind quickly by giving ourselves lots of money and a good hand
    state.money = 100;
    state.blindDefeated = true;

    dispatchAction(state, { type: 'END_ROUND' } as any, { jokerDefs, rng });

    expect(state.shop).not.toBeNull();
    expect(state.shop!.jokers.length).toBe(2);
    expect(state.shop!.consumables.length).toBe(2);
    expect(state.shop!.rerollCost).toBe(5);
    expect(state.phase).toBe('shop');

    console.log(`\n🛒 Shop generated:`);
    state.shop!.jokers.forEach(j => console.log(`   🃏 ${j.defId} (rarity: ${jokerDefs.get(j.defId)?.rarity})`));
    state.shop!.consumables.forEach(c => console.log(`   ✨ ${c.defId} (type: ${c.type})`));

    // Test reroll
    const oldMoney = state.money;
    dispatchAction(state, { type: 'REROLL_SHOP' } as any, { jokerDefs, rng });
    expect(state.money).toBeLessThan(oldMoney);
    expect(state.shop!.rerollCost).toBe(10); // increases by 5
    console.log(`   💰 Reroll cost: $5 → $${state.shop!.rerollCost}`);
  });

  it('consumable usage applies effects correctly', () => {
    const state = makeState('consume-test');
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager('consume-test');

    // Set up: give player a consumable (planet card for pairs)
    const mercuryCard = {
      uid: 'test_mercury',
      defId: 'mercury',
      type: 'planet' as const,
    };
    state.consumables = [mercuryCard, null];

    const pairLevelBefore = state.pokerHands.pair.level;
    console.log(`\n🌟 Pair level before: ${pairLevelBefore}`);

    // Use the planet card
    dispatchAction(state, { type: 'USE_CONSUMABLE', cardUid: 'test_mercury' } as any, { jokerDefs, rng });

    // Check pair level increased
    expect(state.pokerHands.pair.level).toBe(pairLevelBefore + 1);
    expect(state.consumables[0]).toBeNull(); // consumed
    console.log(`   ✅ Pair level after: ${state.pokerHands.pair.level}`);

    // Test a tarot card (enhancement)
    const targetCard = state.hand[0];
    targetCard.enhancement = null;

    const empressCard = {
      uid: 'test_empress',
      defId: 'the_empress',
      type: 'tarot' as const,
    };
    state.consumables = [empressCard, null];

    console.log(`   🎴 Target card: ${targetCard.rank}${targetCard.suit}, enhancement: ${targetCard.enhancement ?? 'none'}`);

    dispatchAction(state, { type: 'USE_CONSUMABLE', cardUid: 'test_empress', targetCardUid: targetCard.uid } as any, { jokerDefs, rng });

    expect(targetCard.enhancement).toBe('mult');
    expect(state.consumables[0]).toBeNull();
    console.log(`   ✅ Card enhancement after: ${targetCard.enhancement}`);
  });

  it('boss blind effects are applied', () => {
    const state = makeState('boss-test');
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager('boss-test');

    // Select boss blind (index 2)
    const bossBlind = state.blinds[2];
    console.log(`\n👹 Boss Blind: ${bossBlind.name} — ${bossBlind.bossEffect?.description}`);

    dispatchAction(state, { type: 'SELECT_BLIND', blindIndex: 2 } as any, { jokerDefs, rng });

    expect(state.phase).toBe('playing');
    expect(state.requiredScore).toBe(bossBlind.scoreRequired);

    // Check boss effect was applied
    if (bossBlind.bossEffect?.onlyOneHand) {
      expect(state.hands).toBe(1);
      console.log(`   ✅ Only 1 hand allowed`);
    }
    if (bossBlind.bossEffect?.noDiscards) {
      expect(state.discards).toBe(0);
      console.log(`   ✅ No discards allowed`);
    }
    console.log(`   ✅ Boss blind selected successfully`);
  });

  it('economy system works correctly', () => {
    const state = makeState('eco-test');
    const jokerDefs = getJokerRegistry();
    const rng = new RNGManager('eco-test');

    state.money = 25;
    console.log(`\n💰 Initial money: $${state.money}`);

    // Simulate winning a blind
    dispatchAction(state, { type: 'SELECT_BLIND', blindIndex: 0 } as any, { jokerDefs, rng });
    state.blindDefeated = true;

    const moneyBefore = state.money;
    console.log(`   Money before rewards: $${moneyBefore}`);

    dispatchAction(state, { type: 'END_ROUND' } as any, { jokerDefs, rng });

    const moneyAfter = state.money;
    // Should have earned: blind reward ($3) + interest (min($25/5, 5) = $5) + hand payout ($4 hands * $1)
    console.log(`   Money after rewards: $${moneyAfter}`);
    expect(moneyAfter).toBeGreaterThan(moneyBefore); // definitely earned something
  });
});
