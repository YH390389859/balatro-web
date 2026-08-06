// ============================================================
// Balatro Web — Core Type Definitions
// ============================================================

// ---- Card fundamentals ----
export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';
export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const SUITS: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
export const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
  'J': 10, 'Q': 10, 'K': 10, 'A': 11,
};

export type CardEnhancement = 'bonus' | 'mult' | 'wild' | 'glass' | 'steel' | 'stone' | 'gold' | 'lucky';
export type CardSeal = 'gold' | 'red' | 'blue' | 'purple';
export type Edition = 'none' | 'foil' | 'holographic' | 'polychrome' | 'negative';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

// ---- Hand types (13 total, including Balatro-specific) ----
export type HandType =
  | 'high_card' | 'pair' | 'two_pair' | 'three_of_a_kind'
  | 'straight' | 'flush' | 'full_house' | 'four_of_a_kind'
  | 'straight_flush' | 'royal_flush'
  | 'five_of_a_kind' | 'flush_house' | 'flush_five';

export const HAND_NAMES: Record<HandType, string> = {
  high_card: 'High Card',
  pair: 'Pair',
  two_pair: 'Two Pair',
  three_of_a_kind: 'Three of a Kind',
  straight: 'Straight',
  flush: 'Flush',
  full_house: 'Full House',
  four_of_a_kind: 'Four of a Kind',
  straight_flush: 'Straight Flush',
  royal_flush: 'Royal Flush',
  five_of_a_kind: 'Five of a Kind',
  flush_house: 'Flush House',
  flush_five: 'Flush Five',
};

export const HAND_RANK_ORDER: HandType[] = [
  'high_card', 'pair', 'two_pair', 'three_of_a_kind',
  'straight', 'flush', 'full_house', 'four_of_a_kind',
  'straight_flush', 'royal_flush',
  'five_of_a_kind', 'flush_house', 'flush_five',
];

// ---- Playing card instance ----
export interface PlayingCard {
  uid: string;
  suit: Suit;
  rank: Rank;
  enhancement: CardEnhancement | null;
  seal: CardSeal | null;
  debuffed: boolean;
  selected?: boolean; // UI-only: player selected for play/discard
}

// ---- Joker ----
export interface Joker {
  uid: string;
  defId: string;
  edition: Edition;
  eternal?: boolean;
  rental?: boolean;
  perishable?: boolean;
  perishableRounds?: number;
  counters: Record<string, number>;
  sellValue: number;
  negative?: boolean; // doesn't consume a joker slot
}

// ---- Consumable cards ----
export interface ConsumableCard {
  uid: string;
  defId: string;
  type: 'tarot' | 'planet' | 'spectral';
}

// ---- Voucher ----
export interface Voucher {
  id: string;
  name: string;
  description: string;
  cost: number;
  tier: 1 | 2;
  requires?: string; // voucher id required before this one appears
  effect: VoucherEffect;
}

export interface VoucherEffect {
  extraJokerSlots?: number;
  extraConsumableSlots?: number;
  extraHands?: number;
  extraDiscards?: number;
  extraHandSize?: number;
  extraShopSlots?: number;
  interestCap?: number;
}

// ---- Blinds ----
export interface BlindDef {
  id: string;
  name: string;
  type: 'small' | 'big' | 'boss';
  multiplier: number; // × base requirement
  reward: number;
  bossEffect?: BossEffect;
}

export interface BossEffect {
  description: string;
  debuffSuit?: Suit;
  debuffAllPrevious?: boolean;
  mustPlay5?: boolean;
  handSizeMinus1PerHand?: boolean;
  onlyOneHand?: boolean;
  noRepeatHandTypes?: boolean;
  extraLargeBlind?: number; // multiplier override
  setMoneyTo0?: boolean;
  faceDownCards?: boolean;
  discardRandomAfterPlay?: boolean;
  loseDiscardPerHand?: boolean;
  decreaseHandLevel?: boolean;
  flipAndShuffle?: boolean;
  noDiscards?: boolean;
  sellARandomJoker?: boolean;
}

