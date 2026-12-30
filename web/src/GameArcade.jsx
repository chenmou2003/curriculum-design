// 街机广告：贪吃蛇 / 吃豆人 / 俄罗斯方块 / 消消乐。
// 每个游戏一个引擎（纯 JS，tick/draw/input），demo 模式由简单 AI 自动演示（广告弹窗预览），
// play 模式人工操作：电脑键盘（方向键/WASD/空格），手机显示 Lucide 虚拟按键 + 滑动手势。
import React, { useRef, useEffect, useState, useCallback } from 'react';
import Lucide from './Lucide.jsx';
import AnimationView from './AnimationView.jsx';
import {canPlayMedia} from './animationPlayer.js';
import {canArcadeInput,createReviveGate,createRepeatInput,swipeDirection} from './arcadeLifecycle.js';

// GAMES 元数据已拆至 ./gameMeta.js，此处 re-export 保持兼容（测试/外部引用不变）。
export { GAMES } from './gameMeta.js';
import { GAMES } from './gameMeta.js';

const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

function makeBgCache(W, H, cols, rows, C, stroke) {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  const scale = 2;
  cv.width = W * scale;
  cv.height = H * scale;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(scale, scale);
  c.fillStyle = '#FCFBF7';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = stroke;
  c.lineWidth = 1;
  c.beginPath();
  for (let i = 1; i < cols; i++) { c.moveTo(i * C, 0); c.lineTo(i * C, H); }
  for (let i = 1; i < rows; i++) { c.moveTo(0, i * C); c.lineTo(W, i * C); }
  c.stroke();
  return cv;
}

// Canvas 仍按游戏逻辑坐标绘制，但 backing store 按实际显示尺寸和 DPR 建立，避免 Retina 屏把小位图拉糊。
function fitHiDpiCanvas(canvas, ctx, logicalW, logicalH) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const pixelW = Math.max(1, Math.round(rect.width * dpr));
  const pixelH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== pixelW) canvas.width = pixelW;
  if (canvas.height !== pixelH) canvas.height = pixelH;
  const scale = Math.min(rect.width / logicalW, rect.height / logicalH);
  const ox = (rect.width - logicalW * scale) / 2;
  const oy = (rect.height - logicalH * scale) / 2;
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
}

/* ---------------- 贪吃蛇 ---------------- */
class SnakeEngine {
  constructor(mode) {
    this.mode = mode;
    this.cols = 20; this.rows = 20; this.cell = 20;
    this.reset();
  }
  reset() {
    this.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    this.prevSnake = this.snake.map((s) => ({ ...s }));
    this.dir = DIRS.right; this.queue = [];
    this.score = 0; this.dead = false; this.won = false;
    this.acc = 0; this.deadT = 0;
    this.step = this.mode === 'demo' ? 85 : 135;
    this.food = this.spawnFood();
  }
  spawnFood() {
    const occupied = new Set(this.snake.map((s) => s.x + ',' + s.y));
    const free = [];
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      if (!occupied.has(x + ',' + y)) free.push({ x, y });
    }
    return free.length ? free[(Math.random() * free.length) | 0] : null;
  }
  input(a) {
    if (this.dead || this.won) { if (a.type === 'restart') this.reset(); return; }
    if (a.type !== 'dir' || !DIRS[a.dir]) return;
    const d = DIRS[a.dir];
    // 指令队列（最多 2 个）：快速连续转向不丢键，且不允许原地掉头
    const cur = this.queue.length ? this.queue[this.queue.length - 1] : this.dir;
    if (d.x === -cur.x && d.y === -cur.y) return;
    if (d.x === cur.x && d.y === cur.y) return;
    if (this.queue.length < 2) this.queue.push(d);
  }
  freeCell(x, y, ignoreTail = false) {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return false;
    const len = ignoreTail ? this.snake.length - 1 : this.snake.length;
    return !this.snake.slice(0, len).some((s) => s.x === x && s.y === y);
  }
  // 看广告复活：保留分数，在离身体最远的空格重新出发
  revive() {
    const occupied = new Set(this.snake.map((s) => s.x + ',' + s.y));
    let best = null, bestDist = -1;
    for (let y = 1; y < this.rows - 1; y++) for (let x = 1; x < this.cols - 1; x++) {
      if (occupied.has(x + ',' + y)) continue;
      const d = Math.min(x, y, this.cols - 1 - x, this.rows - 1 - y)
        + Math.min(...this.snake.map((s) => Math.abs(s.x - x) + Math.abs(s.y - y)));
      if (d > bestDist) { bestDist = d; best = { x, y }; }
    }
    if (!best) best = { x: Math.floor(this.cols / 2), y: Math.floor(this.rows / 2) };
    this.snake = [best];
    this.prevSnake = [best];
    this.queue = [];
    const open = ['right', 'down', 'left', 'up'].find((k) => this.freeCell(best.x + DIRS[k].x, best.y + DIRS[k].y));
    this.dir = open ? DIRS[open] : DIRS.right;
    this.dead = false; this.won = false; this.deadT = 0; this.acc = 0;
    if (this.food && this.food.x === best.x && this.food.y === best.y) this.food = this.spawnFood();
  }
  aiDir() {
    const h = this.snake[0], f = this.food;
    const cand = Object.keys(DIRS).map((k) => DIRS[k])
      .filter((d) => !(d.x === -this.dir.x && d.y === -this.dir.y));
    cand.sort((a, b) =>
      (Math.abs(h.x + a.x - f.x) + Math.abs(h.y + a.y - f.y)) -
      (Math.abs(h.x + b.x - f.x) + Math.abs(h.y + b.y - f.y)));
    for (const d of cand) {
      const n = { x: h.x + d.x, y: h.y + d.y };
      if (n.x < 0 || n.y < 0 || n.x >= this.cols || n.y >= this.rows) continue;
      if (this.snake.some((s, i) => i < this.snake.length - 1 && s.x === n.x && s.y === n.y)) continue;
      return d;
    }
    return this.dir;
  }
  tick(dt) {
    if (this.dead || this.won) {
      if (this.mode === 'demo') { this.deadT += dt; if (this.deadT > 900) this.reset(); }
      return;
    }
    this.acc += dt;
    while (this.acc >= this.step) { this.acc -= this.step; this.stepOnce(); }
  }
  stepOnce() {
    if (this.mode === 'demo') this.dir = this.aiDir();
    else if (this.queue.length) {
      const d = this.queue.shift();
      if (!(d.x === -this.dir.x && d.y === -this.dir.y)) this.dir = d;
    }
    this.prevSnake = this.snake.map((s) => ({ ...s }));
    const h = this.snake[0];
    const eatingAt = (n) => !!(this.food && n.x === this.food.x && n.y === this.food.y);
    const blocked = (n) => {
      const end = eatingAt(n) ? this.snake.length : this.snake.length - 1;
      return n.x < 0 || n.y < 0 || n.x >= this.cols || n.y >= this.rows ||
        this.snake.slice(0, end).some((s) => s.x === n.x && s.y === n.y);
    };
    let n = { x: h.x + this.dir.x, y: h.y + this.dir.y };
    // 防卡墙：转向指令晚到一步、正前方撞墙时，优先沿已排队的垂直方向或可通行的侧路转弯
    if (blocked(n) && this.mode !== 'demo') {
      const turns = ['up', 'down', 'left', 'right']
        .map((k) => DIRS[k])
        .filter((d) => d.x !== -this.dir.x || d.y !== -this.dir.y)
        .filter((d) => d.x !== this.dir.x || d.y !== this.dir.y)
        .filter((d) => !blocked({ x: h.x + d.x, y: h.y + d.y }));
      const queued = this.queue.findIndex((d) => turns.some((t) => t.x === d.x && t.y === d.y));
      const pick = queued >= 0 ? this.queue.splice(queued, 1)[0] : turns[0];
      if (pick) { this.dir = pick; n = { x: h.x + pick.x, y: h.y + pick.y }; }
    }
    if (blocked(n)) { this.dead = true; this.deadT = 0; return; }
    const eating = eatingAt(n);
    this.snake.unshift(n);
    if (eating) {
      this.score += 10;
      this.food = this.spawnFood();
      if (!this.food) { this.won = true; this.deadT = 0; }
    } else this.snake.pop();
  }
  draw(ctx) {
    const C = this.cell, W = this.cols * C, H = this.rows * C;
    if (!this.bgCache) this.bgCache = makeBgCache(W, H, this.cols, this.rows, C, 'rgba(20,20,19,.05)');
    if (this.bgCache) ctx.drawImage(this.bgCache, 0, 0, W, H);
    else { ctx.fillStyle = '#FCFBF7'; ctx.fillRect(0, 0, W, H); }
    if (this.food) {
      ctx.fillStyle = '#B4883A';
      ctx.beginPath(); ctx.arc(this.food.x * C + C / 2, this.food.y * C + C / 2, C * 0.32, 0, Math.PI * 2); ctx.fill();
    }
    const alpha = (this.dead || this.won) ? 1 : Math.min(1, this.acc / this.step);
    const prev = this.prevSnake || this.snake;
    for (let i = 0; i < this.snake.length; i++) {
      const s = this.snake[i];
      const p0 = prev[Math.min(i, prev.length - 1)] || s;
      const sx = p0.x + (s.x - p0.x) * alpha;
      const sy = p0.y + (s.y - p0.y) * alpha;
      ctx.fillStyle = i === 0 ? '#B12A1D' : '#D33A2A';
      const pad = 2, x = sx * C + pad, y = sy * C + pad, w = C - pad * 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, w, 6); else ctx.rect(x, y, w, w);
      ctx.fill();
    }
  }
}

