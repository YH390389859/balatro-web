import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function TopBar() {
  const state = useGameStore(s => s.state);
  const { t, lang, toggleLang } = useTranslation();
  if (!state) return null;

  const blindLabels = [t('top.small_blind'), t('top.big_blind'), t('top.boss_blind')];

  return (
    <div className="top-bar">
      <div className="blind-info">
        <span style={{ color: state.blindIndex === 2 ? 'var(--color-rare)' : 'var(--color-text-dim)' }}>
          {t('top.ante')} {state.ante} — {blindLabels[state.blindIndex]}
        </span>
        {state.blinds[state.blindIndex]?.type === 'boss' && (
          <span style={{ color: 'var(--color-rare)', fontSize: '0.5rem' }}>
            {state.blinds[state.blindIndex].name}
          </span>
        )}
        <span style={{ color: 'var(--color-chips)', fontFamily: 'var(--font-pixel)' }}>
          {t('top.score')}: {state.requiredScore.toLocaleString()}
        </span>
      </div>

      <div className="round-info">
        <div className="resource">
          <span className="label">{t('top.hands')}</span>
          <span className="value" style={{ color: state.hands <= 1 ? 'var(--color-xmult)' : 'var(--color-text-bright)' }}>
            {state.hands}
          </span>
        </div>
        <div className="resource">
          <span className="label">{t('top.discards')}</span>
          <span className="value">{state.discards}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-pixel)', color: 'var(--color-money)', fontSize: 'var(--text-lg)' }}>
          ${state.money}
        </div>
      </div>

      <button onClick={toggleLang} style={{
        fontFamily: 'var(--font-pixel)', fontSize: '0.5rem', padding: '4px 8px',
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        color: 'var(--color-text-dim)', borderRadius: 4, cursor: 'pointer',
      }}>
        {lang === 'zh' ? 'EN' : '中文'}
      </button>
    </div>
  );
}
