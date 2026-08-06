/**
 * Scoring Pipeline — the core of Balatro's gameplay.
 *
 * Order:
 * 1. Base = leveled hand type value
 * 2. Per scoring card: chips + mult from card values, enhancements, seals
 * 3. Jokers' onCardScored hooks fire per card
 * 4. Jokers' onScored hooks, left→right
 * 5. Held-in-hand effects (steel cards)
 * 6. Deferred x-mult application
 * 7. Final = chips × mult
 */
import type {
  PlayingCard, HandResult, Effect,
  EventContext, RunState, SimStep, JokerDef,
} from '../types';
import { cardScoreValue, cardMultValue } from './deck';
import { getHandLevelChips, getHandLevelMult } from '../constants';
import type { RNGManager } from '../rng';

// ---- Scoring pipeline ----

export interface ScoringResult {
  chips: number;
  mult: number;
  total: number;
  effects: Effect[];
  simSteps: SimStep[];
  destroyedCards: string[];
}

export function scoreHand(
  state: RunState,
  handResult: HandResult,
  playedCards: PlayingCard[],
  jokerDefs: Map<string, JokerDef>,
  rng: RNGManager,
): ScoringResult {
  let chips = 0;
  let mult = 0;
  const allEffects: Effect[] = [];
  const simSteps: SimStep[] = [];
  const destroyedCards: string[] = [];
  const xMultQueue: number[] = [];

  const handLevel = state.pokerHands[handResult.type]?.level ?? 1;
  const baseChips = getHandLevelChips(handResult.baseChips, handLevel);
  const baseMult = getHandLevelMult(handResult.baseMult, handLevel);

  chips += baseChips;
  mult += baseMult;

  // Build event context
  const ctx: EventContext = {
    state,
    event: 'onScored',
    handType: handResult.type,
    scoredCards: handResult.scoredCards,
    playedCards,
    hand: state.hand,
    retriggerChain: [],
    source: 'played',
  };

  // ---- Per-card scoring ----
  for (const card of handResult.scoredCards) {
    if (card.debuffed) continue;

    // Base card chips
    const cardChips = cardScoreValue(card);
    chips += cardChips;

    // Card mult from enhancements
    const cardMult = cardMultValue(card);
    mult += cardMult;

    // Glass card: ×2 mult
    if (card.enhancement === 'glass') {
      xMultQueue.push(2);
      // 1 in 4 chance to break
      const roll = rng.random('glass_break');
      if (roll < 0.25) {
        destroyedCards.push(card.uid);
        simSteps.push({ t: 'card_destroyed', cardUid: card.uid });
      }
    }

    // Lucky card: 1 in 5 for +20 mult, 1 in 15 for +$20
    if (card.enhancement === 'lucky') {
      const roll = rng.random('lucky_card');
      if (roll < 0.2) {
        mult += 20;
        allEffects.push({ kind: 'mult', amount: 20 });
      }
      if (roll < 1 / 15) {
        allEffects.push({ kind: 'money', amount: 20 });
      }
    }

    simSteps.push({
      t: 'card_scored',
      cardUid: card.uid,
      chips: cardChips,
      mult: cardMult,
    });

    // Fire onCardScored hooks for each joker
    for (const joker of state.jokers) {
      const def = jokerDefs.get(joker.defId);
      if (!def) continue;
      const cardCtx: EventContext = { ...ctx, event: 'onCardScored', card };
      for (const trigger of def.triggers) {
        if (trigger.event !== 'onCardScored') continue;
        if (trigger.condition && !trigger.condition(cardCtx)) continue;
        const effects = trigger.effect(cardCtx);
        allEffects.push(...effects);
        for (const eff of effects) {
          simSteps.push({ t: 'joker_effect', uid: joker.uid, effect: eff });
          applyEffect(eff, { chips: ref(chips), mult: ref(mult) }, xMultQueue, destroyedCards);
        }
      }
    }
  }

  // ---- Joker onScored hooks (left→right) ----
  const scoredCtx: EventContext = { ...ctx, event: 'onScored' };
  for (const joker of state.jokers) {
    const def = jokerDefs.get(joker.defId);
    if (!def) continue;
    for (const trigger of def.triggers) {
      if (trigger.event !== 'onScored') continue;
      if (trigger.condition && !trigger.condition(scoredCtx)) continue;
      const effects = trigger.effect(scoredCtx);
      allEffects.push(...effects);
      for (const eff of effects) {
        simSteps.push({ t: 'joker_effect', uid: joker.uid, effect: eff });
        applyEffect(eff, { chips: ref(chips), mult: ref(mult) }, xMultQueue, destroyedCards);
      }
    }
  }

  // ---- Held-in-hand effects ----
  for (const card of state.hand) {
    // Steel cards: ×1.5 mult while held
    if (card.enhancement === 'steel') {
      xMultQueue.push(1.5);
    }
  }

  // Gold cards: $3 at end of round (handled in round end, not here)

  // ---- Deferred x-mult application ----
  // x-mults are applied in order, each multiplying the current mult
  for (const xm of xMultQueue) {
    mult = Math.floor(mult * xm);
  }

  // Ensure minimum mult of 1
  if (mult < 1) mult = 1;

  // Final score
  const total = chips * mult;

  // Update chips/mult references
  chips = chips; // already accumulated
  const finalChips = chips;
  const finalMult = mult;

  simSteps.push({
    t: 'score_popup',
    chips: finalChips,
    mult: finalMult,
    total,
    handType: handResult.type,
  });

  return {
    chips: finalChips,
    mult: finalMult,
    total,
    effects: allEffects,
    simSteps,
    destroyedCards,
  };
}

