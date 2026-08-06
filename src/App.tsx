import { useEffect } from 'react';
import { useGameStore } from './store/store';
import { TitleScreen } from './components/screens/TitleScreen';
import { RunScreen } from './components/screens/RunScreen';
import { ShopScreen } from './components/screens/ShopScreen';
import { GameOverScreen } from './components/screens/GameOverScreen';
import { CRTEffect } from './components/effects/CRTEffect';
import './styles/index.css';

function App() {
  const state = useGameStore(s => s.state);
  const isLoaded = useGameStore(s => s.isLoaded);
  const hasSave = useGameStore(s => s.hasSave);
  const init = useGameStore(s => s.init);

  useEffect(() => {
    init();
  }, [init]);

  if (!isLoaded) {
    return <div className="app flex-center"><p>Loading...</p></div>;
  }

  return (
    <div className="app">
      <CRTEffect />
      {!state || state.screen === 'menu' ? (
        <TitleScreen hasSave={hasSave} />
      ) : state.screen === 'run' ? (
        <RunScreen />
      ) : state.screen === 'shop' ? (
        <ShopScreen />
      ) : state.screen === 'game_over' ? (
        <GameOverScreen />
      ) : (
        <TitleScreen hasSave={hasSave} />
      )}
    </div>
  );
}

export default App;
