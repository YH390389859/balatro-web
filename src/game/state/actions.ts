/**
 * Game Action Engine — pure state transition logic.
 * Each action handler takes draft state + extras and mutates it.
 */
import type { RunState, GameAction, JokerDef } from '../types';
import { detectBestHand } from '../engine/handDetect';
import { scoreHand, applyPostHandEffects } from '../engine/scoring';
import { drawCards, reshuffleFromDiscard } from '../engine/deck';
import { generateShop } from '../engine/shop';
import { fireEvent } from '../engine/events';
import { RNGManager } from '../rng';
import {
  STARTING_HANDS, STARTING_DISCARDS, INTEREST_RATE,
  HAND_PAYOUT, CONSUMABLE_COST,
} from '../constants';

interface ActionExtras {
  jokerDefs: Map<string, JokerDef>;
  rng: RNGManager;
}

export function dispatchAction(state: RunState, action: GameAction, extras: ActionExtras): void {
  const { jokerDefs, rng } = extras;

  switch (action.type) {
    case 'SELECT_CARD': {
      const idx = state.selectedCards.indexOf(action.cardUid);
      if (idx >= 0) {
        state.selectedCards.splice(idx, 1);
      } else {
        state.selectedCards.push(action.cardUid);
      }
      break;
    }

    case 'DESELECT_ALL': {
      state.selectedCards = [];
      break;
    }

    case 'PLAY_HAND': {
      if (state.selectedCards.length === 0) return;
      if (state.hands <= 0) return;

      // Get chosen cards from hand
      const chosenUids = new Set(state.selectedCards);
      const playedCards = state.hand.filter(c => chosenUids.has(c.uid));
      const remainingHand = state.hand.filter(c => !chosenUids.has(c.uid));

      // Detect hand
      const handResult = detectBestHand(playedCards);

      // Score it
      const scoring = scoreHand(state, handResult, playedCards, jokerDefs, rng);

      // Update state
      state.currentScore = {
        chips: scoring.chips,
        mult: scoring.mult,
        total: scoring.total,
        handType: handResult.type,
      };
      state.simSteps = scoring.simSteps;
      state.hands--;

      // Move played cards to discard pile
      state.discardPile.push(...playedCards.map(c => ({ ...c, selected: false })));
      state.hand = remainingHand.map(c => ({ ...c, selected: false }));
      state.selectedCards = [];

      // Track played hand stats
      state.playedHandsThisRound.push(handResult.type);
      state.runStats.handsPlayed++;

      // Update poker hand stats
      const current = state.pokerHands[handResult.type];
      if (current) {
        current.played = (current.played ?? 0) + 1;
      }

      // Update biggest hand
      if (scoring.total > state.runStats.biggestHand.score) {
        state.runStats.biggestHand = { type: handResult.type, score: scoring.total };
      }

      // Apply post-hand effects (money, etc.)
      const updates = applyPostHandEffects(scoring.effects, state);
      Object.assign(state, updates);

      // Check if blind is defeated
      if (scoring.total >= state.requiredScore) {
        state.blindDefeated = true;
        state.simSteps.push({ t: 'blind_defeated' });
        state.money += state.blinds[state.blindIndex]?.reward ?? 0;
        state.runStats.roundsWon++;
        state.runStats.moneyEarned += state.blinds[state.blindIndex]?.reward ?? 0;

        // Interest: $1 per $5 held
        const interest = Math.min(Math.floor(state.money / INTEREST_RATE), 5);
        state.money += interest;

        // Hand payout: $1 per remaining hand
        state.money += state.hands * HAND_PAYOUT;

        // Gold cards in hand
        const goldCards = state.hand.filter(c => c.enhancement === 'gold');
        state.money += goldCards.length * 3;
      } else if (state.hands <= 0) {
        // No more hands — game over
        state.phase = 'game_over';
        state.screen = 'game_over';
        state.simSteps.push({ t: 'game_over' });
      }

      // Fire onHandPlayed event
      fireEvent('onHandPlayed', state, jokerDefs, {
        handType: handResult.type,
        scoredCards: handResult.scoredCards,
        playedCards,
      });

      // Draw new cards
      fillHand(state, rng);
      break;
    }

    case 'DISCARD_CARDS': {
      if (state.selectedCards.length === 0) return;
      if (state.discards <= 0) return;

      const chosenUids = new Set(state.selectedCards);
      const discardedCards = state.hand.filter(c => chosenUids.has(c.uid));
      const remainingHand = state.hand.filter(c => !chosenUids.has(c.uid));

      state.discardPile.push(...discardedCards);
      state.discards--;
      state.hand = remainingHand.map(c => ({ ...c, selected: false }));
      state.selectedCards = [];
      state.runStats.discardsUsed++;

      fireEvent('onDiscard', state, jokerDefs, { scoredCards: discardedCards });

      fillHand(state, rng);
      break;
    }

    case 'SORT_HAND': {
      if (action.by === 'rank') {
        const rankOrder = { A: 14, K: 13, Q: 12, J: 11, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2 };
        state.hand.sort((a, b) => rankOrder[b.rank] - rankOrder[a.rank]);
      } else {
        const suitOrder = { spades: 0, hearts: 1, clubs: 2, diamonds: 3 };
        state.hand.sort((a, b) => suitOrder[a.suit] - suitOrder[b.suit]);
      }
      break;
    }

    case 'END_ROUND': {
      if (!state.blindDefeated) return;

      state.blindDefeated = false;
      state.currentScore = { chips: 0, mult: 0, total: 0, handType: null };
      state.simSteps = [];
      state.playedHandsThisRound = [];

      // Advance to next blind
      state.blindIndex++;
      if (state.blindIndex >= 3) {
        state.blindIndex = 0;
        state.ante++;
      }

      // Reset resources
      state.hands = STARTING_HANDS;
      state.handsTotal = STARTING_HANDS;
      state.discards = STARTING_DISCARDS;
      state.discardsTotal = STARTING_DISCARDS;

      // Collect discards and reshuffle
      state.deck.push(...state.discardPile.map(c => ({ ...c, selected: false })));
      state.discardPile = [];
      state.deck = rng.shuffle('end_round_shuffle', state.deck);

      // Draw new hand
      fillHand(state, rng, true);

      // Fire round end event
      fireEvent('onRoundEnd', state, jokerDefs);

      // Go to shop or blind select
      if (state.blindIndex === 0 || state.shop === null) {
        state.shop = generateShop(state, jokerDefs, rng);
      }
      state.phase = 'shop';
      state.screen = 'shop';
      break;
    }

    case 'START_RUN': {
      // Handled at a higher level (create new state)
      break;
    }

    case 'BUY_JOKER': {
      if (!state.shop) return;
      const idx = state.shop.jokers.findIndex(j => j.uid === action.jokerUid);
      if (idx < 0) return;
      const joker = state.shop.jokers[idx];
      if (state.money < joker.sellValue * 2) return; // cost = 2x sell value

      // Count non-negative jokers
      const regularJokers = state.jokers.filter(j => !j.negative);
      if (regularJokers.length >= state.jokerSlots) return;

      state.money -= joker.sellValue * 2;
      state.jokers.push({ ...joker, uid: joker.uid });
      state.shop.jokers.splice(idx, 1);
      state.runStats.cardsBought++;
      break;
    }

    case 'BUY_CONSUMABLE': {
      if (!state.shop) return;
      const idx = state.shop.consumables.findIndex(c => c.uid === action.cardUid);
      if (idx < 0) return;
      if (state.money < CONSUMABLE_COST) return;

      const consumable = state.shop.consumables[idx];
      const emptyIdx = state.consumables.findIndex(c => c === null);
      if (emptyIdx < 0 && state.consumables.length >= state.consumableSlots) return;

      state.money -= CONSUMABLE_COST;
      if (emptyIdx >= 0) {
        state.consumables[emptyIdx] = consumable;
      } else {
        state.consumables.push(consumable);
      }
      state.shop.consumables.splice(idx, 1);
      break;
    }

    case 'REROLL_SHOP': {
      if (!state.shop) return;
      if (state.money < state.shop.rerollCost) return;

      state.money -= state.shop.rerollCost;
      state.shop = generateShop(state, jokerDefs, rng);
      state.shop.rerollCost += 5;
      fireEvent('onShopReroll', state, jokerDefs);
      break;
    }

    case 'SKIP_SHOP': {
      state.shop = null;
      fillHand(state, rng, true);
      state.phase = 'blind_select';
      state.screen = 'run';
      break;
    }

    case 'SELL_JOKER': {
      const idx = state.jokers.findIndex(j => j.uid === action.jokerUid);
      if (idx < 0) return;
      const joker = state.jokers[idx];
      state.money += joker.sellValue;
      state.jokers.splice(idx, 1);
      fireEvent('onSold', state, jokerDefs);
      break;
    }

    case 'USE_CONSUMABLE': {
      const idx = state.consumables.findIndex(c => c?.uid === action.cardUid);
      if (idx < 0) return;
      // TODO: implement consumable effects via consumable registry
      state.consumables[idx] = null;
      break;
    }

    case 'REORDER_JOKER': {
      const { fromIndex, toIndex } = action;
      if (fromIndex < 0 || fromIndex >= state.jokers.length) return;
      if (toIndex < 0 || toIndex >= state.jokers.length) return;
      const [moved] = state.jokers.splice(fromIndex, 1);
      state.jokers.splice(toIndex, 0, moved);
      break;
    }

    case 'SELECT_BLIND': {
      state.blindIndex = action.blindIndex as 0 | 1 | 2;
      state.requiredScore = state.blinds[action.blindIndex].scoreRequired;
      state.phase = 'playing';
      state.screen = 'run';
      state.shop = null;
      fireEvent('onBlindSelected', state, jokerDefs);
      fireEvent('onRoundStart', state, jokerDefs);

      // Fill hand if not already
      fillHand(state, rng, true);
      break;
    }

    case 'CONTINUE': {
      // Continue from blind select to next blind
      state.phase = 'blind_select';
      state.screen = 'run';
      break;
    }

    case 'GO_TO_TITLE': {
      state.phase = 'title';
      state.screen = 'menu';
      break;
    }

    default:
      break;
  }
}

/** Fill player's hand up to hand size */
function fillHand(state: RunState, rng: RNGManager, forceReshuffle = false): void {
  const needed = state.handSize - state.hand.length;
  if (needed <= 0) return;

  let deck = state.deck;
  let discardPile = state.discardPile;

  // Reshuffle if needed
  if (deck.length < needed || forceReshuffle) {
    const reshuffled = reshuffleFromDiscard(deck, discardPile, rng);
    deck = reshuffled.deck;
    discardPile = reshuffled.discardPile;
  }

  const { drawn, remaining } = drawCards(deck, needed);
  state.hand.push(...drawn);
  state.deck = remaining;
  state.discardPile = discardPile;
}
