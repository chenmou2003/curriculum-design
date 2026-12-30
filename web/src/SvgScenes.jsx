// 题材种子库渲染器：生物 × 动作 × 背景 → 程序化 SVG 动画场景
// seed 决定「谁在干什么、在哪儿」，同 seed 永远同一画面，连刷不重样。
import { pickTopic, rng, SUBJECTS, ACTIONS, BACKGROUNDS, SEED_COUNT } from './topicSeeds.js';

export { pickTopic, rng, SUBJECTS, ACTIONS, BACKGROUNDS, SEED_COUNT };

// ============================================================ 小工具
function eyes(cx, cy, rad, gap) {
  const g = gap === undefined ? rad * 0.95 : gap;
  const p = rad * 0.46;
  return (
    <g>
      <circle cx={cx - g} cy={cy} r={rad} fill="#fff" />
      <circle cx={cx + g} cy={cy} r={rad} fill="#fff" />
      <circle cx={cx - g + rad * 0.22} cy={cy + rad * 0.12} r={p} fill="#2b2b33" />
      <circle cx={cx + g + rad * 0.22} cy={cy + rad * 0.12} r={p} fill="#2b2b33" />
      <circle cx={cx - g + rad * 0.36} cy={cy - rad * 0.26} r={rad * 0.13} fill="#fff" />
      <circle cx={cx + g + rad * 0.36} cy={cy - rad * 0.26} r={rad * 0.13} fill="#fff" />
    </g>
  );
}

function leg(x, top, w, color, foot) {
  return (
    <g key={'l' + x}>
      <path d={'M ' + x + ' ' + top + ' L ' + (x + 2) + ' 0'} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {foot === false ? null : <ellipse cx={x + 4} cy={0} rx={w * 1.5} ry={w * 0.8} fill={color} />}
    </g>
  );
}

// ============================================================ 主体：鸟
function drawBird(s, pal, r) {
  const [body, belly, accent] = pal;
  const neckLen = s.neck === 'long' ? 44 : 24;
  const bodyY = -54, bodyRx = 30, bodyRy = 34;
  const headY = bodyY - neckLen - 22;
  const headR = s.roundhead ? 24 : 20;
  const flap = (1.6 + r() * 1.2).toFixed(2);
  const p = [];

  // 尾羽 / 孔雀开屏
  if (s.tail === 'fanbig') {
    const pivot = bodyY + 16;
    p.push(<g key="fan" opacity=".96">
      <path d={'M -96 ' + pivot + ' A 96 96 0 0 1 96 ' + pivot + ' Z'} fill={body} opacity=".92" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={'rotate(' + (-84 + i * 21) + ' 0 ' + pivot + ')'}>
          <ellipse cx="0" cy={pivot - 46} rx="9" ry="46" fill={i % 2 ? accent : body} opacity=".95" />
          <ellipse cx="0" cy={pivot - 76} rx="8" ry="10" fill={belly} />
          <ellipse cx="0" cy={pivot - 76} rx="4" ry="5" fill="#2f6fb8" />
        </g>
      ))}
    </g>);
  } else if (s.tail === 'fan') {
    p.push(<g key="fan" opacity=".9">
      <path d={'M -16 ' + (bodyY + 10) + ' L -46 ' + (bodyY + 2) + ' L -40 ' + (bodyY + 24) + ' Z'} fill={accent} />
      <path d={'M -16 ' + (bodyY + 12) + ' L -42 ' + (bodyY + 14) + ' L -36 ' + (bodyY + 30) + ' Z'} fill={body} />
    </g>);
  } else {
    p.push(<path key="tail" d={'M -20 ' + (bodyY + 6) + ' L -46 ' + (bodyY + 14) + ' L -24 ' + (bodyY + 26) + ' Z'} fill={body} />);
  }

  // 腿
  p.push(<g key="legs">{leg(-9, bodyY + bodyRy - 10, 5, accent)}{leg(9, bodyY + bodyRy - 10, 5, accent)}</g>);

  // 身体
  p.push(<ellipse key="body" cx="0" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={body} />);
  p.push(<ellipse key="belly" cx="4" cy={bodyY + 10} rx={s.tuxedo ? 24 : 19} ry={s.tuxedo ? 30 : 25} fill={belly} />);

  // 翅膀（拍动）
  p.push(<g key="wing">
    <ellipse cx="-27" cy={bodyY} rx="9" ry="21" fill={body} opacity=".96">
      <animate attributeName="rx" values="9;14;9" dur={flap + 's'} repeatCount="indefinite" />
    </ellipse>
    <ellipse cx="27" cy={bodyY} rx="9" ry="21" fill={body} opacity=".96">
      <animate attributeName="rx" values="9;13;9" dur={flap + 's'} repeatCount="indefinite" />
    </ellipse>
  </g>);

  // 脖子 + 头
  p.push(<rect key="neck" x="-9" y={headY + headR - 8} width="18" height={neckLen + 16} rx="9" fill={body} />);
  p.push(<circle key="head" cx="0" cy={headY} r={headR} fill={body} />);
  p.push(<g key="eyes">{eyes(0, headY - 2, s.roundhead ? 9 : 7, s.roundhead ? 11 : 8)}</g>);

  // 嘴
  const bx = headR - 4;
  if (s.beak === 'pouch') {
    p.push(<g key="beak">
      <path d={'M ' + bx + ' ' + (headY + 2) + ' L ' + (bx + 34) + ' ' + (headY + 9) + ' L ' + (bx + 2) + ' ' + (headY + 14) + ' Z'} fill={accent} />
      <path d={'M ' + (bx + 1) + ' ' + (headY + 12) + ' Q ' + (bx + 32) + ' ' + (headY + 48) + ' ' + (bx - 10) + ' ' + (headY + 26) + ' Z'} fill={accent} />
      <path d={'M ' + (bx + 2) + ' ' + (headY + 14) + ' Q ' + (bx + 24) + ' ' + (headY + 38) + ' ' + (bx - 5) + ' ' + (headY + 24) + ' Z'} fill={belly} opacity=".35" />
    </g>);
  } else if (s.beak === 'flat') {
    p.push(<ellipse key="beak" cx={bx + 12} cy={headY + 10} rx="17" ry="7" fill={accent} />);
  } else if (s.beak === 'hook') {
    p.push(<path key="beak" d={'M ' + bx + ' ' + (headY + 1) + ' Q ' + (bx + 26) + ' ' + (headY + 3) + ' ' + (bx + 15) + ' ' + (headY + 20) + ' Q ' + (bx + 9) + ' ' + (headY + 13) + ' ' + bx + ' ' + (headY + 14) + ' Z'} fill={accent} />);
  } else {
    p.push(<path key="beak" d={'M ' + bx + ' ' + (headY + 1) + ' L ' + (bx + 27) + ' ' + (headY + 8) + ' L ' + bx + ' ' + (headY + 15) + ' Z'} fill={accent} />);
  }

  if (s.crest) p.push(<path key="crest" d={'M -9 ' + (headY - headR + 4) + ' Q 0 ' + (headY - headR - 18) + ' 9 ' + (headY - headR + 4) + ' Z'} fill={accent} />);
  if (s.wattle) p.push(<ellipse key="wattle" cx={bx + 2} cy={headY + 22} rx="4.5" ry="6.5" fill={accent} />);
  if (s.roundhead) p.push(<g key="tuft"><path d={'M -10 ' + (headY - headR + 6) + ' L -4 ' + (headY - headR - 10) + ' L 2 ' + (headY - headR + 4) + ' Z'} fill={accent} /></g>);

  return <g key={'bird-' + s.key}>{p}</g>;
}

