import React from 'react';
import type { FavoriteRoute } from '../../types/routes';

type FavoritesListProps = {
  favorites: FavoriteRoute[];
  onSelect: (fav: FavoriteRoute) => void;
  onRemove: (id: string) => void;
};

export const FavoritesList: React.FC<FavoritesListProps> = ({ favorites, onSelect, onRemove }) => {
  if (favorites.length === 0) return null;

  return (
    <div className='fav-container'>
      <h4 className='section-title'>Избранные маршруты:</h4>
      <div className='fav-list'>
        {favorites.map(fav => (
          <div
            className="fav-el"
            key={fav.id}
            onClick={() => onSelect(fav)}
          >
            <span className='fav-span'>{fav.title}</span>
            <button 
              className="delete-button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(fav.id);
              }}
              title="Удалить"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};