/* ---------------- 吃豆人：经典迷宫版 ---------------- */
function createPacMap() {
  const width = 21, height = 25;
  const map = Array.from({ length: height }, () => Array(width).fill('#'));
  const h = (y, x1 = 1, x2 = width - 2) => { for (let x = x1; x <= x2; x++) map[y][x] = '.'; };
  const v = (x, y1 = 1, y2 = height - 2) => { for (let y = y1; y <= y2; y++) map[y][x] = '.'; };
  [1, 5, 9, 13, 17, 21, 23].forEach((y) => h(y));
  [1, 5, 9, 11, 15, 19].forEach((x) => v(x));
  [
    [3, 1, 5], [3, 9, 11], [3, 15, 19],
    [7, 1, 9], [7, 11, 19],
    [11, 1, 7], [11, 13, 19],
    [15, 1, 9], [15, 11, 19],
    [19, 1, 7], [19, 13, 19],
  ].forEach(([y, x1, x2]) => h(y, x1, x2));
  [
    [3, 3, 7], [7, 3, 7], [13, 3, 7], [17, 3, 7],
    [13, 13, 17], [17, 13, 17], [3, 13, 17], [7, 13, 17],
    [19, 3, 5], [19, 15, 21],
  ].forEach(([x, y1, y2]) => v(x, y1, y2));

  // 中央幽灵屋：留出门口，四只幽灵从这里进入迷宫。
  for (let y = 10; y <= 12; y++) for (let x = 8; x <= 12; x++) map[y][x] = ' ';
  [[9, 11], [10, 11], [11, 11], [10, 12]].forEach(([x, y]) => { map[y][x] = 'g'; });
  map[23][10] = 'P';
  [[1, 3], [19, 3], [1, 21], [19, 21]].forEach(([x, y]) => { map[y][x] = 'o'; });
  return map.map((row) => row.join(''));
}
const PAC_MAP = createPacMap();
const PAC_GHOST_COLORS = ['#F0444F', '#F18ACB', '#20C8E8', '#F3A34B'];