// ============================================================ 主体：走兽（侧视）
function drawQuad(s, pal, r) {
  const [body, belly, accent] = pal;
  const bodyY = -42, bodyRx = 40, bodyRy = 24;
  const headCx = 34, headCy = -72, headR = 21;
  const legTop = bodyY + bodyRy - 6;
  const legW = s.legs === 'long' ? 6 : 7;
  const p = [];

  // 尾巴
  if (s.tail === 'bushy') {
    p.push(<g key="tail" transform="translate(-36,-48)">
      <path d="M 0 0 Q -34 -18 -46 6 Q -30 26 2 14 Z" fill={accent} />
      <path d="M -2 2 Q -28 -12 -38 6 Q -24 18 0 12 Z" fill={body} opacity=".9" />
    </g>);
  } else if (s.tail === 'long') {
    p.push(<path key="tail" d="M -36 -46 Q -66 -60 -62 -16" stroke={accent} strokeWidth="8" fill="none" strokeLinecap="round" />);
  } else if (s.tail === 'curl') {
    p.push(<path key="tail" d="M -36 -44 Q -62 -52 -58 -26 Q -54 -14 -44 -22" stroke={accent} strokeWidth="8" fill="none" strokeLinecap="round" />);
  } else if (s.tail === 'puff') {
    p.push(<circle key="tail" cx="-40" cy="-44" r="12" fill={belly} />);
  } else if (s.tail !== 'none') {
    p.push(<ellipse key="tail" cx="-38" cy="-46" rx="12" ry="9" fill={body} />);
  }

  // 腿
  const legColor = s.patch ? accent : body;
  p.push(<g key="legs">
    {leg(-24, legTop, legW, legColor)}
    {leg(-12, legTop, legW, legColor)}
    {leg(14, legTop, legW, legColor)}
    {leg(26, legTop, legW, legColor)}
  </g>);

  // 身体
  p.push(<ellipse key="body" cx="0" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={body} />);
  if (s.fluffy) {
    p.push(<g key="wool" opacity=".95">
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return <circle key={i} cx={Math.cos(a) * bodyRx * 0.92} cy={bodyY + Math.sin(a) * bodyRy * 0.95} r="12" fill={body} />;
      })}
      <circle cx="-14" cy={bodyY - 10} r="12" fill={body} />
    </g>);
  }
  p.push(<ellipse key="belly" cx="4" cy={bodyY + 9} rx="24" ry="12" fill={belly} opacity=".95" />);

  // 脖子 + 头
  p.push(<path key="neck" d={'M 22 ' + (bodyY - 8) + ' Q 34 ' + (bodyY - 26) + ' ' + (headCx - 4) + ' ' + (headCy + 8)} stroke={body} strokeWidth="18" fill="none" strokeLinecap="round" />);
  p.push(<circle key="head" cx={headCx} cy={headCy} r={headR} fill={body} />);
  p.push(<ellipse key="muzzle" cx={headCx + 16} cy={headCy + 7} rx="11" ry="8" fill={belly} />);
  p.push(<circle key="nose" cx={headCx + 24} cy={headCy + 5} r="3.4" fill={accent} />);
  if (s.patch) {
    p.push(<ellipse key="patchL" cx={headCx - 7} cy={headCy - 2} rx="7" ry="9" transform={'rotate(-18 ' + (headCx - 7) + ' ' + (headCy - 2) + ')'} fill={accent} />);
    p.push(<ellipse key="patchR" cx={headCx + 6} cy={headCy - 4} rx="6" ry="8" transform={'rotate(16 ' + (headCx + 6) + ' ' + (headCy - 4) + ')'} fill={accent} />);
  }
  p.push(<g key="eyes">{eyes(headCx, headCy - 4, 6, 8)}</g>);

  // 耳朵
  const e = s.ears;
  if (e === 'cat') {
    p.push(<g key="ears">
      <path d={'M ' + (headCx - 16) + ' ' + (headCy - 12) + ' L ' + (headCx - 12) + ' ' + (headCy - 32) + ' L ' + (headCx - 2) + ' ' + (headCy - 16) + ' Z'} fill={body} />
      <path d={'M ' + (headCx + 2) + ' ' + (headCy - 16) + ' L ' + (headCx + 14) + ' ' + (headCy - 32) + ' L ' + (headCx + 17) + ' ' + (headCy - 10) + ' Z'} fill={body} />
    </g>);
  } else if (e === 'point') {
    p.push(<g key="ears">
      <path d={'M ' + (headCx - 16) + ' ' + (headCy - 12) + ' L ' + (headCx - 20) + ' ' + (headCy - 36) + ' L ' + (headCx - 2) + ' ' + (headCy - 18) + ' Z'} fill={body} />
      <path d={'M ' + (headCx + 4) + ' ' + (headCy - 18) + ' L ' + (headCx + 22) + ' ' + (headCy - 34) + ' L ' + (headCx + 18) + ' ' + (headCy - 8) + ' Z'} fill={body} />
    </g>);
  } else if (e === 'floppy') {
    p.push(<g key="ears">
      <ellipse cx={headCx - 19} cy={headCy - 6} rx="8" ry="16" fill={accent} opacity=".9" />
      <ellipse cx={headCx + 20} cy={headCy - 4} rx="8" ry="15" fill={accent} opacity=".9" />
    </g>);
  } else if (e === 'round') {
    p.push(<g key="ears">
      <circle cx={headCx - 17} cy={headCy - 16} r="8" fill={body} />
      <circle cx={headCx + 16} cy={headCy - 15} r="8" fill={body} />
    </g>);
  } else if (e === 'biground') {
    p.push(<g key="ears">
      <circle cx={headCx - 19} cy={headCy - 18} r="13" fill={body} />
      <circle cx={headCx + 18} cy={headCy - 16} r="13" fill={body} />
      <circle cx={headCx - 19} cy={headCy - 18} r="7" fill={belly} />
      <circle cx={headCx + 18} cy={headCy - 16} r="7" fill={belly} />
    </g>);
  } else if (e === 'long') {
    p.push(<g key="ears">
      <ellipse cx={headCx - 9} cy={headCy - 32} rx="7" ry="24" fill={body} />
      <ellipse cx={headCx + 9} cy={headCy - 32} rx="7" ry="24" fill={body} />
      <ellipse cx={headCx - 9} cy={headCy - 32} rx="3.4" ry="16" fill={belly} />
      <ellipse cx={headCx + 9} cy={headCy - 32} rx="3.4" ry="16" fill={belly} />
    </g>);
  } else if (e === 'side') {
    p.push(<g key="ears">
      <ellipse cx={headCx - 20} cy={headCy - 6} rx="11" ry="7" fill={body} transform="rotate(-20 0 0)" />
      <ellipse cx={headCx + 20} cy={headCy - 6} rx="11" ry="7" fill={body} transform="rotate(20 0 0)" />
    </g>);
  }
  if (s.antler) {
    p.push(<g key="antler" stroke={accent} strokeWidth="4" fill="none" strokeLinecap="round">
      <path d={'M ' + (headCx - 8) + ' ' + (headCy - 16) + ' L ' + (headCx - 16) + ' ' + (headCy - 40) + ' M ' + (headCx - 13) + ' ' + (headCy - 30) + ' L ' + (headCx - 26) + ' ' + (headCy - 36) + ' M ' + (headCx - 15) + ' ' + (headCy - 36) + ' L ' + (headCx - 4) + ' ' + (headCy - 44) + ' M ' + (headCx + 8) + ' ' + (headCy - 16) + ' L ' + (headCx + 18) + ' ' + (headCy - 38) + ' M ' + (headCx + 15) + ' ' + (headCy - 30) + ' L ' + (headCx + 28) + ' ' + (headCy - 34) + ' M ' + (headCx + 17) + ' ' + (headCy - 35) + ' L ' + (headCx + 8) + ' ' + (headCy - 43) + ' '} />
    </g>);
  }
  return <g key={'quad-' + s.key}>{p}</g>;
}

