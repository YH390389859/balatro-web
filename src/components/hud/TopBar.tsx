import { useGameStore } from '../../store/store';

export function TopBar() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  const currentBlind = state.blinds[state.blindIndex];
  const blindLabel = state.blindIndex === 0 ? 'Small Blind' : state.blindIndex === 1 ? 'Big Blind' : 'Boss Blind';

  return (
    <div className="top-bar">
      <div className="blind-info">
        <span style={{ color: state.blindIndex === 2 ? 'var(--color-rare)' : 'var(--color-text-dim)' }}>
          Ante {state.ante} — {blindLabel}
        </span>
        {currentBlind.type === 'boss' && (
          <span style={{ color: 'var(--color-rare)', fontSize: '0.5rem' }}>
            {currentBlind.name}
          </span>
        )}
        <span style={{ color: 'var(--color-chips)', fontFamily: 'var(--font-pixel)' }}>
          Score: {state.requiredScore.toLocaleString()}
        </span>
      </div>

      <div className="round-info">
        <div className="resource">
          <span className="label">Hands</span>
          <span className="value" style={{ color: state.hands <= 1 ? 'var(--color-xmult)' : 'var(--color-text-bright)' }}>
            {state.hands}
          </span>
        </div>
        <div className="resource">
          <span className="label">Discards</span>
          <span className="value">{state.discards}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-pixel)', color: 'var(--color-money)', fontSize: 'var(--text-lg)' }}>
          ${state.money}
        </div>
      </div>
    </div>
  );
}
