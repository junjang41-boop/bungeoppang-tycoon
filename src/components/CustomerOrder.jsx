import React from 'react';

function getDialogue(patience, orderName, isSpecial, remaining) {
  if (isSpecial) {
    if (patience > 80) {
      return `${orderName} 외 ${remaining - 1}개요~ 빨리요! 💅`;
    }
    if (patience > 60) {
      return `아직이요? ${remaining}개 남았는데 😤`;
    }
    if (patience > 40) {
      return `나 김화영인데 이렇게 느려? 🤨`;
    }
    if (patience > 20) {
      return `아 진짜 열받네 🤬 ${remaining}개나 남았어!!`;
    }
    return `다신 안 와 이 가게!! 💢💢`;
  }

  if (patience > 80) {
    const lines = [
      `${orderName} 하나 주세요~ 😊`,
      `${orderName} 붕어빵이요!`,
      `${orderName} 주문이요~ ✨`,
      `오늘 ${orderName} 땡긴다!`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (patience > 60) {
    const lines = [
      `${orderName} 아직이요...?`,
      `좀 빨리 해주세요 😐`,
      `기다리는 중... ⏳`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (patience > 40) {
    const lines = [
      `야 이거 언제 나와? 😤`,
      `진짜 늦는다...`,
      `다른 데 갈까...`,
      `아직도요? 😒`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  if (patience > 20) {
    const lines = [
      `아 ㅅㅂ 진짜 느리네`,
      `야!! 빨리 좀!! 🤬`,
      `개느려 진짜`,
      `ㅡㅡ 어휴...`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }
  const lines = [
    `ㅗㅗ 안 먹어 씹`,
    `🤬🤬🤬`,
    `다신 안 온다`,
    `ㅂㅅ아 장사를 하지마`,
    `개같은 가게`,
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

function getFace(patience, isSpecial) {
  if (isSpecial) {
    if (patience > 80) return '👩';
    if (patience > 60) return '😤';
    if (patience > 40) return '👩‍🦰';
    if (patience > 20) return '🤬';
    return '💀';
  }
  if (patience > 80) return '😊';
  if (patience > 60) return '😐';
  if (patience > 40) return '😤';
  if (patience > 20) return '🤬';
  return '💀';
}

function getBarColor(patience) {
  if (patience > 60) return '#4CAF50';
  if (patience > 30) return '#FF9800';
  return '#F44336';
}

export default function CustomerOrder({ customer, onDragOver, onDrop }) {
  const patienceBracket = Math.floor(customer.patience / 20);

  const dialogue = React.useMemo(
    () => getDialogue(
      customer.patience,
      customer.order.name,
      customer.isSpecial,
      customer.remainingOrders
    ),
    [patienceBracket]
  );

  return (
    <div
      className={`customer-card ${customer.isSpecial ? 'special-customer' : ''}`}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* 특별손님 뱃지 */}
      {customer.isSpecial && (
        <div className="special-badge">
          ⭐ {customer.name} ({customer.servedOrders}/{customer.servedOrders + customer.remainingOrders})
        </div>
      )}

      {/* 말풍선 */}
      <div className={`speech-bubble patience-${patienceBracket}`}>
        {dialogue}
      </div>

      {/* 얼굴 */}
      <div className="customer-avatar">
        {getFace(customer.patience, customer.isSpecial)}
      </div>

      {/* 주문 정보 */}
      <div className="customer-bubble">
        <span className="customer-order-emoji">{customer.order.emoji}</span>
        <span className="customer-order-name">{customer.order.name}</span>
        <span className="customer-order-price">
          💰{customer.order.price * customer.goldMultiplier}G
          {customer.isSpecial && <span className="multiplier-tag">x3!</span>}
        </span>
      </div>

      {/* 남은 주문 (김화영) */}
      {customer.isSpecial && customer.remainingOrders > 1 && (
        <div className="remaining-orders">
          남은 주문: {customer.remainingOrders}개
        </div>
      )}

      {/* 인내심 게이지 */}
      <div className="patience-bar">
        <div
          className="patience-fill"
          style={{
            width: `${customer.patience}%`,
            backgroundColor: getBarColor(customer.patience),
          }}
        />
      </div>
    </div>
  );
}