// ============================================================ 主体：圆滚滚
function drawRound(s, pal, r) {
  const [body, belly, accent] = pal;
  const bodyY = -36, bodyRx = 40, bodyRy = 34;
  const headCx = 26, headCy = -62, headR = 18;
  const p = [];

  if (s.spines) {
    p.push(<g key="spines">
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI * (1.06 + (i / 10) * 0.88);
        const x = Math.cos(a) * bodyRx * 0.95, y = bodyY + Math.sin(a) * bodyRy * 0.95;
        const x2 = Math.cos(a) * (bodyRx * 1.3), y2 = bodyY + Math.sin(a) * (bodyRy * 1.28);
        return <path key={i} d={'M ' + (x - 6) + ' ' + y + ' L ' + x2 + ' ' + y2 + ' L ' + (x + 6) + ' ' + y + ' Z'} fill={accent} />;
      })}
    </g>);
  }

  p.push(<g key="legs">{leg(-20, bodyY + bodyRy - 10, 6, accent, false)}{leg(14, bodyY + bodyRy - 10, 6, accent, false)}{leg(-8, bodyY + bodyRy - 10, 6, accent, false)}{leg(26, bodyY + bodyRy - 10, 6, accent, false)}</g>);
  p.push(<ellipse key="body" cx="0" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={body} />);
  p.push(<ellipse key="belly" cx="8" cy={bodyY + 12} rx="24" ry="18" fill={belly} opacity=".95" />);

  if (s.shell) {
    p.push(<g key="shell">
      <ellipse cx="-4" cy={bodyY - 6} rx="32" ry="24" fill={accent} opacity=".9" />
      <path d={'M -30 ' + (bodyY - 10) + ' L -22 ' + (bodyY - 24) + ' L -8 ' + (bodyY - 20) + ' L -2 ' + (bodyY - 30) + ' L 10 ' + (bodyY - 22) + ' L 22 ' + (bodyY - 18) + ' L 22 ' + (bodyY - 4) + ' Z'} fill="none" stroke={belly} strokeWidth="2.4" opacity=".8" />
    </g>);
  }
  if (s.frog) {
    p.push(<g key="frog">
      <ellipse cx={headCx - 8} cy={headCy - 12} rx="10" ry="9" fill={body} />
      <ellipse cx={headCx + 12} cy={headCy - 12} rx="10" ry="9" fill={body} />
      <circle cx={headCx - 8} cy={headCy - 12} r="5.4" fill="#fff" />
      <circle cx={headCx + 12} cy={headCy - 12} r="5.4" fill="#fff" />
      <circle cx={headCx - 8} cy={headCy - 11} r="2.6" fill="#2b2b33" />
      <circle cx={headCx + 12} cy={headCy - 11} r="2.6" fill="#2b2b33" />
      <path d={'M ' + (headCx - 10) + ' ' + (headCy + 8) + ' Q ' + (headCx + 4) + ' ' + (headCy + 16) + ' ' + (headCx + 16) + ' ' + (headCy + 6)} stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="-30" cy={bodyY + 18} rx="16" ry="10" fill={body} />
    </g>);
  } else {
    p.push(<circle key="head" cx={headCx} cy={headCy} r={headR} fill={body} />);
    p.push(<g key="eyes">{eyes(headCx, headCy - 2, 5.6, 7)}</g>);
    p.push(<ellipse key="muzzle" cx={headCx + 14} cy={headCy + 6} rx="9" ry="6.5" fill={belly} />);
    p.push(<circle key="nose" cx={headCx + 20} cy={headCy + 4} r="3" fill={accent} />);
  }
  if (s.ears === 'round') p.push(<g key="ears"><circle cx={headCx - 12} cy={headCy - 16} r="7" fill={body} /><circle cx={headCx + 12} cy={headCy - 15} r="7" fill={body} /></g>);
  return <g key={'round-' + s.key}>{p}</g>;
}

// ============================================================ 主体：高个子
function drawTall(s, pal, r) {
  const [body, belly, accent] = pal;
  const bodyY = -104, bodyRx = 28, bodyRy = 22;
  const neckTop = s.spots ? -166 : -146;
  const headCy = neckTop - 12;
  const legColor = s.body === 'dark' ? body : accent;
  const p = [];

  p.push(<g key="legs">
    {leg(-13, bodyY + bodyRy - 8, 7, legColor)}
    {leg(13, bodyY + bodyRy - 8, 7, legColor)}
  </g>);
  p.push(<ellipse key="body" cx="0" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={body} />);
  if (s.fluffy) {
    p.push(<g key="wool">
      {Array.from({ length: 8 }, (_, i) => {
        const a = Math.PI + (i / 7) * Math.PI;
        return <circle key={i} cx={Math.cos(a) * bodyRx * 0.95} cy={bodyY + Math.sin(a) * bodyRy * 1.05} r="11" fill={body} />;
      })}
    </g>);
  }
  if (s.spots) {
    p.push(<g key="spots" fill={accent} opacity=".85">
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx={-16 + (i % 3) * 16 + (i > 4 ? 6 : 0)} cy={bodyY - 14 + Math.floor(i / 3) * 13} rx="5.5" ry="4.4" />
      ))}
      <ellipse cx="-6" cy={neckTop + 22} rx="4.6" ry="3.8" />
      <ellipse cx="6" cy={neckTop + 44} rx="4.6" ry="3.8" />
    </g>);
  }
  p.push(<path key="neck" d={'M 0 ' + (bodyY - 10) + ' Q 4 ' + ((bodyY + neckTop) / 2) + ' 2 ' + (neckTop + 8)} stroke={body} strokeWidth={s.spots ? 13 : 15} fill="none" strokeLinecap="round" />);
  p.push(<ellipse key="head" cx="4" cy={headCy} rx="16" ry="12" fill={body} />);
  p.push(<ellipse key="muzzle" cx="20" cy={headCy + 3} rx="10" ry="7" fill={belly} />);
  p.push(<g key="eyes">{eyes(4, headCy - 3, 5, 7)}</g>);
  if (s.spots) {
    p.push(<g key="horn"><circle cx="-4" cy={headCy - 14} r="3" fill={accent} /><circle cx="10" cy={headCy - 14} r="3" fill={accent} /><path d={'M -5 ' + (headCy - 10) + ' L -4 ' + (headCy - 16)} stroke={accent} strokeWidth="2" /><path d={'M 9 ' + (headCy - 10) + ' L 10 ' + (headCy - 16)} stroke={accent} strokeWidth="2" /></g>);
  }
  if (s.beak === 'flat') p.push(<ellipse key="beak" cx="28" cy={headCy + 5} rx="9" ry="5" fill={accent} />);
  if (s.ears === 'long') {
    p.push(<g key="ears">
      <ellipse cx="-2" cy={headCy - 22} rx="5" ry="18" fill={body} />
      <ellipse cx="12" cy={headCy - 22} rx="5" ry="18" fill={body} />
    </g>);
  }
  if (s.ears === 'side') {
    p.push(<g key="ears">
      <ellipse cx="-12" cy={headCy - 6} rx="9" ry="5.5" fill={body} />
      <ellipse cx="18" cy={headCy - 8} rx="9" ry="5.5" fill={body} />
    </g>);
  }
  if (s.body === 'dark') {
    p.push(<g key="plume" opacity=".9">
      <path d={'M -22 ' + (bodyY - 4) + ' Q -46 ' + (bodyY - 18) + ' -58 ' + (bodyY + 4)} stroke={belly} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d={'M -22 ' + (bodyY + 2) + ' Q -44 ' + (bodyY + 12) + ' -56 ' + (bodyY + 16)} stroke={belly} strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>);
  }
  return <g key={'tall-' + s.key}>{p}</g>;
}

// ============================================================ 主体：海味
function drawSea(s, pal, r) {
  const [body, belly, accent] = pal;
  const p = [];
  if (s.crab) {
    p.push(<g key="legs">
      {[-30, -18, -6, 6, 18, 30].map((x, i) => (
        <path key={i} d={'M ' + x + ' -18 L ' + (x + (x < 0 ? -12 : 12)) + ' 0'} stroke={accent} strokeWidth="4" strokeLinecap="round" />
      ))}
    </g>);
    p.push(<ellipse key="body" cx="0" cy="-24" rx="34" ry="18" fill={body} />);
    p.push(<g key="clawL">
      <path d="M -30 -30 L -46 -48" stroke={body} strokeWidth="8" strokeLinecap="round" />
      <circle cx="-50" cy="-52" r="11" fill={body} />
      <path d="M -56 -60 L -44 -46" stroke={accent} strokeWidth="3" />
    </g>);
    p.push(<g key="clawR">
      <path d="M 30 -30 L 46 -48" stroke={body} strokeWidth="8" strokeLinecap="round" />
      <circle cx="50" cy="-52" r="11" fill={body} />
      <path d="M 56 -60 L 44 -46" stroke={accent} strokeWidth="3" />
    </g>);
    p.push(<g key="eyes">
      <path d="M -9 -38 L -7 -52 M 9 -38 L 7 -52" stroke={accent} strokeWidth="3" />
      <circle cx="-7" cy="-55" r="5" fill="#fff" />
      <circle cx="7" cy="-55" r="5" fill="#fff" />
      <circle cx="-7" cy="-55" r="2.4" fill="#2b2b33" />
      <circle cx="7" cy="-55" r="2.4" fill="#2b2b33" />
    </g>);
    p.push(<path key="mouth" d="M -12 -26 Q 0 -18 12 -26" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />);
  } else {
    p.push(<g key="legs">
      {[-40, -24, -8, 8, 24, 40].map((x, i) => (
        <path key={i} d={'M ' + x + ' -46 Q ' + (x + (i % 2 ? 12 : -12)) + ' -22 ' + (x + (i % 2 ? -6 : 6)) + ' 0'} stroke={body} strokeWidth="9" fill="none" strokeLinecap="round" />
      ))}
    </g>);
    p.push(<path key="head" d="M -34 -44 Q -36 -104 0 -104 Q 36 -104 34 -44 Z" fill={body} />);
    p.push(<ellipse key="belly" cx="0" cy="-56" rx="22" ry="26" fill={belly} opacity=".55" />);
    p.push(<g key="eyes">{eyes(0, -70, 10, 13)}</g>);
    p.push(<path key="mouth" d="M -8 -50 Q 0 -44 8 -50" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />);
    p.push(<g key="suckers" opacity=".5">
      {[-28, -14, 0, 14, 28].map((x, i) => <circle key={i} cx={x} cy="-26" r="3.2" fill={accent} />)}
    </g>);
  }
  return <g key={'sea-' + s.key}>{p}</g>;
}

