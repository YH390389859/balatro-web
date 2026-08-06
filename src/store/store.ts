/**
 * Zustand store — bridges React UI with the pure game engine.
 */
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { RunState, GameAction } from '../game/types';
import { createRun } from '../game/state/createRun';
import { dispatchAction } from '../game/state/actions';
import { getJokerRegistry } from '../game/jokers';
import { saveGame, loadGame, hasSave } from '../game/state/persistence';
import { RNGManager } from '../game/rng';

interface GameStore {
  // State
  state: RunState | null;
  isLoaded: boolean;
  hasSave: boolean;

  // Actions
  init: () => void;
  newRun: (seed?: string) => void;
  continueRun: () => void;
  dispatch: (action: GameAction) => void;
  getState: () => RunState | null;
}

export const useGameStore = create<GameStore>()(
  immer((set, get) => ({
    state: null,
    isLoaded: false,
    hasSave: false,

    init: () => {
      const saveExists = hasSave();
      set(s => {
        s.isLoaded = true;
        s.hasSave = saveExists;
      });
    },

    newRun: (seed?: string) => {
      const runSeed = seed ?? Math.random().toString(36).slice(2, 10);
      const state = createRun(runSeed);
      saveGame(state);
      set(s => {
        s.state = state;
        s.hasSave = true;
      });
    },

    continueRun: () => {
      const data = loadGame();
      if (!data) return;
      set(s => {
        s.state = data.state;
      });
    },

    dispatch: (action: GameAction) => {
      set(s => {
        if (!s.state) return;

        const jokerDefs = getJokerRegistry();
        const rng = new RNGManager(s.state.seed);

        dispatchAction(s.state, action, { jokerDefs, rng });

        // Auto-save after significant actions
        const shouldSave = [
          'PLAY_HAND', 'DISCARD_CARDS', 'END_ROUND', 'BUY_JOKER',
          'BUY_CONSUMABLE', 'REROLL_SHOP', 'SELL_JOKER', 'SKIP_SHOP',
          'SELECT_BLIND', 'USE_CONSUMABLE',
        ].includes(action.type);

        if (shouldSave) {
          saveGame(s.state);
        }
      });
    },

    getState: () => get().state,
  })),
);
