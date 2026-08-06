/**
 * Translation dictionary — add new languages by adding entries to TRANSLATIONS.
 */
export type Lang = 'en' | 'zh';

export interface TranslationDict {
  // ---- UI ----
  'app.title': string;
  'app.subtitle': string;
  'app.loading': string;
  'app.footer': string;

  // ---- Title Screen ----
  'title.new_run': string;
  'title.continue': string;
  'title.seeded_run': string;
  'title.start_seeded': string;
  'title.seed_placeholder': string;
  'title.language': string;

  // ---- Top Bar ----
  'top.ante': string;
  'top.small_blind': string;
  'top.big_blind': string;
  'top.boss_blind': string;
  'top.score': string;
  'top.hands': string;
  'top.discards': string;

  // ---- Game Table ----
  'table.empty_hand': string;
  'table.empty_joker': string;
  'table.empty_consumable': string;
  'table.play_here': string;
  'table.select_cards': string;
  'table.target': string;

  // ---- Action Bar ----
  'action.play_hand': string;
  'action.discard': string;
  'action.sort_rank': string;
  'action.sort_suit': string;
  'action.next_round': string;
  'action.sell': string;

  // ---- Score Display ----
  'score.clear': string;

  // ---- Shop ----
  'shop.title': string;
  'shop.jokers': string;
  'shop.cards': string;
  'shop.no_jokers': string;
  'shop.reroll': string;
  'shop.next_blind': string;
  'shop.deck_info': string;

  // ---- Blind Select ----
  'blind.skip': string;
  'blind.reward': string;

  // ---- Game Over ----
  'gameover.title': string;
  'gameover.reached': string;
  'gameover.best_hand': string;
  'gameover.rounds_won': string;
  'gameover.hands_played': string;
  'gameover.discards_used': string;
  'gameover.money_earned': string;
  'gameover.seed': string;
  'gameover.new_run': string;
  'gameover.main_menu': string;

  // ---- Hand Types ----
  'hand.high_card': string;
  'hand.pair': string;
  'hand.two_pair': string;
  'hand.three_of_a_kind': string;
  'hand.straight': string;
  'hand.flush': string;
  'hand.full_house': string;
  'hand.four_of_a_kind': string;
  'hand.straight_flush': string;
  'hand.royal_flush': string;
  'hand.five_of_a_kind': string;
  'hand.flush_house': string;
  'hand.flush_five': string;

  // ---- Card Enhancements ----
  'enhancement.bonus': string;
  'enhancement.mult': string;
  'enhancement.wild': string;
  'enhancement.glass': string;
  'enhancement.steel': string;
  'enhancement.stone': string;
  'enhancement.gold': string;
  'enhancement.lucky': string;

  // ---- Consumable Types ----
  'cons.tarot': string;
  'cons.planet': string;
  'cons.spectral': string;

  // ---- Boss Blind Descriptions ----
  'boss.hook': string;
  'boss.ox': string;
  'boss.wall': string;
  'boss.wheel': string;
  'boss.arm': string;
  'boss.fish': string;
  'boss.flint': string;
  'boss.needle': string;
  'boss.mouth': string;
  'boss.eye': string;
  'boss.plant': string;
  'boss.serpent': string;
  'boss.pillar': string;
  'boss.house': string;
  'boss.mark': string;
  'boss.head': string;
  'boss.club': string;
  'boss.window': string;
  'boss.tooth': string;
  'boss.water': string;
}

type AllTranslations = Record<Lang, TranslationDict>;

