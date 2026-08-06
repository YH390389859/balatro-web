/**
 * More Common Jokers (~30 additional)
 */
import type { JokerDef } from '../defs';

// ---- +Chips Jokers ----
export const SCARY_JOKER: JokerDef = {
  id: 'scary_joker', name: 'Scary Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: 'Played face cards give +30 Chips when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['J', 'Q', 'K'].includes(ctx.card.rank) : false,
    effect: () => [{ kind: 'chips', amount: 30 }],
  }],
};

export const CRAZY_JOKER: JokerDef = {
  id: 'crazy_joker', name: 'Crazy Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+12 Mult if played hand contains a Two Pair',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'two_pair',
    effect: () => [{ kind: 'mult', amount: 12 }],
  }],
};

export const MAD_JOKER: JokerDef = {
  id: 'mad_joker', name: 'Mad Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+10 Mult if played hand contains a Full House',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'full_house',
    effect: () => [{ kind: 'mult', amount: 10 }],
  }],
};

export const DROLL_JOKER: JokerDef = {
  id: 'droll_joker', name: 'Droll Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+10 Mult if played hand contains a Flush',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'flush',
    effect: () => [{ kind: 'mult', amount: 10 }],
  }],
};

export const ZANY_JOKER: JokerDef = {
  id: 'zany_joker', name: 'Zany Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+12 Mult if played hand contains a Straight',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'straight',
    effect: () => [{ kind: 'mult', amount: 12 }],
  }],
};

// ---- Suit synergy ----
export const SINISTER_JOKER: JokerDef = {
  id: 'sinister_joker', name: 'Sinister Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+4 Mult for each Spade or Club card scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['spades', 'clubs'].includes(ctx.card.suit) : false,
    effect: () => [{ kind: 'mult', amount: 4 }],
  }],
};

export const MERRY_JOKER: JokerDef = {
  id: 'merry_joker', name: 'Merry Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+4 Mult for each Heart or Diamond card scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['hearts', 'diamonds'].includes(ctx.card.suit) : false,
    effect: () => [{ kind: 'mult', amount: 4 }],
  }],
};

// ---- Rank-specific ----
export const FIBONACCI: JokerDef = {
  id: 'fibonacci', name: 'Fibonacci', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Each played Ace, 2, 3, 5, or 8 gives +8 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['A', '2', '3', '5', '8'].includes(ctx.card.rank) : false,
    effect: () => [{ kind: 'mult', amount: 8 }],
  }],
};

export const WALKOIE: JokerDef = {
  id: 'walkoie', name: 'Walkoie', rarity: 'common', cost: 3, sellValue: 1,
  description: 'Each played 4 gives +4 Mult and +4 Chips when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.rank === '4',
    effect: () => [{ kind: 'mult', amount: 4 }, { kind: 'chips', amount: 4 }],
  }],
};

export const HACK: JokerDef = {
  id: 'hack', name: 'Hack', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Retrigger each played 2, 3, 4, or 5',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['2', '3', '4', '5'].includes(ctx.card.rank) : false,
    effect: (ctx) => {
      if (ctx.card && !ctx.retriggerChain.includes(ctx.card.uid)) {
        return [{ kind: 'retrigger', cardUid: ctx.card.uid, n: 1 }];
      }
      return [];
    },
  }],
};

// ---- Chip scaling ----
export const EGG: JokerDef = {
  id: 'egg', name: 'Egg', rarity: 'common', cost: 4, sellValue: 5,
  description: 'Gains +$1 of sell value at end of each round. Currently: $5',
  triggers: [
    {
      event: 'onRoundEnd',
      effect: () => {
        // Sell value increase handled by engine
        return [];
      },
    },
  ],
};

export const SQUARE_JOKER: JokerDef = {
  id: 'square_joker', name: 'Square Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: 'Gains +4 Chips if played hand has exactly 4 cards. Starts at +0 Chips.',
  triggers: [
    {
      event: 'onScored',
      condition: (ctx) => ctx.playedCards.length === 4,
      effect: () => [{ kind: 'chips', amount: 0 }], // counter managed by engine
    },
  ],
};

// ---- Chip/Mult boosts ----
export const MYSTIC_SUMMIT: JokerDef = {
  id: 'mystic_summit', name: 'Mystic Summit', rarity: 'common', cost: 3, sellValue: 1,
  description: '+15 Mult when 0 discards remaining',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.state.discards === 0,
    effect: () => [{ kind: 'mult', amount: 15 }],
  }],
};

export const EIGHTH_NOTE: JokerDef = {
  id: 'eighth_note', name: '8 Ball', rarity: 'common', cost: 3, sellValue: 1,
  description: '1 in 4 chance for each played 8 to create a Tarot card when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.rank === '8' && Math.random() < 0.25,
    effect: () => [{ kind: 'create_consumable', defId: 'the_fool' }],
  }],
};

export const BLUE_JOKER: JokerDef = {
  id: 'blue_joker', name: 'Blue Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+2 Chips for each remaining card in your deck',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.state.deck.length > 0,
    effect: (ctx) => [{ kind: 'chips', amount: ctx.state.deck.length * 2 }],
  }],
};

export const RED_JOKER: JokerDef = {
  id: 'red_joker', name: 'Red Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+2 Mult for each Heart or Diamond in your full deck',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => {
      const count = ctx.state.deck.filter(c => ['hearts', 'diamonds'].includes(c.suit)).length;
      return [{ kind: 'mult', amount: count * 2 }];
    },
  }],
};

// ---- Utility ----
export const GOLDEN_JOKER: JokerDef = {
  id: 'golden_joker', name: 'Golden Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: 'Earn $4 at end of each round',
  triggers: [{
    event: 'onRoundEnd',
    effect: () => [{ kind: 'money', amount: 4 }],
  }],
};

export const CEREMONIAL_DAGGER: JokerDef = {
  id: 'ceremonial_dagger', name: 'Ceremonial Dagger', rarity: 'common', cost: 5, sellValue: 3,
  description: 'When a Blind is selected, destroy the Joker to the right and add double its sell value to this Joker\'s Mult',
  triggers: [{
    event: 'onBlindSelected',
    effect: () => [],
  }],
};

export const FLASH_CARD: JokerDef = {
  id: 'flash_card', name: 'Flash Card', rarity: 'common', cost: 5, sellValue: 3,
  description: '+2 Mult per reroll in the shop. Currently: +0 Mult',
  triggers: [
    { event: 'onShopReroll', effect: () => [] },
    { event: 'onScored', effect: () => [{ kind: 'mult', amount: 0 }] },
  ],
};
