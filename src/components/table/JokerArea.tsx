import { useGameStore } from '../../store/store';
import { JokerComponent } from '../cards/JokerComponent';

export function JokerArea() {
  const state = useGameStore(s => s.state);
  const dispatch = useGameStore(s => s.dispatch);
  if (!state) return null;

  const handleSell = (uid: string) => {
    dispatch({ type: 'SELL_JOKER', jokerUid: uid });
  };

  // Build array of slots (fill empty slots with null)
  const filledSlots = state.jokers.filter(j => !j.negative);
  const negativeSlots = state.jokers.filter(j => j.negative);
  const emptySlots = Math.max(0, state.jokerSlots - filledSlots.length);
  const allSlots = [...filledSlots, ...Array(emptySlots).fill(null)];

  return (
    <div className="joker-slots">
      {allSlots.map((joker, idx) =>
        joker ? (
          <JokerComponent
            key={joker.uid}
            joker={joker}
            onSell={() => handleSell(joker.uid)}
          />
        ) : (
          <div key={`empty-${idx}`} className="joker-slot">
            <span style={{ fontSize: '0.5rem' }}>Empty</span>
          </div>
        ),
      )}
      {negativeSlots.map(joker => (
        <JokerComponent key={joker.uid} joker={joker} onSell={() => handleSell(joker.uid)} />
      ))}
    </div>
  );
}
