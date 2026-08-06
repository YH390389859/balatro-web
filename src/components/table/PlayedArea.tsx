import { useGameStore } from '../../store/store';
import { CardComponent } from '../cards/CardComponent';

export function PlayedArea() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  // Show played cards from the last action (we track these via selectedCards being cleared into discardPile)
  // Actually we can show the current scoring cards from simSteps
  // For now, show nothing if no scoring is happening
  const hasScoring = state.simSteps.length > 0;
  const showCards = hasScoring && state.currentScore.handType;

  // Find the cards that were just played (last cards added to discard pile)
  const recentlyPlayed = state.discardPile.slice(-5);

  return (
    <div className="played-area">
      {showCards && recentlyPlayed.length > 0 ? (
        recentlyPlayed.map(card => (
          <CardComponent key={card.uid} card={card} small />
        ))
      ) : (
        <span style={{
          color: 'var(--color-text-dim)',
          fontFamily: 'var(--font-pixel)',
          fontSize: 'var(--text-xs)',
          opacity: 0.5,
        }}>
          Play cards here
        </span>
      )}
    </div>
  );
}
