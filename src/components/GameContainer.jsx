import React from 'react';
import useGame from '../hooks/useGame';
import ScoreBoard from './ScoreBoard';
import CustomerOrder from './CustomerOrder';
import IngredientPanel from './IngredientPanel';
import BakingStation from './BakingStation';
import ResultModal from './ResultModal';

export default function GameContainer() {
  const {
    phase, gold, timeLeft, customers, molds,
    salesLog, combo, lastResult,
    startGame, putIngredientInMold,
    serveBreadToCustomer, trashMold,
  } = useGame();

  // 드래그 데이터 저장
  const handleDragStart = (e, type, data) => {
    e.dataTransfer.setData('dragType', type);
    e.dataTransfer.setData('dragData', JSON.stringify(data));
  };

  if (phase === 'ready') {
    return (
      <div className="game-container">
        <div className="start-screen">
          <h1 className="game-title">🐟 붕어빵 타이쿤 🐟</h1>
          <p className="game-subtitle">90초 안에 최대한 많이 팔아보세요!</p>
          <div className="start-tips">
            <p>🧈 재료를 틀에 <strong>드래그</strong>해서 넣으세요</p>
            <p>🔥 다 익으면 틀에서 손님에게 <strong>드래그</strong>!</p>
            <p>⭐ 주문에 맞는 붕어빵을 주면 PERFECT!</p>
            <p>🗑️ 탄 붕어빵은 클릭해서 버리세요</p>
          </div>
          <button className="start-btn" onClick={startGame}>
            🔥 장사 시작!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    return (
      <div className="game-container">
        <ResultModal gold={gold} salesLog={salesLog} onRestart={startGame} />
      </div>
    );
  }

  return (
    <div className="game-container">
      <ScoreBoard gold={gold} timeLeft={timeLeft} combo={combo} />

      {lastResult && (
        <div className={`floating-result ${lastResult.result.toLowerCase()}`}>
          {lastResult.result} {lastResult.gold >= 0 ? '+' : ''}{lastResult.gold}G
        </div>
      )}

      <div className="customers-row">
        {customers.map(c => (
          <CustomerOrder
            key={c.id}
            customer={c}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const type = e.dataTransfer.getData('dragType');
              if (type === 'bread') {
                const data = JSON.parse(e.dataTransfer.getData('dragData'));
                serveBreadToCustomer(data.moldId, c.id);
              }
            }}
          />
        ))}
      </div>

      <BakingStation
        molds={molds}
        onDragStart={handleDragStart}
        onDragOver={(e) => e.preventDefault()}
        onDropToMold={(e, moldId) => {
          e.preventDefault();
          const type = e.dataTransfer.getData('dragType');
          if (type === 'ingredient') {
            const data = JSON.parse(e.dataTransfer.getData('dragData'));
            putIngredientInMold(data.ingredientId, moldId);
          }
        }}
        onTrash={trashMold}
      />

      <IngredientPanel onDragStart={handleDragStart} />
    </div>
  );
}