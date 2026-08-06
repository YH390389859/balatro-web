import { useGameStore } from '../../store/store';
import { CardComponent } from '../cards/CardComponent';
import { useTranslation } from '../../i18n/useTranslation';

export function PlayedArea() {
  const state = useGameStore(s => s.state);
  const { t } = useTranslation();
  if (!state) return null;

  const hasScoring = state.simSteps.length > 0;
  const showCards = hasScoring && state.currentScore.handType;
  const recentlyPlayed = state.discardPile.slice(-5);

  return (
    <div className="played-area">
      {showCards && recentlyPlayed.length > 0 ? (
        recentlyPlayed.map(card => (
          <CardComponent key={card.uid} card={card} small />
        ))
      ) : (
        <span style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-pixel)',
          fontSize: 'var(--text-xs)', opacity: 0.5 }}>
          {t('table.play_here')}
        </span>
      )}
    </div>
  );
}
