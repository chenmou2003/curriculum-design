// 题材种子库：生物 × 动作 × 背景
// 短视频页每次下滑都用 seed 从库里随机组合出「谁在干什么、在哪儿」，
// 6048 种组合 × 配色变体，理论上可以无限刷不重样。

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- 主体（24 种生物）
// pals: [身体色, 腹部/浅色, 强调色(嘴/脚/配件)]
export const SUBJECTS = [
  // —— 鸟类 ——
  { key: 'pelican', name: '鹈鹕', kind: 'bird', h: 145, neck: 'long', beak: 'pouch', tail: 'fan',
    pals: [['#f5f3ea', '#ffffff', '#f0a93b'], ['#e7e5d8', '#fbfaf4', '#e79b2e'], ['#efe9d8', '#fffdf6', '#f7c04a']] },
  { key: 'penguin', name: '企鹅', kind: 'bird', h: 122, beak: 'point', tuxedo: true,
    pals: [['#2b3446', '#fdfbf3', '#f2b134'], ['#33405a', '#ffffff', '#f0a93b'], ['#1f2733', '#f7f4ea', '#f7c04a']] },
  { key: 'duck', name: '鸭子', kind: 'bird', h: 122, beak: 'flat',
    pals: [['#ffe08a', '#fff6d6', '#f2953f'], ['#f8f2d9', '#ffffff', '#e07b39'], ['#ffe9a8', '#fffdf0', '#ef9440']] },
  { key: 'parrot', name: '鹦鹉', kind: 'bird', h: 122, beak: 'hook', crest: true,
    pals: [['#2fae63', '#bdeec9', '#f2c33c'], ['#2b9bd6', '#cdeaf8', '#f26d3d'], ['#e2533f', '#ffd0c2', '#f2c33c']] },
  { key: 'owl', name: '猫头鹰', kind: 'bird', h: 126, beak: 'hook', roundhead: true,
    pals: [['#a8763f', '#e6c893', '#f2c33c'], ['#8b6242', '#d8b487', '#f2a33c'], ['#6f5a4a', '#cbb08c', '#efb83c']] },
  { key: 'peacock', name: '孔雀', kind: 'bird', h: 122, beak: 'point', tail: 'fanbig',
    pals: [['#2f7fd0', '#cfe6f7', '#f2c33c'], ['#3f9b7a', '#d6f0e4', '#f2c33c'], ['#7a5bc0', '#e0d6f7', '#f2c33c']] },
  { key: 'turkey', name: '火鸡', kind: 'bird', h: 122, beak: 'point', wattle: true,
    pals: [['#8a5a3b', '#d8b48f', '#d94f4f'], ['#9c6a45', '#e3c6a3', '#e05a4f'], ['#7a4c33', '#c9a480', '#c94848']] },
  // —— 走兽 ——
  { key: 'cat', name: '猫', kind: 'quad', h: 110, ears: 'cat', tail: 'long',
    pals: [['#f0a54c', '#ffe6c4', '#f07c3c'], ['#8f8f98', '#e6e6ec', '#d8a06a'], ['#3f3f46', '#b9b9c4', '#f0a54c']] },
  { key: 'dog', name: '狗', kind: 'quad', h: 105, ears: 'floppy', tail: 'curl',
    pals: [['#d9a86a', '#f4dfc0', '#6f4a2a'], ['#f0e3d0', '#ffffff', '#c08b52'], ['#4a4a52', '#b0b0bb', '#e0b070']] },
  { key: 'fox', name: '狐狸', kind: 'quad', h: 112, ears: 'point', tail: 'bushy',
    pals: [['#e2712f', '#fbe3cd', '#3b3b46'], ['#d2622a', '#f7dcc4', '#33333d'], ['#c95f2c', '#f6d8bf', '#2f2f38']] },
  { key: 'panda', name: '熊猫', kind: 'quad', h: 112, ears: 'round', patch: true, tail: 'short',
    pals: [['#f7f5f0', '#ffffff', '#2b2b33'], ['#efece4', '#ffffff', '#33333d'], ['#fbf9f4', '#ffffff', '#23232b']] },
  { key: 'sheep', name: '绵羊', kind: 'quad', h: 100, fluffy: true, ears: 'side', tail: 'short',
    pals: [['#f4f1e8', '#ffffff', '#4b4b55'], ['#eee9dc', '#fffdf6', '#55555f'], ['#f7f5ee', '#ffffff', '#3f3f48']] },
  { key: 'rabbit', name: '兔子', kind: 'quad', h: 125, ears: 'long', tail: 'puff',
    pals: [['#f3ece2', '#ffffff', '#e5a0a8'], ['#d9cfc4', '#f7f2ea', '#cf8f98'], ['#f7f1e8', '#ffffff', '#d98f9a']] },
  { key: 'deer', name: '鹿', kind: 'quad', h: 150, ears: 'side', antler: true, tail: 'short', legs: 'long',
    pals: [['#b98a58', '#f0dcbe', '#6b4a2c'], ['#a87e4e', '#ecd9ba', '#5e3f24'], ['#c4975f', '#f4e3c8', '#77512e']] },
  { key: 'koala', name: '考拉', kind: 'quad', h: 112, ears: 'biground', tail: 'none',
    pals: [['#a9a6a0', '#e2e0da', '#4a4740'], ['#9c9a95', '#d8d6d0', '#44413b'], ['#b5b2ab', '#eae8e2', '#514e46']] },
  // —— 圆滚滚 ——
  { key: 'hedgehog', name: '刺猬', kind: 'round', h: 88, spines: true, ears: 'round', tail: 'none',
    pals: [['#a98a63', '#f0e3cd', '#3d3a33'], ['#9c7f5c', '#ecdfc8', '#36342e'], ['#b59470', '#f5ead6', '#45423a']] },
  { key: 'turtle', name: '乌龟', kind: 'round', h: 80, shell: true, ears: 'none', tail: 'none',
    pals: [['#4f9e5f', '#cfe8b8', '#e0b23f'], ['#3f8f57', '#c5e2ae', '#d4a13a'], ['#5aa869', '#d8ecc2', '#e8bd4a']] },
  { key: 'frog', name: '青蛙', kind: 'round', h: 78, frog: true, ears: 'none', tail: 'none',
    pals: [['#5faf4a', '#d4ecb8', '#e8663f'], ['#4f9e46', '#cbe8b4', '#e05c39'], ['#6bbd54', '#dcf0c2', '#ef7048']] },
  // —— 高个子 ——
  { key: 'alpaca', name: '羊驼', kind: 'tall', h: 185, fluffy: true, ears: 'long',
    pals: [['#e5dcc9', '#faf6ec', '#8a7f6a'], ['#d8cdb4', '#f4eee0', '#7d735f'], ['#ece3d2', '#fdfaf2', '#948872']] },
  { key: 'giraffe', name: '长颈鹿', kind: 'tall', h: 210, spots: true, ears: 'side',
    pals: [['#f0c069', '#fbe6c0', '#a5673a'], ['#e8b45c', '#f7dcae', '#9c5f34'], ['#f5cd7c', '#fdf0d2', '#b06f3e']] },
  { key: 'ostrich', name: '鸵鸟', kind: 'tall', h: 175, beak: 'flat', legs: 'long', body: 'dark',
    pals: [['#3a3a44', '#f2f0ea', '#e8a04a'], ['#43434e', '#f7f5ef', '#dd9340'], ['#2f2f38', '#eceae3', '#f0ab55']] },
  // —— 海陆空其他 ——
  { key: 'octopus', name: '章鱼', kind: 'sea', h: 110,
    pals: [['#b071c9', '#e5c8f2', '#f2a0c0'], ['#9a5cb8', '#dcb8ec', '#ef8fb6'], ['#c483d6', '#eed4f7', '#f5adc6']] },
  { key: 'crab', name: '螃蟹', kind: 'sea', h: 66, crab: true,
    pals: [['#e05a4a', '#f7b0a4', '#ffd54f'], ['#d94f43', '#f3a79b', '#f2c33c'], ['#e8665a', '#f9bdb2', '#ffdd66']] },
  { key: 'bee', name: '蜜蜂', kind: 'insect', h: 80,
    pals: [['#f5c93f', '#3a3a44', '#2b2b33'], ['#e8b833', '#33333c', '#25252c'], ['#f7d25a', '#42424c', '#2f2f38']] },
];