// ---- Effect application ----

interface MutableRef { value: number }

function ref(v: number): MutableRef {
  return { value: v };
}

function applyEffect(
  eff: Effect,
  score: { chips: MutableRef; mult: MutableRef },
  xMultQueue: number[],
  destroyedCards: string[],
): void {
  switch (eff.kind) {
    case 'chips':
      score.chips.value += eff.amount;
      break;
    case 'mult':
      score.mult.value += eff.amount;
      break;
    case 'xmult':
      score.mult.value = Math.floor(score.mult.value * eff.mult);
      break;
    case 'xmult_hand':
      xMultQueue.push(eff.mult);
      break;
    case 'destroy_card':
      destroyedCards.push(eff.cardUid);
      break;
    // Other effects (money, deck mods, etc.) handled by the engine
    default:
      break;
  }
}

// ---- Post-hand engine effects ----

export function applyPostHandEffects(
  effects: Effect[],
  state: RunState,
): Partial<RunState> {
  const updates: Partial<RunState> = {};

  for (const eff of effects) {
    switch (eff.kind) {
      case 'money':
        updates.money = (state.money + eff.amount);
        break;
      case 'gain_hands':
        updates.hands = state.hands + eff.n;
        updates.handsTotal = state.handsTotal + eff.n;
        break;
      case 'gain_discards':
        updates.discards = state.discards + eff.n;
        updates.discardsTotal = state.discardsTotal + eff.n;
        break;
      case 'modify_slots':
        if (eff.joker) updates.jokerSlots = state.jokerSlots + eff.joker;
        if (eff.consumable) updates.consumableSlots = state.consumableSlots + eff.consumable;
        break;
      case 'modify_hand_size':
        updates.handSize = state.handSize + eff.n;
        break;
      case 'upgrade_hand': {
        const hands = { ...state.pokerHands };
        const current = hands[eff.type] ?? { level: 1, played: 0 };
        hands[eff.type] = { ...current, level: current.level + (eff.levels ?? 1) };
        updates.pokerHands = hands;
        break;
      }
      case 'create_consumable': {
        const newConsumable = {
          uid: `cons_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          defId: eff.defId,
          type: 'tarot' as const,
        };
        const consumables = [...state.consumables];
        const emptyIdx = consumables.findIndex(c => c === null);
        if (emptyIdx >= 0) {
          consumables[emptyIdx] = newConsumable;
        } else if (consumables.length < state.consumableSlots) {
          consumables.push(newConsumable);
        }
        updates.consumables = consumables;
        break;
      }
      case 'set_enhancement': {
        const deck = state.deck.map(c =>
          c.uid === eff.cardUid ? { ...c, enhancement: eff.value } : c,
        );
        updates.deck = deck;
        break;
      }
      case 'set_seal': {
        const deck = state.deck.map(c =>
          c.uid === eff.cardUid ? { ...c, seal: eff.value } : c,
        );
        updates.deck = deck;
        break;
      }
    }
  }

  return updates;
}