// ============================================================ 主体：昆虫
function drawInsect(s, pal, r) {
  const [body, belly, accent] = pal;
  const p = [];
  p.push(<g key="wings">
    <g transform="translate(-16,-42)">
      <ellipse rx="18" ry="10" fill="#eef6ff" stroke="#a9c4dd" strokeWidth="1.6" opacity=".9" transform="rotate(-24)" />
      <animateTransform attributeName="transform" type="rotate" values="-16;10;-16" dur="0.5s" repeatCount="indefinite" />
    </g>
    <g transform="translate(16,-42)">
      <ellipse rx="18" ry="10" fill="#eef6ff" stroke="#a9c4dd" strokeWidth="1.6" opacity=".9" transform="rotate(24)" />
      <animateTransform attributeName="transform" type="rotate" values="16;-10;16" dur="0.5s" repeatCount="indefinite" />
    </g>
  </g>);
  p.push(<g key="legs">
    {[-16, 0, 16].map((x, i) => (
      <path key={i} d={'M ' + x + ' -22 L ' + (x + 8) + ' 0'} stroke={accent} strokeWidth="3" strokeLinecap="round" />
    ))}
  </g>);
  p.push(<ellipse key="body" cx="0" cy="-30" rx="22" ry="17" fill={body} />);
  p.push(<g key="stripes" fill={belly}>
    <rect x="-16" y="-44" width="6" height="28" rx="3" />
    <rect x="-3" y="-46" width="6" height="32" rx="3" />
    <rect x="10" y="-42" width="6" height="26" rx="3" />
  </g>);
  p.push(<circle key="head" cx="18" cy="-44" r="12" fill={accent} />);
  p.push(<g key="eyes">{eyes(20, -46, 5, 6)}</g>);
  p.push(<g key="antenna" stroke={accent} strokeWidth="2.4" fill="none" strokeLinecap="round">
    <path d="M 14 -54 L 8 -70" /><path d="M 24 -54 L 30 -70" />
  </g>);
  p.push(<circle key="stinger" cx="-24" cy="-28" r="4" fill={accent} />);
  return <g key={'insect-' + s.key}>{p}</g>;
}

function drawSubject(s, pal, r) {
  if (s.kind === 'bird') return drawBird(s, pal, r);
  if (s.kind === 'quad') return drawQuad(s, pal, r);
  if (s.kind === 'round') return drawRound(s, pal, r);
  if (s.kind === 'tall') return drawTall(s, pal, r);
  if (s.kind === 'sea') return drawSea(s, pal, r);
  return drawInsect(s, pal, r);
}

