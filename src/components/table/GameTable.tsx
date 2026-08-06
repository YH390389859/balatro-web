import { useGameStore } from '../../store/store';
import { HandArea } from './HandArea';
import { PlayedArea } from './PlayedArea';
import { JokerArea } from './JokerArea';
import { ConsumableArea } from './ConsumableArea';
import { ScoreDisplay } from './ScoreDisplay';

export function GameTable() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  return (
    <div className="play-area">
      <JokerArea />
      <ScoreDisplay />
      <PlayedArea />
      <ConsumableArea />
      <HandArea />
    </div>
  );
}
