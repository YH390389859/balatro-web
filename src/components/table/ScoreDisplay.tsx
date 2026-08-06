import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function ScoreDisplay() {
  const state = useGameStore(s => s.state);
  const { t } = useTranslation();
  if (!state) return null;

  const { currentScore, requiredScore } = state;

  if (!currentScore.handType) {
    return (
      <div className="score-display" style={{ opacity: 0.5 }}>
        <div className="hand-type">{t('table.select_cards')}</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-dim)' }}>
          {t('table.target')}: {requiredScore.toLocaleString()}
        </div>
      </div>
    );
  }

  const handKey = `hand.${currentScore.handType}`;

  return (
    <div className="score-display">
      <div className="hand-type">{t(handKey)}</div>
      <div className="score-numbers">
        <span className="chips">{currentScore.chips.toLocaleString()}</span>
        <span style={{ color: 'var(--color-text-dim)' }}>×</span>
        <span className="mult">{currentScore.mult.toLocaleString()}</span>
      </div>
      <div className="total">{currentScore.total.toLocaleString()}</div>
      {currentScore.total >= requiredScore && (
        <div style={{ color: 'var(--color-money)', fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-sm)', marginTop: 4 }}>
          {t('score.clear')}
        </div>
      )}
    </div>
  );
}
