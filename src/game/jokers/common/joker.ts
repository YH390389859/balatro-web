/**
 * Common Jokers — ~40 definitions
 */
import type { JokerDef } from '../defs';

// ---- +Mult Jokers ----
export const JOKER: JokerDef = {
  id: 'joker', name: 'Joker', rarity: 'common', cost: 2, sellValue: 1,
  description: '+4 Mult',
  triggers: [{ event: 'onScored', effect: () => [{ kind: 'mult', amount: 4 }] }],
};

export const GREEDY_JOKER: JokerDef = {
  id: 'greedy_joker', name: 'Greedy Joker', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Played cards with Diamond suit give +3 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'diamonds',
    effect: () => [{ kind: 'mult', amount: 3 }],
  }],
};

export const LUSTY_JOKER: JokerDef = {
  id: 'lusty_joker', name: 'Lusty Joker', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Played cards with Heart suit give +3 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'hearts',
    effect: () => [{ kind: 'mult', amount: 3 }],
  }],
};

export const WRATHFUL_JOKER: JokerDef = {
  id: 'wrathful_joker', name: 'Wrathful Joker', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Played cards with Spade suit give +3 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'spades',
    effect: () => [{ kind: 'mult', amount: 3 }],
  }],
};

export const GLUTTONOUS_JOKER: JokerDef = {
  id: 'gluttonous_joker', name: 'Gluttonous Joker', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Played cards with Club suit give +3 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'clubs',
    effect: () => [{ kind: 'mult', amount: 3 }],
  }],
};

// ---- +Chips Jokers ----
export const SLY_JOKER: JokerDef = {
  id: 'sly_joker', name: 'Sly Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+50 Chips if played hand contains a Pair',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'pair',
    effect: () => [{ kind: 'chips', amount: 50 }],
  }],
};

export const WILY_JOKER: JokerDef = {
  id: 'wily_joker', name: 'Wily Joker', rarity: 'common', cost: 3, sellValue: 1,
  description: '+100 Chips if played hand contains Three of a Kind',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'three_of_a_kind',
    effect: () => [{ kind: 'chips', amount: 100 }],
  }],
};

export const CLEVER_JOKER: JokerDef = {
  id: 'clever_joker', name: 'Clever Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+150 Chips if played hand contains Two Pair',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'two_pair',
    effect: () => [{ kind: 'chips', amount: 150 }],
  }],
};

export const DEVIOUS_JOKER: JokerDef = {
  id: 'devious_joker', name: 'Devious Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+100 Chips if played hand contains a Straight',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'straight',
    effect: () => [{ kind: 'chips', amount: 100 }],
  }],
};

export const CRAFTY_JOKER: JokerDef = {
  id: 'crafty_joker', name: 'Crafty Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+80 Chips if played hand contains a Flush',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'flush',
    effect: () => [{ kind: 'chips', amount: 80 }],
  }],
};

// ---- +Mult for Hand Types ----
export const HALF_JOKER: JokerDef = {
  id: 'half_joker', name: 'Half Joker', rarity: 'common', cost: 5, sellValue: 2,
  description: '+20 Mult if played hand contains 3 or fewer cards',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.playedCards.length <= 3,
    effect: () => [{ kind: 'mult', amount: 20 }],
  }],
};

export const JIMBO: JokerDef = {
  id: 'jimbo', name: 'Joker', rarity: 'common', cost: 4, sellValue: 2,
  description: '+25 Chips',
  triggers: [{ event: 'onScored', effect: () => [{ kind: 'chips', amount: 25 }] }],
};

// ---- Odd/Even ----
export const ODD_TODD: JokerDef = {
  id: 'odd_todd', name: 'Odd Todd', rarity: 'common', cost: 3, sellValue: 1,
  description: 'Played cards with odd rank give +30 Chips when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.rank ? ['A', '3', '5', '7', '9'].includes(ctx.card.rank) : false,
    effect: () => [{ kind: 'chips', amount: 30 }],
  }],
};

export const EVEN_STEVEN: JokerDef = {
  id: 'even_steven', name: 'Even Steven', rarity: 'common', cost: 3, sellValue: 1,
  description: 'Played cards with even rank give +4 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.rank ? ['2', '4', '6', '8', '10'].includes(ctx.card.rank) : false,
    effect: () => [{ kind: 'mult', amount: 4 }],
  }],
};

// ---- Scholar (Aces) ----
export const SCHOLAR: JokerDef = {
  id: 'scholar', name: 'Scholar', rarity: 'common', cost: 5, sellValue: 2,
  description: 'Played Aces give +20 Chips and +4 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.rank === 'A' ? true : false,
    effect: () => [{ kind: 'chips', amount: 20 }, { kind: 'mult', amount: 4 }],
  }],
};

// ---- Business Card ----
export const BUSINESS_CARD: JokerDef = {
  id: 'business_card', name: 'Business Card', rarity: 'common', cost: 4, sellValue: 2,
  description: 'Played face cards have a 1 in 2 chance to give $2 when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => {
      const card = ctx.card;
      return card ? ['J', 'Q', 'K'].includes(card.rank) : false;
    },
    effect: () => {
      if (Math.random() < 0.5) {
        return [{ kind: 'money', amount: 2 }];
      }
      return [];
    },
  }],
};
