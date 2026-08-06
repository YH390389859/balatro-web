/**
 * Uncommon Jokers (~20)
 */
import type { JokerDef } from '../defs';

// ---- Scaling jokers ----
export const RIDE_THE_BUS: JokerDef = {
  id: 'ride_the_bus', name: 'Ride the Bus', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '+1 Mult per consecutive hand played without a scoring face card. Resets when a face card scores.',
  triggers: [{
    event: 'onScored',
    effect: () => {
      return [{ kind: 'mult', amount: 0 }]; // counter managed by engine
    },
  }],
};

export const SUPER_NOVA: JokerDef = {
  id: 'super_nova', name: 'Super Nova', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: '+1 Mult per time the played hand type has been played this run',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => {
      if (!ctx.handType) return [];
      const played = ctx.state.pokerHands[ctx.handType]?.played ?? 0;
      return [{ kind: 'mult', amount: played }];
    },
  }],
};

export const FORTUNE_TELLER: JokerDef = {
  id: 'fortune_teller', name: 'Fortune Teller', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '+1 Mult per Tarot card used this run',
  triggers: [{
    event: 'onScored',
    effect: () => [{ kind: 'mult', amount: 0 }], // counter tracked by engine
  }],
};

export const CONSTELLATION: JokerDef = {
  id: 'constellation', name: 'Constellation', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: 'Gains ×0.1 Mult per Planet card used. Starts at ×1 Mult.',
  triggers: [
    {
      event: 'onPlanetUsed',
      effect: () => [],
    },
    {
      event: 'onScored',
      effect: () => [{ kind: 'xmult', mult: 1 }], // actual mult from counter
    },
  ],
};

export const GREEN_JOKER: JokerDef = {
  id: 'green_joker', name: 'Green Joker', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '+1 Mult per hand played. -1 Mult per discard.',
  triggers: [
    {
      event: 'onHandPlayed',
      effect: () => [],
    },
    {
      event: 'onDiscard',
      effect: () => [],
    },
    {
      event: 'onScored',
      effect: () => [{ kind: 'mult', amount: 0 }],
    },
  ],
};

// ---- Suit/rank jokers ----
export const BLACKBOARD: JokerDef = {
  id: 'blackboard', name: 'Blackboard', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '×3 Mult if all cards held in hand are Spades or Clubs',
  triggers: [{
    event: 'onScored',
    condition: (ctx) => {
      const nonBlack = ctx.state.hand.filter(c =>
        !['spades', 'clubs'].includes(c.suit) && c.enhancement !== 'stone'
      );
      return nonBlack.length === 0 && ctx.state.hand.length > 0;
    },
    effect: () => [{ kind: 'xmult', mult: 3 }],
  }],
};

export const BLOODSTONE: JokerDef = {
  id: 'bloodstone', name: 'Bloodstone', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '1 in 2 chance for played cards with Heart suit to give ×1.5 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'hearts' && Math.random() < 0.5,
    effect: () => [{ kind: 'xmult', mult: 1.5 }],
  }],
};

export const ARROWHEAD: JokerDef = {
  id: 'arrowhead', name: 'Arrowhead', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: 'Played cards with Spade suit give +50 Chips when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'spades',
    effect: () => [{ kind: 'chips', amount: 50 }],
  }],
};

export const ONYX_AGATE: JokerDef = {
  id: 'onyx_agate', name: 'Onyx Agate', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: 'Played cards with Club suit give +7 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card?.suit === 'clubs',
    effect: () => [{ kind: 'mult', amount: 7 }],
  }],
};

// ---- Position-based ----
export const PHOTOGRAPH: JokerDef = {
  id: 'photograph', name: 'Photograph', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: 'First played face card gives ×2 Mult when scored',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => {
      const card = ctx.card;
      if (!card || !['J', 'Q', 'K'].includes(card.rank)) return false;
      // Only first face card
      const faceCardsBefore = ctx.playedCards.filter(c =>
        c.uid !== card.uid && ['J', 'Q', 'K'].includes(c.rank)
      );
      return faceCardsBefore.length === 0;
    },
    effect: () => [{ kind: 'xmult', mult: 2 }],
  }],
};

export const HANGING_CHAD: JokerDef = {
  id: 'hanging_chad', name: 'Hanging Chad', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: 'Retrigger the first played card used in scoring 2 additional times',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => {
      const card = ctx.card;
      if (!card) return false;
      return ctx.playedCards[0]?.uid === card.uid;
    },
    effect: (ctx) => {
      if (ctx.card && !ctx.retriggerChain.includes(ctx.card.uid + '_chad')) {
        return [{ kind: 'retrigger', cardUid: ctx.card.uid, n: 2 }];
      }
      return [];
    },
  }],
};

export const SOCK_AND_BUSKIN: JokerDef = {
  id: 'sock_and_buskin', name: 'Sock and Buskin', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: 'Retrigger all played face cards',
  triggers: [{
    event: 'onCardScored',
    condition: (ctx) => ctx.card ? ['J', 'Q', 'K'].includes(ctx.card.rank) : false,
    effect: (ctx) => {
      if (ctx.card && !ctx.retriggerChain.includes(ctx.card.uid)) {
        return [{ kind: 'retrigger', cardUid: ctx.card.uid, n: 1 }];
      }
      return [];
    },
  }],
};

// ---- Utility ----
export const RAMEN: JokerDef = {
  id: 'ramen', name: 'Ramen', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: '×2 Mult. Loses ×0.01 Mult per card discarded.',
  triggers: [
    {
      event: 'onDiscard',
      effect: () => [],
    },
    {
      event: 'onScored',
      effect: () => [{ kind: 'xmult', mult: 2 }],
    },
  ],
};

export const CART_OMANCER: JokerDef = {
  id: 'cart_omancer', name: 'Cartomancer', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: 'Create a Tarot card when Blind is selected',
  triggers: [{
    event: 'onBlindSelected',
    effect: () => [{ kind: 'create_consumable', defId: 'the_fool' }],
  }],
};

export const HALLUCINATION: JokerDef = {
  id: 'hallucination', name: 'Hallucination', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '1 in 2 chance to create a Tarot card when a Booster Pack is opened',
  triggers: [{
    event: 'onBoosterBought',
    effect: () => Math.random() < 0.5 ? [{ kind: 'create_consumable', defId: 'the_fool' }] : [],
  }],
};

export const VAGABOND: JokerDef = {
  id: 'vagabond', name: 'Vagabond', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: 'Create a Tarot card if hand is played with $0',
  triggers: [{
    event: 'onHandPlayed',
    condition: (ctx) => ctx.state.money <= 0,
    effect: () => [{ kind: 'create_consumable', defId: 'the_fool' }],
  }],
};

// ---- Joker slot jokers ----
export const ABSTRACT_JOKER: JokerDef = {
  id: 'abstract_joker', name: 'Abstract Joker', rarity: 'uncommon', cost: 6, sellValue: 3,
  description: '+3 Mult for each Joker card held (includes this card)',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => [{ kind: 'mult', amount: ctx.state.jokers.length * 3 }],
  }],
};

export const STEEL_JOKER: JokerDef = {
  id: 'steel_joker', name: 'Steel Joker', rarity: 'uncommon', cost: 8, sellValue: 4,
  description: '×0.2 Mult for each Steel card in your full deck. Starts at ×0 Mult.',
  triggers: [{
    event: 'onScored',
    effect: (ctx) => {
      const steelCount = ctx.state.deck.filter(c => c.enhancement === 'steel').length;
      if (steelCount === 0) return [];
      return [{ kind: 'xmult', mult: 1 + steelCount * 0.2 }];
    },
  }],
};
