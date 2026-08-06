/**
 * Planet Cards — upgrade poker hand levels.
 * One planet per hand type.
 */
import type { ConsumableDef } from './defs';
import type { HandType } from '../types';

function planetCard(id: string, name: string, handType: HandType): ConsumableDef {
  return {
    id,
    name,
    type: 'planet',
    description: `Level up ${handType.replace(/_/g, ' ')} (+1 Level)`,
    cost: 3,
    sellValue: 1,
    handType,
    use: () => [{ kind: 'upgrade_hand', type: handType, levels: 1 }],
    canUse: () => true,
  };
}

export const PLANET_CARDS: ConsumableDef[] = [
  planetCard('mercury', 'Mercury', 'pair'),
  planetCard('venus', 'Venus', 'three_of_a_kind'),
  planetCard('earth', 'Earth', 'full_house'),
  planetCard('mars', 'Mars', 'four_of_a_kind'),
  planetCard('jupiter', 'Jupiter', 'flush'),
  planetCard('saturn', 'Saturn', 'straight'),
  planetCard('uranus', 'Uranus', 'two_pair'),
  planetCard('neptune', 'Neptune', 'straight_flush'),
  planetCard('pluto', 'Pluto', 'high_card'),
  planetCard('planet_x', 'Planet X', 'five_of_a_kind'),
  planetCard('ceres', 'Ceres', 'flush_house'),
  planetCard('eris', 'Eris', 'flush_five'),
];
