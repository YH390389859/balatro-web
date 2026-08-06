import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function BlindSelect() {
  const state = useGameStore(s => s.state);
  const dispatch = useGameStore(s => s.dispatch);
  const { t } = useTranslation();
  if (!state) return null;

  const blinds = state.blinds;

  const handleSelect = (index: number) => {
    dispatch({ type: 'SELECT_BLIND', blindIndex: index });
  };

  const labels = [t('top.small_blind'), t('top.big_blind'), t('top.boss_blind')];
  const colors = ['var(--color-chips)', 'var(--color-mult)', 'var(--color-rare)'];

  return (
    <div className="blind-select">
      <div style={{ position: 'absolute', top: 60, right: 24 }}>
        <button className="btn" onClick={() => handleSelect(0)}>
          {t('blind.skip')}
        </button>
      </div>

      {blinds.map((blind, idx) => (
        <div
          key={blind.id}
          className={`blind-card ${blind.type === 'boss' ? 'boss' : ''}`}
          onClick={() => handleSelect(idx)}
        >
          <div className="blind-name" style={{ color: colors[idx] }}>
            {labels[idx]}
          </div>
          {blind.type === 'boss' && (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)', marginBottom: 8 }}>
              {blind.name}
              {blind.bossEffect && (
                <div style={{ fontSize: '0.5rem', color: 'var(--color-rare)', marginTop: 4 }}>
                  {blind.bossEffect.description}
                </div>
              )}
            </div>
          )}
          <div className="blind-score">
            {blind.scoreRequired.toLocaleString()}
          </div>
          <div className="blind-reward">
            {t('blind.reward')}: ${blind.reward}
          </div>
        </div>
      ))}
    </div>
  );
}
