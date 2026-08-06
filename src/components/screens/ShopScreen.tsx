import { useGameStore } from '../../store/store';
import { JokerComponent } from '../cards/JokerComponent';
import { useTranslation } from '../../i18n/useTranslation';

export function ShopScreen() {
  const state = useGameStore(s => s.state);
  const { t } = useTranslation();
  const dispatch = useGameStore(s => s.dispatch);
  if (!state || !state.shop) return null;

  const { shop } = state;

  const handleBuyJoker = (uid: string) => {
    dispatch({ type: 'BUY_JOKER', jokerUid: uid });
  };

  const handleBuyConsumable = (uid: string) => {
    dispatch({ type: 'BUY_CONSUMABLE', cardUid: uid });
  };

  const handleReroll = () => {
    dispatch({ type: 'REROLL_SHOP' });
  };

  const handleSkip = () => {
    dispatch({ type: 'SKIP_SHOP' });
  };

  return (
    <div className="shop-screen">
      <div className="shop-header">
        <h2 style={{ fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-xl)', color: 'var(--color-money)' }}>
          {t('shop.title')}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: 'var(--font-pixel)', color: 'var(--color-money)', fontSize: 'var(--text-lg)' }}>
            ${state.money}
          </span>
          <button className="btn btn-small" onClick={handleReroll} disabled={state.money < shop.rerollCost}>
            {t('shop.reroll')} (${shop.rerollCost})
          </button>
          <button className="btn btn-primary" onClick={handleSkip}>
            {t('shop.next_blind')}
          </button>
        </div>
      </div>

      {/* Jokers for sale */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-sm)', color: 'var(--color-text)', marginBottom: 12 }}>
          {t('shop.jokers')}
        </h3>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {shop.jokers.length === 0 && (
            <span style={{ color: 'var(--color-text-dim)', fontSize: 'var(--text-sm)' }}>
              {t('shop.no_jokers')}
            </span>
          )}
          {shop.jokers.map(joker => (
            <div key={joker.uid} className="shop-slot" onClick={() => handleBuyJoker(joker.uid)}>
              <JokerComponent joker={joker} />
              <span className="price">${joker.sellValue * 2}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Consumables for sale */}
      <div>
        <h3 style={{ fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-sm)', color: 'var(--color-text)', marginBottom: 12 }}>
          {t('shop.cards')}
        </h3>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {shop.consumables.map(cons => (
            <div
              key={cons.uid}
              className={`shop-slot ${state.money < 3 ? 'cannot-afford' : ''}`}
              onClick={() => state.money >= 3 && handleBuyConsumable(cons.uid)}
            >
              <div className={`consumable-card type-${cons.type}`} style={{ width: 64, height: 92 }}>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '0.4rem' }}>
                  {cons.type.toUpperCase()}
                </span>
              </div>
              <span className="price">$3</span>
            </div>
          ))}
        </div>
      </div>

      {/* Deck info */}
      <div style={{
        marginTop: 24,
        padding: 16,
        background: 'var(--color-bg-light)',
        borderRadius: 8,
        border: '1px solid var(--color-border)',
      }}>
        <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 'var(--text-xs)', color: 'var(--color-text-dim)' }}>
          {t('shop.deck_info', { deck: state.deck.length, jokers: state.jokers.length, maxJokers: state.jokerSlots, cons: state.consumables.filter(c => c !== null).length, maxCons: state.consumableSlots })}
        </span>
      </div>
    </div>
  );
}