// ============================================================ 背景（14 种）
const BG = {
  beach: ({ r }) => (
    <>
      <defs><linearGradient id="g-beach" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ff8f4d" /><stop offset="42%" stopColor="#ffc978" /><stop offset="100%" stopColor="#ffeec2" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-beach)" />
      <circle cx="288" cy="300" r="64" fill="#fff3b0" opacity=".95">
        <animate attributeName="cy" values="300;312;300" dur="6s" repeatCount="indefinite" />
      </circle>
      <rect y="336" width="400" height="128" fill="#3d8fb8" opacity=".9" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={'M 0 ' + (372 + i * 26) + ' Q 50 ' + (364 + i * 26) + ' 100 ' + (372 + i * 26) + ' T 200 ' + (372 + i * 26) + ' T 300 ' + (372 + i * 26) + ' T 400 ' + (372 + i * 26) + ' V 376 H 0 Z'} fill="#ffffff" opacity=".22">
          <animate attributeName="d" values={'M 0 ' + (372 + i * 26) + ' Q 50 ' + (364 + i * 26) + ' 100 ' + (372 + i * 26) + ' T 200 ' + (372 + i * 26) + ' T 300 ' + (372 + i * 26) + ' T 400 ' + (372 + i * 26) + ' V 376 H 0 Z;M 0 ' + (372 + i * 26) + ' Q 50 ' + (380 + i * 26) + ' 100 ' + (372 + i * 26) + ' T 200 ' + (372 + i * 26) + ' T 300 ' + (372 + i * 26) + ' T 400 ' + (372 + i * 26) + ' V 376 H 0 Z;M 0 ' + (372 + i * 26) + ' Q 50 ' + (364 + i * 26) + ' 100 ' + (372 + i * 26) + ' T 200 ' + (372 + i * 26) + ' T 300 ' + (372 + i * 26) + ' T 400 ' + (372 + i * 26) + ' V 376 H 0 Z'} dur={'3 + i * 0.6' + 's'} repeatCount="indefinite" />
        </path>
      ))}
      <path d="M 0 452 Q 100 434 200 452 T 400 452 V 700 H 0 Z" fill="#f0d9a7" />
      <path d="M 0 520 Q 120 500 240 522 T 400 518 V 700 H 0 Z" fill="#e5c98f" />
      {[70, 330].map((x, i) => (
        <g key={i} transform={'translate(' + x + ',452)'}>
          <path d="M 0 0 Q -6 -70 6 -120" stroke="#7a5230" strokeWidth="8" fill="none" />
          <g transform="translate(6,-120)">
            {[-60, -30, 0, 30, 60].map((a, k) => (
              <path key={k} d={'M 0 0 Q ' + (Math.sin(a * Math.PI / 180) * 40) + ' ' + (Math.cos(a * Math.PI / 180) * 26 - 8) + ' ' + (Math.sin(a * Math.PI / 180) * 66) + ' ' + (Math.cos(a * Math.PI / 180) * 40 - 10) + ' Q ' + (Math.sin(a * Math.PI / 180) * 34) + ' ' + (Math.cos(a * Math.PI / 180) * 12) + ' 0 0 Z'} fill="#2f7a4a" />
            ))}
          </g>
        </g>
      ))}
    </>
  ),
  sea: ({ r }) => (
    <>
      <defs><linearGradient id="g-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7ec8f2" /><stop offset="55%" stopColor="#c8ecff" /><stop offset="100%" stopColor="#f2fbf5" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-sea)" />
      <circle cx="90" cy="110" r="46" fill="#fff8c8" opacity=".95" />
      {[[40, 90], [250, 60], [320, 140]].map((c, i) => (
        <g key={i} opacity=".9">
          <ellipse cx={c[0]} cy={c[1]} rx="42" ry="20" fill="#ffffff" />
          <ellipse cx={c[0] + 24} cy={c[1] + 6} rx="32" ry="16" fill="#ffffff" />
          <animateTransform attributeName="transform" type="translate" values={'0 0;' + (30 + i * 20) + ' 0;0 0'} dur={'18 + i * 6' + 's'} repeatCount="indefinite" />
        </g>
      ))}
      <rect y="400" width="400" height="300" fill="#2f8fc0" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={'M 0 ' + (420 + i * 40) + ' Q 60 ' + (410 + i * 40) + ' 120 ' + (420 + i * 40) + ' T 240 ' + (420 + i * 40) + ' T 360 ' + (420 + i * 40) + ' T 400 ' + (420 + i * 40) + ' V 430 H 0 Z'} fill="#ffffff" opacity=".3">
          <animate attributeName="d" values={'M 0 ' + (420 + i * 40) + ' Q 60 ' + (410 + i * 40) + ' 120 ' + (420 + i * 40) + ' T 240 ' + (420 + i * 40) + ' T 360 ' + (420 + i * 40) + ' T 400 ' + (420 + i * 40) + ' V 430 H 0 Z;M 0 ' + (420 + i * 40) + ' Q 60 ' + (430 + i * 40) + ' 120 ' + (420 + i * 40) + ' T 240 ' + (420 + i * 40) + ' T 360 ' + (420 + i * 40) + ' T 400 ' + (420 + i * 40) + ' V 430 H 0 Z;M 0 ' + (420 + i * 40) + ' Q 60 ' + (410 + i * 40) + ' 120 ' + (420 + i * 40) + ' T 240 ' + (420 + i * 40) + ' T 360 ' + (420 + i * 40) + ' T 400 ' + (420 + i * 40) + ' V 430 H 0 Z'} dur={'3 + i * 0.5' + 's'} repeatCount="indefinite" />
        </path>
      ))}
      <rect y="560" width="400" height="140" fill="#e8dcc0" />
    </>
  ),
  city: ({ r }) => (
    <>
      <rect width="400" height="700" fill="#141428" />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 83) % 400} cy={((i * 137) % 300)} r={r() * 1.4 + 0.5} fill="#fff">
          <animate attributeName="opacity" values="0.2;1;0.2" dur={(1.5 + r() * 3).toFixed(1) + 's'} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="312" cy="104" r="34" fill="#f4f1d0" opacity=".92" />
      {Array.from({ length: 9 }, (_, i) => {
        const bw = 42 + (i % 3) * 8;
        const bh = 150 + ((i * 53) % 210);
        return <g key={i}>
          <rect x={i * 46 - 20} y={620 - bh} width={bw} height={bh} fill={i % 2 ? '#22223a' : '#2b2b48'} />
          {Array.from({ length: 6 }, (_, j) => (
            <rect key={j} x={i * 46 - 12 + (j % 2) * 22} y={620 - bh + 22 + Math.floor(j / 2) * 34} width="9" height="14" fill="#ffd76a" opacity=".8">
              <animate attributeName="opacity" values="0.85;0.15;0.85" dur={(2 + ((i + j) % 4)).toFixed(1) + 's'} repeatCount="indefinite" />
            </rect>
          ))}
        </g>;
      })}
      <rect y="620" width="400" height="80" fill="#1b1b30" />
      {[40, 130, 250, 340].map((x, i) => (
        <g key={i}>
          <rect x={x} y="648" width="46" height="9" rx="4" fill="#ffe9a8" opacity=".9" />
          <animate attributeName="x" values={x + ';' + (x + 60) + ';' + x} dur={(7 + i * 2) + 's'} repeatCount="indefinite" />
        </g>
      ))}
    </>
  ),
  forest: ({ r }) => (
    <>
      <defs><linearGradient id="g-forest" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d9efc8" /><stop offset="60%" stopColor="#a8cf94" /><stop offset="100%" stopColor="#5f8f52" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-forest)" />
      <circle cx="200" cy="150" r="70" fill="#fdfbe6" opacity=".45" />
      {Array.from({ length: 6 }, (_, i) => {
        const x = i * 72 - 20 + ((i * 37) % 30);
        return <g key={i}>
          <rect x={x} y="120" width="22" height="440" fill="#6b4b32" />
          <ellipse cx={x + 11} cy="150" rx="72" ry="56" fill="#3f7a3c" opacity=".92">
            <animate attributeName="rx" values="72;78;72" dur={(3 + i * 0.4).toFixed(1) + 's'} repeatCount="indefinite" />
          </ellipse>
          <ellipse cx={x + 11} cy="80" rx="52" ry="40" fill="#4c9147" opacity=".9" />
        </g>;
      })}
      <rect y="540" width="400" height="160" fill="#6d9c55" />
      <path d="M 0 566 Q 120 546 240 568 T 400 562 V 700 H 0 Z" fill="#5c8a48" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={(i * 71) % 400} cy={300 + ((i * 97) % 260)} r="3" fill="#fdf6a8">
          <animate attributeName="opacity" values="0;1;0" dur={(2.5 + (i % 5) * 0.6).toFixed(1) + 's'} repeatCount="indefinite" />
        </circle>
      ))}
    </>
  ),
  snow: ({ r }) => (
    <>
      <defs><linearGradient id="g-snow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#cfe4f5" /><stop offset="100%" stopColor="#f4fbff" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-snow)" />
      <circle cx="300" cy="120" r="40" fill="#fffbe8" opacity=".9" />
      <path d="M 0 420 L 110 200 L 210 400 L 300 240 L 400 420 Z" fill="#b9c9d8" />
      <path d="M 0 420 L 110 200 L 150 268 L 100 300 L 70 350 Z" fill="#ffffff" opacity=".95" />
      <path d="M 210 400 L 300 240 L 336 296 L 300 300 L 276 340 Z" fill="#ffffff" opacity=".9" />
      <path d="M 0 440 Q 120 416 240 442 T 400 436 V 700 H 0 Z" fill="#f7fbff" />
      <path d="M 0 520 Q 140 500 260 524 T 400 516 V 700 H 0 Z" fill="#e6f1fa" />
      {Array.from({ length: 34 }, (_, i) => (
        <circle key={i} cx={(i * 97) % 400} cy={(i * 149) % 700} r={2 + (i % 4)} fill="#ffffff" opacity=".9">
          <animate attributeName="cy" values={(i * 149) % 700 + ';' + (((i * 149) % 700) + 80) % 700} dur={(4 + (i % 5)).toFixed(1) + 's'} repeatCount="indefinite" />
          <animate attributeName="cx" values={(i * 97) % 400 + ';' + (((i * 97) % 400) + 30) % 400} dur={(6 + (i % 4)).toFixed(1) + 's'} repeatCount="indefinite" />
        </circle>
      ))}
    </>
  ),
  field: ({ r }) => (
    <>
      <defs><linearGradient id="g-field" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f7c96b" /><stop offset="55%" stopColor="#f3e2a2" /><stop offset="100%" stopColor="#b9cf6a" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-field)" />
      <circle cx="120" cy="220" r="66" fill="#fff3b8" opacity=".95" />
      <path d="M 0 400 Q 100 386 200 402 T 400 396 V 700 H 0 Z" fill="#9fc25e" />
      <path d="M 0 470 Q 120 452 240 474 T 400 466 V 700 H 0 Z" fill="#87b050" />
      {[70, 300].map((x, i) => (
        <g key={i} transform={'translate(' + x + ',400)'}>
          <path d="M 0 0 L 0 -96" stroke="#7a5c34" strokeWidth="7" />
          <g transform="translate(0,-96)">
            <path d="M -4 0 L -34 -26 L -28 6 Z" fill="#f0e3c4" /><path d="M 4 0 L 34 -26 L 28 6 Z" fill="#f0e3c4" />
            <path d="M 0 0 L 0 -34" stroke="#7a5c34" strokeWidth="5" />
            <animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur={(5 + i) + 's'} repeatCount="indefinite" />
          </g>
        </g>
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <path key={i} d={'M ' + ((i * 37) % 400) + ' 700 L ' + ((i * 37) % 400 + 4) + ' 660'} stroke="#6f9a45" strokeWidth="3">
          <animate attributeName="d" values={'M ' + ((i * 37) % 400) + ' 700 L ' + ((i * 37) % 400 + 8) + ' 660;M ' + ((i * 37) % 400) + ' 700 L ' + ((i * 37) % 400 - 2) + ' 660;M ' + ((i * 37) % 400) + ' 700 L ' + ((i * 37) % 400 + 8) + ' 660'} dur={(2.4 + (i % 4) * 0.5).toFixed(1) + 's'} repeatCount="indefinite" />
        </path>
      ))}
    </>
  ),
  space: ({ r }) => (
    <>
      <rect width="400" height="700" fill="#0b0a1e" />
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={(i * 89) % 400} cy={(i * 143) % 700} r={r() * 1.6 + 0.4} fill="#ffffff">
          <animate attributeName="opacity" values="0.25;1;0.25" dur={(1.6 + r() * 3).toFixed(1) + 's'} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx="300" cy="130" r="56" fill="#c9b8f5" opacity=".9" />
      <circle cx="278" cy="112" r="12" fill="#a394d8" opacity=".8" />
      <circle cx="322" cy="152" r="8" fill="#a394d8" opacity=".8" />
      <path d="M 0 620 Q 100 596 200 618 T 400 606 V 700 H 0 Z" fill="#3a3a48" />
      <ellipse cx="120" cy="640" rx="40" ry="12" fill="#4a4a5c" />
      <ellipse cx="300" cy="662" rx="56" ry="14" fill="#44444f" />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx={(i * 61) % 400} cy={560 + ((i * 83) % 130)} r={3 + (i % 3)} fill="#5a5a6c" opacity=".7" />
      ))}
    </>
  ),
  kitchen: ({ r }) => (
    <>
      <defs><linearGradient id="g-kitchen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fdf3e0" /><stop offset="100%" stopColor="#f3ddbe" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-kitchen)" />
      <rect x="36" y="90" width="120" height="150" rx="8" fill="#cfe6f2" stroke="#d8b98c" strokeWidth="8" />
      <path d="M 96 90 L 96 240 M 36 165 L 156 165" stroke="#d8b98c" strokeWidth="8" />
      <circle cx="96" cy="165" r="22" fill="#ffe9a8" opacity=".9" />
      <rect x="240" y="110" width="120" height="14" rx="6" fill="#a97b4e" />
      {[262, 292, 322].map((x, i) => (
        <g key={i}>
          <path d={'M ' + x + ' 124 L ' + x + ' 168'} stroke="#8d8d96" strokeWidth="4" />
          <circle cx={x} cy="176" r="11" fill="#b8b8c2" />
        </g>
      ))}
      <rect y="520" width="400" height="20" fill="#c79a68" />
      <rect y="540" width="400" height="160" fill="#e0b988" />
      <rect x="40" y="486" width="90" height="34" rx="6" fill="#f6e7cd" />
      <path d="M 300 520 q 10 -30 0 -44 q -10 -14 0 -22" stroke="#ffffff" strokeWidth="5" fill="none" opacity=".8">
        <animate attributeName="opacity" values="0.2;0.9;0.2" dur="3.4s" repeatCount="indefinite" />
      </path>
      <ellipse cx="300" cy="512" rx="26" ry="8" fill="#f0e3cd" />
    </>
  ),
  rain: ({ r }) => (
    <>
      <defs><linearGradient id="g-rain" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2b3346" /><stop offset="100%" stopColor="#4a5468" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-rain)" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = i * 44 - 20, bh = 220 + ((i * 71) % 260);
        return <g key={i}>
          <rect x={x} y={640 - bh} width="38" height={bh} fill="#1d2333" />
          {Array.from({ length: 5 }, (_, j) => (
            <rect key={j} x={x + 8 + (j % 2) * 16} y={640 - bh + 30 + j * 40} width="8" height="12" fill="#ffd98a" opacity=".55" />
          ))}
        </g>;
      })}
      <rect y="640" width="400" height="60" fill="#232a3a" />
      <ellipse cx="200" cy="672" rx="90" ry="12" fill="#3d465c" opacity=".8" />
      {Array.from({ length: 40 }, (_, i) => (
        <line key={i} x1={(i * 53) % 400} y1={-60 + ((i * 91) % 760)} x2={(i * 53) % 400 - 8} y2={20 + ((i * 91) % 760)} stroke="#cfe4f7" strokeWidth="1.6" opacity=".5">
          <animate attributeName="y1" values={-60 + ((i * 91) % 760) + ';' + (-60 + ((i * 91) % 760) % 760 + 700)} dur={(0.7 + (i % 5) * 0.15).toFixed(2) + 's'} repeatCount="indefinite" />
        </line>
      ))}
      <circle cx="120" cy="620" r="14" fill="#6ee7b7" opacity=".9" />
      <circle cx="300" cy="630" r="14" fill="#fca5a5" opacity=".9" />
    </>
  ),
  roof: ({ r }) => (
    <>
      <defs><linearGradient id="g-roof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5b3f8c" /><stop offset="45%" stopColor="#e97b6a" /><stop offset="100%" stopColor="#ffd08a" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-roof)" />
      <circle cx="200" cy="380" r="52" fill="#ffe9a8" opacity=".9" />
      <rect y="470" width="400" height="230" fill="#3a2f4d" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={i * 30 - 10} y={480 + ((i * 53) % 90)} width="24" height={30 + ((i * 31) % 70)} fill="#4a3c60" />
      ))}
      <rect y="556" width="400" height="10" fill="#6b5a85" />
      {[40, 120, 200, 280, 360].map((x, i) => (
        <rect key={i} x={x} y="516" width="6" height="40" fill="#8d7aa8" />
      ))}
      <rect y="512" width="400" height="6" rx="3" fill="#a292bd" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={'M ' + (40 + i * 62) + ' 210 q 8 -8 16 0 q -8 4 -16 0'} stroke="#ffd9c0" strokeWidth="2.4" fill="none" opacity=".8">
          <animateTransform attributeName="transform" type="translate" values="0 0;26 -12;0 0" dur={(7 + i) + 's'} repeatCount="indefinite" />
        </path>
      ))}
    </>
  ),
  sakura: ({ r }) => (
    <>
      <defs><linearGradient id="g-sakura" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe9f0" /><stop offset="100%" stopColor="#fdf4e8" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-sakura)" />
      <path d="M 0 240 Q 120 210 240 244 T 400 232" stroke="#8a5f47" strokeWidth="16" fill="none" />
      <path d="M 60 250 Q 40 320 20 380" stroke="#8a5f47" strokeWidth="10" fill="none" />
      {[[70, 250], [150, 246], [240, 250], [320, 244]].map((c, i) => (
        <g key={i}>
          {Array.from({ length: 9 }, (_, k) => (
            <circle key={k} cx={c[0] + Math.cos(k * 0.9) * 34} cy={c[1] + Math.sin(k * 0.9) * 24} r="26" fill="#ffc9dd" opacity=".92" />
          ))}
          <circle cx={c[0]} cy={c[1]} r="22" fill="#ffb3d1" />
        </g>
      ))}
      <rect y="540" width="400" height="160" fill="#e7d5c4" />
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i}>
          <ellipse cx={(i * 61) % 400} cy={(i * 97) % 640 + 20} rx="7" ry="4.6" fill="#ff9dc0" opacity=".9">
            <animate attributeName="cy" values={((i * 97) % 640 + 20) + ';' + (((i * 97) % 640 + 120) % 700)} dur={(4 + (i % 5)).toFixed(1) + 's'} repeatCount="indefinite" />
            <animate attributeName="cx" values={(i * 61) % 400 + ';' + (((i * 61) % 400) + 40) % 400} dur={(5 + (i % 4)).toFixed(1) + 's'} repeatCount="indefinite" />
          </ellipse>
        </g>
      ))}
    </>
  ),
  desert: ({ r }) => (
    <>
      <defs><linearGradient id="g-desert" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe1a8" /><stop offset="60%" stopColor="#f9c07c" /><stop offset="100%" stopColor="#efb46a" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-desert)" />
      <circle cx="300" cy="140" r="52" fill="#fff6d2" opacity=".95" />
      <path d="M 0 420 Q 100 380 220 420 T 400 410 V 700 H 0 Z" fill="#e8a862" />
      <path d="M 0 480 Q 130 440 260 480 T 400 472 V 700 H 0 Z" fill="#d9954f" />
      <ellipse cx="200" cy="560" rx="110" ry="34" fill="#5fb8c9" opacity=".9" />
      <ellipse cx="200" cy="560" rx="78" ry="22" fill="#8ad7e0" opacity=".85" />
      {[96, 300].map((x, i) => (
        <g key={i} transform={'translate(' + x + ',540)'}>
          <path d="M 0 0 Q -8 -60 4 -100" stroke="#7a5230" strokeWidth="8" fill="none" />
          <g transform="translate(4,-100)">
            {[-50, -20, 10, 40].map((a, k) => (
              <path key={k} d={'M 0 0 Q ' + (Math.sin(a * Math.PI / 180) * 34) + ' ' + (Math.cos(a * Math.PI / 180) * 22 - 6) + ' ' + (Math.sin(a * Math.PI / 180) * 58) + ' ' + (Math.cos(a * Math.PI / 180) * 34 - 8) + ' Q ' + (Math.sin(a * Math.PI / 180) * 30) + ' ' + (Math.cos(a * Math.PI / 180) * 10) + ' 0 0 Z'} fill="#3f8f4f" />
            ))}
          </g>
        </g>
      ))}
    </>
  ),
  autumn: ({ r }) => (
    <>
      <defs><linearGradient id="g-autumn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd9a0" /><stop offset="100%" stopColor="#f2b06a" />
      </linearGradient></defs>
      <rect width="400" height="700" fill="url(#g-autumn)" />
      <path d="M 0 400 Q 100 384 210 404 T 400 394 V 700 H 0 Z" fill="#d98f3f" />
      <path d="M 0 470 Q 120 448 250 474 T 400 462 V 700 H 0 Z" fill="#c47a2e" />
      {[[70, 520], [270, 548]].map((c, i) => (
        <g key={i}>
          <ellipse cx={c[0]} cy={c[1]} rx="42" ry="30" fill="#e3b264" />
          <path d={'M ' + (c[0] - 42) + ' ' + c[1] + ' Q ' + c[0] + ' ' + (c[1] - 34) + ' ' + (c[0] + 42) + ' ' + c[1]} stroke="#c99a4f" strokeWidth="3" fill="none" />
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={'M ' + ((i * 67) % 400) + ' ' + (520 + (i % 5) * 30) + ' l 14 8 l -12 10 z'} fill={i % 2 ? '#e2603f' : '#f2b13c'} opacity=".95">
          <animate attributeName="d" values={'M ' + ((i * 67) % 400) + ' ' + (520 + (i % 5) * 30) + ' l 14 8 l -12 10 z;M ' + ((i * 67) % 400 + 20) + ' ' + (560 + (i % 5) * 30) + ' l 14 8 l -12 10 z;M ' + ((i * 67) % 400) + ' ' + (520 + (i % 5) * 30) + ' l 14 8 l -12 10 z'} dur={(4 + (i % 5)).toFixed(1) + 's'} repeatCount="indefinite" />
        </path>
      ))}
    </>
  ),
  cafe: ({ r }) => (
    <>
      <rect width="400" height="700" fill="#f3e2cd" />
      <rect x="40" y="110" width="150" height="180" rx="8" fill="#bfe0e8" stroke="#8a5f47" strokeWidth="10" />
      <path d="M 115 110 L 115 290 M 40 200 L 190 200" stroke="#8a5f47" strokeWidth="10" />
      <circle cx="115" cy="160" r="20" fill="#fff2c2" opacity=".9" />
      <rect y="520" width="400" height="180" fill="#b9885e" />
      <rect y="512" width="400" height="14" rx="6" fill="#8a5f47" />
      {[90, 200, 310].map((x, i) => (
        <g key={i}>
          <path d={'M ' + x + ' 60 L ' + x + ' 100'} stroke="#4a3b2e" strokeWidth="4" />
          <path d={'M ' + (x - 26) + ' 100 L ' + (x + 26) + ' 100 L ' + (x + 16) + ' 128 L ' + (x - 16) + ' 128 Z'} fill={i === 1 ? '#e2603f' : '#f2c33c'} />
          <circle cx={x} cy="140" r="9" fill="#ffe9a8" opacity=".9" />
        </g>
      ))}
      <ellipse cx="280" cy="500" rx="40" ry="10" fill="#f0e0cb" />
      <path d="M 300 494 q 12 -34 0 -46 q -12 -12 0 -18" stroke="#ffffff" strokeWidth="5" fill="none" opacity=".75">
        <animate attributeName="opacity" values="0.2;0.85;0.2" dur="3.8s" repeatCount="indefinite" />
      </path>
      <rect x="250" y="440" width="60" height="60" rx="6" fill="#ffffff" opacity=".92" />
    </>
  ),
};