export const TRANSLATIONS: AllTranslations = {
  en: {
    'app.title': 'BALATRO',
    'app.subtitle': 'A Roguelike Poker Game',
    'app.loading': 'Loading...',
    'app.footer': 'Web Edition — Made with React + TypeScript',

    'title.new_run': 'New Run',
    'title.continue': 'Continue',
    'title.seeded_run': 'Seeded Run',
    'title.start_seeded': 'Start Seeded Run',
    'title.seed_placeholder': 'Enter seed...',
    'title.language': '中文',

    'top.ante': 'Ante',
    'top.small_blind': 'Small Blind',
    'top.big_blind': 'Big Blind',
    'top.boss_blind': 'Boss Blind',
    'top.score': 'Score',
    'top.hands': 'Hands',
    'top.discards': 'Discards',

    'table.empty_hand': 'No cards in hand — draw more!',
    'table.empty_joker': 'Empty',
    'table.empty_consumable': 'Empty',
    'table.play_here': 'Play cards here',
    'table.select_cards': 'Select cards to play',
    'table.target': 'Target',

    'action.play_hand': 'Play Hand',
    'action.discard': 'Discard',
    'action.sort_rank': 'Sort by Rank',
    'action.sort_suit': 'Sort by Suit',
    'action.next_round': 'Next Round →',
    'action.sell': 'Sell',

    'score.clear': '★ CLEAR! ★',

    'shop.title': 'SHOP',
    'shop.jokers': 'Jokers',
    'shop.cards': 'Cards',
    'shop.no_jokers': 'No jokers available',
    'shop.reroll': 'Reroll',
    'shop.next_blind': 'Next Blind →',
    'shop.deck_info': 'Deck: {deck} cards | Jokers: {jokers}/{maxJokers} | Items: {cons}/{maxCons}',

    'blind.skip': 'Skip to Small Blind',
    'blind.reward': 'Reward',

    'gameover.title': 'GAME OVER',
    'gameover.reached': 'Reached Ante {ante}',
    'gameover.best_hand': 'Best Hand',
    'gameover.rounds_won': 'Rounds Won',
    'gameover.hands_played': 'Hands Played',
    'gameover.discards_used': 'Discards Used',
    'gameover.money_earned': 'Money Earned',
    'gameover.seed': 'Seed',
    'gameover.new_run': 'New Run',
    'gameover.main_menu': 'Main Menu',

    'hand.high_card': 'High Card',
    'hand.pair': 'Pair',
    'hand.two_pair': 'Two Pair',
    'hand.three_of_a_kind': 'Three of a Kind',
    'hand.straight': 'Straight',
    'hand.flush': 'Flush',
    'hand.full_house': 'Full House',
    'hand.four_of_a_kind': 'Four of a Kind',
    'hand.straight_flush': 'Straight Flush',
    'hand.royal_flush': 'Royal Flush',
    'hand.five_of_a_kind': 'Five of a Kind',
    'hand.flush_house': 'Flush House',
    'hand.flush_five': 'Flush Five',

    'enhancement.bonus': 'Bonus',
    'enhancement.mult': 'Mult',
    'enhancement.wild': 'Wild',
    'enhancement.glass': 'Glass',
    'enhancement.steel': 'Steel',
    'enhancement.stone': 'Stone',
    'enhancement.gold': 'Gold',
    'enhancement.lucky': 'Lucky',

    'cons.tarot': 'TAROT',
    'cons.planet': 'PLANET',
    'cons.spectral': 'SPECTRAL',

    'boss.hook': 'Discard 2 random cards after each hand played',
    'boss.ox': 'Playing your most played hand sets money to $0',
    'boss.wall': 'Very large blind',
    'boss.wheel': '1 in 7 cards drawn face down',
    'boss.arm': 'Decrease level of played poker hand',
    'boss.fish': 'Cards drawn face down after each hand played',
    'boss.flint': 'Base chips and mult are halved',
    'boss.needle': 'Play only 1 hand',
    'boss.mouth': 'Play only 1 hand type',
    'boss.eye': 'No repeat hand types',
    'boss.plant': 'All face cards are debuffed',
    'boss.serpent': 'After playing or discarding, always draw 3 cards',
    'boss.pillar': 'Cards played this ante are debuffed',
    'boss.house': 'Must play 5 cards',
    'boss.mark': 'All Diamond cards are debuffed',
    'boss.head': 'All Heart cards are debuffed',
    'boss.club': 'All Spade cards are debuffed',
    'boss.window': 'All Club cards are debuffed',
    'boss.tooth': 'Lose $1 per card played',
    'boss.water': 'Start with 0 discards',
  },

  zh: {
    'app.title': '小丑牌',
    'app.subtitle': 'Roguelike 扑克牌游戏',
    'app.loading': '加载中...',
    'app.footer': '网页版 — React + TypeScript 制作',

    'title.new_run': '新游戏',
    'title.continue': '继续',
    'title.seeded_run': '种子游戏',
    'title.start_seeded': '开始种子游戏',
    'title.seed_placeholder': '输入种子...',
    'title.language': 'English',

    'top.ante': '底注',
    'top.small_blind': '小盲注',
    'top.big_blind': '大盲注',
    'top.boss_blind': 'Boss 盲注',
    'top.score': '分数',
    'top.hands': '手牌',
    'top.discards': '弃牌',

    'table.empty_hand': '手牌为空 — 需要抽牌！',
    'table.empty_joker': '空',
    'table.empty_consumable': '空',
    'table.play_here': '在这里出牌',
    'table.select_cards': '选择要出的牌',
    'table.target': '目标',

    'action.play_hand': '出牌',
    'action.discard': '弃牌',
    'action.sort_rank': '按点数排序',
    'action.sort_suit': '按花色排序',
    'action.next_round': '下一轮 →',
    'action.sell': '出售',

    'score.clear': '★ 通关！★',

    'shop.title': '商店',
    'shop.jokers': '小丑牌',
    'shop.cards': '卡牌',
    'shop.no_jokers': '没有小丑牌',
    'shop.reroll': '刷新',
    'shop.next_blind': '下一盲注 →',
    'shop.deck_info': '牌组: {deck} 张 | 小丑牌: {jokers}/{maxJokers} | 道具: {cons}/{maxCons}',

    'blind.skip': '跳过选择小盲注',
    'blind.reward': '奖励',

    'gameover.title': '游戏结束',
    'gameover.reached': '到达第 {ante} 底注',
    'gameover.best_hand': '最高分',
    'gameover.rounds_won': '通关轮数',
    'gameover.hands_played': '出牌次数',
    'gameover.discards_used': '弃牌次数',
    'gameover.money_earned': '获得金钱',
    'gameover.seed': '种子',
    'gameover.new_run': '新游戏',
    'gameover.main_menu': '主菜单',

    'hand.high_card': '高牌',
    'hand.pair': '一对',
    'hand.two_pair': '两对',
    'hand.three_of_a_kind': '三条',
    'hand.straight': '顺子',
    'hand.flush': '同花',
    'hand.full_house': '葫芦',
    'hand.four_of_a_kind': '四条',
    'hand.straight_flush': '同花顺',
    'hand.royal_flush': '皇家同花顺',
    'hand.five_of_a_kind': '五条',
    'hand.flush_house': '同花葫芦',
    'hand.flush_five': '同花五条',

    'enhancement.bonus': '奖励',
    'enhancement.mult': '倍率',
    'enhancement.wild': '万能',
    'enhancement.glass': '玻璃',
    'enhancement.steel': '钢铁',
    'enhancement.stone': '石头',
    'enhancement.gold': '黄金',
    'enhancement.lucky': '幸运',

    'cons.tarot': '塔罗',
    'cons.planet': '星球',
    'cons.spectral': '幻灵',

    'boss.hook': '每次出牌后随机弃掉 2 张手牌',
    'boss.ox': '打出最常用的牌型会将金钱归零',
    'boss.wall': '超大盲注',
    'boss.wheel': '抽牌时 1/7 概率面朝下',
    'boss.arm': '降低打出牌型的等级',
    'boss.fish': '每次出牌后抽到的牌面朝下',
    'boss.flint': '基础筹码和倍率减半',
    'boss.needle': '只能出 1 手牌',
    'boss.mouth': '只能出 1 种牌型',
    'boss.eye': '不能重复出同种牌型',
    'boss.plant': '所有人头牌被削弱',
    'boss.serpent': '出牌或弃牌后总是抽 3 张',
    'boss.pillar': '本底注打出的牌被削弱',
    'boss.house': '必须出 5 张牌',
    'boss.mark': '所有方块被削弱',
    'boss.head': '所有红心被削弱',
    'boss.club': '所有黑桃被削弱',
    'boss.window': '所有梅花被削弱',
    'boss.tooth': '每出一张牌损失 $1',
    'boss.water': '初始弃牌次数为 0',
  },
};
