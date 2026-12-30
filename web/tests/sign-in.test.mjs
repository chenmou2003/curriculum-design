import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGN_REWARDS, cash, localDate, signProgress, walletTotal } from '../src/sign-in.js';

const date = new Date('2026-12-23T01:30:00+08:00');
test('14天总奖励为9.90元，第8至14天共6.59元', () => {
  assert.equal(SIGN_REWARDS.reduce((a, b) => a + b, 0), 990);
  assert.equal(SIGN_REWARDS.slice(7).reduce((a, b) => a + b, 0), 659);
  assert.equal(cash(18), '0.18');
  assert.equal(walletTotal({ wallet: 1000, signCash: 18 }), 1018);
});
test('北京时间自然日不因UTC日期错位，首次签到从第1天开始', () => {
  assert.equal(localDate(date), '2026-12-23');
  assert.deepEqual(signProgress({}, date), { today: '2026-12-23', done: false, completed: 0, day: 1, reward: 18 });
});
test('昨日签到后继续第2天', () => {
  assert.equal(signProgress({ signedDate: '2026-12-22', signDays: 1 }, date).day, 2);
  assert.equal(signProgress({ signedDate: '2026-12-22', signDays: 1 }, date).reward, 58);
});
test('断签、未来日期与14天周期完成后均重启', () => {
  for (const u of [{ signedDate: '2026-12-21', signDays: 6 }, { signedDate: '2026-12-24', signDays: 6 }, { signedDate: '2026-12-22', signDays: 14 }]) {
    assert.equal(signProgress(u, date).day, 1);
  }
});
test('今日已签到，两个入口都显示已领取', () => {
  const p = signProgress({ signedDate: '2026-12-23', signDays: 7 }, date);
  assert.equal(p.done, true);
  assert.equal(p.completed, 7);
  assert.equal(p.reward, 111);
});
test('跨年与跨月仍可计算昨日', () => {
  assert.equal(signProgress({ signedDate: '2026-12-31', signDays: 2 }, new Date('2027-01-01T00:00:00+08:00')).day, 3);
  assert.equal(signProgress({ signedDate: '2026-11-30', signDays: 2 }, new Date('2026-12-01T00:00:00+08:00')).day, 3);
});
test('北京时间跨日后允许第2天领取，不受浏览器时区影响', () => {
  const oldTZ = process.env.TZ;
  try {
    for (const zone of ['UTC', 'Asia/Shanghai', 'America/New_York', 'Pacific/Honolulu']) {
      process.env.TZ = zone;
      const afterMidnight = new Date('2026-12-23T16:30:00Z');
      const p = signProgress({ signedDate: '2026-12-23', signDays: 1 }, afterMidnight);
      assert.equal(p.today, '2026-12-24', zone);
      assert.equal(p.done, false, zone);
      assert.equal(p.day, 2, zone);
      assert.equal(p.reward, 58, zone);
    }
  } finally {
    if (oldTZ === undefined) delete process.env.TZ;
    else process.env.TZ = oldTZ;
  }
});
test('海外夏令时切换不影响北京时间的上一自然日', () => {
  const instant = new Date('2026-03-09T00:30:00+08:00');
  assert.equal(signProgress({ signedDate: '2026-03-08', signDays: 2 }, instant).day, 3);
  assert.equal(localDate(new Date('2026-12-23T15:59:59Z')), '2026-12-23');
  assert.equal(localDate(new Date('2026-12-23T16:00:00Z')), '2026-12-24');
});