// ============================================================ 道具 / 动作（18 种）
const PROPS = {
  bike: (r) => ({ back: null, front: (
    <g>
      {[-30, 30].map((x, i) => (
        <g key={i} transform={'translate(' + x + ',0)'}>
          <circle r="19" fill="none" stroke="#3a3a44" strokeWidth="4" />
          <g>
            <line x1="-16" y1="0" x2="16" y2="0" stroke="#9a9aa4" strokeWidth="2" />
            <line x1="0" y1="-16" x2="0" y2="16" stroke="#9a9aa4" strokeWidth="2" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.1s" repeatCount="indefinite" />
          </g>
        </g>
      ))}
      <path d="M -30 0 L -8 -28 L 16 -28 L 30 0 M -8 -28 L 30 0 M 16 -28 L 20 -46" stroke="#e2603f" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <rect x="-20" y="-40" width="26" height="7" rx="3.5" fill="#3a3a44" />
      <path d="M 20 -46 L 34 -46" stroke="#3a3a44" strokeWidth="4.5" strokeLinecap="round" />
    </g>
  ) }),
  skate: (r) => ({ back: null, front: (
    <g>
      <rect x="-34" y="-8" width="68" height="9" rx="4.5" fill="#f2c33c" />
      <path d="M -34 -4 L 34 -4" stroke="#e2603f" strokeWidth="2.4" />
      {[-22, 22].map((x, i) => <circle key={i} cx={x} cy="6" r="5.4" fill="#3a3a44" />)}
    </g>
  ) }),
  surf: (r) => ({
    back: (
      <g>
        <path d="M -220 -6 Q -150 -46 -80 -6 Q -10 34 60 -6 Q 130 -46 200 -6 L 240 170 L -240 170 Z" fill="#3d8fb8" opacity=".85" />
        <path d="M -220 0 Q -150 -40 -80 0 Q -10 40 60 0 Q 130 -40 200 0" stroke="#ffffff" strokeWidth="4" fill="none" opacity=".6" />
      </g>
    ),
    front: (
      <g transform="rotate(-10 0 0)">
        <ellipse cx="0" cy="-2" rx="52" ry="9" fill="#ffd54f" />
        <path d="M -40 -4 Q 0 10 40 -4" stroke="#e2603f" strokeWidth="3" fill="none" />
      </g>
    ),
  }),
  ski: (r) => ({ back: null, front: (
    <g>
      {[-14, 10].map((x, i) => (
        <g key={i}>
          <rect x={x} y="-4" width="9" height="80" rx="4.5" fill="#3a3a44" transform={'rotate(-8 ' + x + ' 0)'} />
        </g>
      ))}
      <path d="M 30 -10 L 44 -80" stroke="#9a9aa4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="-82" r="4" fill="#3a3a44" />
    </g>
  ) }),
  boat: (r) => ({ back: null, front: (
    <g>
      <path d="M -56 6 L 56 6 L 42 -18 L -42 -18 Z" fill="#a8703c" />
      <rect x="-44" y="-22" width="88" height="8" rx="4" fill="#c58b4f" />
      <path d="M 20 -20 L 74 -70" stroke="#8a5f47" strokeWidth="5" strokeLinecap="round" />
      <path d="M 74 -70 l -14 4 l 8 10 z" fill="#8a5f47" />
    </g>
  ) }),
  fish: (r) => ({
    back: <ellipse cx="60" cy="-4" rx="150" ry="16" fill="#3d8fb8" opacity=".8" />,
    front: (
      <g>
        <path d="M 26 -40 L 76 -150" stroke="#8a5f47" strokeWidth="4" strokeLinecap="round" />
        <path d="M 76 -150 Q 100 -120 96 -70" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity=".8" />
        <circle cx="96" cy="-66" r="6" fill="#f2c33c" />
      </g>
    ),
  }),
  picnic: (r) => ({
    back: <ellipse cx="0" cy="-2" rx="96" ry="18" fill="#e2603f" opacity=".85" />,
    front: (
      <g transform="translate(52,-18)">
        <rect x="-18" y="-16" width="36" height="22" rx="5" fill="#c58b4f" />
        <path d="M -18 -8 Q 0 -26 18 -8" stroke="#8a5f47" strokeWidth="3" fill="none" />
        <path d="M -14 -16 L -14 -24 L 14 -24 L 14 -16" stroke="#8a5f47" strokeWidth="2.6" fill="none" />
      </g>
    ),
  }),
  dance: (r) => ({ back: null, front: null }),
  read: (r) => ({ back: null, front: (
    <g transform="translate(26,-58)">
      <path d="M -26 0 L 0 -8 L 26 0 L 0 8 Z" fill="#f7f3e8" stroke="#c9bda6" strokeWidth="2" />
      <path d="M 0 -8 L 0 8" stroke="#c9bda6" strokeWidth="2" />
    </g>
  ) }),
  bake: (r) => ({
    back: null,
    front: (
      <g transform="translate(52,-30)">
        <ellipse cx="0" cy="2" rx="30" ry="7" fill="#f0e3cd" />
        <path d="M -20 0 L -20 -18 Q 0 -26 20 -18 L 20 0 Z" fill="#f6d7a8" />
        <path d="M -20 -18 Q 0 -26 20 -18" stroke="#e2603f" strokeWidth="3" fill="none" />
        <circle cx="0" cy="-22" r="5" fill="#e2603f" />
        <path d="M 6 -30 q 8 -10 0 -18" stroke="#ffffff" strokeWidth="3" fill="none" opacity=".7">
          <animate attributeName="opacity" values="0.2;0.8;0.2" dur="3s" repeatCount="indefinite" />
        </path>
      </g>
    ),
  }),
  umbrella: (r, pal, h) => ({ back: null, front: (
    <g>
      <path d={'M -56 ' + (-h - 18) + ' Q 0 ' + (-h - 66) + ' 56 ' + (-h - 18) + ' Q 28 ' + (-h - 32) + ' 0 ' + (-h - 32) + ' Q -28 ' + (-h - 32) + ' -56 ' + (-h - 18) + ' Z'} fill={pal[2]} />
      <path d={'M -28 ' + (-h - 18) + ' Q 0 ' + (-h - 66) + ' 28 ' + (-h - 18) + ' Q 14 ' + (-h - 32) + ' 0 ' + (-h - 32) + ' Q -14 ' + (-h - 32) + ' -28 ' + (-h - 18) + ' Z'} fill={pal[1]} opacity=".8" />
      <path d={'M 0 ' + (-h - 32) + ' L 0 ' + (-h * 0.35) + ' Q 0 ' + (-h * 0.28) + ' 12 ' + (-h * 0.32)} stroke="#8a5f47" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  ) }),
  icecream: (r, pal, h) => ({ back: null, front: (
    <g transform={'translate(30,' + (-h * 0.52) + ')'}>
      <path d="M -11 0 L 11 0 L 0 26 Z" fill="#e0b070" />
      <path d="M -8 6 L 8 6 M -5 13 L 5 13" stroke="#c58b4f" strokeWidth="1.6" />
      <circle cx="0" cy="-6" r="10" fill="#ffb3d1" />
      <circle cx="-6" cy="-14" r="7" fill="#fff0b8" />
      <circle cx="6" cy="-15" r="7" fill="#c8f0b0" />
    </g>
  ) }),
  guitar: (r, pal, h) => ({ back: null, front: (
    <g transform={'translate(30,' + (-h * 0.42) + ') rotate(-18)'}>
      <circle cx="0" cy="16" r="20" fill="#e2603f" />
      <circle cx="0" cy="-6" r="15" fill="#e2603f" />
      <rect x="-4" y="-52" width="8" height="34" rx="3" fill="#8a5f47" />
      <circle cx="0" cy="-56" r="7" fill="#4a3b2e" />
      <path d="M -2 -18 L -2 24 M 2 -18 L 2 24" stroke="#f7f3e8" strokeWidth="1.2" opacity=".8" />
      <circle cx="0" cy="10" r="5" fill="#4a3b2e" />
    </g>
  ) }),
  water: (r) => ({
    back: (
      <g transform="translate(64,-6)">
        {[-14, 0, 14].map((x, i) => (
          <g key={i}>
            <path d={'M ' + x + ' 0 L ' + x + ' -18'} stroke="#4f9e5f" strokeWidth="3" />
            <circle cx={x} cy="-24" r="7" fill={i === 1 ? '#f2c33c' : '#e2603f'} />
            <circle cx={x} cy="-24" r="3" fill="#fff6d2" />
          </g>
        ))}
      </g>
    ),
    front: (
      <g transform="translate(44,-26) rotate(18)">
        <path d="M -14 -12 L 14 -12 L 14 8 Q 0 16 -14 8 Z" fill="#4f9e5f" />
        <path d="M 14 -8 L 26 -14 L 26 -2 L 14 2" fill="#4f9e5f" />
        <path d="M -18 -12 Q -28 -12 -26 0" stroke="#4f9e5f" strokeWidth="4" fill="none" />
        {[-2, 4, 10].map((y, i) => (
          <circle key={i} cx={-26 + i * 3} cy={12 + y} r="2.6" fill="#8fd3ef">
            <animate attributeName="cy" values={12 + y + ';' + (26 + y)} dur="1.4s" repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    ),
  }),
  cart: (r) => ({ back: null, front: (
    <g transform="translate(52,-6)">
      <path d="M -30 -34 L 30 -34 L 22 6 L -22 6 Z" fill="#b8b8c2" />
      <path d="M -30 -34 L -38 -46 L -52 -46" stroke="#6a6a76" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="-24" y="-30" width="16" height="14" rx="2" fill="#e2603f" />
      <rect x="-4" y="-30" width="14" height="14" rx="2" fill="#f2c33c" />
      <rect x="12" y="-28" width="12" height="12" rx="2" fill="#4f9e5f" />
      <circle cx="-16" cy="10" r="6" fill="#3a3a44" />
      <circle cx="16" cy="10" r="6" fill="#3a3a44" />
    </g>
  ) }),
  balloon: (r, pal, h) => ({ back: null, front: (
    <g>
      {[[-26, 0], [0, -18], [26, 4]].map((c, i) => (
        <g key={i}>
          <path d={'M ' + (18 + c[0] * 0.2) + ' ' + (-h * 0.5) + ' Q ' + (18 + c[0]) + ' ' + (-h - 30 + c[1]) + ' ' + (18 + c[0]) + ' ' + (-h - 62 + c[1])} stroke="#ffffff" strokeWidth="1.6" fill="none" opacity=".8" />
          <ellipse cx={18 + c[0]} cy={-h - 74 + c[1]} rx="17" ry="21" fill={pal[i % 3]} opacity=".95">
            <animate attributeName="cy" values={-h - 74 + c[1] + ';' + (-h - 84 + c[1]) + ';' + (-h - 74 + c[1])} dur={(2.4 + i * 0.4).toFixed(1) + 's'} repeatCount="indefinite" />
          </ellipse>
        </g>
      ))}
    </g>
  ) }),
  moto: (r) => ({ back: null, front: (
    <g>
      {[-30, 30].map((x, i) => (
        <g key={i} transform={'translate(' + x + ',0)'}>
          <circle r="17" fill="none" stroke="#3a3a44" strokeWidth="5" />
          <g>
            <line x1="-14" y1="0" x2="14" y2="0" stroke="#9a9aa4" strokeWidth="2" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.8s" repeatCount="indefinite" />
          </g>
        </g>
      ))}
      <path d="M -30 0 L -6 -30 L 20 -30 L 30 0 M -6 -30 L 22 -6" stroke="#e2603f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="-22" y="-40" width="28" height="8" rx="4" fill="#3a3a44" />
      <path d="M 20 -30 L 30 -52" stroke="#3a3a44" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="8" cy="-34" r="7" fill="#ffe9a8" />
    </g>
  ) }),
  camera: (r, pal, h) => ({ back: null, front: (
    <g transform={'translate(28,' + (-h * 0.58) + ')'}>
      <rect x="-24" y="-16" width="48" height="30" rx="6" fill="#3a3a44" />
      <rect x="-8" y="-22" width="16" height="8" rx="3" fill="#5a5a66" />
      <circle cx="0" cy="-1" r="11" fill="#8fb8d8" />
      <circle cx="0" cy="-1" r="5" fill="#2b2b33" />
      <circle cx="-17" cy="-11" r="3" fill="#f2c33c" />
      <path d="M -24 12 Q 0 26 24 12" stroke="#8a5f47" strokeWidth="3" fill="none" />
    </g>
  ) }),
};

// ============================================================ 主组件
export default function SvgScene({ seed }) {
  const t = pickTopic(seed);
  const r = rng((seed >>> 0) * 7919 + 13);
  const Bg = BG[t.bg.key];
  const prop = PROPS[t.action.prop] || PROPS.dance;
  const parts = prop(r, t.pal, t.subject.h);
  const ground = t.bg.ground;
  const lift = (t.action.lift || 0) + (t.bg.float ? -96 : 0);
  const shift = t.action.shift || 0;
  const sx = 196 + (r() * 14 - 7);
  const bob = (1.8 + r() * 1.6).toFixed(2);
  const dance = t.action.prop === 'dance';

  return (
    <svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%' }}>
      <Bg r={r} />
      <g transform={'translate(' + (sx + shift) + ',' + (ground + lift) + ') scale(1.28)'}>
        {parts.back}
        {dance ? (
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-12;12;-12" dur="1.6s" repeatCount="indefinite" />
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="0.8s" repeatCount="indefinite" />
              {drawSubject(t.subject, t.pal, r)}
            </g>
          </g>
        ) : (
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -7;0 0" dur={bob + 's'} repeatCount="indefinite" />
            {drawSubject(t.subject, t.pal, r)}
          </g>
        )}
        {parts.front}
      </g>
    </svg>
  );
}

// ============================================================ 缩略图（种子库用）
export function SubjectThumb({ subject, pal, size = 64 }) {
  const h = subject.h || 120;
  return (
    <svg viewBox={'-80 ' + (-h - 30) + ' 160 ' + (h + 50)} width={size} height={size} style={{ display: 'block' }}>
      {drawSubject(subject, pal, rng(7))}
    </svg>
  );
}

export function BgThumb({ bg, size = 64 }) {
  const Bg = BG[bg.key];
  return (
    <svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" width={size} height={size} style={{ display: 'block', borderRadius: 8 }}>
      <Bg r={rng(11)} />
    </svg>
  );
}

// 视频文案常量已随 genVideoMeta 拆至 ./videoMeta.js。
// genVideoMeta / userSeeds 已拆至 ./videoMeta.js（首屏懒加载拆分），此处 re-export 保持兼容。
export { genVideoMeta, userSeeds } from './videoMeta.js';
