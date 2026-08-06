/**
 * Joker Registry — maps joker IDs to their definitions.
 * Add new jokers by importing them and adding to the ALL_JOKERS array.
 */
import type { JokerDef as GameJokerDef } from '../types';
import * as CommonJokers from './common/joker';
import * as MoreCommonJokers from './common/more-jokers';
import * as UncommonJokers from './uncommon/jokers';
import * as RareJokers from './rare/jokers';
import * as LegendaryJokers from './legendary/jokers';

// Re-export JokerDef type from the engine
export type { JokerDef } from './defs';

// Convert internal JokerDef to game JokerDef
function toGameDef(def: import('./defs').JokerDef): GameJokerDef {
  return {
    id: def.id,
    name: def.name,
    rarity: def.rarity,
    cost: def.cost,
    sellValue: def.sellValue,
    description: def.description,
    triggers: def.triggers.map(t => ({
      event: t.event,
      condition: t.condition,
      effect: t.effect,
    })),
    passives: def.passives,
  };
}

// All joker definition modules
const jokerModules = [CommonJokers, MoreCommonJokers, UncommonJokers, RareJokers, LegendaryJokers];

// Build registry
const allDefs: GameJokerDef[] = [];
for (const mod of jokerModules) {
  for (const def of Object.values(mod)) {
    if (typeof def === 'object' && def && 'id' in def && 'triggers' in def) {
      allDefs.push(toGameDef(def as import('./defs').JokerDef));
    }
  }
}

// Validate: no duplicate IDs
const seenIds = new Set<string>();
for (const def of allDefs) {
  if (seenIds.has(def.id)) {
    console.error(`Duplicate joker ID: ${def.id}`);
  }
  seenIds.add(def.id);
}

/** Get the full joker registry as a Map */
export function getJokerRegistry(): Map<string, GameJokerDef> {
  const map = new Map<string, GameJokerDef>();
  for (const def of allDefs) {
    map.set(def.id, def);
  }
  return map;
}

/** Get all jokers filtered by rarity */
export function getJokersByRarity(rarity: GameJokerDef['rarity']): GameJokerDef[] {
  return allDefs.filter(def => def.rarity === rarity);
}

/** Total number of jokers in registry */
export const JOKER_COUNT = allDefs.length;

export { allDefs };
