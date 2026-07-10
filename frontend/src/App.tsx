import { AddressSearch } from "./components/AddressSearch/AddressSearch";
import { MapView } from "./components/MapView/MapView";
import { TimePicker } from "./components/TimePicker/TimePicker";
import { ActionButtons } from "./components/ActionButtons/ActionButtons";
import { FavoritesList } from "./components/FavoritesList/FavoritesList";
import { RouteList } from "./components/RouteList/RouteList";
import { useRouteManager } from "./hooks/useRouteManager";

import './App.css';
import './index.css';
import './Sidebar.css';

const App = () => {
  const { state, setters, actions } = useRouteManager();

  const isFormIncomplete = !state.startCoords || !state.finishCoords;
  const canSaveFav = !isFormIncomplete && state.favorites.length < 5;

  return (
    <div className='main-container'>
      <div className='sidebar-container'>
        
        <AddressSearch
          onStartSelect={(coords, name) => { setters.setStartCoords(coords); setters.setStartAddress(name); }}
          onFinishSelect={(coords, name) => { setters.setFinishCoords(coords); setters.setFinishAddress(name); }}
          startValue={state.startAddress}
          finishValue={state.finishAddress}
        />

        <TimePicker 
          value={state.targetTime} 
          onChange={setters.setTargetTime} 
        />

        <ActionButtons 
          onCalculate={() => actions.handleCalculateRoute(state.startCoords, state.finishCoords)}
          onSaveFav={actions.handleSaveFavorite}
          isDisabled={isFormIncomplete}
          isFavDisabled={!canSaveFav}
        />

        <FavoritesList 
          favorites={state.favorites} 
          onSelect={actions.handleSelectFavorite} 
          onRemove={actions.handleRemoveFavorite} 
        />

        <RouteList routes={state.routes} />

      </div>

      <div style={{ flex: 1, position: 'relative' }}>
        <MapView routes={state.routes} />
      </div>
    </div>
  );
};

export default App;