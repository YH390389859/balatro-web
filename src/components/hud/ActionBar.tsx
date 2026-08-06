import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function ActionBar() {
  const state = useGameStore(s => s.state);
  const dispatch = useGameStore(s => s.dispatch);
  const { t } = useTranslation();
  if (!state) return null;

  const canPlay = state.selectedCards.length > 0 && state.hands > 0;
  const canDiscard = state.selectedCards.length > 0 && state.discards > 0;
  const canEndRound = state.blindDefeated;

  return (
    <div className="action-bar">
      <button className="btn btn-primary" disabled={!canPlay}
        onClick={() => dispatch({ type: 'PLAY_HAND' })}>
        {t('action.play_hand')} {state.hands > 0 ? `(${state.hands})` : ''}
      </button>
      <button className="btn" disabled={!canDiscard}
        onClick={() => dispatch({ type: 'DISCARD_CARDS' })}>
        {t('action.discard')} {state.discards > 0 ? `(${state.discards})` : ''}
      </button>
      <button className="btn" onClick={() => dispatch({ type: 'SORT_HAND', by: 'rank' })}>
        {t('action.sort_rank')}
      </button>
      <button className="btn" onClick={() => dispatch({ type: 'SORT_HAND', by: 'suit' })}>
        {t('action.sort_suit')}
      </button>
      {canEndRound && (
        <button className="btn btn-primary" onClick={() => dispatch({ type: 'END_ROUND' })}>
          {t('action.next_round')}
        </button>
      )}
    </div>
  );
}
