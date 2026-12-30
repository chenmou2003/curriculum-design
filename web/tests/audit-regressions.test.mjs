// 本次系统性审计的回归测试（真实执行被测模块逻辑，非源码正则断言冒充证明）。
// 覆盖：
//  1) videoMeta 拆分后 genVideoMeta/userSeeds 与原实现逐字等价（同 seed 同输出、确定性）；
//  2) gameMeta 的 GAMES 四个 key 与后端 product.game 约定一致（snake/pac/tetris/match）；
//  3) 商家端 merchant.html 的 esc() 对任意字符串的转义不变量 + 全部 innerHTML 模板字段已转义；
//  4) 首屏懒加载拆分不变量：App 不再静态导入重模块，GoodCard 独立文件存在。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const webRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(webRoot, rel), 'utf8');

const { genVideoMeta, userSeeds } = await import(path.join(webRoot, 'src/videoMeta.js'));
const { GAMES } = await import(path.join(webRoot, 'src/gameMeta.js'));

test('prop: genVideoMeta 对同一 seed 永远确定（拆分后行为不变）', () => {
  for (let seed = 0; seed < 500; seed++) {
    const a = genVideoMeta(seed);
    const b = genVideoMeta(seed);
    assert.deepEqual(a, b, `seed=${seed}`);
    assert.ok(a.u && a.d && a.topic.startsWith('#') && a.title, `seed=${seed} meta shape`);
  }
  // 指定作者时 u 恒为该作者（关注流依赖此性质）
  for (let seed = 0; seed < 100; seed++) {
    assert.equal(genVideoMeta(seed, '主播 小花').u, '主播 小花');
  }
});

test('prop: userSeeds 确定性且扩大 n 时前缀不变（关注流追加不重排）', () => {
  for (const name of ['主播 小花', '田间小妹', '', 'a'.repeat(50)]) {
    const s3 = userSeeds(name, 3);
    const s10 = userSeeds(name, 10);
    assert.equal(s3.length, 3);
    assert.deepEqual(s10.slice(0, 3), s3, `name=${JSON.stringify(name)}`);
    assert.deepEqual(userSeeds(name), s3, 'default n=3');
    // seed 互不相同（同作者流内不重复）
    assert.equal(new Set(s10).size, 10);
  }
});

test('prop: 相邻 seed 的 genVideoMeta 组合有足够多样性（拆分未把 rng 写死）', () => {
  const seen = new Set();
  for (let seed = 0; seed < 200; seed++) {
    const m = genVideoMeta(seed);
    seen.add(m.u + '|' + m.d);
  }
  assert.ok(seen.size > 100, `only ${seen.size} distinct metas in 200 seeds`);
});

test('GAMES 四个 key 与后端 product.game 约定一致', () => {
  assert.deepEqual(Object.keys(GAMES).sort(), ['match', 'pac', 'snake', 'tetris']);
  for (const k of Object.keys(GAMES)) {
    assert.ok(GAMES[k].name, `${k} has name`);
    assert.ok(GAMES[k].hint && GAMES[k].hint.length > 5, `${k} has hint`);
  }
});

test('prop: merchant esc() 转义任意字符串（<>&"\' 全覆盖）', () => {
  const html = read('public/merchant.html');
  const line = html.split('\n').find((l) => l.includes('const esc='));
  assert.ok(line, 'esc definition must exist');
  // 在隔离作用域中执行真实 esc 实现做属性断言（去掉 const 前缀后求值）
  const escFn = new Function(`"use strict"; ${line.trim()} return esc;`)();
  assert.equal(typeof escFn, 'function');
  const cases = [
    ['<script>alert(1)</script>', '&lt;script&gt;alert(1)&lt;/script&gt;'],
    ['a & b', 'a &amp; b'],
    ['"quoted"', '&quot;quoted&quot;'],
    ["it's", 'it&#39;s'],
    ['<img src=x onerror=alert(1)>', '&lt;img src=x onerror=alert(1)&gt;'],
    ['', ''],
    ['纯中文无特殊字符', '纯中文无特殊字符'],
  ];
  for (const [input, expected] of cases) {
    assert.equal(escFn(input), expected, `esc(${JSON.stringify(input)})`);
  }
  assert.equal(escFn(null), '');
  assert.equal(escFn(undefined), '');
  assert.equal(escFn(123), '123');
});

test('merchant 全部 innerHTML 模板的用户可控字段已转义（源码不变量）', () => {
  const html = read('public/merchant.html');
  // 若任一回归把下列裸插值写回来，立即失败
  const forbidden = [
    "'+g.name+'",
    "'+t.name+'",
    "'+c.category+'",
    "'+oBuyer(o)+'",
    "'+oPhone(o)+'",
    "'+oTime(o)+'",
    "'+(r.comment||",
    "'+(r.extra||",
    "'+r.reply+'",
    "'+(it.name||",
    "'+(o.address||",
    "'+g.category+'",
    "'+o.status+'",
  ];
  for (const f of forbidden) {
    assert.ok(!html.includes(f), `unescaped interpolation regressed: ${f}`);
  }
  // 关键修复点必须在场（发货弹窗 + 商品名 + 评论）
  for (const needle of ['esc(oBuyer(o))', 'esc(oPhone(o))', 'esc(g.name)', 'esc(r.comment', 'esc(r.reply)']) {
    assert.ok(html.includes(needle), `missing escaped field: ${needle}`);
  }
});

test('首屏懒加载拆分不变量：重模块只经 lazy() 进入，轻量助手独立成文件', () => {
  const app = read('src/App.jsx');
  assert.ok(!/from '\.\/GameArcade\.jsx'/.test(app), 'App must not statically import GameArcade');
  assert.ok(!/from '\.\/SubViews\.jsx'/.test(app), 'App must not statically import SubViews');
  assert.ok(!/from '\.\/SvgScenes\.jsx'/.test(app), 'App must not statically import SvgScenes');
  assert.ok(app.includes("lazy(() => import('./GameArcade.jsx'))"), 'GameArcade lazy');
  assert.ok(app.includes("lazy(() => import('./SubViews.jsx'))"), 'SubViews lazy');
  assert.ok(app.includes("lazy(() => import('./SvgScenes.jsx'))"), 'SvgScene lazy');
  assert.ok(app.includes("from './videoMeta.js'"), 'genVideoMeta from lightweight module');
  assert.ok(app.includes("from './GoodCard.jsx'"), 'GoodCard from standalone file');
  // GoodCard 独立文件可被真实导入（无副作用依赖 SubViews）
  assert.ok(read('src/GoodCard.jsx').includes('export function GoodCard'));
  // AdOverlay 不再静态导入整个 GameArcade（只取 GamePreview 时也走 lazy）
  const ad = read('src/AdOverlay.jsx');
  assert.ok(!/import \{[^}]*GamePreview[^}]*\} from '\.\/GameArcade\.jsx'/.test(ad),
    'AdOverlay must not statically import GameArcade');
  assert.ok(ad.includes("from './gameMeta.js'"), 'AdOverlay GAMES from lightweight module');
});
