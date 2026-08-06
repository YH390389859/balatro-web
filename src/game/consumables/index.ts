import type { ConsumableDef } from './defs';
import { PLANET_CARDS } from './planet';
import { TAROT_CARDS } from './tarot';
import { SPECTRAL_CARDS } from './spectral';

const allConsumables: ConsumableDef[] = [
  ...PLANET_CARDS,
  ...TAROT_CARDS,
  ...SPECTRAL_CARDS,
];

export function getConsumableRegistry(): Map<string, ConsumableDef> {
  const map = new Map<string, ConsumableDef>();
  for (const def of allConsumables) {
    map.set(def.id, def);
  }
  return map;
}

export function getConsumablesByType(type: ConsumableDef['type']): ConsumableDef[] {
  return allConsumables.filter(c => c.type === type);
}

export function getPlanetCards(): ConsumableDef[] {
  return PLANET_CARDS;
}

export function getTarotCards(): ConsumableDef[] {
  return TAROT_CARDS;
}

export { PLANET_CARDS, TAROT_CARDS, SPECTRAL_CARDS };
export type { ConsumableDef } from './defs';
