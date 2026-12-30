/* 姿势库：全部为代码生成的关节角度（度）。
 * 手臂角度约定：a=上臂（0 自然下垂 / 90 水平外展 / 180 上举），b=前臂绝对角（180~270 表示前臂向内上方折回）。
 * 每个姿势函数签名 (t, u, o)：t=绝对时间（秒），u=镜头内进度 0..1，o=演员参数。 */
(function (global) {
  'use strict';
  var U = global.Heji.util, PI = Math.PI;

  function bt(t) { return U.beatIndex(t); }
  function s(t, k) { return Math.sin(bt(t) * PI * (k || 1)); }
  function c(t, k) { return Math.cos(bt(t) * PI * (k || 1)); }
  function ab(t) { return Math.abs(s(t)); }
  function A(a, b) { return { a: a, b: b }; }
  function base(o) {
    return { px: 0, py: 0, lean: 0, headRot: 0, turn: 0, nod: 0,
      armL: A(14, 20), armR: A(14, 20), footL: [-20, 0], footR: [20, 0],
      knee: 1, smile: 0.35, brow: 0, blink: 0, hair: 0, hairLift: 0 };
  }

  var P = {};

  P.idle = function (t) {
    var p = base();
    p.lean = 2.5 * s(t); p.headRot = 3 * s(t, 0.5); p.turn = 0.12 * s(t, 0.5);
    p.py = -3 * ab(t);
    p.armL = A(14 + 6 * s(t), 22 + 8 * s(t)); p.armR = A(14 - 6 * s(t), 22 - 8 * s(t));
    return p;
  };

  /* 演唱：右手在胸前随拍子比划，身体轻晃 */
  P.sing = function (t) {
    var p = base();
    p.lean = 3 * s(t); p.headRot = 5 * s(t, 0.5); p.py = -4 * ab(t);
    p.armR = A(40 + 14 * s(t, 2), 212 + 20 * c(t, 2));
    p.armL = A(22 + 10 * c(t, 2), 60 + 16 * s(t, 2));
    p.brow = 0.4;
    return p;
  };

  /* Rick 经典左右摆臂舞步 */
  P.groove = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.lean = 7 * sn; p.headRot = -6 * sn; p.py = -8 * Math.abs(sn);
    p.armL = A(66 + 44 * sn, 205 + 40 * sn);
    p.armR = A(66 - 44 * sn, 205 - 40 * sn);
    p.footL = [-26 - 12 * sn, 0]; p.footR = [26 - 12 * sn, 0];
    p.smile = 0.6;
    return p;
  };

  /* 双拳交替上顶 */
  P.fists = function (t) {
    var p = base();
    p.armL = A(30, 208 + 22 * s(t, 2)); p.armR = A(30, 208 - 22 * s(t, 2));
    p.py = -6 * Math.abs(s(t, 2)); p.lean = 3 * s(t, 2); p.headRot = 4 * s(t, 2);
    return p;
  };

  /* 单臂外指，另一手叉腰 */
  P.point = function (t) {
    var p = base();
    p.armR = A(98 + 6 * s(t), 96); p.armL = A(26, 52);
    p.lean = -4 + 2 * s(t); p.turn = 0.35; p.py = -3 * ab(t);
    return p;
  };

  /* 双臂张开 */
  P.armsOut = function (t) {
    var p = base();
    p.armL = A(96 + 8 * s(t), 104); p.armR = A(96 - 8 * s(t), 104);
    p.headRot = -6 + 3 * s(t); p.py = -5 * ab(t); p.smile = 0.7;
    return p;
  };

  /* 原地踏步 */
  P.walk = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.footL = [-22, -16 * Math.max(0, sn)]; p.footR = [22, -16 * Math.max(0, -sn)];
    p.py = -6 * Math.abs(sn); p.lean = 4 * sn;
    p.armL = A(22 + 26 * sn, 44 + 26 * sn); p.armR = A(22 - 26 * sn, 44 - 26 * sn);
    return p;
  };

  /* 街舞 A：大幅交替举臂 + 宽站位 */
  P.danceA = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.armL = A(115 + 55 * sn, 150 + 45 * sn);
    p.armR = A(115 - 55 * sn, 150 - 45 * sn);
    p.footL = [-44 - 16 * sn, 0]; p.footR = [44 - 16 * sn, 0];
    p.lean = 9 * sn; p.headRot = -8 * sn; p.py = 8 * Math.abs(Math.cos(ph)) - 6;
    p.smile = 0.6;
    return p;
  };

  /* 街舞 B：侧向弓步 + 手臂反向摆 */
  P.danceB = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.px = 46 * sn; p.lean = 12 * sn;
    p.armL = A(120 - 70 * sn, 150 - 60 * sn);
    p.armR = A(120 + 70 * sn, 150 + 60 * sn);
    p.footL = [-52, 0]; p.footR = [52, 0];
    p.py = 10 * Math.abs(sn);
    p.smile = 0.6;
    return p;
  };

  /* 下蹲 */
  P.crouch = function (t) {
    var p = base();
    p.py = 76 + 6 * s(t, 2); p.footL = [-58, 0]; p.footR = [58, 0];
    p.armL = A(72 + 8 * s(t), 64); p.armR = A(72 - 8 * s(t), 64);
    p.lean = 6; p.headRot = -4;
    return p;
  };

  /* 俯身撑吧台 */
  P.leanBar = function (t) {
    var p = base();
    p.lean = 13 + 2 * s(t); p.py = 18; p.headRot = -6 + 3 * s(t, 0.5);
    p.armL = A(42, 86); p.armR = A(58 + 6 * s(t, 2), 104);
    p.turn = 0.25;
    return p;
  };

  /* 拍手 / 双手在胸前 */
  P.clap = function (t) {
    var p = base(), k = 12 * s(t, 2);
    p.armL = A(38, 218 + k); p.armR = A(38, 218 - k);
    p.py = -4 * ab(t); p.lean = 2 * s(t);
    return p;
  };

  /* 女舞者：扭胯 + 单臂上举，长发甩动 */
  P.swayF = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.px = 22 * sn; p.lean = -6 * sn; p.py = -4 * Math.abs(sn);
    p.armL = A(150 + 22 * sn, 176); p.armR = A(42 - 22 * sn, 72);
    p.footL = [-18, 0]; p.footR = [18, 0];
    p.hair = 0.55 * sn; p.smile = 0.5;
    return p;
  };

  /* 背面律动（甩发） */
  P.backSway = function (t) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.px = 18 * sn; p.lean = 5 * sn; p.py = -4 * Math.abs(sn);
    p.armL = A(40 + 20 * sn, 76); p.armR = A(40 - 20 * sn, 76);
    p.footL = [-20, 0]; p.footR = [20, 0];
    p.hair = 0.9 * sn;
    return p;
  };

  /* 甩头（镜头内一次性动作）：turn/hair 由 u 驱动 */
  P.whip = function (t, u) {
    var p = base(), k = Math.sin(u * PI * 2);
    p.turn = -0.85 + 1.7 * U.smooth(0, 1, u);
    p.hair = 1.1 * k; p.headRot = 12 * k;
    p.armL = A(30, 62); p.armR = A(44, 96);
    p.lean = 4 * k; p.smile = 0.5;
    return p;
  };

  /* 旋转：正面/背面交替 */
  P.spin = function (t, u) {
    var p = base(), a = u * PI * 4;
    p.turn = Math.sin(a); p.hair = 1.2 * Math.cos(a); p.headRot = 8 * Math.cos(a);
    p.armL = A(60, 90); p.armR = A(60, 90);
    p.lean = 5 * Math.sin(a); p.py = -4 * Math.abs(Math.sin(a));
    return p;
  };

  /* 手部特写：手在麦克风杆旁移动 */
  P.reach = function (t, u) {
    var p = base(), k = U.smooth(0, 1, u);
    p.armR = A(52 + 10 * k, 208 + 26 * k);
    p.armL = A(20, 50);
    p.lean = 3; p.turn = 0.2;
    return p;
  };

  /* 脚步特写：脚尖点地 */
  P.step = function (t, u) {
    var p = base(), ph = bt(t) * PI;
    p.footL = [-22, -18 * Math.max(0, Math.sin(ph))];
    p.footR = [22, -18 * Math.max(0, -Math.sin(ph))];
    p.py = -6 * Math.abs(Math.sin(ph));
    p.armL = A(14, 20); p.armR = A(14, 20);
    return p;
  };

  /* 剪影：大幅度定格动作 */
  P.sil = function (t, u) {
    var p = base(), ph = bt(t) * PI, sn = Math.sin(ph);
    p.armL = A(120 + 50 * sn, 150 + 40 * sn);
    p.armR = A(95 - 45 * sn, 120 - 40 * sn);
    p.footL = [-48 - 14 * sn, 0]; p.footR = [46 - 14 * sn, 0];
    p.lean = 10 * sn; p.headRot = -8 * sn;
    p.py = 6 * Math.abs(sn);
    return p;
  };


  /* 吧台劈叉跳：双腿左右大劈叉，上身后仰 */
  P.split = function (t, u) {
    var p = base(), k = Math.sin(U.clamp(u, 0, 1) * PI);
    p.footL = [-150 * k - 20, -30 * k]; p.footR = [150 * k + 20, -30 * k];
    p.py = -70 * k; p.lean = -8 * k;
    p.armL = A(120, 150); p.armR = A(120, 150);
    p.headRot = -8 * k;
    return p;
  };

  /* 吧台翻跟头：团身前空翻 */
  P.flip = function (t, u) {
    var p = base(), a = U.clamp(u, 0, 1) * PI * 2;
    p.px = -60 + 120 * u; p.py = -150 * Math.sin(U.clamp(u, 0, 1) * PI);
    p.lean = 360 * u;
    p.armL = A(30, 200); p.armR = A(30, 200);
    p.footL = [-14, -70]; p.footR = [14, -70];
    p.knee = 1;
    return p;
  };

  global.Heji.poses = {
    get: function (n) { return P[n] || P.idle; },
    list: P
  };
})(typeof window !== 'undefined' ? window : globalThis);