// ---------------------------------------------------------------- 动作（18 种）
// lift：主体相对地面的抬升像素；shift：主体横向偏移
export const ACTIONS = [
  { key: 'bike', name: '骑自行车', prop: 'bike', lift: 26 },
  { key: 'skate', name: '滑滑板', prop: 'skate', lift: 4 },
  { key: 'surf', name: '冲浪', prop: 'surf', lift: 2 },
  { key: 'ski', name: '滑雪', prop: 'ski', lift: 12 },
  { key: 'boat', name: '划船', prop: 'boat', lift: 16 },
  { key: 'fish', name: '钓鱼', prop: 'fish', lift: 0 },
  { key: 'picnic', name: '野餐', prop: 'picnic', lift: 0 },
  { key: 'dance', name: '跳舞', prop: 'dance', lift: 0 },
  { key: 'read', name: '看书', prop: 'read', lift: 0 },
  { key: 'bake', name: '烘焙蛋糕', prop: 'bake', lift: 0 },
  { key: 'umbrella', name: '撑伞', prop: 'umbrella', lift: 0 },
  { key: 'icecream', name: '举冰淇淋', prop: 'icecream', lift: 0 },
  { key: 'guitar', name: '弹吉他', prop: 'guitar', lift: 0 },
  { key: 'water', name: '浇花', prop: 'water', lift: 0 },
  { key: 'cart', name: '推购物车', prop: 'cart', lift: 0, shift: -30 },
  { key: 'balloon', name: '举气球', prop: 'balloon', lift: 0 },
  { key: 'moto', name: '骑摩托', prop: 'moto', lift: 28 },
  { key: 'camera', name: '拍风景', prop: 'camera', lift: 0 },
];

