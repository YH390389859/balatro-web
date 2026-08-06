import { useGameStore } from '../../store/store';
import { HAND_NAMES } from '../../game/types';

export function ScoreDisplay() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  const { currentScore, requiredScore } = state;

  if (!currentScore.handType) {
    return (
      <div className="score-display" style={{ opacity: 0.5 }}>
        <div className="hand-type">Select cards to play</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-dim)' }}>
          Target: {requiredScore.toLocaleString()}
        </div>
      </div>
    );
  }

  return (
    <div className="score-display">
      <div className="hand-type">{HAND_NAMES[currentScore.handType] ?? currentScore.handType}</div>
      <div className="score-numbers">
        <span className="chips">{currentScore.chips.toLocaleString()}</span>
        <span style={{ color: 'var(--color-text-dim)' }}>×</span>
        <span className="mult">{currentScore.mult.toLocaleString()}</span>
      </div>
      <div className="total">
        {currentScore.total.toLocaleString()}
      </div>
      {currentScore.total >= requiredScore && (
        <div style={{ color: 'var(--color-money)', fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-sm)', marginTop: 4 }}>
          ★ CLEAR! ★
        </div>
      )}
    </div>
  );
}
