import type { PlayingCard } from '../../game/types';
import { useTranslation } from '../../i18n/useTranslation';

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

interface Props {
  card: PlayingCard;
  onClick?: () => void;
  selected?: boolean;
  faceDown?: boolean;
  small?: boolean;
}

export function CardComponent({ card, onClick, selected, faceDown, small }: Props) {
  const { t } = useTranslation();
  const classNames = [
    'playing-card',
    card.suit,
    card.enhancement ? `enhancement-${card.enhancement}` : '',
    card.seal ? `seal-${card.seal}` : '',
    card.debuffed ? 'debuffed' : '',
    selected ? 'selected' : '',
    faceDown ? 'face-down' : '',
  ].filter(Boolean).join(' ');

  const style = small ? { width: 56, height: 80, fontSize: '0.5rem' } : {};

  const isStone = card.enhancement === 'stone';
  const showEnhancement = card.enhancement && card.enhancement !== 'stone';

  if (isStone) {
    return (
      <div className={classNames} onClick={onClick} style={style}>
        <div className="card-suit-center" style={{ fontSize: '1rem', color: '#8a8a7a' }}>
          ■
        </div>
        <span style={{ fontSize: '0.45rem', color: '#8a8a7a' }}>{t('enhancement.stone')}</span>
      </div>
    );
  }

  return (
    <div className={classNames} onClick={onClick} style={style}>
      <div className="card-rank-corner">
        <span>{card.rank}</span>
        <span
          className="suit-symbol"
          style={{
            color: ['hearts', 'diamonds'].includes(card.suit) ? 'var(--color-hearts)' : 'var(--color-spades)',
          }}
        >
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>
      <div className="card-suit-center">
        {SUIT_SYMBOLS[card.suit]}
      </div>
      {showEnhancement && (
        <span style={{
          fontSize: '0.4rem',
          color: 'var(--color-text-dim)',
          marginTop: 2,
          textTransform: 'uppercase',
        }}>
          {card.enhancement ? t(`enhancement.${card.enhancement}` as any) : ''}
        </span>
      )}
    </div>
  );
}
