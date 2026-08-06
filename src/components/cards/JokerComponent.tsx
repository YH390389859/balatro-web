import type { Joker } from '../../game/types';
import { getJokerRegistry } from '../../game/jokers';
import { useTranslation } from '../../i18n/useTranslation';

interface Props {
  joker: Joker;
  onClick?: () => void;
  onSell?: () => void;
}

export function JokerComponent({ joker, onClick, onSell }: Props) {
  const { t } = useTranslation();
  const registry = getJokerRegistry();
  const def = registry.get(joker.defId);

  const classNames = [
    'joker-card',
    `rarity-${def?.rarity ?? 'common'}`,
    joker.edition !== 'none' ? `edition-${joker.edition}` : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames} onClick={onClick} title={def?.description ?? joker.defId}>
      <div className="joker-name">
        {def?.name ?? joker.defId}
      </div>
      <div className="joker-desc">
        {def?.description ?? ''}
      </div>
      {onSell && (
        <button
          className="btn btn-small btn-danger"
          style={{ marginTop: 4, fontSize: '0.4rem' }}
          onClick={(e) => { e.stopPropagation(); onSell(); }}
        >
          {t('action.sell')} ${joker.sellValue}
        </button>
      )}
    </div>
  );
}
