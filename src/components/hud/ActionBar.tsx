import { useGameStore } from '../../store/store';

export function ActionBar() {
  const state = useGameStore(s => s.state);
  const dispatch = useGameStore(s => s.dispatch);
  if (!state) return null;

  const canPlay = state.selectedCards.length > 0 && state.hands > 0;
  const canDiscard = state.selectedCards.length > 0 && state.discards > 0;
  const canEndRound = state.blindDefeated;

  return (
    <div className="action-bar">
      <button
        className="btn btn-primary"
        disabled={!canPlay}
        onClick={() => dispatch({ type: 'PLAY_HAND' })}
      >
        Play Hand {state.hands > 0 ? `(${state.hands})` : ''}
      </button>

      <button
        className="btn"
        disabled={!canDiscard}
        onClick={() => dispatch({ type: 'DISCARD_CARDS' })}
      >
        Discard {state.discards > 0 ? `(${state.discards})` : ''}
      </button>

      <button
        className="btn"
        onClick={() => dispatch({ type: 'SORT_HAND', by: 'rank' })}
      >
        Sort by Rank
      </button>

      <button
        className="btn"
        onClick={() => dispatch({ type: 'SORT_HAND', by: 'suit' })}
      >
        Sort by Suit
      </button>

      {canEndRound && (
        <button
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'END_ROUND' })}
        >
          Next Round →
        </button>
      )}
    </div>
  );
}