class PacEngine {
  constructor(mode) {
    this.mode = mode; this.T = 18; this.HUD = 48;
    this.rows = PAC_MAP.length; this.cols = PAC_MAP[0].length;
    this.W = this.cols * this.T; this.H = this.rows * this.T + this.HUD;
    this.reset();
  }
  reset() {
    this.walls = new Set(); this.pellets = new Set(); this.pelletCoords = new Map(); this.power = new Set();
    this.ghostSpawns = []; let pac = null;
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const c = PAC_MAP[y][x], key = x + ',' + y;
      if (c === '#') this.walls.add(key);
      else if (c === '.' || c === 'o') {
        this.pellets.add(key);
        this.pelletCoords.set(key, [x, y]);
        if (c === 'o') this.power.add(key);
      } else if (c === 'P') pac = { x, y };
      else if (c === 'g') this.ghostSpawns.push({ x, y });
    }
    this.pacStart = pac || { x: 10, y: 23 };
    this.lives = 4; this.score = 0; this.dead = false; this.won = false;
    this.deadT = 0; this.winT = 0; this.mouth = 0; this.invulnerable = 0; this.frightened = 0;
    this.spawnActors();
  }
  spawnActors() {
    this.pac = { ...this.pacStart, dir: null, want: null, t: 0, px: this.pacStart.x, py: this.pacStart.y, stuck: 0 };
    this.ghosts = this.ghostSpawns.map((s, i) => ({ ...s, i, dir: i % 2 ? 'right' : 'left', t: 0, px: s.x, py: s.y }));
  }
  isWall(x, y) {
    return x < 0 || y < 0 || x >= this.cols || y >= this.rows || this.walls.has(x + ',' + y);
  }
  openDirs(x, y) {
    return ['up', 'down', 'left', 'right'].filter((d) => !this.isWall(x + DIRS[d].x, y + DIRS[d].y));
  }
  // 看广告复活：保留分数与已吃豆点，复活后短暂无敌
  revive() {
    this.dead = false; this.deadT = 0;
    this.lives = Math.max(2, this.lives + 1);
    this.spawnActors();
    this.invulnerable = 3500;
    this.frightened = 3000;
  }
  bfsDir() {
    const start = this.pac.x + ',' + this.pac.y;
    const q = [start], prev = { [start]: null };
    let goal = null;
    for (let qi = 0; qi < q.length; qi++) {
      const cur = q[qi], [cx, cy] = cur.split(',').map(Number);
      if (this.pellets.has(cur) && cur !== start) { goal = cur; break; }
      for (const d of ['up', 'down', 'left', 'right']) {
        const nx = cx + DIRS[d].x, ny = cy + DIRS[d].y;
        if (this.isWall(nx, ny)) continue;
        const k = nx + ',' + ny;
        if (Object.prototype.hasOwnProperty.call(prev, k)) continue;
        prev[k] = { node: cur, dir: d }; q.push(k);
      }
    }
    if (!goal) return null;
    let n = goal;
    while (prev[n] && prev[n].node !== start) n = prev[n].node;
    return prev[n] ? prev[n].dir : null;
  }
  input(a) {
    if (this.dead || this.won) { if (a.type === 'restart') this.reset(); return; }
    if (a.type === 'dir' && DIRS[a.dir]) this.pac.want = a.dir;
  }
  hitGhost(g) {
    if (this.invulnerable > 0) return;
    if (this.frightened > 0) {
      const home = this.ghostSpawns[g.i];
      Object.assign(g, home, { dir: 'up', t: 0, px: home.x, py: home.y });
      this.score += 200;
      return;
    }
    this.lives--;
    if (this.lives <= 0) { this.dead = true; this.deadT = 0; return; }
    this.spawnActors(); this.invulnerable = 1500;
  }
  pacStep() {
    const p = this.pac;
    if (this.mode === 'demo') {
      const d = this.bfsDir();
      if (d) p.want = d;
    }
    // 只在格心变向：缓冲区指令若此刻是墙就保留到下一个路口，绝不斜穿墙角
    if (p.want && !this.isWall(p.x + DIRS[p.want].x, p.y + DIRS[p.want].y)) {
      p.dir = p.want; p.want = null;
    }
    if (p.dir && this.isWall(p.x + DIRS[p.dir].x, p.y + DIRS[p.dir].y)) p.dir = null;
    if (!p.dir && (p.want || this.mode === 'demo')) {
      // 防卡墙：当前方向被墙挡住时自动寻找可通行的相邻格；未收到指令时原地待命
      const alt = this.openDirs(p.x, p.y);
      if (alt.length) p.dir = p.want && alt.includes(p.want) ? p.want : alt[0];
    }
    if (p.dir && !this.isWall(p.x + DIRS[p.dir].x, p.y + DIRS[p.dir].y)) {
      p.px = p.x; p.py = p.y;
      p.x += DIRS[p.dir].x; p.y += DIRS[p.dir].y;
      p.stuck = 0;
      const k = p.x + ',' + p.y;
      if (this.pellets.delete(k)) {
        if (this.pelletCoords) this.pelletCoords.delete(k);
        if (this.power.delete(k)) { this.score += 50; this.frightened = 5200; }
        else this.score += 10;
        if (this.pellets.size === 0) this.won = true;
      }
    } else {
      p.stuck = (p.stuck || 0) + 1;
      if (p.stuck > 2) {
        const alt = this.openDirs(p.x, p.y);
        if (alt.length) { p.dir = alt[0]; p.want = null; p.stuck = 0; }
      }
    }
    for (const g of this.ghosts) if (p.x === g.x && p.y === g.y) this.hitGhost(g);
  }
  ghostStep(g) {
    const p = this.pac;
    const opts = ['up', 'down', 'left', 'right'].filter((d) => !this.isWall(g.x + DIRS[d].x, g.y + DIRS[d].y));
    if (!opts.length) {
      const home = this.ghostSpawns[g.i];
      Object.assign(g, home, { dir: 'up', t: 0, px: home.x, py: home.y });
      return;
    }
    let cand = opts.filter((d) => !g.dir || !(DIRS[d].x === -DIRS[g.dir].x && DIRS[d].y === -DIRS[g.dir].y));
    if (!cand.length) cand = opts;
    const frightened = this.frightened > 0;
    if (Math.random() < (this.mode === 'demo' ? 0.2 : 0.1)) g.dir = cand[(Math.random() * cand.length) | 0];
    else {
      cand.sort((a, b) => {
        const da = Math.abs(g.x + DIRS[a].x - p.x) + Math.abs(g.y + DIRS[a].y - p.y);
        const db = Math.abs(g.x + DIRS[b].x - p.x) + Math.abs(g.y + DIRS[b].y - p.y);
        return frightened ? db - da : da - db;
      });
      g.dir = cand[0];
    }
    g.px = g.x; g.py = g.y;
    g.x += DIRS[g.dir].x; g.y += DIRS[g.dir].y;
    const swapped = g.x === p.px && g.y === p.py && p.x === g.px && p.y === g.py;
    if ((g.x === p.x && g.y === p.y) || swapped) this.hitGhost(g);
  }
  tick(dt) {
    if (this.dead) {
      if (this.mode === 'demo') { this.deadT += dt; if (this.deadT > 900) this.reset(); }
      return;
    }
    if (this.won) {
      if (this.mode === 'demo') { this.winT += dt; if (this.winT > 900) this.reset(); }
      return;
    }
    this.mouth += dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.frightened = Math.max(0, this.frightened - dt);
    const pi = this.mode === 'demo' ? 125 : 145;
    this.pac.t += dt;
    while (this.pac.t >= pi && !this.dead && !this.won) { this.pac.t -= pi; this.pacStep(); }
    const lives = this.lives;
    for (const g of this.ghosts) {
      g.t += dt;
      const gi = (this.mode === 'demo' ? 160 : 185) + g.i * 13;
      while (g.t >= gi && !this.dead && this.lives === lives) { g.t -= gi; this.ghostStep(g); }
      if (this.dead || this.lives !== lives) break;
    }
  }
  buildWallCache() {
    if (typeof document === 'undefined') return null;
    const T = this.T, W = this.W, MH = this.rows * T, scale = 2;
    const cv = document.createElement('canvas');
    cv.width = W * scale; cv.height = MH * scale;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.scale(scale, scale);
    c.fillStyle = '#03060B';
    c.fillRect(0, 0, W, MH);
    c.beginPath();
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      if (!this.walls.has(x + ',' + y)) continue;
      const left = x * T, py = y * T;
      if (x === 0 || !this.walls.has((x - 1) + ',' + y)) { c.moveTo(left, py); c.lineTo(left, py + T); }
      if (x === this.cols - 1 || !this.walls.has((x + 1) + ',' + y)) { c.moveTo(left + T, py); c.lineTo(left + T, py + T); }
      if (y === 0 || !this.walls.has(x + ',' + (y - 1))) { c.moveTo(left, py); c.lineTo(left + T, py); }
      if (y === this.rows - 1 || !this.walls.has(x + ',' + (y + 1))) { c.moveTo(left, py + T); c.lineTo(left + T, py + T); }
    }
    c.strokeStyle = '#168FF0'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.lineCap = 'round';
    c.shadowColor = 'rgba(22,143,240,.7)'; c.shadowBlur = 6; c.stroke(); c.shadowBlur = 0;
    return cv;
  }
  draw(ctx) {
    const T = this.T, W = this.W, top = this.HUD;
    ctx.fillStyle = '#03060B'; ctx.fillRect(0, 0, W, this.H);
    // 黑底街机信息栏
    ctx.font = 'bold 11px monospace'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#F0444F'; ctx.fillText('SCORE', 12, 6);
    ctx.fillStyle = '#FFF9E9'; ctx.font = 'bold 15px monospace'; ctx.fillText(String(this.score).padStart(4, '0'), 12, 22);
    ctx.fillStyle = '#F0444F'; ctx.font = 'bold 11px monospace'; ctx.fillText('LEVEL', 143, 6);
    ctx.fillStyle = '#FFF9E9'; ctx.font = 'bold 15px monospace'; ctx.fillText('1', 143, 22);
    ctx.fillStyle = '#F0444F'; ctx.font = 'bold 11px monospace'; ctx.fillText('LIVES', 266, 6);
    ctx.fillStyle = '#FFE000';
    for (let i = 0; i < this.lives; i++) {
      const x = 275 + (i % 4) * 17, y = 32;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 6, 0.35, Math.PI * 2 - 0.35); ctx.closePath(); ctx.fill();
    }

    if (!this.wallCache) this.wallCache = this.buildWallCache();
    if (this.wallCache) ctx.drawImage(this.wallCache, 0, top, W, this.rows * T);
    else { ctx.fillStyle = '#03060B'; ctx.fillRect(0, top, W, this.rows * T); }

    // 经典方形豆点与四角能量豆（预解析坐标，零每帧字符串分割）
    const powerR = 4 + Math.sin(this.mouth / 110) * 0.7;
    ctx.fillStyle = '#FFFBE8';
    for (const [key, coord] of this.pelletCoords) {
      const cx = (coord[0] + 0.5) * T, cy = top + (coord[1] + 0.5) * T;
      if (this.power.has(key)) {
        ctx.beginPath(); ctx.arc(cx, cy, powerR, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(cx - 1.8, cy - 1.8, 3.6, 3.6);
      }
    }

    // 黄色吃豆人：子步线性插值，60/120fps 顺滑移动
    const pi = this.mode === 'demo' ? 125 : 145;
    if (this.invulnerable <= 0 || Math.floor(this.mouth / 85) % 2 === 0) {
      const p = this.pac;
      const pt = (this.dead || this.won || (Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > 1)) ? 1 : Math.min(1, p.t / pi);
      const px = ((p.px + (p.x - p.px) * pt) + 0.5) * T;
      const py = top + ((p.py + (p.y - p.py) * pt) + 0.5) * T;
      const angMap = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
      const ang = p.dir ? angMap[p.dir] : 0, open = 0.12 + 0.33 * Math.abs(Math.sin(this.mouth / 105));
      ctx.fillStyle = '#FFE000'; ctx.beginPath(); ctx.moveTo(px, py);
      ctx.arc(px, py, T * 0.46, ang + open, ang - open + Math.PI * 2); ctx.closePath(); ctx.fill();
    }

    // 四只圆顶幽灵：子步线性插值 + 零每帧 shadowBlur
    const frightened = this.frightened > 0;
    const giBase = this.mode === 'demo' ? 160 : 185;
    for (const g of this.ghosts) {
      const gi = giBase + g.i * 13;
      const gt = (this.dead || this.won || (Math.abs(g.x - g.px) + Math.abs(g.y - g.py) > 1)) ? 1 : Math.min(1, g.t / gi);
      const gx = ((g.px + (g.x - g.px) * gt) + 0.5) * T;
      const gy = top + ((g.py + (g.y - g.py) * gt) + 0.5) * T;
      const r = T * 0.43;
      ctx.fillStyle = frightened ? '#2557CE' : PAC_GHOST_COLORS[g.i];
      ctx.beginPath(); ctx.arc(gx, gy - r * 0.08, r, Math.PI, 0);
      ctx.lineTo(gx + r, gy + r * 0.74);
      for (let i = 0; i < 3; i++) {
        const x1 = gx + r - (r * 2 / 3) * (i + 0.5), x2 = gx + r - (r * 2 / 3) * (i + 1);
        ctx.lineTo(x1, gy + r * 0.28); ctx.lineTo(x2, gy + r * 0.74);
      }
      ctx.closePath(); ctx.fill();
      const look = DIRS[g.dir || 'left'];
      for (const side of [-1, 1]) {
        const ex = gx + side * r * 0.32, ey = gy - r * 0.16;
        ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.22, r * 0.29, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = frightened ? '#FFF' : '#1962B8'; ctx.beginPath();
        ctx.arc(ex + look.x * r * 0.08, ey + look.y * r * 0.07, r * 0.105, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

/* ---------------- 俄罗斯方块 ---------------- */
const TET_PIECES = {
  I: { m: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], c: '#3B424C' },
  O: { m: [[1, 1], [1, 1]], c: '#B4883A' },
  T: { m: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], c: '#5E7355' },
  S: { m: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], c: '#7A8B6F' },
  Z: { m: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], c: '#D33A2A' },
  J: { m: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], c: '#C96A54' },
  L: { m: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], c: '#D9A441' },
};
class TetrisEngine {
  constructor(mode) {
    this.mode = mode; this.cols = 10; this.rows = 18; this.cell = 22;
    this.reset();
  }
  reset() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    this.score = 0; this.lines = 0; this.dead = false; this.won = false; this.deadT = 0;
    this.acc = 0; this.actT = 0; this.plan = null; this.bag = [];
    this.dropStep = this.mode === 'demo' ? 130 : 620;
    this.spawn();
  }
  nextType() {
    if (!this.bag.length) {
      this.bag = Object.keys(TET_PIECES).slice();
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop();
  }
  spawn() {
    const t = this.nextType();
    const m = TET_PIECES[t].m.map((r) => r.slice());
    this.piece = { m, c: TET_PIECES[t].c, x: Math.floor((this.cols - m[0].length) / 2), y: -1 };
    this.plan = null;
    if (this.collides(m, this.piece.x, this.piece.y)) { this.dead = true; this.deadT = 0; }
  }
  collides(m, px, py) {
    for (let y = 0; y < m.length; y++) for (let x = 0; x < m[y].length; x++) {
      if (!m[y][x]) continue;
      const gx = px + x, gy = py + y;
      if (gx < 0 || gx >= this.cols || gy >= this.rows) return true;
      if (gy >= 0 && this.grid[gy][gx]) return true;
    }
    return false;
  }
  rotCW(m) { return m[0].map((_, i) => m.map((r) => r[i]).reverse()); }
  rotate() {
    const n = this.rotCW(this.piece.m);
    // 贴墙/贴底旋转踢墙：避免方块卡在墙边无法转向
    const kicks = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]];
    for (const [dx, dy] of kicks) {
      if (!this.collides(n, this.piece.x + dx, this.piece.y + dy)) {
        this.piece.m = n; this.piece.x += dx; this.piece.y += dy;
        return true;
      }
    }
    return false;
  }
  move(dx) {
    if (!this.collides(this.piece.m, this.piece.x + dx, this.piece.y)) this.piece.x += dx;
  }
  // 看广告复活：清空底部数行腾出空间，保留分数与消行数
  revive() {
    const clear = Math.max(4, Math.floor(this.rows / 3));
    this.grid.splice(0, clear);
    for (let i = 0; i < clear; i++) this.grid.unshift(Array(this.cols).fill(null));
    this.dead = false; this.deadT = 0; this.acc = 0; this.plan = null;
    this.spawn();
    if (this.dead) {
      for (let i = 0; i < this.rows; i++) this.grid[i].fill(null);
      this.dead = false; this.deadT = 0;
      this.spawn();
    }
  }
  softDrop() {
    if (!this.collides(this.piece.m, this.piece.x, this.piece.y + 1)) { this.piece.y++; this.score++; }
    else this.lock();
  }
  hardDrop() {
    while (!this.collides(this.piece.m, this.piece.x, this.piece.y + 1)) this.piece.y++;
    this.lock();
  }
  lock() {
    const { m, x, y, c } = this.piece;
    for (let yy = 0; yy < m.length; yy++) for (let xx = 0; xx < m[yy].length; xx++) {
      if (!m[yy][xx]) continue;
      const gy = y + yy, gx = x + xx;
      if (gy >= 0) this.grid[gy][gx] = c;
    }
    let cleared = 0;
    for (let yy = this.rows - 1; yy >= 0; yy--) {
      if (this.grid[yy].every((v) => v)) {
        this.grid.splice(yy, 1);
        this.grid.unshift(Array(this.cols).fill(null));
        cleared++; yy++;
      }
    }
    this.score += [0, 100, 300, 500, 800][cleared] || 0;
    this.lines += cleared;
    this.spawn();
  }
  // demo AI：枚举旋转与落点，选洞最少、高度最低的方案
  demoPlan() {
    const p = this.piece;
    let m = p.m, best = null;
    for (let r = 0; r < 4; r++) {
      const w = m[0].length;
      for (let x = -2; x < this.cols; x++) {
        let y = p.y;
        while (!this.collides(m, x, y + 1)) y++;
        if (this.collides(m, x, y)) continue;
        const g = this.grid.map((row) => row.slice());
        let ok = true;
        for (let yy = 0; yy < m.length && ok; yy++) for (let xx = 0; xx < m[yy].length; xx++) {
          if (!m[yy][xx]) continue;
          const gy = y + yy;
          if (gy < 0) { ok = false; break; }
          g[gy][x + xx] = 1;
        }
        if (!ok) continue;
        let holes = 0, agg = 0, bump = 0, clears = 0;
        const hs = [];
        for (let cx = 0; cx < this.cols; cx++) {
          let h = 0, seen = false;
          for (let cy = 0; cy < this.rows; cy++) {
            if (g[cy][cx]) { if (!seen) { h = this.rows - cy; seen = true; } }
            else if (seen) holes++;
          }
          hs.push(h); agg += h;
        }
        for (let cx = 1; cx < this.cols; cx++) bump += Math.abs(hs[cx] - hs[cx - 1]);
        for (let cy = 0; cy < this.rows; cy++) if (g[cy].every((v) => v)) clears++;
        const sc = holes * 9 + agg * 0.35 + bump * 0.8 - clears * 14;
        if (!best || sc < best.sc) best = { sc, x, fp: JSON.stringify(m) };
      }
      m = this.rotCW(m);
    }
    this.plan = best;
  }
  demoAct() {
    if (!this.plan) this.demoPlan();
    const p = this.piece;
    if (!this.plan) { this.softDrop(); return; }
    if (this.plan.fp && JSON.stringify(p.m) !== this.plan.fp) {
      const before = JSON.stringify(p.m);
      this.rotate();
      // 旋转被挡住时退化为左右挪动，避免原地空转
      if (JSON.stringify(p.m) !== before) return;
    }
    if (p.x < this.plan.x) { if (!this.collides(p.m, p.x + 1, p.y)) p.x++; else this.softDrop(); return; }
    if (p.x > this.plan.x) { if (!this.collides(p.m, p.x - 1, p.y)) p.x--; else this.softDrop(); return; }
    this.softDrop();
  }
  input(a) {
    if (this.dead) { if (a.type === 'restart') this.reset(); return; }
    if (a.type === 'dir') {
      if (a.dir === 'left') this.move(-1);
      else if (a.dir === 'right') this.move(1);
      else if (a.dir === 'down') this.softDrop();
    } else if (a.type === 'act') {
      if (a.act === 'rotate') this.rotate();
      else if (a.act === 'drop') this.hardDrop();
    }
  }
  tick(dt) {
    if (this.dead) {
      if (this.mode === 'demo') { this.deadT += dt; if (this.deadT > 800) this.reset(); }
      return;
    }
    this.acc += dt;
    if (this.mode === 'demo') {
      this.actT += dt;
      while (this.actT >= 55) { this.actT -= 55; this.demoAct(); }
    }
    while (this.acc >= this.dropStep) {
      this.acc -= this.dropStep;
      if (!this.collides(this.piece.m, this.piece.x, this.piece.y + 1)) this.piece.y++;
      else this.lock();
    }
  }
  draw(ctx) {
    const C = this.cell, W = this.cols * C, H = this.rows * C;
    if (!this.bgCache) this.bgCache = makeBgCache(W, H, this.cols, this.rows, C, 'rgba(20,20,19,.06)');
    if (this.bgCache) ctx.drawImage(this.bgCache, 0, 0, W, H);
    else { ctx.fillStyle = '#FCFBF7'; ctx.fillRect(0, 0, W, H); }
    const block = (x, y, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x + 1.5, y + 1.5, C - 3, C - 3, 5); else ctx.rect(x + 1.5, y + 1.5, C - 3, C - 3);
      ctx.fill();
    };
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      if (this.grid[y][x]) block(x * C, y * C, this.grid[y][x]);
    }
    const { m, x: px, y: py, c } = this.piece;
    let gy = py;
    while (!this.collides(m, px, gy + 1)) gy++;
    if (gy > py) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      for (let yy = 0; yy < m.length; yy++) for (let xx = 0; xx < m[yy].length; xx++) {
        if (!m[yy][xx] || gy + yy < 0) continue;
        block((px + xx) * C, (gy + yy) * C, c);
      }
      ctx.restore();
    }
    for (let yy = 0; yy < m.length; yy++) for (let xx = 0; xx < m[yy].length; xx++) {
      if (!m[yy][xx] || py + yy < 0) continue;
      block((px + xx) * C, (py + yy) * C, c);
    }
  }
}

