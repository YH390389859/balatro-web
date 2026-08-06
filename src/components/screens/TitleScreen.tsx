import { useState } from 'react';
import { useGameStore } from '../../store/store';
import { useTranslation } from '../../i18n/useTranslation';

interface Props { hasSave: boolean; }

export function TitleScreen({ hasSave }: Props) {
  const newRun = useGameStore(s => s.newRun);
  const continueRun = useGameStore(s => s.continueRun);
  const { t, lang, toggleLang } = useTranslation();
  const [seed, setSeed] = useState('');
  const [showSeedInput, setShowSeedInput] = useState(false);

  return (
    <div className="title-screen">
      <div>
        <h1 className="title">{t('app.title')}</h1>
        <p className="subtitle" style={{ textAlign: 'center', marginTop: 8 }}>
          {t('app.subtitle')}
        </p>
      </div>

      <div className="menu-buttons">
        <button className="btn btn-primary" onClick={() => newRun()}>
          {t('title.new_run')}
        </button>
        {hasSave && (
          <button className="btn" onClick={continueRun}>{t('title.continue')}</button>
        )}
        <button className="btn" onClick={() => setShowSeedInput(!showSeedInput)}>
          {t('title.seeded_run')}
        </button>
        {showSeedInput && (
          <div className="flex-col gap-sm" style={{ marginTop: 8 }}>
            <input type="text" value={seed} onChange={e => setSeed(e.target.value)}
              placeholder={t('title.seed_placeholder')}
              style={{ padding: '8px 12px', fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-xs)',
                background: 'var(--color-surface)', border: '2px solid var(--color-border)',
                color: 'var(--color-text)', borderRadius: 4 }} />
            <button className="btn btn-small"
              onClick={() => { newRun(seed || undefined); setShowSeedInput(false); }}>
              {t('title.start_seeded')}
            </button>
          </div>
        )}
        <button className="btn" onClick={toggleLang} style={{ marginTop: 8 }}>
          🌐 {t('title.language')} ({lang === 'zh' ? 'EN' : '中文'})
        </button>
      </div>

      <p style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-xs)',
        color: 'var(--color-text-dim)', marginTop: 32 }}>
        {t('app.footer')}
      </p>
    </div>
  );
}
