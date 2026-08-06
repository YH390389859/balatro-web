/**
 * Tarot Cards — modify playing cards or provide benefits.
 * 22 cards total.
 */
import type { ConsumableDef } from './defs';
import type { CardEnhancement } from '../types';

// Helper: create a tarot card definition
function tarotCard(
  id: string, name: string, description: string,
  use: (selectedCardUid?: string) => import('../types').Effect[],
  canUse?: () => boolean,
): ConsumableDef {
  return {
    id, name, type: 'tarot', description, cost: 3, sellValue: 1,
    use,
    canUse: canUse ?? (() => true),
  };
}

// Enhancement tarots
function enhanceTarot(id: string, name: string, enhancement: CardEnhancement): ConsumableDef {
  return tarotCard(id, name, `Enhances 1 selected card to ${enhancement}`,
    (uid) => uid ? [{ kind: 'set_enhancement', cardUid: uid, value: enhancement }] : [],
    () => true,
  );
}

export const TAROT_CARDS: ConsumableDef[] = [
  // ---- Enhancement cards ----
  enhanceTarot('the_magician', 'The Magician', 'lucky'),
  enhanceTarot('the_empress', 'The Empress', 'mult'),
  enhanceTarot('the_emperor', 'The Emperor', 'wild'),
  enhanceTarot('the_high_priestess', 'The High Priestess', 'bonus'),
  enhanceTarot('the_hierophant', 'The Hierophant', 'steel'),
  enhanceTarot('the_lovers', 'The Lovers', 'glass'),
  enhanceTarot('the_chariot', 'The Chariot', 'gold'),

  // ---- Convert suit ----
  tarotCard('the_star', 'The Star', 'Converts up to 3 selected cards to Diamonds',
    (uid) => uid ? [{ kind: 'convert_card', cardUid: uid, to: { suit: 'diamonds' } as any }] : [],
  ),
  tarotCard('the_moon', 'The Moon', 'Converts up to 3 selected cards to Clubs',
    (uid) => uid ? [{ kind: 'convert_card', cardUid: uid, to: { suit: 'clubs' } as any }] : [],
  ),
  tarotCard('the_sun', 'The Sun', 'Converts up to 3 selected cards to Hearts',
    (uid) => uid ? [{ kind: 'convert_card', cardUid: uid, to: { suit: 'hearts' } as any }] : [],
  ),
  tarotCard('the_world', 'The World', 'Converts up to 3 selected cards to Spades',
    (uid) => uid ? [{ kind: 'convert_card', cardUid: uid, to: { suit: 'spades' } as any }] : [],
  ),

  // ---- Rank modification ----
  tarotCard('strength', 'Strength', 'Increases rank of up to 2 selected cards by 1',
    (uid) => {
      if (!uid) return [];
      return [{ kind: 'convert_card', cardUid: uid, to: {} }];
    },
  ),

  // ---- Destruction ----
  tarotCard('the_hanged_man', 'The Hanged Man', 'Destroys up to 2 selected cards',
    (uid) => uid ? [{ kind: 'destroy_card', cardUid: uid }] : [],
  ),

  // ---- Money ----
  tarotCard('the_hermit', 'The Hermit', 'Doubles money (max $20)',
    () => [{ kind: 'money', amount: 0 }], // amount calculated in engine
  ),
  tarotCard('temperance', 'Temperance', 'Gives total sell value of all owned jokers (max $50)',
    () => [{ kind: 'money', amount: 0 }], // calculated in engine
  ),
  tarotCard('the_devil', 'The Devil', 'Gives $25',
    () => [{ kind: 'money', amount: 25 }],
  ),

  // ---- Special ----
  tarotCard('the_tower', 'The Tower', 'Enhances 1 selected card to Stone',
    (uid) => uid ? [{ kind: 'set_enhancement', cardUid: uid, value: 'stone' }] : [],
  ),
  tarotCard('wheel_of_fortune', 'Wheel of Fortune', '1 in 4 chance to add Foil, Holographic, or Polychrome edition to a random Joker',
    () => [], // handled in engine with RNG
  ),
  tarotCard('justice', 'Justice', 'Enhances 1 selected card to Bonus',
    (uid) => uid ? [{ kind: 'set_enhancement', cardUid: uid, value: 'bonus' }] : [],
    () => true,
  ),

  // ---- The Fool (creates last used consumable) ----
  tarotCard('the_fool', 'The Fool', 'Creates the last Tarot or Planet card used',
    () => [{ kind: 'create_consumable', defId: 'the_fool' }], // placeholder
  ),

  // ---- Death (transform left card into right card) ----
  tarotCard('death', 'Death', 'Transform left selected card into right selected card',
    () => [], // complex — handled by engine
  ),

  // ---- Judgement (create a random Joker) ----
  tarotCard('judgement', 'Judgement', 'Creates a random Joker card (must have room)',
    () => [{ kind: 'create_joker', defId: '' }], // random joker from pool
  ),
];
