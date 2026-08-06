import { useGameStore } from '../../store/store';
import { HAND_NAMES } from '../../game/types';

export function GameOverScreen() {
  const state = useGameStore(s => s.state);
  const newRun = useGameStore(s => s.newRun);
  const dispatch = useGameStore(s => s.dispatch);
  if (!state) return null;

  const { runStats, ante, seed } = state;

  return (
    <div className="game-over-screen">
      <h1 style={{
        fontFamily: 'var(--font-pixel)',
        fontSize: 'var(--text-2xl)',
        color: 'var(--color-xmult)',
        textShadow: '0 0 20px rgba(255, 45, 85, 0.5)',
      }}>
        GAME OVER
      </h1>

      <div className="ante-reached">
        Reached Ante {ante}
      </div>

      <div className="big-score">
        Best Hand: {runStats.biggestHand.score.toLocaleString()}
      </div>

      {runStats.biggestHand.type && (
        <div style={{ color: 'var(--color-text-dim)', fontSize: 'var(--text-sm)' }}>
          {HAND_NAMES[runStats.biggestHand.type]}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 16,
        fontFamily: 'var(--font-body)',
        fontSize: 'var(--text-sm)',
        color: 'var(--color-text-dim)',
      }}>
        <div>Rounds Won: {runStats.roundsWon}</div>
        <div>Hands Played: {runStats.handsPlayed}</div>
        <div>Discards Used: {runStats.discardsUsed}</div>
        <div>Money Earned: ${runStats.moneyEarned}</div>
      </div>

      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)', marginTop: 8 }}>
        Seed: {seed}
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
        <button className="btn btn-primary" onClick={() => newRun()}>
          New Run
        </button>
        <button className="btn" onClick={() => dispatch({ type: 'GO_TO_TITLE' })}>
          Main Menu
        </button>
      </div>
    </div>
  );
}
