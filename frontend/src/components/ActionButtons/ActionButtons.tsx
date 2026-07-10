import React from 'react';

type ActionButtonsProps = {
  onCalculate: () => void;
  onSaveFav: () => void;
  isDisabled: boolean;
  isFavDisabled: boolean;
};

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onCalculate, onSaveFav, isDisabled, isFavDisabled 
}) => (
  <div className="buttons-group">
    <button 
      className="btn-primary" 
      onClick={onCalculate} 
      disabled={isDisabled}
    >
      Построить маршрут
    </button>
    <button 
      className="btn-primary"
      onClick={onSaveFav} 
      disabled={isFavDisabled}
      title="Сохранить в избранное"
    >
      Добавить в избранное
    </button>
  </div>
);