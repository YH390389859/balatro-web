import { useGameStore } from '../../store/store';
import { GameTable } from '../table/GameTable';
import { TopBar } from '../hud/TopBar';
import { ActionBar } from '../hud/ActionBar';
import { BlindSelect } from './BlindSelect';

export function RunScreen() {
  const state = useGameStore(s => s.state);
  if (!state) return null;

  const isBlindSelect = state.phase === 'blind_select';

  return (
    <div className="game-table">
      <TopBar />
      {isBlindSelect ? <BlindSelect /> : <GameTable />}
      {!isBlindSelect && <ActionBar />}
    </div>
  );
}
