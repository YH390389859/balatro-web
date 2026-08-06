import { useState } from 'react';
import { useGameStore } from '../../store/store';

interface Props {
  hasSave: boolean;
}

export function TitleScreen({ hasSave }: Props) {
  const newRun = useGameStore(s => s.newRun);
  const continueRun = useGameStore(s => s.continueRun);
  const [seed, setSeed] = useState('');
  const [showSeedInput, setShowSeedInput] = useState(false);

  return (
    <div className="title-screen">
      <div>
        <h1 className="title">BALATRO</h1>
        <p className="subtitle" style={{ textAlign: 'center', marginTop: 8 }}>
          A Roguelike Poker Game
        </p>
      </div>

      <div className="menu-buttons">
        <button className="btn btn-primary" onClick={() => newRun()}>
          New Run
        </button>

        {hasSave && (
          <button className="btn" onClick={continueRun}>
            Continue
          </button>
        )}

        <button
          className="btn"
          onClick={() => setShowSeedInput(!showSeedInput)}
        >
          Seeded Run
        </button>

        {showSeedInput && (
          <div className="flex-col gap-sm" style={{ marginTop: 8 }}>
            <input
              type="text"
              value={seed}
              onChange={e => setSeed(e.target.value)}
              placeholder="Enter seed..."
              style={{
                padding: '8px 12px',
                fontFamily: 'var(--font-pixel)',
                fontSize: 'var(--text-xs)',
                background: 'var(--color-surface)',
                border: '2px solid var(--color-border)',
                color: 'var(--color-text)',
                borderRadius: 4,
              }}
            />
            <button
              className="btn btn-small"
              onClick={() => { newRun(seed || undefined); setShowSeedInput(false); }}
            >
              Start Seeded Run
            </button>
          </div>
        )}
      </div>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: 'var(--text-xs)',
        color: 'var(--color-text-dim)',
        marginTop: 32,
      }}>
        Web Edition — Made with React + TypeScript
      </p>
    </div>
  );
}
