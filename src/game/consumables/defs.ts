/**
 * Consumable (Tarot / Planet / Spectral) type definitions.
 */
import type { Effect, HandType } from '../types';

export interface ConsumableDef {
  id: string;
  name: string;
  type: 'tarot' | 'planet' | 'spectral';
  description: string;
  cost: number;
  sellValue: number;
  handType?: HandType; // for planet cards
  /** Returns effects when used. selectedCard is the target playing card (for tarots). */
  use: (selectedCardUid?: string) => Effect[];
  /** Whether this consumable can be used right now */
  canUse: () => boolean;
}