export interface BlindState {
  id: string;
  name: string;
  type: 'small' | 'big' | 'boss';
  scoreRequired: number;
  reward: number;
  bossEffect?: BossEffect;
}

// ---- Shop ----
export interface ShopState {
  jokers: Joker[];
  consumables: ConsumableCard[];
  voucher: Voucher | null;
  boosterPacks: BoosterPack[];
  rerollCost: number;
}

export interface BoosterPack {
  uid: string;
  type: 'arcana' | 'celestial' | 'spectral' | 'standard' | 'buffoon';
  cost: number;
  cards: (PlayingCard | ConsumableCard | Joker)[];
  size: number;
}

// ---- Game phases ----
export type GamePhase =
  | 'title'
  | 'blind_select'
  | 'playing'
  | 'scoring'
  | 'shop'
  | 'game_over'
  | 'collection';

// ---- Game events (trigger system) ----
export type GameEvent =
  | 'onScored'
  | 'onCardScored'
  | 'onHandPlayed'
  | 'onDiscard'
  | 'onBlindSelected'
  | 'onRoundStart'
  | 'onRoundEnd'
  | 'onShopOpen'
  | 'onShopReroll'
  | 'onCardPurchased'
  | 'onBoosterBought'
  | 'onConsumableBought'
  | 'onPlanetUsed'
  | 'onTarotUsed'
  | 'onSpectralUsed'
  | 'onConsumableUsed'
  | 'onCardEnhanced'
  | 'onCardAddedToDeck'
  | 'onCardRemoved'
  | 'onSold'
  | 'onBossApplied'
  | 'onLoseMoney'
  | 'onGainMoney';

// ---- Effect discriminated union ----
export type Effect =
  | { kind: 'chips'; amount: number }
  | { kind: 'mult'; amount: number }
  | { kind: 'xmult'; mult: number }
  | { kind: 'money'; amount: number }
  | { kind: 'retrigger'; cardUid: string; n?: number }
  | { kind: 'destroy_card'; cardUid: string }
  | { kind: 'convert_card'; cardUid: string; to: Partial<PlayingCard> }
  | { kind: 'add_card_to_deck'; card: Omit<PlayingCard, 'uid'> }
  | { kind: 'remove_card_from_deck'; index: number }
  | { kind: 'upgrade_hand'; type: HandType; levels?: number }
  | { kind: 'create_consumable'; defId: string }
  | { kind: 'create_joker'; defId: string; edition?: Edition }
  | { kind: 'modify_slots'; joker?: number; consumable?: number }
  | { kind: 'gain_hands'; n: number }
  | { kind: 'gain_discards'; n: number }
  | { kind: 'reroll_cost_set'; n: number }
  | { kind: 'debuff_joker'; jokerUid: string }
  | { kind: 'undebuff_joker'; jokerUid: string }
  | { kind: 'set_seal'; cardUid: string; value: CardSeal }
  | { kind: 'set_enhancement'; cardUid: string; value: CardEnhancement }
  | { kind: 'copy_joker'; targetUid: string }
  | { kind: 'xmult_hand'; mult: number }
  | { kind: 'modify_hand_size'; n: number }
  | { kind: 'sell_self' }
  | { kind: 'add_chips_to_card'; cardUid: string; amount: number }
  | { kind: 'add_mult_to_card'; cardUid: string; amount: number };

// ---- Event context ----
export interface EventContext {
  state: RunState;
  event: GameEvent;
  handType: HandType | null;
  scoredCards: PlayingCard[];
  playedCards: PlayingCard[];
  hand: PlayingCard[];
  card?: PlayingCard;
  retriggerChain: string[];
  source: 'played' | 'held';
}

// ---- Trigger hook signature ----
export interface TriggerHook {
  event: GameEvent;
  condition?: (ctx: EventContext) => boolean;
  effect: (ctx: EventContext) => Effect[];
}

// ---- Joker passives (continuous modifiers) ----
export interface JokerPassives {
  extraHandSize?: number;
  extraHands?: number;
  extraDiscards?: number;
  extraJokerSlot?: boolean;
  baseChips?: number;
  baseMult?: number;
  handMods?: {
    fourFingers?: boolean; // straights/flushes from 4 cards
    shortcut?: boolean;    // skip one rank for straights
  };
}

