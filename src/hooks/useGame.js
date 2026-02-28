import { useState, useRef, useCallback, useEffect } from 'react';
import ingredients from '../data/ingredients';

const GAME_TIME = 90;
const BAKING_INTERVAL = 50;
const MAX_CUSTOMERS = 3;
const NUM_MOLDS = 5;
const PATIENCE_TICK = 200;
const PATIENCE_RATE = 0.4;
const SPECIAL_CHANCE = 0.40; // 12% 확률로 김화영 등장

export default function useGame() {
  const [phase, setPhase] = useState('ready');
  const [gold, setGold] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [customers, setCustomers] = useState([]);
  const [molds, setMolds] = useState(
    Array.from({ length: NUM_MOLDS }, (_, i) => ({
      id: i, ingredient: null, progress: 0, state: 'empty',
    }))
  );
  const [salesLog, setSalesLog] = useState([]);
  const [combo, setCombo] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  const gameTimerRef = useRef(null);
  const bakingTimerRef = useRef(null);
  const patienceTimerRef = useRef(null);
  const phaseRef = useRef(phase);
  const moldsRef = useRef(molds);

  useEffect(() => { moldsRef.current = molds; }, [molds]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  // 일반 손님 생성
  const makeCustomer = useCallback(() => {
    // 김화영 등장 확률
    if (Math.random() < SPECIAL_CHANCE) {
      return makeSpecialCustomer();
    }

    const ing = ingredients[Math.floor(Math.random() * ingredients.length)];
    return {
      id: Date.now() + Math.random(),
      order: ing,
      patience: 100,
      isSpecial: false,
      name: null,
      remainingOrders: 1,
      servedOrders: 0,
      goldMultiplier: 1,
    };
  }, []);

  // 특별손님 김화영
  const makeSpecialCustomer = () => {
    const ing = ingredients[Math.floor(Math.random() * ingredients.length)];
    return {
      id: Date.now() + Math.random(),
      order: ing,
      patience: 100,
      isSpecial: true,
      name: '김화영',
      remainingOrders: 5,
      servedOrders: 0,
      goldMultiplier: 3,
    };
  };

  const fillCustomers = useCallback(() => {
    setCustomers(prev => {
      const need = MAX_CUSTOMERS - prev.length;
      if (need <= 0) return prev;
      const newOnes = Array.from({ length: need }, () => makeCustomer());
      return [...prev, ...newOnes];
    });
  }, [makeCustomer]);

  const startGame = useCallback(() => {
    clearInterval(gameTimerRef.current);
    clearInterval(bakingTimerRef.current);
    clearInterval(patienceTimerRef.current);

    setGold(0);
    setTimeLeft(GAME_TIME);
    setSalesLog([]);
    setCombo(0);
    setLastResult(null);
    setMolds(
      Array.from({ length: NUM_MOLDS }, (_, i) => ({
        id: i, ingredient: null, progress: 0, state: 'empty',
      }))
    );
    setPhase('playing');

    const initialCustomers = Array.from({ length: MAX_CUSTOMERS }, () => {
      const ing = ingredients[Math.floor(Math.random() * ingredients.length)];
      return {
        id: Date.now() + Math.random(), order: ing, patience: 100,
        isSpecial: false, name: null, remainingOrders: 1, servedOrders: 0, goldMultiplier: 1,
      };
    });
    setCustomers(initialCustomers);

    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(gameTimerRef.current);
          clearInterval(bakingTimerRef.current);
          clearInterval(patienceTimerRef.current);
          setPhase('result');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    bakingTimerRef.current = setInterval(() => {
      setMolds(prev => prev.map(mold => {
        if (mold.state === 'empty' || mold.state === 'burnt') return mold;

        if (mold.state === 'baking') {
          const speed = mold.ingredient.bakingSpeed;
          const newProgress = Math.min(mold.progress + speed * 0.35, 100);
          if (newProgress >= mold.ingredient.burnStart) {
            return { ...mold, progress: newProgress, state: 'burnt' };
          }
          if (newProgress >= mold.ingredient.perfectMin) {
            return { ...mold, progress: newProgress, state: 'done' };
          }
          return { ...mold, progress: newProgress };
        }

        if (mold.state === 'done') {
          const speed = mold.ingredient.bakingSpeed;
          const newProgress = Math.min(mold.progress + speed * 0.35, 100);
          if (newProgress >= mold.ingredient.burnStart) {
            return { ...mold, progress: newProgress, state: 'burnt' };
          }
          return { ...mold, progress: newProgress };
        }

        return mold;
      }));
    }, BAKING_INTERVAL);

    // 인내심 타이머 (김화영은 더 빨리 줄어듦)
    patienceTimerRef.current = setInterval(() => {
      if (phaseRef.current !== 'playing') return;

      setCustomers(prev => {
        const updated = prev.map(c => {
          const rate = c.isSpecial ? PATIENCE_RATE * 1.5 : PATIENCE_RATE;
          return { ...c, patience: Math.max(0, c.patience - rate) };
        });

        const remaining = updated.filter(c => c.patience > 0);

        if (remaining.length < prev.length) {
          setTimeout(() => {
            if (phaseRef.current === 'playing') fillCustomers();
          }, 1500);
        }

        return remaining;
      });
    }, PATIENCE_TICK);
  }, [fillCustomers, makeCustomer]);

  const putIngredientInMold = useCallback((ingredientId, moldId) => {
    if (phaseRef.current !== 'playing') return;
    const ingredient = ingredients.find(ing => ing.id === ingredientId);
    if (!ingredient) return;

    setMolds(prev => prev.map(mold => {
      if (mold.id !== moldId) return mold;
      if (mold.state !== 'empty') return mold;
      return { ...mold, ingredient, progress: 0, state: 'baking' };
    }));
  }, []);

  const serveBreadToCustomer = useCallback((moldId, customerId) => {
    if (phaseRef.current !== 'playing') return;

    const mold = moldsRef.current.find(m => m.id === moldId);
    if (!mold || !mold.ingredient) return;
    if (mold.state !== 'done' && mold.state !== 'burnt') return;

    setCustomers(prev => {
      const customer = prev.find(c => c.id === customerId);
      if (!customer) return prev;

      let result;
      let earnedGold = 0;
      const wrongOrder = mold.ingredient.id !== customer.order.id;

      if (mold.state === 'burnt') {
        result = 'BURNT';
        earnedGold = -2;
      } else if (wrongOrder) {
        result = 'WRONG';
        earnedGold = -1;
      } else if (mold.progress >= mold.ingredient.perfectMin && mold.progress <= mold.ingredient.perfectMax) {
        result = 'PERFECT';
        earnedGold = mold.ingredient.price;
      } else {
        result = 'GOOD';
        earnedGold = Math.floor(mold.ingredient.price * 0.7);
      }

      // 김화영 보상 3배
      if (customer.isSpecial && earnedGold > 0) {
        earnedGold = earnedGold * customer.goldMultiplier;
      }

      setCombo(prevCombo => {
        if (result === 'PERFECT') {
          const newCombo = prevCombo + 1;
          if (newCombo >= 3) {
            earnedGold = Math.floor(earnedGold * (1 + newCombo * 0.1));
          }
          return newCombo;
        }
        return 0;
      });

      setGold(prevGold => Math.max(0, prevGold + earnedGold));

      const specialTag = customer.isSpecial ? ' ⭐김화영' : '';
      setLastResult({ result, gold: earnedGold, ingredient: mold.ingredient.name + specialTag });

      setSalesLog(prevLog => [...prevLog, {
        result, gold: earnedGold,
        ingredient: mold.ingredient.name,
        ordered: customer.order.name,
        isSpecial: customer.isSpecial,
      }]);

      // 김화영: 5개 중 1개 서빙 완료 → 남은 주문 처리
      if (customer.isSpecial && customer.remainingOrders > 1 && result !== 'BURNT' && result !== 'WRONG') {
        // 다음 주문으로 갱신 (새로운 랜덤 속)
        const nextIng = ingredients[Math.floor(Math.random() * ingredients.length)];
        return prev.map(c => {
          if (c.id !== customerId) return c;
          return {
            ...c,
            order: nextIng,
            remainingOrders: c.remainingOrders - 1,
            servedOrders: c.servedOrders + 1,
            patience: Math.min(100, c.patience + 15), // 성공하면 인내심 조금 회복
          };
        });
      }

      // 일반 손님이거나 김화영 마지막 주문 or 실패 → 떠남
      const newCustomers = prev.filter(c => c.id !== customerId);

      setTimeout(() => {
        if (phaseRef.current === 'playing') fillCustomers();
      }, 1500);

      return newCustomers;
    });

    // 틀 비우기
    setMolds(prev => prev.map(m => {
      if (m.id !== moldId) return m;
      return { ...m, ingredient: null, progress: 0, state: 'empty' };
    }));
  }, [fillCustomers]);

  const trashMold = useCallback((moldId) => {
    setMolds(prev => prev.map(m => {
      if (m.id !== moldId) return m;
      return { ...m, ingredient: null, progress: 0, state: 'empty' };
    }));
  }, []);

  useEffect(() => {
    return () => {
      clearInterval(gameTimerRef.current);
      clearInterval(bakingTimerRef.current);
      clearInterval(patienceTimerRef.current);
    };
  }, []);

  return {
    phase, gold, timeLeft, customers, molds,
    salesLog, combo, lastResult,
    startGame, putIngredientInMold,
    serveBreadToCustomer, trashMold,
  };
}