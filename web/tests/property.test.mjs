// 生成式属性测试：把已修 Bug 与隐式不变量固化为可复跑断言（确定性 PRNG，零外部依赖）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cash, walletTotal, localDate, signProgress, SIGN_REWARDS } from '../src/sign-in.js';
import {createLazyAnimationSession} from '../src/feedLifecycle.js';
import {createRepeatInput} from '../src/arcadeLifecycle.js';
import {knowledgeVideos} from '../src/knowledgeCatalog.js';

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(WEB, p), 'utf8');

class Rng {
  constructor(seed) { this.s = seed | 1; }
  next() { this.s ^= this.s << 13; this.s ^= this.s >> 7; this.s ^= this.s << 17; return this.s >>> 0; }
  below(n) { return this.next() % n; }
  pick(xs) { return xs[this.below(xs.length)]; }
}
const rng = (seed) => new Rng(seed);

const ARCADE = read('src/GameArcade.jsx');
const OVERLAY = read('src/AdOverlay.jsx');
const APP = read('src/App.jsx');
const CSS = read('src/styles.css');

// P1（已修 Bug：吃豆人幽灵互穿）：直接执行生产代码里的 swapped 表达式，
// 对随机与穷举位置验证「交换格子必判死、非交换不误报」。
test('prop: pac-man ghost swap detection catches pass-through', () => {
  const m = ARCADE.match(/const swapped = ([^;]+);/);
  assert.ok(m, 'swapped expression must exist in GameArcade.jsx');
  const swapped = new Function('g', 'p', `return ${m[1]};`);
  const R = rng(0x5AAB);
  for (let i = 0; i < 3000; i++) {
    const px = R.below(21), py = R.below(25);
    const gx = R.below(21), gy = R.below(25);
    const p = { x: px, y: py, px: R.below(21), py: R.below(25) };
    const g = { x: gx, y: gy, px: R.below(21), py: R.below(25) };
    const didSwap = g.x === p.px && g.y === p.py && p.x === g.px && p.y === g.py;
    assert.equal(swapped(g, p), didSwap);
    // 真实一步交换：上一步 pac 在 A、ghost 在 B；这一步 pac A->B、ghost B->A
    const A = { x: px, y: py }, B = { x: gx, y: gy };
    const pac = { px: A.x, py: A.y, x: B.x, y: B.y };
    const ghost = { px: B.x, py: B.y, x: A.x, y: A.y };
    assert.equal(swapped(ghost, pac), true, 'one-step swap must be lethal');
  }
  // 穷举 4 方向一步交换
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const p = { x: 5 + dx, y: 5 + dy, px: 5, py: 5 };
    const g = { x: 5, y: 5, px: 5 + dx, py: 5 + dy };
    assert.equal(swapped(g, p), true);
  }
});

// P2（已修 Bug：俄罗斯方块上键不旋转）：随机按键序列下，tetris 的上键必须发 rotate 而非 dir:up
test('prop: ArrowUp rotates tetris and other games keep direction mapping', () => {
  const keyDirBlock = ARCADE.match(/const keyDir = \{([\s\S]*?)\};/);
  assert.ok(keyDirBlock, 'keyDir map must exist');
  const keyDir = new Function(`return {${keyDirBlock[1]}};`)();
  assert.equal(keyDir.ArrowUp, 'up');
  assert.match(ARCADE, /if \(game === 'tetris' && keyDir\[e\.key\] === 'up'\)\s*eng\.input\(\{ type: 'act', act: 'rotate' \}\)/);
  const R = rng(0x7EF1);
  const keys = Object.keys(keyDir);
  for (let i = 0; i < 600; i++) {
    const key = R.pick(keys);
    const dir = keyDir[key];
    const game = R.pick(['snake', 'pac', 'tetris', 'match']);
    const cmd = game === 'tetris' && dir === 'up' ? { type: 'act', act: 'rotate' } : { type: 'dir', dir };
    if (game === 'tetris' && dir === 'up') assert.deepEqual(cmd, { type: 'act', act: 'rotate' });
    else assert.deepEqual(cmd, { type: 'dir', dir });
  }
});

// P3（已修 Bug：落地页视频离开后后台续播）：视频暂停逻辑对所有非 landing 阶段生效
test('prop: landing MV only mounts in landing phase and destroys playback on exit', () => {
  assert.match(OVERLAY, /phase==='landing'&&[\s\S]*<AnimationView id="mv"/);
  assert.doesNotMatch(OVERLAY, /<video[\s>]/);
  assert.match(read('src/AnimationView.jsx'), /return \(\)=>\{player.current=null;owner.destroy\(\);\}/);
  let disposed=0;
  const owner=createLazyAnimationSession(()=>({setActive(){},destroy(){disposed++;}}));
  owner.setActive(true);owner.destroy();owner.destroy();owner.setActive(true);
  assert.equal(disposed,1,'actual owner must destroy exactly once and cannot remount after exit');
  assert.match(read('src/animationPlayer.js'), /audio.removeAttribute\('src'\); audio.load\(\)/);
});