// ---- Joker definition ----
export interface JokerDef {
  id: string;
  name: string;
  rarity: Rarity;
  cost: number;
  sellValue: number;
  description: string;
  triggers: TriggerHook[];
  passives?: JokerPassives;
}

// ---- Consumable definition ----
export interface ConsumableDef {
  id: string;
  name: string;
  type: 'tarot' | 'planet' | 'spectral';
  description: string;
  cost: number;
  handType?: HandType; // planet cards
  effect: (ctx: { state: RunState; selectedCard?: PlayingCard }) => Effect[];
  canUse: (state: RunState) => boolean;
}

// ---- Game actions (dispatched from UI) ----
export type GameAction =
  | { type: 'START_RUN'; seed?: string }
  | { type: 'SELECT_BLIND'; blindIndex: number }
  | { type: 'SELECT_CARD'; cardUid: string }
  | { type: 'DESELECT_ALL' }
  | { type: 'PLAY_HAND' }
  | { type: 'DISCARD_CARDS' }
  | { type: 'SORT_HAND'; by: 'rank' | 'suit' }
  | { type: 'BUY_JOKER'; jokerUid: string }
  | { type: 'BUY_CONSUMABLE'; cardUid: string }
  | { type: 'BUY_VOUCHER' }
  | { type: 'REROLL_SHOP' }
  | { type: 'SKIP_SHOP' }
  | { type: 'SELL_JOKER'; jokerUid: string }
  | { type: 'USE_CONSUMABLE'; cardUid: string; targetCardUid?: string }
  | { type: 'MOVE_JOKER'; fromIndex: number; toIndex: number }
  | { type: 'END_ROUND' }
  | { type: 'CONTINUE' }
  | { type: 'GO_TO_TITLE' }
  | { type: 'LOAD_RUN'; saveData: string }
  | { type: 'REORDER_JOKER'; fromIndex: number; toIndex: number };

// ---- Simulation step (for animation) ----
export type SimStep =
  | { t: 'joker_effect'; uid: string; effect: Effect }
  | { t: 'card_scored'; cardUid: string; chips: number; mult: number }
  | { t: 'money_change'; amount: number }
  | { t: 'score_popup'; chips: number; mult: number; total: number; handType: HandType }
  | { t: 'card_destroyed'; cardUid: string }
  | { t: 'card_transformed'; cardUid: string }
  | { t: 'blind_defeated' }
  | { t: 'blind_failed' }
  | { t: 'game_over' };

// ---- Run state (the whole game) ----
export interface RunState {
  seed: string;
  ante: number;
  round: number;
  blindIndex: 0 | 1 | 2;
  blinds: BlindState[];

  // Resources
  money: number;
  hands: number;
  handsTotal: number;
  discards: number;
  discardsTotal: number;
  handSize: number;
  jokerSlots: number;
  consumableSlots: number;

  // Cards
  deck: PlayingCard[];
  hand: PlayingCard[];
  discardPile: PlayingCard[];

  // Active items
  jokers: Joker[];
  consumables: (ConsumableCard | null)[];

  // Progression
  pokerHands: Record<HandType, { level: number; played: number }>;
  playedHandsThisRound: HandType[];
  mostPlayedHand: HandType | null;

  // Shop
  shop: ShopState | null;
  vouchers: string[];

  // Scoring
  currentScore: { chips: number; mult: number; total: number; handType: HandType | null };
  requiredScore: number;
  selectedCards: string[];

  // Run stats
  runStats: {
    roundsWon: number;
    biggestHand: { type: HandType | null; score: number };
    cardsBought: number;
    moneyEarned: number;
    handsPlayed: number;
    discardsUsed: number;
  };

  // UI
  phase: GamePhase;
  screen: 'menu' | 'run' | 'shop' | 'collection' | 'game_over';
  simSteps: SimStep[];
  message: string | null;
  blindDefeated: boolean;
}

// ---- Hand evaluation result ----
export interface HandResult {
  type: HandType;
  scoredCards: PlayingCard[];
  baseChips: number;
  baseMult: number;
}
