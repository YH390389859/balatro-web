/**
 * Shop generation system.
 */
import type { RunState, ShopState, Joker, Rarity } from '../types';
import { RARITY_WEIGHTS, BASE_REROLL_COST } from '../constants';
import type { RNGManager } from '../rng';
import type { JokerDef } from '../types';

let jokerUidCounter = 0;
function generateJokerUid(): string {
  return `joker_${++jokerUidCounter}_${Math.random().toString(36).slice(2, 8)}`;
}
function generateConsumableUid(): string {
  return `cons_${++jokerUidCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Generate a fresh shop state */
export function generateShop(
  state: RunState,
  jokerDefs: Map<string, JokerDef>,
  rng: RNGManager,
): ShopState {
  const shop: ShopState = {
    jokers: [],
    consumables: [],
    voucher: null,
    boosterPacks: [],
    rerollCost: BASE_REROLL_COST,
  };

  // 2 joker slots (can be modified by vouchers)
  const jokerSlots = 2;
  for (let i = 0; i < jokerSlots; i++) {
    const joker = generateRandomJoker(jokerDefs, rng, `shop_joker_${state.ante}_${state.round}_${i}`);
    if (joker) shop.jokers.push(joker);
  }

  // 2 consumable slots
  const consumableSlots = 2;
  for (let i = 0; i < consumableSlots; i++) {
    const tipo = rng.weightedPick(`shop_cons_type_${state.ante}_${i}`, ['tarot', 'planet'], [60, 40]) as 'tarot' | 'planet';
    shop.consumables.push({
      uid: generateConsumableUid(),
      defId: tipo === 'tarot' ? 'the_fool' : 'mercury', // placeholder — real defs assigned later
      type: tipo,
    });
  }

  return shop;
}

/** Generate a random joker based on rarity weights */
function generateRandomJoker(
  jokerDefs: Map<string, JokerDef>,
  rng: RNGManager,
  namespace: string,
): Joker | null {
  const allJokers = [...jokerDefs.values()];
  if (allJokers.length === 0) return null;

  // Pick rarity first
  const rarities: Rarity[] = ['common', 'uncommon', 'rare', 'legendary'];
  const weights = rarities.map(r => RARITY_WEIGHTS[r]);
  const rarity = rng.weightedPick(namespace + '_rarity', rarities, weights);

  const candidates = allJokers.filter(j => j.rarity === rarity);
  if (candidates.length === 0) {
    // Fall back to common
    const commons = allJokers.filter(j => j.rarity === 'common');
    if (commons.length === 0) return null;
    const def = rng.pickRandom(namespace + '_fallback', commons);
    return createJokerInstance(def);
  }

  const def = rng.pickRandom(namespace, candidates);
  return createJokerInstance(def);
}

function createJokerInstance(def: JokerDef): Joker {
  return {
    uid: generateJokerUid(),
    defId: def.id,
    edition: 'none',
    counters: {},
    sellValue: def.sellValue,
  };
}
