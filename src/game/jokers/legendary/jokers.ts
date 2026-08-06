/**
 * Legendary Jokers (5 cards)
 */
import type { JokerDef } from '../defs';

export const CANIO: JokerDef = {
  id: 'canio', name: 'Canio', rarity: 'legendary', cost: 12, sellValue: 8,
  description: 'Gains ×1 Mult when a face card is destroyed. Starts at ×1 Mult.',
  triggers: [
    { event: 'onCardRemoved', effect: () => [] },
    { event: 'onScored', effect: () => [{ kind: 'xmult', mult: 1 }] },
  ],
};

export const TRIBOLET: JokerDef = {
  id: 'tribolet', name: 'Tribolet', rarity: 'legendary', cost: 12, sellValue: 8,
  description: 'Played Kings and Queens each give ×2 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['K', 'Q'].includes(ctx.card.rank) : false,
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const YORICK: JokerDef = {
  id: 'yorick', name: 'Yorick', rarity: 'legendary', cost: 12, sellValue: 8,
  description: 'Gains ×1 Mult for every 23 cards discarded. Starts at ×1 Mult.',
  triggers: [
    { event: 'onDiscard', effect: () => [] },
    { event: 'onScored', effect: () => [{ kind: 'xmult', mult: 1 }] },
  ],
};

export const CHICOT: JokerDef = {
  id: 'chicot', name: 'Chicot', rarity: 'legendary', cost: 12, sellValue: 8,
  description: 'Disables the effect of every Boss Blind',
  triggers: [{
    event: 'onBossApplied',
    effect: () => [], // Engine checks for Chicot before applying boss effect
  }],
};

export const PERKEO: JokerDef = {
  id: 'perkeo', name: 'Perkeo', rarity: 'legendary', cost: 12, sellValue: 8,
  description: 'Creates a Negative copy of 1 random consumable card in your possession at the end of the shop',
  triggers: [{
    event: 'onShopReroll',
    effect: () => [],
  }],
};