/* ---------------- 消消乐 ---------------- */
const MATCH_COLORS = ['#D33A2A', '#5E7355', '#B4883A', '#3B424C'];
class MatchEngine {
  constructor(mode) {
    this.mode = mode; this.N = 8; this.cell = 40;
    this.reset();
  }
  reset() {
    this.regen();
    this.score = 0; this.sel = null; this.phase = 'idle';
    this.anim = null; this.demoT = 700; this.mul = 1;
    this.cx = 3; this.cy = 3;
    this.dead = false; this.winT = 0; this.pendingWin = false;
    this.won = false;
  }
  regen() {
    do {
      this.grid = Array.from({ length: this.N }, () => Array.from({ length: this.N }, () => (Math.random() * MATCH_COLORS.length) | 0));
    } while (this.matchSet().size || !this.hasMove());
  }
  matchSet() {
    const s = new Set(), g = this.grid, N = this.N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N;) {
      const v = g[y][x];
      let e = x + 1;
      while (e < N && g[y][e] === v) e++;
      if (v !== null && e - x >= 3) for (let i = x; i < e; i++) s.add(i + ',' + y);
      x = e;
    }
    for (let x = 0; x < N; x++) for (let y = 0; y < N;) {
      const v = g[y][x];
      let e = y + 1;
      while (e < N && g[e][x] === v) e++;
      if (v !== null && e - y >= 3) for (let i = y; i < e; i++) s.add(x + ',' + i);
      y = e;
    }
    return s;
  }
  hasMove() {
    const g = this.grid, N = this.N;
    const trySwap = (a, b) => {
      const t = g[a.y][a.x]; g[a.y][a.x] = g[b.y][b.x]; g[b.y][b.x] = t;
      const hit = this.matchSet().size > 0;
      const t2 = g[a.y][a.x]; g[a.y][a.x] = g[b.y][b.x]; g[b.y][b.x] = t2;
      return hit;
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (x + 1 < N && trySwap({ x, y }, { x: x + 1, y })) return true;
      if (y + 1 < N && trySwap({ x, y }, { x, y: y + 1 })) return true;
    }
    return false;
  }
  adj(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1; }
  revive() { this.dead = false; this.won = false; this.pendingWin = false; this.mul = 1; this.phase = 'idle'; this.anim = null; }
  tap(x, y) {
    if (this.dead || this.won || this.phase !== 'idle') return;
    if (x < 0 || y < 0 || x >= this.N || y >= this.N) return;
    if (!this.sel) { this.sel = { x, y }; return; }
    if (this.sel.x === x && this.sel.y === y) { this.sel = null; return; }
    if (!this.adj(this.sel, { x, y })) { this.sel = { x, y }; return; }
    this.doSwap(this.sel, { x, y });
    this.sel = null;
  }
  doSwap(a, b) {
    this.phase = 'swap';
    this.anim = { a, b, t: 0, dur: 150, back: false };
  }
  findDemoMove() {
    const N = this.N, pairs = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (x + 1 < N) pairs.push([{ x, y }, { x: x + 1, y }]);
      if (y + 1 < N) pairs.push([{ x, y }, { x, y: y + 1 }]);
    }
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    const g = this.grid;
    for (const [a, b] of pairs) {
      const t = g[a.y][a.x]; g[a.y][a.x] = g[b.y][b.x]; g[b.y][b.x] = t;
      const hit = this.matchSet().size > 0;
      const t2 = g[a.y][a.x]; g[a.y][a.x] = g[b.y][b.x]; g[b.y][b.x] = t2;
      if (hit) return [a, b];
    }
    return null;
  }
  input(a) {
    if (a.type === 'restart') { this.reset(); return; }
    if (this.dead || this.won) return;
    if (a.type === 'dir') {
      const d = DIRS[a.dir];
      this.cx = Math.max(0, Math.min(this.N - 1, this.cx + d.x));
      this.cy = Math.max(0, Math.min(this.N - 1, this.cy + d.y));
    } else if (a.type === 'act' && a.act === 'confirm') {
      this.tap(this.cx, this.cy);
    } else if (a.type === 'tap') {
      this.tap(a.x, a.y);
    }
  }
  tick(dt) {
    if (this.won && this.phase === 'idle') {
      if (this.mode === 'demo') { this.winT = (this.winT || 0) + dt; if (this.winT > 900) this.reset(); }
      return;
    }
    if (this.phase === 'idle') {
      if (this.mode === 'demo') {
        this.demoT -= dt;
        if (this.demoT <= 0) {
          const mv = this.findDemoMove();
          this.demoT = 900 + Math.random() * 500;
          if (mv) this.doSwap(mv[0], mv[1]);
          else this.regen();
        }
      } else if (!this.hasMove()) this.regen();
      return;
    }
    const an = this.anim;
    if (!an) { this.phase = 'idle'; return; }
    an.t += dt;
    if (an.t < an.dur) return;
    if (this.phase === 'swap') {
      const g = this.grid;
      const t = g[an.a.y][an.a.x]; g[an.a.y][an.a.x] = g[an.b.y][an.b.x]; g[an.b.y][an.b.x] = t;
      if (an.back) { this.phase = 'idle'; this.anim = null; return; }
      const ms = this.matchSet();
      if (ms.size) {
        this.score += ms.size * 10 * this.mul;
        this.mul++;
        this.phase = 'clear';
        this.anim = { set: ms, t: 0, dur: 180 };
        if (this.score >= 300) this.pendingWin = true;
      } else {
        this.phase = 'swap';
        this.anim = { a: an.b, b: an.a, t: 0, dur: 150, back: true };
      }
      return;
    }
    if (this.phase === 'clear') {
      const N = this.N;
      this.anim.set.forEach((k) => {
        const parts = k.split(',');
        this.grid[+parts[1]][+parts[0]] = null;
      });
      const falls = Array.from({ length: N }, () => Array(N).fill(0));
      for (let x = 0; x < N; x++) {
        let writeY = N - 1;
        for (let y = N - 1; y >= 0; y--) {
          if (this.grid[y][x] !== null) {
            falls[writeY][x] = writeY - y;
            this.grid[writeY][x] = this.grid[y][x];
            if (writeY !== y) this.grid[y][x] = null;
            writeY--;
          }
        }
        const dropNew = writeY + 1;
        for (let y = writeY; y >= 0; y--) {
          this.grid[y][x] = (Math.random() * MATCH_COLORS.length) | 0;
          falls[y][x] = dropNew;
        }
      }
      this.phase = 'fall';
      this.anim = { t: 0, dur: 170, falls };
      return;
    }
    if (this.phase === 'fall') {
      const ms = this.matchSet();
      if (ms.size) {
        this.score += ms.size * 10 * this.mul;
        this.mul++;
        this.phase = 'clear';
        this.anim = { set: ms, t: 0, dur: 180 };
        if (this.score >= 300) this.pendingWin = true;
      } else {
        this.mul = 1;
        this.phase = 'idle';
        this.anim = null;
        if (this.pendingWin) { this.won = true; this.winT = 0; }
      }
      return;
    }
    this.phase = 'idle';
    this.anim = null;
  }
  draw(ctx) {
    const C = this.cell, N = this.N, W = N * C, H = N * C;
    if (!this.bgCache) this.bgCache = makeBgCache(W, H, N, N, C, 'rgba(20,20,19,.06)');
    if (this.bgCache) ctx.drawImage(this.bgCache, 0, 0, W, H);
    else { ctx.fillStyle = '#FCFBF7'; ctx.fillRect(0, 0, W, H); }
    // 交换动画偏移
    let swOff = null;
    if (this.phase === 'swap' && this.anim) {
      const k = Math.min(1, this.anim.t / this.anim.dur);
      swOff = { a: this.anim.a, b: this.anim.b, k };
    }
    const fallK = this.phase === 'fall' && this.anim ? Math.min(1, this.anim.t / this.anim.dur) : 1;
    const fallEase = 1 - Math.pow(1 - fallK, 2);
    const falls = this.phase === 'fall' && this.anim ? this.anim.falls : null;
    const shape = (v, x, y, scale) => {
      const col = MATCH_COLORS[v];
      const cx = x + C / 2, cy = y + C / 2, s = (C * 0.32) * (scale || 1);
      ctx.fillStyle = col;
      ctx.beginPath();
      if (v === 0) { ctx.arc(cx, cy, s, 0, Math.PI * 2); }
      else if (v === 1) {
        if (ctx.roundRect) ctx.roundRect(cx - s, cy - s, s * 2, s * 2, s * 0.4);
        else ctx.rect(cx - s, cy - s, s * 2, s * 2);
      } else if (v === 2) {
        ctx.moveTo(cx, cy - s * 1.15); ctx.lineTo(cx + s * 1.15, cy);
        ctx.lineTo(cx, cy + s * 1.15); ctx.lineTo(cx - s * 1.15, cy); ctx.closePath();
      } else {
        ctx.moveTo(cx, cy - s * 1.2); ctx.lineTo(cx + s * 1.2, cy + s);
        ctx.lineTo(cx - s * 1.2, cy + s); ctx.closePath();
      }
      ctx.fill();
    };
    const clearing = this.phase === 'clear' && this.anim ? this.anim.set : null;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = this.grid[y][x];
      if (v === null) continue;
      const key = x + ',' + y;
      let scale = 1, ox = 0, oy = 0;
      if (clearing && clearing.has(key)) {
        const k = Math.min(1, this.anim.t / this.anim.dur);
        scale = 1 - k * 0.9;
      }
      if (falls && falls[y][x] > 0) {
        oy = -falls[y][x] * C * (1 - fallEase);
      }
      if (swOff) {
        if (x === swOff.a.x && y === swOff.a.y) {
          ox = (swOff.b.x - swOff.a.x) * C * swOff.k;
          oy = (swOff.b.y - swOff.a.y) * C * swOff.k;
        } else if (x === swOff.b.x && y === swOff.b.y) {
          ox = (swOff.a.x - swOff.b.x) * C * swOff.k;
          oy = (swOff.a.y - swOff.b.y) * C * swOff.k;
        }
      }
      shape(v, x * C + ox, y * C + oy, scale);
      // 选中框
      if (this.sel && this.sel.x === x && this.sel.y === y) {
        ctx.strokeStyle = '#D33A2A'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x * C + 3, y * C + 3, C - 6, C - 6, 9); else ctx.rect(x * C + 3, y * C + 3, C - 6, C - 6);
        ctx.stroke();
      }
    }
    // 键盘光标（触屏模式无键盘，不显示）
    if (!this.sel && !this.touchOnly) {
      ctx.strokeStyle = '#B12A1D'; ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(this.cx * C + 3, this.cy * C + 3, C - 6, C - 6, 9); else ctx.rect(this.cx * C + 3, this.cy * C + 3, C - 6, C - 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

const ENGINES = {
  snake: { E: SnakeEngine, W: 400, H: 400 },
  pac: { E: PacEngine, W: 378, H: 498 },
  tetris: { E: TetrisEngine, W: 220, H: 396 },
  match: { E: MatchEngine, W: 320, H: 320 },
};

/* 广告弹窗里的动态预览：demo 模式自动演示 */
export function GamePreview({ game }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const meta = ENGINES[game];
    const ctx = cv.getContext('2d');
    const eng = new meta.E('demo');
    const resize = () => fitHiDpiCanvas(cv, ctx, meta.W, meta.H);
    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(cv);
    window.addEventListener('resize', resize);
    let raf, last = performance.now();
    const loop = (t) => {
      const dt = Math.min(50, t - last); last = t;
      eng.tick(dt);
      eng.draw(ctx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [game]);
  const meta = ENGINES[game];
  return <canvas ref={ref} width={meta.W} height={meta.H} className={'gprev gprev-' + game} aria-label={GAMES[game].name + '演示'} />;
}

/* 全屏游玩视图 */
export default function GameArcade({ game, onExit, onReviveAdChange }) {
  const meta = ENGINES[game];
  const ginfo = GAMES[game];
  const canvasRef = useRef(null);
  const engRef = useRef(null);
  const pausedRef = useRef(false);
  const gameRef=useRef(game),inputEpochRef=useRef(0),runEpochRef=useRef(0);gameRef.current=game;
  const repeatRef=useRef(null);
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(null); // null | 'dead' | 'won'
  const [best, setBest] = useState(() => {
    try { return parseInt(localStorage.getItem('heji_best_' + game), 10) || 0; } catch { return 0; }
  });
  const [pad] = useState(() => {
    if (typeof window === 'undefined') return false;
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('pad')) return true;
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.matchMedia('(pointer: coarse)').matches;
  });
  const [dim, setDim] = useState(null);
  const [landscape, setLandscape] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(orientation: landscape)').matches);
  const [simLandscape, setSimLandscape] = useState(false);
  const isLandscape = landscape || simLandscape;
  // 死亡后看广告复活：每局限一次，广告视频位先预留
  const [reviveUsed, setReviveUsed] = useState(false);
  const [reviveAd, setReviveAd] = useState(null);
  const [reviveComplete,setReviveComplete]=useState(false);
  const reviveRef=useRef(null);
  const reviveGateRef=useRef(null);if(!reviveGateRef.current)reviveGateRef.current=createReviveGate();
  useEffect(()=>{onReviveAdChange?.(Boolean(reviveAd));return()=>onReviveAdChange?.(false)},[reviveAd,onReviveAdChange]);
  const allowInput=useCallback(()=>canArcadeInput(engRef.current,pausedRef.current,reviveRef.current,canPlayMedia()),[]);
  if(!repeatRef.current)repeatRef.current=createRepeatInput({
    allowed:()=>gameRef.current==='tetris'&&allowInput(),send:()=>engRef.current.input({type:'dir',dir:'down'}),
    timers:{setTimeout:(...a)=>window.setTimeout(...a),clearTimeout:id=>window.clearTimeout(id),setInterval:(...a)=>window.setInterval(...a),clearInterval:id=>window.clearInterval(id)}
  });
  const stopSoftDrop=useCallback(source=>repeatRef.current.stop(source),[]);
  const stopAllSoftDrop=useCallback(()=>repeatRef.current.stopAll(),[]);
  const startSoftDrop=useCallback(source=>repeatRef.current.start(source),[]);
  const interruptInput=useCallback(()=>{inputEpochRef.current++;stopAllSoftDrop();},[stopAllSoftDrop]);
  const togglePause=useCallback(()=>{
    if(reviveRef.current||!canPlayMedia())return;
    interruptInput();pausedRef.current=!pausedRef.current;setPaused(pausedRef.current);
  },[interruptInput]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)interruptInput();};
    window.addEventListener('heji:nativepause',interruptInput);
    document.addEventListener('visibilitychange',hide);
    return()=>{window.removeEventListener('heji:nativepause',interruptInput);document.removeEventListener('visibilitychange',hide);
      interruptInput();reviveGateRef.current.reset();reviveRef.current=null;};
  },[interruptInput]);

  if (!engRef.current) engRef.current = new meta.E('play');
  engRef.current.touchOnly = pad;

  // 巡检钩子：暴露引擎实例供自动化验证
  useEffect(() => {
    window.__arcade = engRef.current;
    return () => { delete window.__arcade; };
  }, [game]);

  // 监听系统旋转（Android 横竖屏切换不重启 Activity，仅触发 resize/orientationchange）
  useEffect(() => {
    const sync = () => setLandscape(window.matchMedia('(orientation: landscape)').matches);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, []);

  // 自适应画布尺寸：竖屏为大按键预留底部空间，横屏为侧置按键预留右侧空间
  useEffect(() => {
    const fit = () => {
      const land = window.matchMedia('(orientation: landscape)').matches || simLandscape;
      const maxW = land
        ? Math.min(window.innerWidth - (pad ? 270 : 100), 560)
        : Math.min(window.innerWidth - 48, 430);
      const maxH = Math.max(130, window.innerHeight - (pad ? (land ? 76 : 350) : (land ? 62 : 220)));
      const s = Math.max(0.35, Math.min(maxW / meta.W, maxH / meta.H, 1.35));
      setDim({ w: Math.round(meta.W * s), h: Math.round(meta.H * s) });
    };
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
    };
  }, [game, pad, simLandscape, meta.W, meta.H]);

  // 按 CSS 显示尺寸与设备像素比更新 backing store；Observer 覆盖布局变化，resize 兼容旧浏览器。
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const resize = () => fitHiDpiCanvas(cv, ctx, meta.W, meta.H);
    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(cv);
    window.addEventListener('resize', resize);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [game, meta.W, meta.H]);

  // 主循环
  useEffect(() => {
    let raf,last=performance.now(),lastScore=-1,lastOver=null,lastEpoch=runEpochRef.current;
    const loop = (t) => {
      const dt = Math.min(50, t - last); last = t;
      if(lastEpoch!==runEpochRef.current){lastEpoch=runEpochRef.current;lastScore=-1;lastOver=undefined;}
      if(reviveRef.current||!canPlayMedia()){raf=requestAnimationFrame(loop);return;}
      const eng = engRef.current;
      if (!pausedRef.current && !reviveRef.current) eng.tick(dt);
      const ctx = canvasRef.current ? canvasRef.current.getContext('2d') : null;
      if (ctx) eng.draw(ctx);
      if (eng.score !== lastScore) { lastScore = eng.score; setScore(eng.score); }
      const nextOver = eng.dead ? 'dead' : (eng.won ? 'won' : null);
      if(nextOver!==lastOver){lastOver=nextOver;if(nextOver)interruptInput();setOver(nextOver);}
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game,interruptInput]);

  // 最佳分
  const saveBest = useCallback((sc) => {
    setBest((b) => {
      if (sc > b) {
        try { localStorage.setItem('heji_best_' + game, String(sc)); } catch {}
        return sc;
      }
      return b;
    });
  }, [game]);

  // 结束时记录最佳分
  useEffect(() => {
    if (over) saveBest(score);
  }, [over, score, saveBest]);

  const restart=useCallback(()=>{
    interruptInput();runEpochRef.current++;engRef.current.reset();
    reviveGateRef.current.reset();reviveRef.current=null;
    setScore(0);setOver(null);setReviveUsed(false);setReviveAd(null);setReviveComplete(false);
    pausedRef.current=false;setPaused(false);
  },[interruptInput]);

  function hideRevive(){reviveRef.current=null;setReviveAd(null);setReviveComplete(false);interruptInput();}
  const closeRevive=id=>{if(reviveGateRef.current.close(id))hideRevive();};
  const openRevive=()=>{
    const id=reviveGateRef.current.open({dead:engRef.current.dead,foreground:canPlayMedia()});
    if(id===null)return;
    interruptInput();reviveRef.current=id;setReviveComplete(false);setReviveAd(id);
  };
  const finishReviveAd=(id,{natural})=>{
    if(reviveGateRef.current.complete(id,{natural,dead:engRef.current.dead,foreground:canPlayMedia()}))setReviveComplete(true);
  };
  const doRevive=id=>{
    if(!reviveGateRef.current.consume(id,{dead:engRef.current.dead,foreground:canPlayMedia()}))return;
    interruptInput();runEpochRef.current++;engRef.current.revive();setReviveUsed(true);
    hideRevive();setOver(engRef.current.dead?'dead':engRef.current.won?'won':null);
    // Preserve an explicitly paused game; only the user can resume it.
  };

  const toggleOrientation = useCallback(() => {
    const next = !isLandscape;
    const bridge = typeof window !== 'undefined' ? window.HejiNative : null;
    if (bridge && typeof bridge.setOrientation === 'function') {
      bridge.setOrientation(next ? 'landscape' : 'portrait');
    } else {
      try { window.screen?.orientation?.lock?.(next ? 'landscape' : 'portrait'); } catch {}
      setSimLandscape(next);
    }
  }, [isLandscape]);

  useEffect(()=>()=>{try{window.HejiNative?.setOrientation?.('portrait')}catch{}},[]);

  // 键盘
  useEffect(() => {
    const keyDir = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
    };
    const onKey=e=>{
      if(reviveRef.current)return;
      const eng=engRef.current;
      if((e.key==='Enter'||e.key===' ')&&e.target?.closest?.('button,input,select,textarea,[data-media-controls]'))return;
      if(e.key==='p'||e.key==='P'){if(!e.repeat)togglePause();return;}
      if(e.key==='Enter'){if(!e.repeat&&canPlayMedia()&&(eng.dead||eng.won))restart();return;}
      if(keyDir[e.key]===undefined&&e.key!==' ')return;
      e.preventDefault();
      if(!allowInput())return;
      if(game==='tetris'&&keyDir[e.key]==='down'){startSoftDrop('key:'+e.key);return;}
      if(e.key===' '&&e.repeat)return;
      if(keyDir[e.key]!==undefined){
        if (game === 'tetris' && keyDir[e.key] === 'up') eng.input({ type: 'act', act: 'rotate' });
        else eng.input({type:'dir',dir:keyDir[e.key]});
      }else if(e.key===' '){
        if(game==='tetris')eng.input({type:'act',act:'drop'});
        else if(game==='match')eng.input({type:'act',act:'confirm'});
      }
    };
    const onKeyUp = (e) => {
      if (keyDir[e.key] === 'down') stopSoftDrop('key:' + e.key);
    };
    const onPointerRelease = (e) => stopSoftDrop('pointer:' + e.pointerId);
    const onBlur = interruptInput;
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onPointerRelease);
    window.addEventListener('pointercancel', onPointerRelease);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onPointerRelease);
      window.removeEventListener('pointercancel', onPointerRelease);
      window.removeEventListener('blur', onBlur);
      stopAllSoftDrop();
    };
  }, [game,restart,startSoftDrop,stopAllSoftDrop,stopSoftDrop,allowInput,togglePause,interruptInput]);

  // 滑动手势（贪吃蛇 / 吃豆人）
  useEffect(() => {
    if (!['snake', 'pac'].includes(game)) return;
    const cv = canvasRef.current;
    if (!cv) return;
    let gesture=null;
    const down=e=>{if(allowInput())gesture={x:e.clientX,y:e.clientY,pointerId:e.pointerId,epoch:inputEpochRef.current};};
    const up=e=>{
      if(!gesture||gesture.pointerId!==e.pointerId)return;
      const start=gesture;gesture=null;
      const dir=swipeDirection(start,e,inputEpochRef.current,allowInput());
      if(dir)engRef.current.input({type:'dir',dir});
    };
    const cancel=()=>{gesture=null;};
    cv.addEventListener('pointerdown', down);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('pointerup', up);
    return () => {
      cv.removeEventListener('pointerdown', down);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('pointerup', up);
    };
  }, [game,allowInput]);

  // 消消乐：画布点击换算格子坐标
  useEffect(() => {
    if (game !== 'match') return;
    const cv = canvasRef.current;
    if (!cv) return;
    const onClick = (e) => {
      if(!allowInput())return;
      const r = cv.getBoundingClientRect();
      const eng = engRef.current;
      const x = Math.floor(((e.clientX - r.left) / r.width) * eng.N);
      const y = Math.floor(((e.clientY - r.top) / r.height) * eng.N);
      eng.input({ type: 'tap', x, y });
    };
    cv.addEventListener('pointerdown', onClick);
    return () => cv.removeEventListener('pointerdown', onClick);
  }, [game,allowInput]);

  const padBtn = (label, iconName, act, wide, holdToRepeat = false) => (
    <button
      className={'padbtn' + (wide ? ' wide' : '') + (holdToRepeat ? ' hold' : '')}
      aria-label={label}
      disabled={paused||!!reviveAd||!!over}
      onPointerDown={(e) => {
        e.preventDefault();
        if(!allowInput())return;
        if (holdToRepeat) {
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          startSoftDrop('pointer:' + e.pointerId);
        } else engRef.current.input(act);
      }}
      onPointerUp={(e) => { if (holdToRepeat) stopSoftDrop('pointer:' + e.pointerId); }}
      onPointerCancel={(e) => { if (holdToRepeat) stopSoftDrop('pointer:' + e.pointerId); }}
      onLostPointerCapture={(e) => { if (holdToRepeat) stopSoftDrop('pointer:' + e.pointerId); }}
      onContextMenu={holdToRepeat ? (e) => e.preventDefault() : undefined}
    >
      <Lucide name={iconName} size={22} />
    </button>
  );

  return (
    <div className={'arcade arcade-' + game + (isLandscape ? ' landscape' : '') + ' show'}>
      <div className="arcade-top">
        <button className="arcade-x" aria-label="退出游戏" onClick={onExit}><Lucide name="x" size={18} /></button>
        <div className="arcade-title">{ginfo.name}</div>
        <button className="arcade-orient" aria-label="切换横竖屏" onClick={toggleOrientation}>
          <Lucide name="rotate-cw" size={14} />{isLandscape ? '竖屏' : '横屏'}
        </button>
        <div className="arcade-score">
          <span className="arcade-chip"><Lucide name="zap" size={13} />得分 <b>{score}</b></span>
          <span className="arcade-chip"><Lucide name="trophy" size={13} />最佳 <b>{best}</b></span>
          <button
            className="padbtn sm"
            aria-label={paused ? '继续' : '暂停'}
            disabled={!!reviveAd} onClick={togglePause}
          >
            <Lucide name={paused ? 'play' : 'pause'} size={15} />
          </button>
        </div>
      </div>

      <div className="arcade-body">
        <div className="arcade-stage">
          <canvas
            ref={canvasRef}
            width={meta.W}
            height={meta.H}
            className={'arcade-canvas arcade-canvas-' + game}
            style={{ width: (dim ? dim.w : meta.W) + 'px', height: (dim ? dim.h : meta.H) + 'px' }}
          />
          {paused && !over ? (
            <div className="arcade-over thin"><b>已暂停</b><span>按 P 或点继续按钮恢复</span></div>
          ) : null}
          {over ? (
            <div className="arcade-over">
              <b>{over === 'won' ? '通关啦' : '游戏结束'}</b>
              <span>本局得分 {score}{best > 0 ? ' · 历史最佳 ' + best : ''}</span>
              {over === 'dead' && !reviveUsed ? (
                <button className="arcade-re revive" onClick={openRevive}>
                  <Lucide name="play" size={15} />看广告复活
                </button>
              ) : null}
              <button className="arcade-re" onClick={restart}><Lucide name="refresh-cw" size={15} />再来一局</button>
              <button className="arcade-re ghost" onClick={onExit}>领取福利去逛逛</button>
            </div>
          ) : null}
        </div>

        {pad && (game === 'snake' || game === 'pac') ? (
          <div className="arcade-pad">
            <div className="pad-row"><span className="pad-spacer" />{padBtn('上', 'arrow-up', { type: 'dir', dir: 'up' })}<span className="pad-spacer" /></div>
            <div className="pad-row">
              {padBtn('左', 'arrow-left', { type: 'dir', dir: 'left' })}
              {padBtn('下', 'arrow-down', { type: 'dir', dir: 'down' })}
              {padBtn('右', 'arrow-right', { type: 'dir', dir: 'right' })}
            </div>
          </div>
        ) : null}

        {pad && game === 'tetris' ? (
          <div className="arcade-pad">
            <div className="pad-row">
              {padBtn('左移', 'arrow-left', { type: 'dir', dir: 'left' })}
              {padBtn('按住加速下落', 'chevron-down', { type: 'dir', dir: 'down' }, false, true)}
              {padBtn('右移', 'arrow-right', { type: 'dir', dir: 'right' })}
            </div>
            <div className="pad-row">
              {padBtn('旋转', 'rotate-cw', { type: 'act', act: 'rotate' }, true)}
              {padBtn('一键直落', 'chevrons-down', { type: 'act', act: 'drop' }, true)}
            </div>
          </div>
        ) : null}

        {!pad ? <div className="arcade-keys">{ginfo.hint}</div> : null}
        {pad && game === 'match' ? <div className="arcade-keys">点击棋盘上两个相邻的方块交换位置，连成三个同款即可消除</div> : null}
      </div>

      {reviveAd ? (
        <div className="revive-ad" id="reviveAd">
          <div className="revive-ad-head">
            <b>观看广告复活</b>
            <button className="padbtn sm" aria-label="关闭复活广告" onClick={()=>closeRevive(reviveAd)}><Lucide name="x" size={15} /></button>
          </div>
          <div className="revive-ad-slot" aria-label="奔驰版复活广告">
            <AnimationView key={reviveAd} id="mercedes" reward onComplete={result=>finishReviveAd(reviveAd,result)}/>
          </div>
          <button className="arcade-re" disabled={!reviveComplete} onClick={()=>doRevive(reviveAd)}>
            <Lucide name="play" size={15} />{reviveComplete?'看完广告并复活':'完整观看后可复活'}
          </button>
          <button type="button" className="revive-cancel" onClick={()=>closeRevive(reviveAd)}>取消观看 · 返回死亡画面</button>
        </div>
      ) : null}
    </div>
  );
}