// ---------------------------------------------------------------- 背景（14 种）
export const BACKGROUNDS = [
  { key: 'beach', name: '沙滩日落', ground: 560 },
  { key: 'sea', name: '碧海晴空', ground: 545 },
  { key: 'city', name: '城市夜景', ground: 572 },
  { key: 'forest', name: '森林晨雾', ground: 558 },
  { key: 'snow', name: '雪山之巅', ground: 552 },
  { key: 'field', name: '草原黄昏', ground: 566 },
  { key: 'space', name: '星空月球', ground: 470, float: true },
  { key: 'kitchen', name: '温暖厨房', ground: 586 },
  { key: 'rain', name: '雨夜街道', ground: 572 },
  { key: 'roof', name: '屋顶日落', ground: 556 },
  { key: 'sakura', name: '樱花树下', ground: 560 },
  { key: 'desert', name: '沙漠绿洲', ground: 566 },
  { key: 'autumn', name: '秋日田野', ground: 562 },
  { key: 'cafe', name: '复古咖啡馆', ground: 588 },
];

export const SEED_COUNT = SUBJECTS.length * ACTIONS.length * BACKGROUNDS.length;

// seed → 原始三元组（hash 决定）
function pickFor(seed) {
  const r = rng((seed >>> 0) + 1013904223);
  return {
    subject: SUBJECTS[Math.floor(r() * SUBJECTS.length)],
    action: ACTIONS[Math.floor(r() * ACTIONS.length)],
    bg: BACKGROUNDS[Math.floor(r() * BACKGROUNDS.length)],
  };
}

function sameTriple(a, b) {
  return a.subject.key === b.subject.key && a.action.key === b.action.key && a.bg.key === b.bg.key;
}

function actionAt(i) {
  return ACTIONS[((i % ACTIONS.length) + ACTIONS.length) % ACTIONS.length];
}

// 相邻 seed 解析：保证连续下滑不会撞出同一张画面
function resolve(seed) {
  const cur = pickFor(seed);
  const prevRaw = pickFor(seed - 1);
  const prev2Raw = pickFor(seed - 2);
  const prevIdx = ACTIONS.findIndex((a) => a.key === prevRaw.action.key);
  const prev = sameTriple(prevRaw, prev2Raw) ? { ...prevRaw, action: actionAt(prevIdx + 7) } : prevRaw;
  if (sameTriple(cur, prev)) {
    const curIdx = ACTIONS.findIndex((a) => a.key === cur.action.key);
    const prevActIdx = ACTIONS.findIndex((a) => a.key === prev.action.key);
    const alt = ACTIONS.findIndex((a) => a.key !== cur.action.key && a.key !== prev.action.key);
    const sameFrame = cur.subject.key === prev.subject.key && cur.bg.key === prev.bg.key;
    const action = sameFrame && alt >= 0 ? ACTIONS[alt] : actionAt(Math.max(curIdx, prevActIdx) + 7);
    return { ...cur, action };
  }
  return cur;
}

// seed → 题材三元组（同一个 seed 永远得到同一张画面，且与上一条不同）
export function pickTopic(seed) {
  const t = resolve(seed);
  const r = rng((seed >>> 0) * 31 + 977);
  const pal = t.subject.pals[Math.floor(r() * t.subject.pals.length)];
  return { subject: t.subject, action: t.action, bg: t.bg, pal, title: t.subject.name + t.action.name };
}
