import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function ConsumableArea() {
  const state = useGameStore(s => s.state);
  const { t } = useTranslation();
  if (!state) return null;

  const typeKey = (type: string) => type === 'tarot' ? 'cons.tarot' : type === 'planet' ? 'cons.planet' : 'cons.spectral';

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
                {t(typeKey(cons.type) as any)}
              </span>
              <span style={{ fontSize: '0.35rem', color: 'var(--color-text-dim)', marginTop: 2 }}>
                {cons.defId.replace(/_/g, ' ')}
              </span>
            </>
          ) : (
            <span style={{ fontSize: '0.4rem', color: 'var(--color-text-dim)' }}>{t('table.empty_consumable')}</span>
          )}
        </div>
      ))}
    </div>
  );
}
