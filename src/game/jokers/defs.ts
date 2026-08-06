/**
 * Joker type definitions and hook types.
 */
import type { GameEvent, Effect, EventContext, JokerPassives } from '../types';

export interface JokerTriggerHook {
  event: GameEvent;
  condition?: (ctx: EventContext) => boolean;
  effect: (ctx: EventContext) => Effect[];
}

export interface JokerDef {
  id: string;
  name: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  cost: number;
  sellValue: number;
  description: string;
  triggers: JokerTriggerHook[];
  passives?: JokerPassives;
}