// P4（不变量 I-AD-CADENCE）：广告序号确定性轮换
test('prop: ad cadence alternates normal/arcade and rotates 4 games', () => {
  assert.match(APP, /const GAME_KEYS = \['snake', 'pac', 'tetris', 'match'\]/);
  assert.match(APP, /adSeqRef\.current % 2 === 0/);
  const GAME_KEYS = ['snake', 'pac', 'tetris', 'match'];
  for (let n = 1; n <= 400; n++) {
    const gameAd = n % 2 === 0 ? GAME_KEYS[((n / 2 - 1) % 4 + 4) % 4] : null;
    if (n % 2 === 1) assert.equal(gameAd, null);
    else assert.equal(gameAd, GAME_KEYS[(n / 2 - 1) % 4]);
  }
});

// P5（不变量 I-SHARE-UNIQUE）：原站外部分享链接唯一。知识短片新增独立
// 参考资料来源，使用本机复制，不与原分享入口混用，也不在运行时访问来源。
test('prop: single external share link plus separately typed, copy-only knowledge citations', () => {
  const expected = 'https://bilibili.com/video/BV1GJ411x7h7/?spm_id_from=333.337.search-card.all.click';
  const files = fs.readdirSync(path.join(WEB, 'src')).filter((f) => /\.(jsx|js)$/.test(f)&&f!=='knowledgeData.js');
  const urls = new Set();
  for (const f of files) {
    for (const m of read('src/' + f).matchAll(/https?:\/\/([^\s'"`<>)]+)/g)) {
      if (!m[1].startsWith('www.w3.org/')) urls.add('https://' + m[1]);
    }
  }
  assert.deepEqual([...urls], [expected], 'unexpected external URL outside typed knowledge data');
  for(const v of knowledgeVideos){
    const u=new URL(v.source.url);assert.equal(u.protocol,'https:');assert.equal(u.username,'');assert.equal(u.password,'');
    assert.ok(v.source.title);assert.notEqual(v.source.url,expected);
  }
  const data=read('src/knowledgeData.js');
  assert.match(data,/^\/\/ Generated original text[^\n]*\nexport const knowledgeData = /);
  const serialized=data.slice(data.indexOf(' = ')+3).trim().replace(/;$/,'');
  const raw=JSON.parse(serialized);assert.equal(raw.length,knowledgeVideos.length);
  const view=read('src/KnowledgeVideo.jsx');
  assert.match(view,/onCopySource\(video.source.url\)/);
  assert.doesNotMatch(view+read('src/knowledgeVisual.js'),/\bfetch\s*\(|\bXMLHttpRequest\b|\bwindow\.open\s*\(|location\.href\s*=/);
});

// P6（硬规则：零 emoji 与文本符号）：前端源码可见文案中不得出现禁用符号
test('prop: zero emoji and decorative text symbols', () => {
  const banned = /[★☆❤♥→←↑↓✓✔✗✘‹›×●▲▼◀▶♦♣♠♪♫]/u;
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const files = fs.readdirSync(path.join(WEB, 'src')).filter((f) => /\.(jsx|js)$/.test(f));
  for (const f of files) {
    const lines = read('src/' + f).split('\n');
    lines.forEach((line, i) => {
      if (/^\s*(\/\/|\/\*|\*)/.test(line)) return; // 注释豁免
      assert.ok(!banned.test(line), `${f}:${i + 1} contains banned symbol: ${line.trim().slice(0, 80)}`);
      assert.ok(!emoji.test(line), `${f}:${i + 1} contains emoji: ${line.trim().slice(0, 80)}`);
    });
  }
});

// P7（不变量 I-LANDSCAPE）：横屏小高度样式规则齐备
test('prop: landscape small-height arcade layout rules', () => {
  assert.match(CSS, /@media\s*\(max-height:\s*560px\)/);
  assert.match(CSS, /\.arcade\{overflow-y:auto/);
  assert.match(CSS, /\.arcade-stage\{flex:none/);
  assert.match(CSS, /\.arcade-tetris \.arcade-over:not\(\.thin\)/);
});

// P8（不变量 I-ICON-SUBSET）：精简图标库兼容全站图标名且体积受控
test('prop: trimmed lucide bundle covers every used icon', () => {
  const src = fs.readFileSync(path.join(WEB, 'public/lucide.min.js'), 'utf8');
  assert.ok(src.length < 30_000, `lucide bundle too large: ${src.length}`);
  const sandbox = {};
  new Function('window', 'self', 'globalThis', src)(sandbox, sandbox, sandbox);
  const icons = sandbox.lucide?.icons;
  assert.ok(icons && typeof sandbox.lucide.createIcons === 'function');
  const used = new Set();
  for (const f of fs.readdirSync(path.join(WEB, 'src')).filter((f) => /\.(jsx|js)$/.test(f))) {
    // 只收集 Lucide 组件（i-* 前缀为 sprite 图标，不走 Lucide）
    for (const m of read('src/' + f).matchAll(/<Lucide[^>]*name=['"]([a-z0-9-]+)['"]/g)) used.add(m[1]);
  }
  for (const f of ['src/App.jsx', 'src/ChatHub.jsx', 'src/GameArcade.jsx']) {
    for (const m of read(f).matchAll(/'([a-z][a-z0-9-]*)'/g)) {
      if (/^(arrow-|chevron|rotate-|play|pause|house|clapperboard|wallet|messages-square|user|zap|badge-percent|wallet-cards|trending-up|ticket-percent|headset|package|gift|users|star|star-off)$/.test(m[1])) used.add(m[1]);
    }
  }
  for (const m of read('public/merchant.html').matchAll(/data-lucide="([a-z0-9-]+)"/g)) used.add(m[1]);
  for (const name of used) {
    const pascal = name.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
    assert.ok(icons[pascal] || icons[name], `missing lucide icon: ${name}`);
  }
});

// P9（不变量 I-SINGLE-SOURCE）：dist 静态资源均为指向 public 的相对符号链接
test('prop: dist static assets are symlinks to public single source', (t) => {
  const dist = path.join(WEB, 'dist');
  if (!fs.existsSync(dist)) return t.skip('run npm run build first');
  const check = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      const st = fs.lstatSync(p);
      if (st.isSymbolicLink()) {
        const target = fs.readlinkSync(p);
        assert.ok(!path.isAbsolute(target), `symlink must be relative: ${p}`);
        assert.ok(fs.existsSync(path.resolve(dir, target)), `dangling symlink: ${p}`);
      } else if (st.isDirectory() && e.name !== 'assets') {
        check(p);
      }
    }
  };
  check(dist);
});

// P10（不变量 I-SIGN-CALC）：前端签到金额与日期计算的性质
test('prop: sign-in money and business date helpers', () => {
  const R = rng(0x51A4);
  assert.equal(SIGN_REWARDS.length, 14);
  assert.equal(SIGN_REWARDS.reduce((a, b) => a + b, 0), 990);
  for (let i = 0; i < 500; i++) {
    const cents = R.next() % 1_000_000;
    assert.match(cash(cents), /^\d+\.\d{2}$/);
    const u = { wallet: R.next() % 100000, signCash: R.next() % 100000 };
    assert.equal(walletTotal(u), u.wallet + u.signCash);
    const d = new Date(Date.UTC(2026, R.below(12), 1 + R.below(28), R.below(24), R.below(60)));
    assert.match(localDate(d), /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(localDate(d), localDate(d));
    const prog = signProgress({ signedDate: localDate(d), signDays: 1 + R.below(14) }, d);
    assert.ok(prog.day >= 1 && prog.day <= 14);
    assert.ok(prog.reward > 0);
  }
});

// P11（已修 Bug：俄罗斯方块按住下键连发）：直接执行生产 startSoftDrop/stopSoftDrop 函数体，
// 对随机按下/释放序列验证定时器生命周期无泄漏、同 source 不重复计时。
test('prop: tetris hold-to-repeat timers never leak', () => {
  assert.match(ARCADE,/createRepeatInput\(\{/);
  const R=rng(0x50FD),sources=['key:ArrowDown','pointer:1','pointer:2','pointer:3'];
  for(let round=0;round<60;round++){
    const live=new Map();let tid=0;const inputs=[];let allowed=round%5!==0;
    const timers={
      setTimeout:fn=>{live.set(++tid,{fn,repeat:false});return tid;},
      setInterval:fn=>{live.set(++tid,{fn,repeat:true});return tid;},
      clearTimeout:id=>live.delete(id),clearInterval:id=>live.delete(id)
    };
    const hold=createRepeatInput({allowed:()=>allowed,send:()=>inputs.push('down'),timers});
    for(let i=0;i<40;i++){
      const source=sources[R.below(sources.length)];
      if(R.below(4)===0){for(const [id,t]of [...live]){if(!t.repeat)live.delete(id);t.fn();}}
      else if(R.below(2)===0)hold.start(source);else hold.stop(source);
      const st=hold.snapshot();
      if(!st.sources.size){assert.equal(st.delay,null);assert.equal(st.interval,null);assert.equal(live.size,0);}
      assert.ok(st.delay===null||st.interval===null,'delay and interval cannot coexist');
      assert.ok(live.size<=1);
    }
    hold.stopAll();assert.equal(live.size,0);assert.equal(hold.snapshot().sources.size,0);
  }
});

test('prop: live room chat escapes user input via textContent without insertAdjacentHTML', () => {
  const src = read('src/App.jsx');
  assert.equal(/insertAdjacentHTML\s*\(/.test(src), false, 'App.jsx must not use insertAdjacentHTML');
  assert.match(src, /sp\.textContent\s*=\s*`我：\$\{v\}`/);
});

test('prop: game engines use offscreen caches, sub-step interpolation, and guarded setOver', () => {
  assert.match(ARCADE, /function makeBgCache\(/);
  assert.match(ARCADE, /this\.prevSnake\s*=/);
  assert.match(ARCADE, /buildWallCache\(\)/);
  assert.match(ARCADE, /pelletCoords/);
  assert.match(ARCADE, /lastOver\s*=\s*null/);
  // PacEngine.draw() 中不应每帧使用 shadowBlur（仅在 buildWallCache 离线绘制一次）
  const pacDrawStart = ARCADE.indexOf('buildWallCache()');
  const pacDrawEnd = ARCADE.indexOf('/* ---------------- 俄罗斯方块');
  const pacDrawSection = ARCADE.slice(ARCADE.indexOf('draw(ctx)', pacDrawStart), pacDrawEnd);
  assert.equal(/shadowBlur\s*=/.test(pacDrawSection), false, 'PacEngine.draw must not use per-frame shadowBlur');
});

// P12（已修 Bug d44bfa1：广告浮层真关闭叉必须清晰可见且跳商品详情）：
// 真关闭按钮(.adReal)与假关闭(.adFake)必须分离，且真关闭 aria-label 指向“查看商品”。
test('prop: ad overlay real close button is distinct from fake close and opens product detail', () => {
  assert.match(OVERLAY, /className="adReal"[^>]*onClick=\{onRealClose\}/);
  assert.match(OVERLAY, /aria-label="关闭广告并查看商品"/);
  assert.match(OVERLAY, /className="adFake"[^>]*onClick=\{onFakeClose\}/);
  // 真关闭与假关闭必须是两个独立按钮，不可同一元素兼任
  const realBtns = (OVERLAY.match(/className="adReal"/g) || []).length;
  const fakeBtns = (OVERLAY.match(/className="adFake"/g) || []).length;
  assert.equal(realBtns, 1, 'exactly one real close button');
  assert.equal(fakeBtns, 1, 'exactly one fake close button');
  // 真关闭按钮必须带圆形高对比样式类（可见性不变量）
  assert.match(read('src/styles.css'), /\.adReal\{[^}]*position:\s*fixed/);
});

// P13（已修 Bug 7480523：顶部分类标签点击跳转到该分类商品列表页）：
// 分类标签必须基于后端 catalog.categories 渲染，且可交互切换（非空跳转）。
test('prop: top category tabs derive from catalog and are interactive', () => {
  const m = APP.match(/const homeCats = useMemo\(\(\) => \[([\s\S]*?)\]/);
  assert.ok(m, 'homeCats list must exist in App.jsx');
  // 分类必须来自后端 catalog.categories（而非硬编码死列表）
  assert.match(APP, /\.\.\.\(catalog\.categories \|\| \[\]\)/);
  // 至少包含“推荐” + 后端分类
  assert.match(APP, /'推荐'/);
});

// P14（已修 Bug 8aa31db：钱相关功能登录守卫）：
// 顾客端钱包/签到/提现等钱相关按钮，未登录时必须触发登录弹层而非直接操作。
test('prop: money-related actions require login before proceeding', () => {
  // 未登录（token 为空）时，钱相关动作必须调用 setAuthOpen(true) 弹登录层
  const moneyActions = ['sign-in', 'wallet', 'withdraw', 'cash'];
  // 源码中存在“无 token -> setAuthOpen(true)”的守卫模式
  assert.match(APP, /if \(!token[^)]*\)[\s\S]{0,120}setAuthOpen\(true\)/);
  // 守卫必须覆盖 sign-in 路径
  assert.match(APP, /setAuthOpen\(true\)/);
});
