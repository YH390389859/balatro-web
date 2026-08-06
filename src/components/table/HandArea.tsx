import { useGameStore } from '../../store/store';
import { CardComponent } from '../cards/CardComponent';
import { useTranslation } from '../../i18n/useTranslation';

export function HandArea() {
  const state = useGameStore(s => s.state);
  const dispatch = useGameStore(s => s.dispatch);
  const { t } = useTranslation();
  if (!state) return null;

  const handleCardClick = (uid: string) => {
    dispatch({ type: 'SELECT_CARD', cardUid: uid });
  };

  return (
    <div className="hand-area">
      {state.hand.map(card => (
        <CardComponent key={card.uid} card={card}
          selected={state.selectedCards.includes(card.uid)}
          onClick={() => handleCardClick(card.uid)} />
      ))}
      {state.hand.length === 0 && (
        <span style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-xs)' }}>
          {t('table.empty_hand')}
        </span>
      )}
    </div>
  );
}
