/**
 * MV Shot 6 ([4.079,5.279)s) - screen-space vector microphone.
 * Pure code, no embedded source images, no audio.
 * Canvas coordinate system: 1280x720, 4:3 valid zone x=160..1120.
 * drawMic(ctx, t) uses absolute PTS time (seconds, MV timeline) and
 * interpolates between measured anchors in mic-anchors.json.
 * The mic is anchored to the stand / camera, NOT to face optical flow.
 * Do not warp this shape with facial flow (that caused double-head in old candidate).
 * Canonical storyboard owns the hard cut at 5.279; the 5.279 wide anchor
 * is already shot 7, so it is not interpolated into this shot.
 */
(function (global) {
  "use strict";

  // Measured anchors (1280x720). grille = [x0,y0,x1,y1], centerX, topBandH, standX
  // Close-up segment: grille bottom is truncated by frame bottom (y=720).
  // Wide segment (frame-019 only in this excerpt): full grille + stand visible.
  var ANCHORS = [
    { t: 4.079, mode: "close", grille: [570, 590, 700, 720], centerX: 635, topBandH: 26 },
    { t: 4.146, mode: "close", grille: [572, 588, 698, 720], centerX: 635, topBandH: 26 },
    { t: 4.213, mode: "close", grille: [574, 586, 698, 720], centerX: 636, topBandH: 26 },
    { t: 4.279, mode: "close", grille: [574, 584, 698, 720], centerX: 636, topBandH: 26 },
    { t: 4.346, mode: "close", grille: [574, 582, 698, 720], centerX: 636, topBandH: 26 },
    { t: 4.413, mode: "close", grille: [575, 580, 698, 720], centerX: 637, topBandH: 26 },
    { t: 4.479, mode: "close", grille: [576, 578, 700, 720], centerX: 638, topBandH: 26 },
    { t: 4.546, mode: "close", grille: [576, 576, 700, 720], centerX: 638, topBandH: 26 },
    { t: 4.613, mode: "close", grille: [576, 574, 698, 720], centerX: 637, topBandH: 26 },
    { t: 4.679, mode: "close", grille: [575, 572, 698, 720], centerX: 637, topBandH: 26 },
    { t: 4.746, mode: "close", grille: [574, 570, 696, 720], centerX: 635, topBandH: 26 },
    { t: 4.813, mode: "close", grille: [572, 568, 696, 720], centerX: 634, topBandH: 26 },
    { t: 4.879, mode: "close", grille: [570, 564, 694, 720], centerX: 632, topBandH: 26 },
    { t: 4.946, mode: "close", grille: [570, 560, 694, 720], centerX: 632, topBandH: 26 },
    { t: 5.013, mode: "close", grille: [570, 558, 694, 720], centerX: 632, topBandH: 26 },
    { t: 5.079, mode: "close", grille: [568, 554, 692, 720], centerX: 630, topBandH: 26 },
    { t: 5.146, mode: "close", grille: [566, 550, 690, 720], centerX: 628, topBandH: 26 },
    { t: 5.213, mode: "close", grille: [564, 544, 688, 720], centerX: 626, topBandH: 26 }
  ];

  // Source colours sampled offline (PIL median in grille box).
  // Close-up median ~ RGB(92-106, 59-75, 60-80); dark holes p10 lum ~21-29; highlights p90 ~118-138.
  // Wide grille is hazier/brighter: median ~ RGB(136,88,82) (atmosphere + smaller size).
  // Top band: near-black chrome ~ RGB(30,30,34) with bright specular line ~ RGB(200,205,215).
  // Stand: pale chrome ~ RGB(150,150,158) with dark edge ~ RGB(50,50,55).
  var COLORS = {
    grilleBase: "#4a3f42",
    grilleDark: "#171315",
    grilleMid: "#6e5a5e",
    grilleLight: "#9a8589",
    bandDark: "#1e1e22",
    bandLight: "#c8cdd7",
    edge: "#2b2729",
    stand: "#96969e",
    standDark: "#3a3a40"
  };

  function lerp(a, b, u) { return a + (b - a) * u; }

  function sampleAnchors(t) {
    if (t <= ANCHORS[0].t) return ANCHORS[0];
    if (t >= ANCHORS[ANCHORS.length - 1].t) return ANCHORS[ANCHORS.length - 1];
    for (var i = 0; i < ANCHORS.length - 1; i++) {
      var a = ANCHORS[i], b = ANCHORS[i + 1];
      if (t >= a.t && t <= b.t) {
        var u = (t - a.t) / (b.t - a.t || 1);
        // Only true close-up anchors; final observed anchor is held until shot 7.
        var mode = a.mode;
        return {
          t: t, mode: mode,
          grille: [
            lerp(a.grille[0], b.grille[0], u), lerp(a.grille[1], b.grille[1], u),
            lerp(a.grille[2], b.grille[2], u), lerp(a.grille[3], b.grille[3], u)
          ],
          centerX: lerp(a.centerX, b.centerX, u),
          topBandH: lerp(a.topBandH, b.topBandH, u),
          standTopY: (a.standTopY != null && b.standTopY != null) ? lerp(a.standTopY, b.standTopY, u) : (b.standTopY != null ? b.standTopY : a.standTopY),
          standX: lerp(a.standX || a.centerX, b.standX || b.centerX, u)
        };
      }
    }
    return ANCHORS[ANCHORS.length - 1];
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /**
   * Draw microphone at absolute time t (seconds).
   * @param {CanvasRenderingContext2D} ctx 1280x720 coordinate space expected.
   * @param {number} t absolute PTS seconds on MV timeline (4.079..5.279 measured).
   * @param {Object} [opts] { stand:boolean } force stand drawing in wide mode.
   * Draw order: stand first (behind grille), then grille. Caller must draw
   * person BEHIND mic where mic occludes (close-up: mic in front of chin/chest;
   * wide: mic in front of torso). Mask note: see integration-mic.md.
   */
  function drawMic(ctx, t, opts) {
    opts = opts || {};
    if (t < 4.079 || t >= 5.279) return false;
    var s = sampleAnchors(t);
    var g = s.grille, x0 = g[0], y0 = g[1], x1 = g[2], y1 = g[3] + 16;
    var w = x1 - x0, h = y1 - y0;
    var cx = s.centerX;
    var isWide = (s.mode === "wide");

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.rect(160, 0, 960, 720); ctx.clip();

    // --- Stand (wide only; in close-up stand is below frame / occluded) ---
    if (isWide || opts.stand) {
      var sy = (s.standTopY != null ? s.standTopY : y1);
      var sx = s.standX || cx;
      var sw = Math.max(4, w * 0.09);
      ctx.fillStyle = COLORS.stand;
      ctx.fillRect(sx - sw / 2, sy, sw, 720 - sy);
      ctx.fillStyle = COLORS.standDark;
      ctx.fillRect(sx - sw / 2, sy, 2, 720 - sy);
      ctx.fillRect(sx + sw / 2 - 2, sy, 2, 720 - sy);
      // collar just below grille
      ctx.fillStyle = COLORS.bandDark;
      ctx.fillRect(sx - w * 0.16, sy, w * 0.32, Math.max(8, h * 0.18));
    }

    // --- Grille body ---
    var r = Math.min(10, w * 0.12);
    roundedRect(ctx, x0, y0, w, h, r);
    ctx.fillStyle = COLORS.grilleBase;
    ctx.fill();
    ctx.strokeStyle = COLORS.edge;
    ctx.lineWidth = Math.max(2, w * 0.03);
    ctx.stroke();

    // Diamond mesh (procedural, clipped to grille). Cell size scales with grille width
    // so close-up and wide keep the same physical mesh density in source pixels.
    ctx.save();
    roundedRect(ctx, x0, y0, w, h, r);
    ctx.clip();
    var cell = Math.max(6, w * 0.11);
    ctx.strokeStyle = COLORS.grilleDark;
    ctx.lineWidth = Math.max(1.2, cell * 0.18);
    ctx.beginPath();
    for (var dx = -h; dx < w + h; dx += cell) {
      ctx.moveTo(x0 + dx, y0); ctx.lineTo(x0 + dx + h, y0 + h);
      ctx.moveTo(x0 + dx + h, y0); ctx.lineTo(x0 + dx, y0 + h);
    }
    ctx.stroke();
    // highlight sheen left-of-center (source highlight)
    var grad = ctx.createLinearGradient(x0, y0, x1, y0);
    grad.addColorStop(0, "rgba(200,180,185,0.00)");
    grad.addColorStop(0.35, "rgba(200,180,185,0.20)");
    grad.addColorStop(0.6, "rgba(200,180,185,0.00)");
    ctx.fillStyle = grad;
    ctx.fillRect(x0, y0, w, h);
    ctx.restore();

    // --- Top chrome band ---
    var bh = s.topBandH;
    ctx.fillStyle = COLORS.bandDark;
    ctx.fillRect(x0 + 1, y0 + 1, w - 2, bh);
    ctx.fillStyle = COLORS.bandLight;
    ctx.fillRect(x0 + 1, y0 + 1, w - 2, Math.max(2, bh * 0.28));
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(x0 + w * 0.08, y0 + bh * 0.45, w * 0.5, 2);

    ctx.restore();
    return s;
  }

  // SVG path equivalent for the wide-mode grille+stand (parametric, 1280x720).
  function micSvgPath(t) {
    var s = sampleAnchors(t);
    var g = s.grille;
    var w = g[2] - g[0], h = g[3] - g[1];
    var cell = Math.max(6, w * 0.11);
    var lines = "";
    for (var dx = -h; dx < w + h; dx += cell) {
      lines += "M" + (g[0] + dx).toFixed(1) + " " + g[1] + " L" + (g[0] + dx + h).toFixed(1) + " " + g[3] + " ";
      lines += "M" + (g[0] + dx + h).toFixed(1) + " " + g[1] + " L" + (g[0] + dx).toFixed(1) + " " + g[3] + " ";
    }
    return {
      grilleRect: { x: g[0], y: g[1], w: w, h: h, rx: Math.min(10, w * 0.12) },
      topBandH: s.topBandH, mode: s.mode,
      meshPath: lines,
      stand: s.mode === "wide" ? { x: s.standX, topY: s.standTopY, bottomY: 720, width: Math.max(4, w * 0.09) } : null
    };
  }

  global.Heji = global.Heji || {};
  global.Heji.shot6Mic = { draw: drawMic, sample: sampleAnchors, anchors: ANCHORS };
})(typeof window !== "undefined" ? window : globalThis);
