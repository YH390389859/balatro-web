import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

export function GameOverScreen() {
  const state = useGameStore(s => s.state);
  const newRun = useGameStore(s => s.newRun);
  const dispatch = useGameStore(s => s.dispatch);
  const { t } = useTranslation();
  if (!state) return null;

  const { runStats, ante, seed } = state;
  const handKey = runStats.biggestHand.type ? `hand.${runStats.biggestHand.type}` : '';

  return (
    <div className="game-over-screen">
      <h1 style={{
        fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-2xl)',
        color: 'var(--color-xmult)', textShadow: '0 0 20px rgba(255, 45, 85, 0.5)',
      }}>
        {t('gameover.title')}
      </h1>
      <div className="ante-reached">{t('gameover.reached', { ante })}</div>
      <div className="big-score">{t('gameover.best_hand')}: {runStats.biggestHand.score.toLocaleString()}</div>
      {handKey && (
        <div style={{ color: 'var(--color-text-dim)', fontSize: 'var(--text-sm)' }}>{t(handKey)}</div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16,
        fontFamily: 'var(--font-body)', fontSize: 'var(--text-sm)', color: 'var(--color-text-dim)' }}>
        <div>{t('gameover.rounds_won')}: {runStats.roundsWon}</div>
        <div>{t('gameover.hands_played')}: {runStats.handsPlayed}</div>
        <div>{t('gameover.discards_used')}: {runStats.discardsUsed}</div>
        <div>{t('gameover.money_earned')}: ${runStats.moneyEarned}</div>
      </div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)', marginTop: 8 }}>
        {t('gameover.seed')}: {seed}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
        <button className="btn btn-primary" onClick={() => newRun()}>{t('gameover.new_run')}</button>
        <button className="btn" onClick={() => dispatch({ type: 'GO_TO_TITLE' })}>{t('gameover.main_menu')}</button>
      </div>
    </div>
  );
}
