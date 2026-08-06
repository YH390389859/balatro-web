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
import { getConsumableRegistry } from '../consumables';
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
        state.runStats.roundsWon++;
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

      // Give blind reward (if not already given by PLAY_HAND)
      const blind = state.blinds[state.blindIndex];
      state.money += blind?.reward ?? 0;
      state.runStats.moneyEarned += blind?.reward ?? 0;

      // Interest: $1 per $5 held, capped at $5
      const interest = Math.min(Math.floor(state.money / INTEREST_RATE), 5);
      state.money += interest;

      // Hand payout: $1 per remaining hand
      state.money += state.hands * HAND_PAYOUT;

      // Gold cards in hand
      const goldCards = state.hand.filter(c => c.enhancement === 'gold');
      state.money += goldCards.length * 3;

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
      const consumable = state.consumables[idx];
      if (!consumable) return;

      const consReg = getConsumableRegistry();
      const def = consReg.get(consumable.defId);
      if (!def) {
        state.consumables[idx] = null;
        return;
      }

      // Apply consumable effects
      const effects = def.use(action.targetCardUid);
      for (const eff of effects) {
        switch (eff.kind) {
          case 'upgrade_hand': {
            const key = eff.type;
            const current = state.pokerHands[key];
            if (current) {
              current.level += (eff.levels ?? 1);
            }
            break;
          }
          case 'set_enhancement': {
            const deckCards = [...state.deck, ...state.hand];
            const target = deckCards.find(c => c.uid === eff.cardUid);
            if (target) {
              target.enhancement = eff.value;
            }
            break;
          }
          case 'set_seal': {
            const deckCards = [...state.deck, ...state.hand];
            const target = deckCards.find(c => c.uid === eff.cardUid);
            if (target) {
              target.seal = eff.value;
            }
            break;
          }
          case 'money': {
            if (eff.amount === -Infinity) {
              state.money = 0;
            } else if (consumable.defId === 'the_hermit') {
              state.money = Math.min(state.money * 2, 20);
            } else if (consumable.defId === 'temperance') {
              const totalSell = state.jokers.reduce((sum, j) => sum + j.sellValue, 0);
              state.money = Math.min(state.money + totalSell, 50);
            } else {
              state.money += eff.amount;
            }
            break;
          }
          case 'create_consumable': {
            // Create a random consumable
            const consRegCreate = getConsumableRegistry();
            const allConsumables = [...consRegCreate.values()].filter(c => c.type === 'tarot' || c.type === 'planet');
            if (allConsumables.length > 0) {
              const randomDef = allConsumables[Math.floor(Math.random() * allConsumables.length)];
              const newCons = {
                uid: `cons_gen_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                defId: randomDef.id,
                type: randomDef.type,
              };
              const emptyIdx = state.consumables.findIndex(c => c === null);
              if (emptyIdx >= 0) {
                state.consumables[emptyIdx] = newCons;
              } else if (state.consumables.length < state.consumableSlots) {
                state.consumables.push(newCons);
              }
            }
            break;
          }
          case 'create_joker': {
            const emptySlot = state.jokerSlots - state.jokers.filter(j => !j.negative).length;
            if (emptySlot > 0) {
              // Create a random joker
              const jokerReg = [...jokerDefs.values()];
              if (jokerReg.length > 0) {
                const rarities: Array<'common' | 'uncommon' | 'rare' | 'legendary'> = ['common', 'uncommon', 'rare', 'legendary'];
                const weights = [70, 20, 8, 2];
                const totalW = weights.reduce((a, b) => a + b, 0);
                let r = Math.random() * totalW;
                let pickedRarity = 'common';
                for (let i = 0; i < rarities.length; i++) {
                  r -= weights[i];
                  if (r <= 0) { pickedRarity = rarities[i]; break; }
                }
                const candidates = jokerReg.filter(j => j.rarity === pickedRarity);
                const def = candidates.length > 0 ? candidates[Math.floor(Math.random() * candidates.length)] : jokerReg[0];
                state.jokers.push({
                  uid: `joker_gen_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  defId: def.id,
                  edition: 'none',
                  counters: {},
                  sellValue: def.sellValue,
                });
              }
            }
            break;
          }
          case 'destroy_card': {
            const handIdx = state.hand.findIndex(c => c.uid === eff.cardUid);
            if (handIdx >= 0) {
              state.hand.splice(handIdx, 1);
            }
            break;
          }
          case 'modify_hand_size': {
            state.handSize += eff.n;
            if (state.handSize < 1) state.handSize = 1;
            break;
          }
          case 'modify_slots': {
            if (eff.joker) state.jokerSlots += eff.joker;
            if (eff.consumable) state.consumableSlots += eff.consumable;
            break;
          }
          case 'gain_hands': {
            state.hands += eff.n;
            break;
          }
          case 'gain_discards': {
            state.discards += eff.n;
            break;
          }
        }
      }

      // Remove the used consumable
      state.consumables[idx] = null;

      // Fire event for tarot/planet/spectral used
      fireEvent('onConsumableUsed', state, jokerDefs);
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
      const blind = state.blinds[action.blindIndex];
      state.requiredScore = blind.scoreRequired;
      state.phase = 'playing';
      state.screen = 'run';
      state.shop = null;

      // Apply boss blind effects
      const bossEffect = blind.bossEffect;
      state.handsTotal = STARTING_HANDS;
      state.discardsTotal = STARTING_DISCARDS;

      if (bossEffect) {
        // Check if player has Chicot (legendary joker that disables boss effects)
        const hasChicot = state.jokers.some(j => j.defId === 'chicot');
        if (!hasChicot) {
          if (bossEffect.onlyOneHand) {
            state.hands = 1;
            state.handsTotal = 1;
          }
          if (bossEffect.noDiscards) {
            state.discards = 0;
            state.discardsTotal = 0;
          }
          // Apply suit debuff to deck
          if (bossEffect.debuffSuit) {
            const debuffSuit = bossEffect.debuffSuit;
            for (const card of state.deck) {
              if (card.suit === debuffSuit) card.debuffed = true;
            }
            for (const card of state.hand) {
              if (card.suit === debuffSuit) card.debuffed = true;
            }
          }
        }
      }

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
