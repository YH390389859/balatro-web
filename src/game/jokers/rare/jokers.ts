/**
 * Rare Jokers (~15)
 */
import type { JokerDef } from '../defs';

export const BARON: JokerDef = {
  id: 'baron', name: 'Baron', rarity: 'rare', cost: 8, sellValue: 5,
  description: 'Each King held in hand gives ×1.5 Mult',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.state.hand.some(c => c.rank === 'K'),
    effect: (ctx) => {
      const kings = ctx.state.hand.filter(c => c.rank === 'K');
      if (kings.length === 0) return [];
      return [{ kind: 'xmult', mult: Math.pow(1.5, kings.length) }];
    },
  }],
};

export const DNA: JokerDef = {
  id: 'dna', name: 'DNA', rarity: 'rare', cost: 8, sellValue: 5,
  description: 'If first hand has only 1 card, add a permanent copy to deck and draw to hand size',
  triggers: [{
    event: 'onHandPlayed',
    condition: (ctx) => ctx.playedCards.length === 1,
    effect: (ctx) => {
      if (ctx.playedCards.length !== 1) return [];
      const card = ctx.playedCards[0];
      return [{ kind: 'add_card_to_deck', card: { suit: card.suit, rank: card.rank, enhancement: null, seal: null, debuffed: false } }];
    },
  }],
};

export const BASEBALL_CARD: JokerDef = {
  id: 'baseball_card', name: 'Baseball Card', rarity: 'rare', cost: 8, sellValue: 5,
  description: 'Uncommon Jokers each give ×1.5 Mult',
  triggers: [{
    event: 'onScored',
    effect: () => [],
    // Complex — needs access to joker registry. Simplified for now.
    // condition checks rarity in engine
  }],
};

export const DRIVERS_LICENSE: JokerDef = {
  id: 'drivers_license', name: "Driver's License", rarity: 'rare', cost: 8, sellValue: 5,
  description: '×3 Mult if you have at least 16 enhanced cards in your deck',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => {
      const enhanced = ctx.state.deck.filter(c => c.enhancement !== null).length;
      return enhanced >= 16;
    },
    effect: () => [{ kind: 'xmult', mult: 3 }],
  }],
};

export const BURNT_JOKER: JokerDef = {
  id: 'burnt_joker', name: 'Burnt Joker', rarity: 'rare', cost: 8, sellValue: 5,
  description: 'Upgrade the level of the first discarded hand each round',
  triggers: [{
    event: 'onDiscard',
    effect: () => [],
    // Engine tracks first discard per round
  }],
};

export const ACROBAT: JokerDef = {
  id: 'acrobat', name: 'Acrobat', rarity: 'rare', cost: 8, sellValue: 5,
  description: '+100 Chips and +20 Mult when 0 discards remaining',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.state.discards === 0,
    effect: () => [{ kind: 'chips', amount: 100 }, { kind: 'mult', amount: 20 }],
  }],
};

export const BOOTSTRAPS: JokerDef = {
  id: 'bootstraps', name: 'Bootstraps', rarity: 'rare', cost: 8, sellValue: 5,
  description: '+2 Mult for each $5 you have. Currently: +0 Mult.',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => {
      const mult = Math.floor(ctx.state.money / 5) * 2;
      return [{ kind: 'mult', amount: mult }];
    },
  }],
};

export const BULL: JokerDef = {
  id: 'bull', name: 'Bull', rarity: 'rare', cost: 8, sellValue: 5,
  description: '+2 Chips for each $1 you have. Currently: +0 Chips.',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => {
      return [{ kind: 'chips', amount: ctx.state.money * 2 }];
    },
  }],
};

export const CAMPFIRE: JokerDef = {
  id: 'campfire', name: 'Campfire', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×0.25 Mult for each card sold. Resets when Boss Blind is defeated. Starts at ×1 Mult.',
  triggers: [{
    event: 'onScored',
    effect: () => [{ kind: 'xmult', mult: 1 }], // counter from engine
  }],
};

export const CLOUD_NINE: JokerDef = {
  id: 'cloud_nine', name: 'Cloud Nine', rarity: 'rare', cost: 8, sellValue: 5,
  description: 'Earn $1 at end of round for each 9 in your full deck. Currently $0.',
  triggers: [{
    event: 'onRoundEnd',
    effect: (ctx) => {
      const nines = [...ctx.state.deck, ...ctx.state.hand, ...ctx.state.discardPile]
        .filter(c => c.rank === '9').length;
      return [{ kind: 'money', amount: nines }];
    },
  }],
};

export const DUO: JokerDef = {
  id: 'duo', name: 'Duo', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×2 Mult if played hand contains a Two Pair',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'two_pair',
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const TRIO: JokerDef = {
  id: 'trio', name: 'Trio', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×2 Mult if played hand contains a Three of a Kind',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'three_of_a_kind',
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const FAMILY: JokerDef = {
  id: 'family', name: 'Family', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×2 Mult if played hand contains a Four of a Kind',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'four_of_a_kind',
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const ORDER: JokerDef = {
  id: 'order', name: 'The Order', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×2 Mult if played hand contains a Straight',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'straight',
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const TRIBE: JokerDef = {
  id: 'tribe', name: 'The Tribe', rarity: 'rare', cost: 8, sellValue: 5,
  description: '×2 Mult if played hand contains a Flush',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => ctx.handType === 'flush',
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const STUNTMAN: JokerDef = {
  id: 'stuntman', name: 'Stuntman', rarity: 'rare', cost: 8, sellValue: 5,
  description: '+250 Chips. -2 hand size.',
  triggers: [
    {
      event: 'onScored',
      effect: () => [{ kind: 'chips', amount: 250 }],
    },
  ],
  passives: {
    extraHandSize: -2,
  },
};

export const INVISIBLE_JOKER: JokerDef = {
  id: 'invisible_joker', name: 'Invisible Joker', rarity: 'rare', cost: 10, sellValue: 6,
  description: 'After 2 rounds, sell this card to duplicate a random Joker',
  triggers: [{
    event: 'onRoundEnd',
    effect: () => [],
  }],
};
