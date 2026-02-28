import React from 'react';
import ingredients from '../data/ingredients';

export default function IngredientPanel({ onDragStart }) {
  return (
    <div className="ingredient-panel">
      <h3 className="panel-title">🧈 재료 (드래그해서 틀에 넣기!)</h3>
      <div className="ingredient-grid">
        {ingredients.map(ing => (
          <div
            key={ing.id}
            className="ingredient-btn"
            draggable
            onDragStart={(e) => onDragStart(e, 'ingredient', { ingredientId: ing.id })}
          >
            <span className="ing-emoji">{ing.emoji}</span>
            <span className="ing-name">{ing.name}</span>
            <span className="ing-price">{ing.price}G</span>
          </div>
        ))}
      </div>
    </div>
  );
}