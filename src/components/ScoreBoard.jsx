import React from 'react';

export default function ScoreBoard({ gold, timeLeft, combo }) {
  const isUrgent = timeLeft <= 10;

  return (
    <div className="scoreboard">
      <div className="score-item">
        <span className="score-label">💰</span>
        <span className="score-value gold">{gold}G</span>
      </div>
      <div className="score-item">
        <span className="score-label">⏱️</span>
        <span className={`score-value time ${isUrgent ? 'urgent' : ''}`}>
          {timeLeft}초
        </span>
      </div>
      {combo >= 2 && (
        <div className="score-item combo">
          <span className="score-value">🔥 x{combo}</span>
        </div>
      )}
    </div>
  );
}