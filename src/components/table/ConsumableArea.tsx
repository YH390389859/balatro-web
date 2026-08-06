import { useGameStore } from '../../store/store';

export function ConsumableArea() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  return (
    <div className="consumable-slots">
      {state.consumables.map((cons, idx) => (
        <div
          key={cons?.uid ?? `empty-cons-${idx}`}
          className={`consumable-card ${cons ? `type-${cons.type}` : ''}`}
          style={!cons ? { border: '2px dashed var(--color-border)', opacity: 0.4 } : {}}
        >
          {cons ? (
            <>
              <span style={{ fontSize: '0.4rem', fontFamily: 'var(--font-pixel)' }}>
                {cons.type.toUpperCase()}
              </span>
              <span style={{ fontSize: '0.35rem', color: 'var(--color-text-dim)', marginTop: 2 }}>
                {cons.defId.replace(/_/g, ' ')}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '0.4rem', color: 'var(--color-text-dim)' }}>Empty</span>
          )}
        </div>
      ))}
    </div>
  );
}
