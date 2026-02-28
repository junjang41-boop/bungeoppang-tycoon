import React from 'react';

export default function BakingStation({ molds, onDragStart, onDragOver, onDropToMold, onTrash }) {
  const getMoldColor = (mold) => {
    if (mold.state === 'empty') return '#555';
    if (mold.state === 'burnt') return '#333';
    if (mold.state === 'done') return '#4CAF50';
    if (!mold.ingredient) return '#FFD700';
    if (mold.progress >= mold.ingredient.perfectMin) return '#4CAF50';
    return '#FFD700';
  };

  const getMoldVisual = (mold) => {
    if (mold.state === 'empty') {
      return (
        <div className="mold-visual empty-mold">
          <div className="mold-plate top">🔲</div>
          <div className="mold-center empty-text">비어있음</div>
          <div className="mold-plate bottom">🔲</div>
        </div>
      );
    }
    if (mold.state === 'burnt') {
      return (
        <div className="mold-visual burnt-mold">
          <div className="mold-plate top open">🔲</div>
          <div className="mold-center">
            <span className="bread-icon burnt-bread">🐟</span>
            <span className="filling-tag burnt-tag">{mold.ingredient.emoji} 💀</span>
          </div>
          <div className="mold-plate bottom">🔲</div>
        </div>
      );
    }
    if (mold.state === 'done') {
      return (
        <div className="mold-visual done-mold">
          <div className="mold-plate top open">🔲</div>
          <div className="mold-center">
            <span className="bread-icon done-bread">🐟</span>
            <span className="filling-tag done-tag">{mold.ingredient.emoji} {mold.ingredient.name}</span>
          </div>
          <div className="mold-plate bottom">🔲</div>
        </div>
      );
    }
    // baking
    return (
      <div className="mold-visual baking-mold">
        <div className="mold-plate top closed">🔲</div>
        <div className="mold-center">
          <span className="baking-emoji">{mold.ingredient.emoji} 🔥</span>
        </div>
        <div className="mold-plate bottom">🔲</div>
      </div>
    );
  };

  return (
    <div className="baking-station">
      <h3 className="panel-title">🔥 붕어빵 틀 (5개)</h3>
      <div className="molds-row">
        {molds.map(mold => (
          <div
            key={mold.id}
            className={`mold ${mold.state}`}
            draggable={mold.state === 'done' || mold.state === 'burnt'}
            onDragStart={(e) => {
              if (mold.state === 'done' || mold.state === 'burnt') {
                onDragStart(e, 'bread', { moldId: mold.id });
              }
            }}
            onDragOver={onDragOver}
            onDrop={(e) => onDropToMold(e, mold.id)}
            onClick={() => {
  if (mold.state === 'burnt' || mold.state === 'baking' || mold.state === 'done') onTrash(mold.id);
}}
          >
            {getMoldVisual(mold)}

            {(mold.state === 'baking' || mold.state === 'done') && mold.ingredient && (
              <div className="mold-progress-bar">
                <div
                  className="mold-progress-fill"
                  style={{
                    width: `${mold.progress}%`,
                    backgroundColor: getMoldColor(mold),
                  }}
                />
                <div
                  className="mold-perfect-zone"
                  style={{
                    left: `${mold.ingredient.perfectMin}%`,
                    width: `${mold.ingredient.perfectMax - mold.ingredient.perfectMin}%`,
                  }}
                />
              </div>
            )}

            {mold.state === 'done' && (
              <div className="mold-label done-label">⬆ 드래그!</div>
            )}
            {mold.state === 'burnt' && (
  <div className="mold-label burnt-label">🗑️ 버리기</div>
)}
{mold.state === 'baking' && (
  <div className="mold-label trash-label">🗑️</div>
)}
          </div>
        ))}
      </div>
    </div>
  );
}