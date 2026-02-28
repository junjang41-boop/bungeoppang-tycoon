import React from 'react';

export default function ResultModal({ gold, salesLog, onRestart }) {
  const perfectCount = salesLog.filter(s => s.result === 'PERFECT').length;
  const goodCount = salesLog.filter(s => s.result === 'GOOD').length;
  const burntCount = salesLog.filter(s => s.result === 'BURNT').length;
  const wrongCount = salesLog.filter(s => s.result === 'WRONG').length;
  const totalServed = salesLog.length;

  const getGrade = () => {
    if (gold >= 200) return { grade: 'S', emoji: '👑', comment: '붕어빵의 신!' };
    if (gold >= 150) return { grade: 'A', emoji: '🌟', comment: '장인 수준!' };
    if (gold >= 100) return { grade: 'B', emoji: '😊', comment: '잘 했어요!' };
    if (gold >= 50) return { grade: 'C', emoji: '💪', comment: '조금만 더!' };
    return { grade: 'D', emoji: '😅', comment: '연습이 필요해요!' };
  };

  const gradeInfo = getGrade();

  return (
    <div className="modal-overlay">
      <div className="result-modal">
        <h2 className="result-title">🐟 영업 종료! 🐟</h2>

        <div className="result-grade">
          <span className="grade-emoji">{gradeInfo.emoji}</span>
          <span className="grade-letter">{gradeInfo.grade}</span>
          <span className="grade-comment">{gradeInfo.comment}</span>
        </div>

        <div className="result-stats">
          <div className="stat-row">
            <span>💰 총 수입</span>
            <span className="stat-value">{gold}G</span>
          </div>
          <div className="stat-row">
            <span>🐟 총 판매</span>
            <span className="stat-value">{totalServed}개</span>
          </div>
          <div className="stat-row">
            <span>⭐ PERFECT</span>
            <span className="stat-value perfect">{perfectCount}개</span>
          </div>
          <div className="stat-row">
            <span>👍 GOOD</span>
            <span className="stat-value">{goodCount}개</span>
          </div>
          <div className="stat-row">
            <span>💀 BURNT</span>
            <span className="stat-value burnt">{burntCount}개</span>
          </div>
          {wrongCount > 0 && (
            <div className="stat-row">
              <span>❌ 주문 실수</span>
              <span className="stat-value wrong">{wrongCount}개</span>
            </div>
          )}
        </div>

        <button className="restart-btn" onClick={onRestart}>
          🔄 다시 도전!
        </button>
      </div>
    </div>
  );
}