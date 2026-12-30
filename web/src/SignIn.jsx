import React, { useEffect, useRef } from 'react';
import Lucide from './Lucide.jsx';
import { cash, signProgress } from './sign-in.js';
import './sign-in.css';

export function SignRewards({ userState, onClaim, busy = false, page = false }) {
  const { done, completed, day, reward } = signProgress(userState);
  const slots = [
    { day: 1, amount: 18 }, { day: 2, amount: 58, badge: '大额' },
    { day: 3, amount: 66, badge: '大额' }, { day: 4, amount: 18 },
    { day: 5, amount: 42 }, { day: 6, amount: 18 },
    { day: 7, amount: 111, badge: '超大额' },
    { day: 8, amount: 659, badge: '累计奖励', range: true },
  ];
  return <section className={'sign-rewards' + (page ? ' sign-page' : '')}>
    <Lucide name="coins" size={110} className="sign-watermark" />
    <p className="sign-eyebrow">每日签到得现金</p>
    <h2 id="sign-title">连签14天<span>可领9.90元</span></h2>
    <div className="sign-status">{done ? `今天已领取 ${cash(userState.signReward || reward)} 元` : `今日第 ${day} 天 · 可领取 ${cash(reward)} 元`}</div>
    <div className="sign-reward-grid">
      {slots.map((slot) => {
        const earned = slot.range ? completed >= 14 : completed >= slot.day;
        const active = !done && (slot.range ? day >= 8 : day === slot.day);
        return <div key={slot.day} className={'sign-slot' + (active ? ' active' : '') + (earned ? ' earned' : '') + (slot.range ? ' range' : '')}>
          <div className="sign-slot-box">
            {slot.badge ? <span className="sign-badge">{slot.badge}</span> : null}
            <span>{earned ? '已领取' : slot.range ? '7天合计' : '可得'}</span>
            <b>{cash(slot.amount)}<small>元</small></b>
            {earned ? <Lucide name="check" size={15} /> : null}
          </div>
          <p>{slot.range ? '第8—14天' : active ? '今天' : `第${slot.day}天`}</p>
        </div>;
      })}
    </div>
    <button className="sign-claim" disabled={busy || done} onClick={onClaim}>
      {busy ? '正在领取…' : done ? '今日已领取，明天再来' : '领取今日现金'}
      {!done && !busy ? <i>1</i> : null}
    </button>
    <p className="sign-rule">北京时间每日更新，断签重新计算</p>
    <p className="sign-disclaimer">课程演示奖励，非真实现金 · 第14天奖励5.51元</p>
  </section>;
}

export default function SignIn({ userState, onClaim, onClose, busy }) {
  const box = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.querySelector('button')?.focus();
    const handleKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose();
      if (e.key !== 'Tab') return;
      const buttons = [...(box.current?.querySelectorAll('button:not(:disabled)') || [])];
      if (!buttons.length) return;
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', handleKey);
      previous?.focus?.();
    };
  }, [onClose, busy]);
  return <div className="sign-mask" onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
    <div className="sign-dialog" role="dialog" aria-modal="true" aria-labelledby="sign-title" ref={box}>
      <button className="sign-close" aria-label="关闭每日签到" disabled={busy} onClick={onClose}><Lucide name="x" size={24} /></button>
      <SignRewards userState={userState} onClaim={onClaim} busy={busy} />
    </div>
  </div>;
}
