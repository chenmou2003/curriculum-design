// 题材种子库单测：确定性、组合规模、覆盖度、相邻不重复
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTopic, SUBJECTS, ACTIONS, BACKGROUNDS, SEED_COUNT, rng } from '../src/topicSeeds.js';

test('同一个 seed 永远得到同一个题材', () => {
  const a = pickTopic(42);
  const b = pickTopic(42);
  assert.equal(a.subject.key, b.subject.key);
  assert.equal(a.action.key, b.action.key);
  assert.equal(a.bg.key, b.bg.key);
  assert.equal(a.title, b.title);
});

test('标题是「生物 + 动作」，例如鹈鹕骑自行车', () => {
  const t = pickTopic(20251225);
  assert.equal(t.title, t.subject.name + t.action.name);
  assert.ok(SUBJECTS.some((s) => s.name === '鹈鹕'));
  assert.ok(ACTIONS.some((a) => a.name === '骑自行车'));
});

test('种子库规模：24 主体 × 18 动作 × 14 背景 = 6048 种组合', () => {
  assert.equal(SUBJECTS.length, 24);
  assert.equal(ACTIONS.length, 18);
  assert.equal(BACKGROUNDS.length, 14);
  assert.equal(SEED_COUNT, 6048);
});

test('主体 / 动作 / 背景 都有唯一的 key', () => {
  const uniq = (arr) => new Set(arr.map((x) => x.key)).size === arr.length;
  assert.ok(uniq(SUBJECTS));
  assert.ok(uniq(ACTIONS));
  assert.ok(uniq(BACKGROUNDS));
});

test('连续 300 个 seed 覆盖到全部主体、动作和背景', () => {
  const s = new Set(), a = new Set(), b = new Set();
  for (let i = 1; i <= 300; i++) {
    const t = pickTopic(i);
    s.add(t.subject.key);
    a.add(t.action.key);
    b.add(t.bg.key);
  }
  assert.equal(s.size, SUBJECTS.length);
  assert.equal(a.size, ACTIONS.length);
  assert.equal(b.size, BACKGROUNDS.length);
});

test('相邻 seed 永远不会撞出同一张画面（连刷不重样）', () => {
  let prev = null;
  for (let i = 1; i <= 5000; i++) {
    const t = pickTopic(i);
    const key = t.subject.key + '|' + t.action.key + '|' + t.bg.key;
    if (prev) assert.notEqual(key, prev, 'seed ' + i + ' 与上一条重复');
    prev = key;
  }
});

test('1000 个 seed 能产出足够多的不同组合', () => {
  const seen = new Set();
  for (let i = 1; i <= 1000; i++) {
    const t = pickTopic(i);
    seen.add(t.subject.key + '|' + t.action.key + '|' + t.bg.key);
  }
  assert.ok(seen.size > 900, '唯一组合过少：' + seen.size);
});

test('rng 是确定性的伪随机序列', () => {
  const a = rng(7), b = rng(7);
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});
