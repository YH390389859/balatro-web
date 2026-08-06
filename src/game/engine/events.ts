/**
 * Event dispatch engine.
 * Collects effects from joker hooks for a given game event.
 */
import type { EventContext, Effect, JokerDef, GameEvent, RunState } from '../types';

/**
 * Fire an event across all jokers, collecting their effects.
 * Jokers fire left→right. Blueprint/Brainstorm handled by resolver.
 */
export function fireEvent(
  event: GameEvent,
  state: RunState,
  jokerDefs: Map<string, JokerDef>,
  extraContext?: Partial<EventContext>,
): Effect[] {
  const effects: Effect[] = [];
  const ctx: EventContext = {
    state,
    event,
    handType: null,
    scoredCards: [],
    playedCards: [],
    hand: state.hand,
    retriggerChain: [],
    source: 'played',
    ...extraContext,
  };

  const allJokers = resolveJokerChain(state.jokers, jokerDefs);

  for (const joker of allJokers) {
    const def = jokerDefs.get(joker.defId);
    if (!def) continue;
    // Check if joker is debuffed
    if (isJokerDebuffed(joker)) continue;

    for (const trigger of def.triggers) {
      if (trigger.event !== event) continue;
      if (trigger.condition && !trigger.condition(ctx)) continue;
      const result = trigger.effect(ctx);
      effects.push(...result);
    }
  }

  return effects;
}

/**
 * Resolve joker execution chain.
 * Handles Blueprint (copies joker to the right) and Brainstorm (copies leftmost joker).
 * Returns jokers in their effective execution order, with copies inserted.
 */
function resolveJokerChain(jokers: RunState['jokers'], _jokerDefs: Map<string, JokerDef>): RunState['jokers'] {
  const resolved: RunState['jokers'] = [];

  for (let i = 0; i < jokers.length; i++) {
    const joker = jokers[i];
    const defId = joker.defId;

    // Blueprint: copies the joker to its right
    if (defId === 'blueprint' && i < jokers.length - 1) {
      resolved.push(joker, { ...jokers[i + 1], uid: jokers[i + 1].uid + '_copy' });
      continue;
    }

    // Brainstorm: copies the leftmost joker
    if (defId === 'brainstorm' && jokers.length > 0) {
      resolved.push(joker, { ...jokers[0], uid: jokers[0].uid + '_copy' });
      continue;
    }

    resolved.push(joker);
  }

  return resolved;
}

/** Check if a joker is currently debuffed (by boss blind) */
function isJokerDebuffed(joker: RunState['jokers'][number]): boolean {
  // Boss blinds can debuff jokers — tracked via a counter
  return (joker.counters['debuffed'] ?? 0) > 0;
}
