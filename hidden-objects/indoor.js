/**
 * Hidden objects — the pictures taken indoors: a child's room, a kitchen and the cabin of a rocket (one of the
 * looks of the space scene). Classic script; load it after scenes.js, whose small helpers it uses (HID.parts).
 *
 * These pictures are filled from edge to edge: a patterned wall, then the furniture along the wall, then the floor
 * with what lies on it. Every piece of furniture is a function that draws with its foot at (0, 0), like in
 * scenes.js. What stands on a shelf comes from `fill`; one of the things in the row may be a hidden object.
 */
(() => {
  const H = typeof HID !== 'undefined' ? HID : require('./engine.js');
  const { box, shuffle, eye, grain, onPeg, windowAt, star4, astronaut, stripedPlanet, saturn, T, N } = H.parts;
  const W = H.W, HH = H.H, PI = Math.PI, TAU = 2 * PI, UP = -PI / 2;
  /** A nail and a string above an object that hangs on the wall. */
  const onNail = (q, f, sl) => { const x = sl.x, y = sl.y - sl.hw; q.l([[x - 1.6, y + 0.9], [x, y - 2.6, 1], [x + 1.6, y + 0.9]], T); q.d(x, y - 2.8, 0.45); };
  const hung = (g, x, y, r = 8) => g.stand(x, y - r + 2, 2 * r - 2, 2 * r - 3, PI / 2, { up: true, p: 0.7, cap: 99, after: onNail });
  const line = (g, x0, y0, x1, y1, o = T) => g.l([[x0, y0], [x1, y1]], o);

  /* ================= things on shelves: fn(q, x, y, w, h) fills about w × h, standing on y ================= */
  const books = (q, x, y, w, h) => {
    for (let a = x; a < x + w - 1.6;) {
      const b = Math.min(x + w - a, q.r(2.2, 4)), t = h * q.r(0.68, 0.98), k = q.ri(0, 3);
      box(q, a, y - t, a + b, y);
      if (k < 2) { line(q, a, y - t * 0.82, a + b, y - t * 0.82); line(q, a, y - t * 0.74, a + b, y - t * 0.74); } if (k === 1) line(q, a, y - t * 0.16, a + b, y - t * 0.16);
      if (k === 2) line(q, a + b / 2, y - t * 0.7, a + b / 2, y - t * 0.3); if (k === 3) { box(q, a + b * 0.24, y - t * 0.66, a + b * 0.76, y - t * 0.3, T); }
      a += b;
    }
  };
  const pile = (q, x, y, w, h) => { let b = y; for (let i = 0; i < 4 && b > y - h * 0.8; i++) { const t = q.r(2.2, 3.4), a = x + q.r(0, w * 0.16), c = x + w - q.r(0, w * 0.16); box(q, a, b - t, c, b); line(q, a + 1.6, b - t, a + 1.6, b); line(q, a + 2.6, b - t / 2, c - 1, b - t / 2); b -= t; } };
  const carton = (q, x, y, w, h) => { const t = h * q.r(0.55, 0.8); box(q, x + 0.6, y - t, x + w - 0.6, y); box(q, x, y - t - 2, x + w, y - t); q.e(x + w / 2, y - t * 0.5, w * 0.2, t * 0.14, { n: 8, t: 1 }); line(q, x + 2, y - 2, x + w - 2, y - 2); };
  const vase = (q, x, y, w, h) => {
    const m = x + w / 2, r = Math.min(w / 2, h * 0.3);
    for (const d of [-0.5, 0, 0.5]) { const tx = m + d * w * 0.8, ty = y - h * (d ? 0.82 : 0.92); q.l([[m, y - h * 0.4], [tx, ty]], T); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.e(tx + Math.cos(a) * 1.3, ty + Math.sin(a) * 1.3, 0.9, 0.9, { n: 5, t: 1 }); } q.e(tx, ty, 0.7, 0.7, { n: 5, t: 1 }); }
    q.b([[m - r * 0.5, y - h * 0.48, 1], [m - r * 0.5, y - h * 0.4], [m - r, y - h * 0.22], [m - r * 0.6, y, 1], [m + r * 0.6, y, 1], [m + r, y - h * 0.22], [m + r * 0.5, y - h * 0.4], [m + r * 0.5, y - h * 0.48, 1]]);
    q.l([[m - r * 0.9, y - h * 0.24], [m - r * 0.3, y - h * 0.18], [m + r * 0.3, y - h * 0.26], [m + r * 0.9, y - h * 0.2]], T);
  };
  const cubes = (q, x, y, w, h) => { const s = Math.min(w / 2, h * 0.42); for (const [a, b] of [[x, y], [x + s, y], [x + s / 2, y - s]]) { box(q, a, b - s, a + s, b); const k = q.ri(0, 2), m = a + s / 2, n = b - s / 2; if (k === 0) q.e(m, n, s * 0.24, s * 0.24, { n: 7, t: 1 }); else if (k === 1) q.b([[m - s * 0.26, n + s * 0.24, 1], [m, n - s * 0.28, 1], [m + s * 0.26, n + s * 0.24, 1]], T); else box(q, m - s * 0.22, n - s * 0.22, m + s * 0.22, n + s * 0.22, T); } };
  const bear = (q, x, y, w, h) => teddy(q.at(x + w / 2, y, Math.min(w / 17, h / 21)));
  const jar = (q, x, y, w, h) => { const t = h * q.r(0.6, 0.85), k = q.ri(0, 2), m = x + w / 2; q.b([[x + 0.5, y, 1], [x + 0.3, y - t * 0.8], [x + w * 0.2, y - t, 1], [x + w * 0.8, y - t, 1], [x + w - 0.3, y - t * 0.8], [x + w - 0.5, y, 1]]); box(q, x + w * 0.14, y - t - 2.2, x + w * 0.86, y - t); box(q, x + w * 0.2, y - t * 0.66, x + w * 0.8, y - t * 0.26, T); if (k) line(q, m - w * 0.18, y - t * 0.46, m + w * 0.18, y - t * 0.46); else for (const d of [-0.16, 0, 0.16]) q.d(m + d * w, y - t * 0.46, 0.35); line(q, x + 0.6, y - t * 0.12, x + w - 0.6, y - t * 0.12); };
  const plates = (q, x, y, w, h) => { const n = q.ri(3, 5); for (let i = 0; i < n; i++) q.b([[x + w * 0.3, y - i * 1.9, 1], [x, y - 1.8 - i * 1.9, 1], [x + w, y - 1.8 - i * 1.9, 1], [x + w * 0.7, y - i * 1.9, 1]]); const b = y - n * 1.9, r = Math.min(w * 0.4, (h - n * 1.9) * 0.6); if (r > 2) { q.b([[x + w / 2 - r, b - r * 0.9, 1], [x + w / 2 - r * 0.7, b - r * 0.2], [x + w / 2 - r * 0.3, b, 1], [x + w / 2 + r * 0.3, b, 1], [x + w / 2 + r * 0.7, b - r * 0.2], [x + w / 2 + r, b - r * 0.9, 1]]); line(q, x + w / 2 - r * 0.9, b - r * 0.62, x + w / 2 + r * 0.9, b - r * 0.62); } };
  const pot = (q, x, y, w, h) => { const t = h * q.r(0.42, 0.6); for (const k of [-1, 1]) q.e(x + w / 2 + k * (w / 2 - 0.6), y - t * 0.72, 1.6, 1.1, { n: 7 }); box(q, x + 1.4, y - t, x + w - 1.4, y); q.b([[x + 0.8, y - t, 1], [x + w * 0.3, y - t - 2.2], [x + w * 0.7, y - t - 2.2], [x + w - 0.8, y - t, 1]]); q.e(x + w / 2, y - t - 3, 1.2, 1, { n: 6 }); line(q, x + 1.6, y - t * 0.2, x + w - 1.6, y - t * 0.2); line(q, x + 1.6, y - t * 0.8, x + w - 1.6, y - t * 0.8); };
  const mugs = (q, x, y, w, h) => { const s = Math.min(w / 2.3, h * 0.44); for (const [a, b] of [[x, y], [x + s * 1.2, y], [x + s * 0.5, y - s]]) { q.e(a + s, b - s * 0.5, s * 0.26, s * 0.28, { n: 7 }); box(q, a, b - s, a + s, b); q.l([[a, b - s * 0.4], [a + s * 0.3, b - s * 0.6], [a + s * 0.6, b - s * 0.4], [a + s, b - s * 0.6]], T); } };
  const TOYS = [books, books, books, pile, carton, vase, cubes, bear], DISHES = [jar, jar, plates, pot, mugs, mugs];
  /** A row of things on y from x0 to x1, at most h high; `n` of them may be hidden objects standing there. */
  function fill(g, x0, x1, y, h, list, n = 1, o = {}) {
    const spans = [], c = 7.5 + Math.min(4.5, h * 0.18), free = [];
    for (let x = x0; x < x1 - 4;) { const w = Math.min(x1 - x, c * g.r(0.95, 1.5)), rest = x1 - x - w; spans.push([x, rest < 5 ? x1 - x : w, g.pick(list), o.low ? g.r(0.6, 1) : 1]); x += rest < 5 ? w + rest : w; }
    for (const i of shuffle(g, spans.map((s, k) => k)).slice(0, n)) free.push(i);
    spans.forEach(([x, w, fn, k], i) => {
      if (free.includes(i) && g.stand(x + w / 2, y, h * 0.96, w - 0.5, UP, { up: true, p: 1.5, cap: 4 })) return;
      fn(g.twin(`${i}|${x.toFixed(1)}|${y.toFixed(1)}`), x + 0.3, y, w - 0.6, h * k);
    });
  }
  /** A board: thin, and a long object may lie on it as a part of it. */
  function board(g, x0, x1, y, o = {}) {
    const m = (x0 + x1) / 2;
    box(g, x0, y, x1, y + 2.2);
    if (!g.slot(m, y + 1.1, Math.min(9.6, (x1 - x0) / 2), 2, 0, { free: true, p: 1.5, cap: 4, after: grain, ...o })) { line(g, x0 + 3, y + 0.9, m, y + 1.2); line(g, m + 2, y + 1.3, x1 - 3, y + 1); }
  }

  /* ================= wall and floor ================= */
  function wallpaper(g, y1) {
    const kind = g.ri(0, 2), walls = [];
    g.thing(); box(g, -6, -6, W + 6, y1, { j: 0 });
    for (const p of g.spots(W / 2, y1 / 2, W * 0.6, y1 * 0.6, 14, 22)) if (p[0] > 9 && p[0] < W - 9 && p[1] > 9 && p[1] < y1 - 9) walls.push(p);
    for (let x = 4, i = 0; x < W; x += 8, i++) {
      if (kind === 0) { line(g, x, -2, x, y1); line(g, x + 1.4, -2, x + 1.4, y1); }
      for (let y = 5 + (i % 2) * 4.5; y < y1 - 2; y += 9) {
        const m = x + (kind === 0 ? 4.7 : 0);
        if (kind === 0) g.b([[m, y - 2, 1], [m + 1.3, y, 1], [m, y + 2, 1], [m - 1.3, y, 1]], { t: 1, f: 'none', own: false });
        else if (kind === 1) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.e(m + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, 0.9, 0.9, { n: 5, t: 1, own: false }); } g.d(m, y, 0.3); g.l([[m, y + 2.6], [m + 0.6, y + 4.6]], T); }
        else { g.l([[m - 4, y], [m - 2, y - 2.2, 1], [m, y], [m + 2, y - 2.2, 1], [m + 4, y]], T); g.d(m, y + 2.4, 0.3); }
      }
    }
    for (const p of walls) hung(g, p[0], p[1]);
  }
  /** Floor boards from y0 down; objects lie along them or on them. */
  function planks(g, y0) {
    g.thing(); box(g, -6, y0, W + 6, HH + 6, { j: 0 });
    const rows = []; for (let y = y0 + 4, d = 6; y < HH + 4; y += d, d *= 1.14) rows.push([y, d]);
    for (const [y, d] of rows) { const x = g.r(20, W - 20); if (d > 7) g.slot(x, y + d / 2, 10, d * 0.4, 0, { p: 1.1, cap: 99 }); }
    for (let i = 0; i < 12; i++) g.slot(g.r(12, W - 12), g.r(y0 + 12, HH - 10), 8, 8, null, { p: 0.6, cap: 99 });
    for (const [y, d] of rows) {
      g.l([[-2, y], [W / 2, y + g.r(-0.4, 0.4)], [W + 2, y]], T);
      for (let x = g.r(-20, 20); x < W; x += g.r(34, 52)) { line(g, x, y, x, y + d); g.d(x + 1.5, y + 1.6, 0.25); g.d(x + 1.5, y + d - 1.6, 0.25); g.d(x - 1.5, y + d / 2, 0.25); }
      for (let i = 0; i < 9; i++) { const x = g.r(0, W), b = y + d * g.r(0.25, 0.8); g.l([[x - g.r(3, 7), b], [x, b + g.r(-0.5, 0.5)], [x + g.r(3, 7), b]], T); }
    }
    box(g, -6, y0 - 3.6, W + 6, y0 + 1); line(g, -2, y0 - 2.2, W + 2, y0 - 2.2);
  }
  /** Small tiles with patterns. */
  function tiles(g, y0, y1) {
    const s = 11; g.thing(); box(g, -6, y0, W + 6, y1, { j: 0 });
    const at = []; for (let j = 0; y0 + j * s < y1; j++) for (let i = 0; i < 15; i++) at.push([i * s + 2.5, y0 + (j + 0.5) * s, g.r(0, 1), g.ri(0, 3)]);
    for (let y = y0 + s; y < y1; y += s) line(g, -2, y, W + 2, y); for (let x = -3; x < W + 4; x += s) line(g, x, y0, x, y1);
    for (const [x, y, k, m] of at) if (k < 0.62 && y + 5 < y1) {
      if (m === 0) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.e(x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1.7, 1, { n: 7, t: 1, rot: a }); }
      else if (m === 1) { g.e(x, y, 3.6, 3.6, { n: 9, t: 1, f: 'none' }); g.e(x, y, 1.6, 1.6, { n: 7, t: 1, f: 'none' }); }
      else if (m === 2) { g.b([[x, y - 4, 1], [x + 4, y, 1], [x, y + 4, 1], [x - 4, y, 1]], N); g.d(x, y, 0.5); }
      else for (const q of [-1, 1]) for (const r of [-1, 1]) g.arc(x + q * 5.4, y + r * 5.4, 3.4, 3.4, Math.atan2(-r, -q) - PI / 4, Math.atan2(-r, -q) + PI / 4, T);
    }
    for (const [x, y, k] of at) if (k > 0.72 && y + 5 < y1) hung(g, x, y, 7);
  }
  /** A tiled floor seen at a slant, every other tile striped. */
  function checks(g, y0) {
    g.thing(); box(g, -6, y0, W + 6, HH + 6, { j: 0 });
    const ys = []; for (let y = y0, d = 6; y < HH + 8; y += d, d *= 1.3) ys.push(y); ys.push(HH + 14);
    const X = (i, y) => W / 2 + i * 15 * (0.75 + 0.55 * (y - y0) / (HH - y0));
    for (let i = 0; i < 12; i++) g.slot(g.r(12, W - 12), g.r(y0 + 10, HH - 9), 8, 8, null, { p: 0.7, cap: 99 });
    for (let j = 0; j + 1 < ys.length; j++) {
      line(g, -2, ys[j], W + 2, ys[j]);
      for (let i = -8; i < 8; i++) { line(g, X(i, ys[j]), ys[j], X(i, ys[j + 1]), ys[j + 1]); if ((i + j) % 2 === 0) for (const t of [0.25, 0.5, 0.75]) { const y = ys[j] + (ys[j + 1] - ys[j]) * t; line(g, X(i + 0.1, y), y, X(i + 0.9, y), y); } }
    }
    line(g, -2, y0, W + 2, y0, {});
  }

  /* ================= the child's room ================= */
  function teddy(g) {
    for (const k of [-1, 1]) { g.e(k * 4.6, -18.6, 2.2, 2.2, { n: 8 }); g.e(k * 6.4, -8.6, 2.2, 3.8, { n: 8, rot: -k * 0.5 }); }
    g.e(0, -6, 6, 6, { n: 10 }); g.e(0, -5.6, 3.6, 3.8, N);
    for (const k of [-1, 1]) { g.e(k * 5.6, -1.8, 3.1, 2.9, { n: 8 }); g.e(k * 5.6, -1.6, 1.5, 1.4, N); }
    g.e(0, -14.6, 5.6, 5, { n: 10 }); g.e(0, -13, 2.5, 1.9, { n: 8, t: 1 }); g.d(0, -13.8, 0.6); eye(g, -2.3, -15.8, 0.5); eye(g, 2.3, -15.8, 0.5); g.l([[-1.1, -12.4], [0, -11.9], [1.1, -12.4]], T);
  }
  function bookcase(g, w, h) {
    const n = 5, d = h / n;
    box(g, -w / 2 - 2, -h - 2.4, w / 2 + 2, 0.6);
    for (let i = 0; i < n; i++) {
      const y = -i * d - 2.2;
      for (const k of [-1, 0]) { const x0 = k * w / 2 + (k ? 0 : 1), x1 = x0 + w / 2 - 1; box(g, x0, y - d + 2.2, x1, y); fill(g, x0 + 0.5, x1 - 0.5, y, d - 4, TOYS, 1); board(g, x0, x1, y); }
    }
    box(g, -w / 2 - 3.4, -h - 4.4, w / 2 + 3.4, -h - 2);
  }
  /** A window w × h with curtains, hanging from y = 0 down. */
  function curtained(g, w, h) {
    box(g, -w / 2, 0, w / 2, h); for (const x of [-w / 4, w / 4]) for (const y of [h * 0.27, h * 0.75]) windowAt(g, x, y, w * 0.44, h * 0.42);
    box(g, -w / 2 - 4, h, w / 2 + 4, h + 2.6);
    for (const k of [-1, 1]) {
      const e = k * (w / 2 + 6), i = k * w * 0.24;
      g.b([[e, -4, 1], [i, -4, 1], [k * w * 0.3, h * 0.4], [k * w * 0.47, h * 0.62], [k * w * 0.44, h + 9, 1], [e + k, h + 9, 1]]);
      g.slot(k * w * 0.49, h * 0.3, 7, w * 0.1, UP, { p: 1 });
      for (const q of [0.25, 0.5, 0.75]) g.l([[e + (i - e) * q, -3.4], [e + (k * w * 0.36 - e) * q, h * 0.4], [e + (k * w * 0.44 - e) * q, h + 8]], T);
      box(g, k > 0 ? w * 0.44 : -w / 2 - 6.8, h * 0.62, k > 0 ? w / 2 + 6.8 : -w * 0.44, h * 0.66 + 1);
    }
    if (!g.slot(0, -5, 9.6, 2.4, 0, { free: true, p: 1.4, after: grain })) line(g, -w / 2 + 2, -5.2, w / 2 - 2, -5.2);
    g.tube([{ p: [[-w / 2 - 9, -5], [0, -5.3], [w / 2 + 9, -5]], w: 0.9 }]); for (const k of [-1, 1]) g.e(k * (w / 2 + 10), -5, 1.6, 1.6, { n: 7 });
  }
  /** A picture on the wall; what it shows may be any object. */
  function picture(g, w, h) {
    g.l([[-w * 0.3, 0], [0, -4], [w * 0.3, 0]], T); g.d(0, -4.2, 0.5); box(g, -w / 2, 0, w / 2, h); box(g, -w / 2 + 1.8, 1.8, w / 2 - 1.8, h - 1.8, T);
    if (g.slot(0, h / 2, h / 2 - 2.6, w / 2 - 2.6, UP, { up: true, p: 1.5 })) return;
    const q = g.twin('view'); q.l([[-w / 2 + 2, h * 0.7], [-w * 0.2, h * 0.42], [0, h * 0.66], [w * 0.2, h * 0.5], [w / 2 - 2, h * 0.72]], T); q.e(w * 0.22, h * 0.28, 1.8, 1.8, { n: 7, t: 1 }); line(q, -w * 0.3, h * 0.82, w * 0.25, h * 0.82);
  }
  /** A bed seen from the side, with a patchwork quilt. */
  function bed(g) {
    const free = g.ri(0, 4);
    for (const x of [-42, 44]) box(g, x - 1.6, -6, x + 1.6, 1);
    for (let i = 0; i < 5; i++) { const x = -45 + i * 2.6; if (i < 5 && !(i === free && g.stand(x, -10, 21, 4.6, UP, { p: 1.3 }))) box(g, x - 0.8, -32, x + 0.8, -8); }
    box(g, -47.6, -35, -32.4, -31); box(g, -47.6, -12, 48, -4); box(g, 45, -22, 49, -2); line(g, -46, -7, 46, -7);
    g.b([[-33, -12, 1], [-34, -18], [-30, -21.6], [-19, -21.6], [-15, -18], [-16, -12, 1]]); g.l([[-30, -19], [-24, -18], [-20, -19.4]], T); g.slot(-24.6, -16.6, 7, 3.8, 0, { p: 1.1 });
    const cw = 11.4, rows = [-20.6, -11.8, -3], px = [0, 1, 2, 3, 4].map(i => -13 + i * cw);
    g.b([[-15, -21, 1], [0, -22.4], [20, -21.6], [44.6, -21, 1], [45.4, 3, 1], [30, 4], [10, 3], [-14, 4, 1]]);
    px.forEach((x, i) => { if (i) line(g, x - 1, -21.4, x - 1, 3.4); rows.forEach((y, j) => {
      if (j) line(g, -14.6, y - 0.6, 45, y - 0.6);
      const mx = x + cw / 2 - 1, my = y + 3.4, kind = (i * 2 + j * 3 + free) % 5;
      if ((i + j) % 2 === 0 && g.slot(mx, my, 6, 6, null, { p: 1.3, cap: 4 })) return;
      if (kind === 0) for (const d of [-3, 0, 3]) line(g, mx + d, y + 0.4, mx + d, y + 7); else if (kind === 1) for (const d of [-3, 0, 3]) for (const e of [-2, 1.6]) g.d(mx + d, my + e, 0.5);
      else if (kind === 2) for (const d of [-3, 0, 3]) line(g, mx - 4, my + d + 1, mx + 4, my + d - 1); else if (kind === 3) { g.e(mx, my, 3, 2.8, { n: 8, t: 1, f: 'none' }); g.e(mx, my, 1.3, 1.2, { n: 6, t: 1, f: 'none' }); } else { line(g, mx - 3, my - 2.8, mx + 3, my + 2.8); line(g, mx - 3, my + 2.8, mx + 3, my - 2.8); }
    }); });
  }
  /** A desk with drawers and things on it; a chair in front. */
  function desk(g) {
    fill(g, -16, 36, -38, 19, [books, pile, cubes, carton, vase, bear], 2);
    g.b([[-36, -38, 1], [-35, -40, 1], [-25, -40, 1], [-24, -38, 1]]); g.l([[-30, -40], [-33, -52], [-26, -60]]); g.b([[-29, -63, 1], [-23, -62, 1], [-17.6, -53.4, 1], [-28.6, -56.6, 1]]);
    box(g, -42, -38, 42, -34.6); g.slot(-4, -36.3, 9.6, 2, 0, { free: true, p: 1.4, after: grain }); box(g, -40, -34.6, -36.6, 0.6);
    box(g, 12, -34.6, 40, 0.6); [-31.6, -20.6, -9.6].forEach(y => { box(g, 13.6, y - 1, 38.4, y + 7.6); if (!g.slot(26, y + 3.2, 7.4, 3.2, 0, { free: true, p: 1.5, cap: 2 })) { g.e(26, y + 3.2, 1.5, 1.4, { n: 7 }); line(g, 16, y + 6, 22, y + 6); line(g, 30, y + 6, 36, y + 6); } });
    const free = g.ri(0, 2);
    box(g, -25, -18, -5, -15); for (const x of [-23, -7]) box(g, x - 1, -15, x + 1, 2); line(g, -22, -7, -8, -7, {});
    for (let i = 0; i < 3; i++) { const x = -20 + i * 5; if (i === free && g.stand(x, -18.4, 18, 4.6, UP, { p: 1.5, after: grain })) continue; box(g, x - 0.9, -35, x + 0.9, -18); } for (const x of [-24, -6]) box(g, x - 1, -38, x + 1, -18); box(g, -26, -40, -4, -36);
  }
  /** A rug with stripes and fringes; a fringe may be a comb or another long object. */
  function rug(g) {
    const k = g.pick([-1, 1]), E = (q, t) => [q * (38 + 9 * t), -13 + 26 * t];
    for (const q of [-1, 1]) for (let t = 0.04; t < 1; t += 0.075) { const [x, y] = E(q, t); line(g, x, y, x + q * 4.4, y + 0.6); }
    g.b([[...E(-1, 0), 1], [...E(1, 0), 1], [...E(1, 1), 1], [...E(-1, 1), 1]]);
    g.slot(k * 21, 1, 10, 8, 0, { p: 1.1, cap: 3 }); g.slot(-k * 16, 4, 10, 7, 0, { p: 1.1, cap: 3 }); g.slot(0, -5, 9, 6, 0, { p: 1, cap: 3 });
    for (const t of [0.1, 0.16, 0.84, 0.9]) { const [x, y] = E(1, t); line(g, -x, y, x, y); }
    for (const t of [0.27, 0.42, 0.57, 0.72]) { const [x, y] = E(1, t), p = []; for (let i = 0; i <= 22; i++) p.push([-x + 2 + (2 * x - 4) * i / 22, y + (i % 2 ? 1.6 : -1.6), 1]); g.l(p, T); for (let i = 1; i < 11; i++) g.d(-x + 2 * x * i / 11, y + 2.9, 0.3); }
  }
  /** A box of toys; what sticks out of it may be hidden objects. */
  function toybox(g) {
    const free = g.ri(0, 2);
    for (let i = 0; i < 3; i++) { const x = -10 + i * 10, q = g.twin('toy' + i); if ((i === free || i === (free + 1) % 3) && g.stand(x, -14.4, 16, 11, UP, { up: true, p: 1.7, cap: 3 })) continue; if (i === 1) teddy(q.at(x, -10, 0.85)); else carton(q, x - 5, -14, 10, 14); }
    box(g, -17, -16, 17, 0.6); box(g, -18, -18, 18, -15); for (const y of [-10, -5]) line(g, -16.6, y, 16.6, y); g.slot(0, -7.4, 8, 5.4, null, { p: 1.1, cap: 3 }); for (const x of [-15, 15]) { g.d(x, -13, 0.4); g.d(x, -2, 0.4); }
  }
  /** A toy train; a wheel may be a round object, the load of its wagon any object. */
  function train(g) {
    const pick = g.ri(0, 3);
    if (!g.stand(-15, -8.4, 14, 13, UP, { up: true, p: 1.5 })) cubes(g.twin('load'), -21, -8.4, 12, 11);
    g.b([[-23, -10, 1], [-7, -10, 1], [-8.4, -3.4, 1], [-21.6, -3.4, 1]]); line(g, -7.6, -5, 0, -5, {});
    box(g, 0, -16, 9, -3.4); box(g, -1.4, -18, 10.4, -16); box(g, 2, -14, 7, -9, T); g.b([[9, -11, 1], [20, -11, 1], [22.6, -7.4], [20, -3.4, 1], [9, -3.4, 1]]); g.b([[14, -11, 1], [13, -16.6, 1], [18.6, -16.6, 1], [17.6, -11, 1]]); line(g, 12, -10.6, 12, -3.6); g.b([[20, -3.4, 1], [25, 0.4, 1], [19, 0.4, 1]]);
    [-18.6, -11.4, 4, 15].forEach((x, i) => { if (i === pick && g.slot(x, -2.6, 4.5, 4.5, null, { free: true, want: 'round', p: 1.8 })) return; g.e(x, -2.2, 2.9, 2.9, { n: 9 }); g.e(x, -2.2, 1, 1, { n: 6, t: 1 }); });
  }
  function cat(g) {
    g.tube([{ p: [[8, -2], [14, -1.4], [17, -5], [15, -9]], w: 2.2 }]);
    g.b([[-6.4, 0.6, 1], [-6, -7], [-3.6, -13], [3, -13], [8, -7], [9, 0.6, 1]]); g.l([[2, 0.2], [1.6, -5], [5, -7]], T); g.l([[-3.4, 0.4], [-3, -6]], T);
    g.b([[-6.6, -16], [-6.6, -23, 1], [-3, -20.4, 1], [1, -20.4, 1], [4.6, -23, 1], [4.6, -16], [-1, -11.8]]); eye(g, -3.4, -17.2, 0.6); eye(g, 1.4, -17.2, 0.6); g.b([[-1.8, -15.6, 1], [-0.2, -15.6, 1], [-1, -14.6, 1]], T); g.l([[-2.6, -13.6], [-1, -14.4, 1], [0.6, -13.6]], T);
    for (const k of [-1, 1]) for (const d of [-0.8, 0.6]) line(g, -1 + k * 3, -15 + d * 0.4, -1 + k * 8, -15.6 + d * 2); for (const y of [-10, -8, -6]) g.l([[7.4 - (y + 10) * -0.2, y], [4.6, y + 0.6]], T);
  }
  /** Flags on a string across the picture; one of them may be a pointed object. */
  function garland(g, y) {
    const at = t => [t * W, y + 13 * Math.sin(t * PI)], p = []; for (let t = 0; t <= 1.01; t += 0.1) p.push(at(t)); g.l(p, T);
    const free = [g.ri(1, 5), g.ri(7, 11)];
    for (let i = 0; i < 13; i++) { const [x, b] = at((i + 0.5) / 13); if (free.includes(i) && g.stand(x, b - 0.4, 13, 11, PI / 2, { up: true, p: 1.3, after: onPeg })) continue; g.b([[x - 4.2, b - 0.4, 1], [x + 4.2, b - 0.4, 1], [x, b + 8, 1]]); if (i % 3 === 0) for (const d of [-1.6, 1.6]) g.d(x + d, b + 2, 0.4); else if (i % 3 === 1) { line(g, x - 3, b + 2, x + 3, b + 2); line(g, x - 1.8, b + 4.2, x + 1.8, b + 4.2); } else g.e(x, b + 2.6, 1.3, 1.3, { n: 6, t: 1 }); }
  }
  H.SCENES.room = g => {
    const look = g.look(['bed', 'desk']);
    const side = g.chance(0.5), P = g.at(side ? W : 0, 0, 1, 0, side), put = (fn, x, y, s = 1, keep = false) => { g.thing(keep); fn(P.at(x, y, s)); }, fy = g.r(112, 120);
    wallpaper(g, fy); planks(g, fy);
    put(q => curtained(q, 42, 46), 88, 24);
    const wall = look === 'bed' ? 76 : 56;
    put(q => { const y = 0; fill(q, -19, 19, y, 17, TOYS, 2); board(q, -21, 0, y); board(q, 0, 21, y); for (const x of [-16, 16]) q.b([[x - 0.8, 2.2, 1], [x + 0.8, 2.2, 1], [x + 0.4, 7.4, 1], [x - 0.4, 7.4, 1]]); }, 137, 42);
    put(q => picture(q, 17, 20), look === 'bed' ? 128 : 126, look === 'bed' ? 58 : 50.5, 0.95); if (look === 'bed') put(q => picture(q, 17, 15), 149, 60, 0.95);
    if (look === 'bed') put(q => picture(q, 15, 15), 62 + 26, wall + 5, 0.8);
    put(q => bookcase(q, 44, fy - 14), 27, fy + 5);
    if (look === 'bed') put(bed, 106, fy + 20, 1.05); else put(desk, 108, fy + 14, 1.08);
    if (look === 'bed') put(teddy, 118, fy - 3, 0.85, true);
    put(rug, 84, fy + 47, 1.02);
    const toys = shuffle(g, [train, toybox, cat]);
    put(toys[0], 30, fy + 40, 1.15, toys[0] === cat); put(toys[1], 128, fy + 50, 1.15, toys[1] === cat); put(toys[2], g.r(62, 84), Math.min(HH - 5, fy + 77), 1.2, toys[2] === cat);
    put(q => cubes(q, -9, 0, 18, 18), 27, Math.min(HH - 5, fy + 74)); put(q => pile(q, -11, 0, 22, 15), 137, Math.min(HH - 4, fy + 78));
    g.thing(); garland(g, g.r(4, 7));
  };

  /* ================= the kitchen ================= */
  /** Cupboards on the wall from x0 to x1, hanging from y = 0 down to h. */
  function cupboards(g, x0, x1, h) {
    const n = Math.round((x1 - x0) / 29), w = (x1 - x0) / n, glass = g.ri(0, 1);
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w, c = a + w / 2; box(g, a, 0, a + w, h);
      if (i % 2 === glass) { box(g, a + 2, 2.6, a + w - 2, h - 2.6, T); for (const y of [h * 0.5, h - 2.8]) { fill(g, a + 2.8, a + w - 2.8, y, h * 0.5 - 4.4, [plates, mugs, jar, mugs], 1); if (y < h - 4) board(g, a + 2, a + w - 2, y); } }
      else { box(g, a + 3, 3.4, a + w - 3, h - 3.4, T); box(g, a + 4.6, 5, a + w - 4.6, h - 5, T); g.slot(c, h * 0.5, 8, 7.4, UP, { up: true, p: 1.1, cap: 4 }); for (const y of [h * 0.28, h * 0.72]) g.l([[c - 5, y], [c - 2.5, y - 2], [c, y], [c + 2.5, y - 2], [c + 5, y]], T); g.e(a + w - 2.2, h * 0.62, 1, 1.4, { n: 7 }); }
    }
    box(g, x0 - 2, -3, x1 + 2, 0); box(g, x0, h, x1, h + 2);
  }
  /** A rail with tools hanging from it; some of them may be long objects or others. */
  function rail(g, x0, x1) {
    const kinds = shuffle(g, ['ladle', 'sieve', 'pan', 'flip', 'cloth', 'whisk']), n = Math.floor((x1 - x0) / 11), free = shuffle(g, [...Array(n).keys()]).slice(0, Math.ceil(n * 0.4));
    g.tube([{ p: [[x0, 0], [(x0 + x1) / 2, 0.3], [x1, 0]], w: 0.9 }]);
    for (let i = 0; i < n; i++) {
      const x = x0 + 5.5 + i * 11, up = i % 2 === 0;
      if (free.includes(i) && g.stand(x, 1.6, 20, up ? 10 : 6, PI / 2, { up, p: 1.5, cap: 4, plain: true, after: onPeg })) continue;
      const k = kinds[i % 6], q = g.at(x, 1.4, 1); q.l([[0, -2], [0.9, -0.6], [0, 0.6]], T);
      if (k === 'cloth') { box(q, -4, 0, 4, 15); for (const y of [3, 5, 11, 13]) line(q, -4, y, 4, y); continue; }
      box(q, -0.8, 0, 0.8, 11);
      if (k === 'ladle') q.b([[-4, 11, 1], [4, 11, 1], [3, 15], [0, 16.4], [-3, 15]]); else if (k === 'flip') { box(q, -3.4, 10.6, 3.4, 18); for (const d of [-1.6, 0, 1.6]) line(q, d, 12, d, 16.6); }
      else if (k === 'whisk') { q.e(0, 14.4, 3, 4.2, { n: 9 }); q.e(0, 14.4, 1.3, 4.1, N); } else { q.e(0, 14.8, 4.6, 4.6, { n: 11 }); if (k === 'sieve') for (const d of [-2.4, 0, 2.4]) { line(q, d, 11.4, d, 18.2); line(q, -3.6, 14.8 + d, 3.6, 14.8 + d); } else q.e(0, 14.8, 3.2, 3.2, N); }
    }
  }
  /** A cooker w wide with its top at y = 0, h high; the rail of its door may be a long object, a knob a round one. */
  function cooker(g, w, h) {
    const pick = g.ri(0, 3);
    box(g, -w / 2, 0, w / 2, h); line(g, -w / 2, 9, w / 2, 9);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * w * 0.23; if (i === pick && g.slot(x, 4.7, 4.4, 4.4, null, { free: true, want: 'round', p: 1.8, cap: 3 })) continue; g.e(x, 4.7, 2.5, 2.5, { n: 9 }); line(g, x, 4.6, x + 0.6, 2.8); }
    box(g, -w / 2 + 2, 11, w / 2 - 2, h - 9); if (!g.slot(0, 14.6, 10, 2.6, 0, { free: true, p: 1.7, cap: 3 })) box(g, -w * 0.36, 13.6, w * 0.36, 15.4);
    box(g, -w / 2 + 6, 19.4, w / 2 - 6, h - 13); g.slot(0, (h + 6) / 2, 9, (h - 33) / 2, 0, { p: 1.2, cap: 3 }); for (let y = 22.4; y < h - 14; y += 3.4) line(g, -w / 2 + 6.6, y, w / 2 - 6.6, y); for (let x = -w / 2 + 11; x < w / 2 - 7; x += 7) line(g, x, 19.8, x + 2, h - 13.4);
    box(g, -w / 2 + 2, h - 7.4, w / 2 - 2, h - 1.4); line(g, -5, h - 4.4, 5, h - 4.4, {});
  }
  /** Drawers; a handle may be a long object. */
  function drawers(g, w, h) {
    box(g, -w / 2, 0, w / 2, h);
    for (let i = 0; i < 4; i++) { const y = 1.6 + i * (h - 2) / 4, d = (h - 2) / 4 - 1.6, m = y + d / 2; box(g, -w / 2 + 1.8, y, w / 2 - 1.8, y + d, T); if (g.slot(0, m, 8.4, Math.min(3, d * 0.4), 0, { free: true, p: 1.5, cap: 3 })) continue; g.b([[-5, m - 1, 1], [5, m - 1, 1], [4, m + 1.2], [-4, m + 1.2]]); for (const k of [-1, 1]) { line(g, k * (w / 2 - 4.4), y + 2, k * (w / 2 - 4.4), y + d - 2); line(g, k * (w / 2 - 6), y + 2, k * (w / 2 - 6), y + d - 2); } }
  }
  /** Open shelves under the counter: pots and jars. */
  function openShelf(g, w, h) { box(g, -w / 2, 0, w / 2, h); box(g, -w / 2 + 1.6, 1.6, w / 2 - 1.6, h - 1.6, T); for (const y of [h * 0.5, h - 2.6]) { fill(g, -w / 2 + 2.4, w / 2 - 2.4, y, h * 0.5 - 5, [pot, jar, plates, carton], 1); if (y < h - 4) board(g, -w / 2 + 1.6, w / 2 - 1.6, y); } }
  function stool(g) { const k = g.pick([-1, 1]); for (const q of [-1, 1]) { if (q === k && g.stand(q * 7.6, 0.6, 20, 4.6, UP - q * 0.14, { p: 1.5, after: grain })) continue; g.b([[q * 8.4, 0.6, 1], [q * 6.4, 0.6, 1], [q * 4.4, -17, 1], [q * 6.4, -17, 1]]); } line(g, -6, -7, 6, -7, {}); g.e(0, -18, 9.6, 2.8, { n: 11 }); g.e(0, -18.6, 6, 1.5, N); }
  /** A basket; what looks out of it may be hidden objects. */
  function basket(g) {
    const free = g.ri(0, 2);
    g.arc(0, -11, 12, 15, PI, TAU); g.arc(0, -11, 10.6, 13.4, PI, TAU, T);
    for (let i = 0; i < 3; i++) { const x = -7 + i * 7; if (i === free && g.stand(x, -9.6, 14, 12, UP, { up: true, p: 1.7 })) continue; g.e(x, -13, 4, 4.2, { n: 9 }); g.l([[x, -17], [x + 0.6, -18.6]], T); g.l([[x - 1.4, -15.6], [x, -14.8], [x + 1.4, -15.6]], T); }
    g.b([[-14, -11, 1], [14, -11, 1], [11, 0.6, 1], [-11, 0.6, 1]]); box(g, -15, -13, 15, -10.6);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -10.4 + i * 4 + (j % 2) * 1.6, y = -8 + j * 3.2; line(g, x - 1.5, y, x + 1.5, y); line(g, x - 1.5, y + 1.1, x + 1.5, y + 1.1); }
  }
  /** A table at the bottom edge with a checked cloth, its top edge at y = 0. */
  function table(g, w, h) {
    g.b([[-w * 0.42, 0, 1], [w * 0.42, 0, 1], [w * 0.5, h * 0.62, 1], [w * 0.5, h + 8, 1], [-w * 0.5, h + 8, 1], [-w * 0.5, h * 0.62, 1]]);
    for (let i = 0; i < 6; i++) g.slot((i - 2.5) * w * 0.145, h * (i % 2 ? 0.34 : 0.28), 8, h * 0.22, 0, { p: 1.1, cap: 5 });
    const X = (t, y) => (t - 0.5) * w * (0.84 + 0.16 * Math.min(1, y / (h * 0.62)));
    for (let i = 1; i < 22; i++) { const t = i / 22; g.l([[X(t, 0), 0.4], [X(t, h * 0.62), h * 0.62, 1], [X(t, h * 0.62), h + 6]], T); }
    for (let y = 3, d = 3.4; y < h + 6; y += d, d *= 1.1) line(g, X(0.004, y), y, X(0.996, y), y); line(g, -w / 2, h * 0.62, w / 2, h * 0.62, {});
  }
  const cake = g => { g.e(0, -1, 15, 3, { n: 12 }); g.b([[-11, -1, 1], [-11, -11], [0, -13.4], [11, -11], [11, -1, 1], [0, 1.4]]); g.l([[-11, -8], [-8, -5], [-5, -8], [-2, -4.4], [1, -8], [4, -5], [7, -8], [9, -5.4], [11, -8]], T); g.l([[-11, -10.6], [0, -8.4], [11, -10.6]], T); for (const x of [-6, 0, 6]) { g.e(x, -12.6, 1.7, 1.6, { n: 7 }); g.l([[x, -14], [x + 1, -16]], T); } for (const x of [-8, -3, 3, 8]) g.d(x, -2.6, 0.4); };
  const kettle = (q, x, y, w, h) => { const m = x + w / 2, r = w * 0.44; q.arc(m, y - h * 0.5, r * 0.8, h * 0.4, PI, TAU); q.b([[m + r * 0.7, y - h * 0.24, 1], [m + r * 1.3, y - h * 0.5, 1], [m + r * 1.5, y - h * 0.42, 1], [m + r * 0.9, y - h * 0.1, 1]]); q.b([[m - r, y, 1], [m - r, y - h * 0.3], [m - r * 0.5, y - h * 0.54], [m + r * 0.5, y - h * 0.54], [m + r, y - h * 0.3], [m + r, y, 1]]); q.e(m, y - h * 0.57, 1.3, 1, { n: 6 }); q.l([[m - r, y - h * 0.14], [m, y - h * 0.1], [m + r, y - h * 0.14]], T); };
  const scales = (q, x, y, w, h) => { const m = x + w / 2; q.b([[m - w * 0.5, y - h * 0.62, 1], [m + w * 0.5, y - h * 0.62, 1], [m + w * 0.24, y - h * 0.48], [m - w * 0.24, y - h * 0.48]]); q.b([[m - w * 0.42, y, 1], [m - w * 0.26, y - h * 0.46, 1], [m + w * 0.26, y - h * 0.46, 1], [m + w * 0.42, y, 1]]); q.e(m, y - h * 0.22, h * 0.15, h * 0.15, { n: 9, t: 1 }); line(q, m, y - h * 0.22, m + 1, y - h * 0.32); };
  H.SCENES.kitchen = g => {
    const look = g.look(['table', 'floor']), side = g.chance(0.5), P = g.at(side ? W : 0, 0, 1, 0, side), put = (fn, x, y, s = 1, keep = false) => { g.thing(keep); fn(P.at(x, y, s)); };
    const top = look === 'table' ? g.r(92, 97) : g.r(96, 101), fy = top + 56;
    tiles(g, 0, top + 6); checks(g, fy - 6);
    put(q => cupboards(q, 2, 112, 36), 0, 7); put(q => curtained(q, 26, 38), 137, 15);
    put(q => rail(q, 4, 110), 0, 51);
    put(q => { fill(q, 62, 158, 0, 23, [jar, jar, pot, mugs, vase, kettle, scales, plates, carton], 4, { low: true }); }, 0, top);
    put(q => { for (const x of [18, 42]) { q.e(x, -0.4, 8, 1.4, { n: 9 }); } pot(q, 8, -1.4, 20, 24); if (!q.stand(42, -1.6, 17, 16, UP, { up: true, p: 1.5 })) kettle(q.twin('kettle'), 33, -1.4, 18, 22); }, 0, top);
    put(q => { box(q, -6, 0, W + 6, 4.4); for (const x of [72, 104, 138]) q.slot(x, 2.2, 9.6, 2.1, 0, { free: true, p: 1.3, cap: 3, after: grain }); line(q, 0, 2.2, W, 2.2); }, 0, top);
    const h = fy - top - 4.4, units = shuffle(g, [openShelf, drawers, openShelf]);
    put(q => cooker(q, 48, h), 28, top + 4.4); units.forEach((fn, i) => put(q => fn(q, 36, h), 71 + i * 36.4, top + 4.4));
    if (look === 'table') {
      const ty = 166;
      put(stool, 20, ty + 14, 1.2); put(cat, 146, ty + 4, 1.05, true); put(basket, 52, ty - 1, 1);
      put(q => table(q, 150, HH - ty), 82, ty);
      put(cake, g.r(66, 96), ty + 14, 1.15); put(q => fill(q, -18, 18, 0, 19, [jar, mugs, plates, vase], 1, { low: true }), 130, ty + 13); put(q => fill(q, -14, 14, 0, 18, [mugs, pot, jar], 1, { low: true }), 34, ty + 14);
    } else {
      const low = HH - 6;
      put(stool, 24, fy + 18, 1.3); put(cat, 62, fy + 24, 1.2, true); put(basket, 108, fy + 22, 1.15); put(q => { if (!q.stand(0, 0.6, 24, 5, UP + 0.1, { p: 1.6, after: grain })) box(q.at(0, 0, 1, 0.1), -0.9, -46, 0.9, -10); q.b([[-6, 1, 1], [-3, -11, 1], [3, -11, 1], [7, 1, 1]]); for (const d of [-3.4, -1.2, 1, 3.4]) line(q, d * 0.5, -10, d, 0.4); box(q, -3.4, -13, 3.4, -10.6); }, 146, fy + 20, 1.1);
      put(q => fill(q, -20, 20, 0, 20, [carton, jar, pot, plates], 2, { low: true }), 36, low + 3, 1.1); put(basket, 84, low + 2, 1.25); put(q => fill(q, -20, 20, 0, 20, [carton, pot, jar, plates], 2, { low: true }), 131, low + 3, 1.1);
    }
  };

  /* ================= inside a rocket ================= */
  function screen(g, x, y, w, h, k) {
    box(g, x, y, x + w, y + h); box(g, x + 1.6, y + 1.6, x + w - 1.6, y + h - 1.6, T);
    if (g.slot(x + w / 2, y + h / 2, h / 2 - 2.2, w / 2 - 2.2, UP, { up: true, p: 1.4, cap: 4 })) return;
    const m = y + h / 2; if (k % 3 === 0) { const p = []; for (let i = 0; i <= 10; i++) p.push([x + 3 + (w - 6) * i / 10, m + (i % 2 ? -1 : 1) * h * 0.24 * ((i * 7 + k) % 5) / 4, 1]); g.l(p, T); line(g, x + 3, y + h - 4, x + w - 3, y + h - 4); } else if (k % 3 === 1) { for (const r of [0.14, 0.26, 0.36]) g.e(x + w / 2, m, h * r, h * r, { n: 9, t: 1, f: 'none' }); line(g, x + w / 2, m, x + w / 2 + h * 0.26, m - h * 0.24); } else for (let i = 0; i < 5; i++) { const a = x + 3.4 + i * (w - 6.8) / 5; box(g, a, y + h - 3 - h * 0.5 * ((i * 3 + k) % 5 + 1) / 5, a + (w - 8) / 6, y + h - 3, T); }
  }
  /** A desk w wide with lamps, knobs and levers; levers may be long objects, knobs round ones. */
  function console_(g, w) {
    const levers = shuffle(g, [0, 1, 2, 3, 4, 5]), free = levers.slice(0, 2);
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * w / 6.2, a = UP + (i % 2 ? 0.25 : -0.2); if (free.includes(i) && g.stand(x, -25, 18, 5, a, { p: 1.5, cap: 6 })) continue; g.tube([{ p: [[x, -24], [x + Math.cos(a) * 10, -24 + Math.sin(a) * 10]], w: 1 }]); g.e(x + Math.cos(a) * 11, -24 + Math.sin(a) * 11, 2, 2, { n: 8 }); }
    g.b([[-w / 2 + 5, -27, 1], [w / 2 - 5, -27, 1], [w / 2, -6, 1], [-w / 2, -6, 1]]); box(g, -w / 2, -6, w / 2, 0.6);
    for (let r = 0; r < 3; r++) for (let i = 0, n = 12; i < n; i++) {
      const x = (i - (n - 1) / 2) * (w - 16 + r * 3) / n, y = -23.4 + r * 6.4, k = (i * 5 + r * 3) % 7;
      if (r === 1 && i % 4 === 1 && g.slot(x, y, 4.4, 4.4, null, { want: 'round', p: 1.8, cap: 6 })) continue;
      if (k < 3) { g.e(x, y, 2, 1.8, { n: 8 }); if (k) g.e(x, y, 0.9, 0.8, { n: 6, t: 1 }); } else if (k < 5) box(g, x - 2, y - 1.5, x + 2, y + 1.5); else { box(g, x - 1, y - 2.2, x + 1, y + 2.2); line(g, x - 1, y, x + 1, y); }
    }
    for (const x of [-w * 0.3, 0, w * 0.3]) g.slot(x, -2.7, 9.6, 2.2, 0, { free: true, p: 1.4, cap: 6 }); line(g, -w / 2 + 2, -2.8, w / 2 - 2, -2.8);
  }
  /** A locker w × h hanging from y = 0; behind its glass stand things, on its door is a sign. */
  function locker(g, w, h) {
    box(g, -w / 2, 0, w / 2, h);
    for (const [y0, y1, open] of [[0, h * 0.5, true], [h * 0.5, h, false]]) { box(g, -w / 2 + 1.8, y0 + 1.8, w / 2 - 1.8, y1 - 1.8, T); if (open) fill(g, -w / 2 + 2.6, w / 2 - 2.6, y1 - 2.2, y1 - y0 - 5.4, [jar, carton, carton, pile], 1); else { g.slot(0, (y0 + y1) / 2, Math.min(w, y1 - y0) / 2 - 3, Math.min(w, y1 - y0) / 2 - 3, null, { p: 1.2, cap: 3 }); for (const d of [0.3, 0.4, 0.5, 0.6, 0.7]) line(g, -w / 2 + 5, y0 + (y1 - y0) * d, w / 2 - 5, y0 + (y1 - y0) * d); } for (const q of [-1, 1]) for (const y of [y0 + 3.2, y1 - 3.2]) g.d(q * (w / 2 - 3.2), y, 0.35); }
  }
  /** An armchair of the pilot seen from behind. */
  const seat = g => { g.tube([{ p: [[0, 0], [0, -10]], w: 4 }]); g.b([[-13, -8, 1], [-15, -30], [-10, -44], [0, -47], [10, -44], [15, -30], [13, -8, 1]]); g.b([[-9, -13, 1], [-10, -30], [-6, -40], [6, -40], [10, -30], [9, -13, 1]], T); g.slot(0, -26, 9, 7, UP, { p: 1.2 }); for (const y of [-18, -25, -32]) line(g, -9, y, 9, y); for (const k of [-1, 1]) box(g, k * 17 - 2.6, -24, k * 17 + 2.6, -8); };
  H.cabin = g => {
    const side = g.chance(0.5), P = g.at(side ? W : 0, 0, 1, 0, side), put = (fn, x, y, s = 1, keep = false) => { g.thing(keep); fn(P.at(x, y, s)); }, fy = 148;
    // the wall: plates with rivets and grooves
    g.thing(); box(g, -6, -6, W + 6, HH + 6, { j: 0 });
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const x = i * 20 + (j % 2 ? -10 : 0), y = j * 20, k = g.ri(0, 3); box(g, x, y, x + 20, y + 20, T);
      if (x > 0 && x < W - 20 && g.chance(0.5) && g.slot(x + 10, y + 10, 7.4, 7.4, UP, { up: true, p: 0.9, cap: 99 })) continue;
      for (const a of [2, 18]) for (const b of [2, 18]) g.d(x + a, y + b, 0.35);
      if (k < 2) for (const d of [6, 8.5, 11, 13.5]) line(g, x + 5, y + d, x + 15, y + d); else if (k === 2) { box(g, x + 4.5, y + 4.5, x + 15.5, y + 15.5, T); g.e(x + 10, y + 10, 3, 3, { n: 8, t: 1 }); } else for (const d of [5, 10, 15]) g.l([[x + d, y + 5], [x + d, y + 15]], T);
    }
    // pipes along the ceiling: a piece of a pipe may be a long object
    for (const [y, x] of [[5, 46], [12, 104]]) { g.thing(); g.tube([{ p: [[-6, y], [W / 2, y + 0.4], [W + 6, y]], w: 3 }]); g.slot(x + g.r(-10, 10), y + 0.2, 9.6, 2.6, 0, { free: true, p: 1.4 }); for (const a of [20, 74, 132]) box(g, a - 1.6, y - 2.6, a + 1.6, y + 2.8); }
    // the big window with space behind it
    g.thing(); g.e(86, 53, 40, 31, { n: 16 }); g.e(86, 53, 36, 27, { n: 16 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.d(86 + Math.cos(a) * 38, 53 + Math.sin(a) * 29, 0.6); }
    for (const [x, y] of [[68, 62], [104, 46], [86, 68]]) g.slot(x, y, 8, 8, null, { p: 0.9, cap: 2, after: (q, f) => star4(q, f.x + f.r, f.y - f.r * 0.8, 0.7) });
    for (const p of g.spots(86, 53, 31, 22, 60, 4.6)) if (g.chance(0.6)) star4(g, p[0], p[1], g.r(0.5, 1)); else g.d(p[0], p[1], 0.35);
    g.thing(); stripedPlanet(g.at(g.r(66, 76), 42, 0.95)); g.thing(); saturn(g.at(g.r(98, 106), 62, 0.8, -0.3));
    put(q => locker(q, 34, 62), 22, 22); put(q => locker(q, 26, 54), 145, 24);
    g.thing(); for (let i = 0; i < 4; i++) screen(g, 8 + i * 37, 88, 33, 20, i + g.ri(0, 2));
    // the floor: a grating
    g.thing(); box(g, -6, fy - 8, W + 6, HH + 6, { j: 0 });
    for (let i = 0; i < 8; i++) g.slot(g.r(14, W - 14), g.r(fy + 6, HH - 10), 8, 8, null, { p: 0.8, cap: 99 });
    for (let y = fy - 4, d = 4; y < HH + 3; y += d, d *= 1.1) line(g, -2, y, W + 2, y); for (let i = -14; i <= 14; i++) line(g, W / 2 + i * 8, fy - 8, W / 2 + i * 11, HH + 2);
    put(q => console_(q, 156), 80, fy - 4);
    put(seat, 46, HH - 4, 1.05); put(seat, 112, HH - 4, 1.05);
    put(astronaut, 80, fy + 24, 1.1, true);
    put(q => fill(q, -12, 12, 0, 20, [carton, jar, pile], 1, { low: true }), 14, HH - 3, 1.05); put(q => fill(q, -12, 12, 0, 20, [carton, pile, jar], 1, { low: true }), 146, HH - 3, 1.05); put(q => fill(q, -9, 9, 0, 16, [carton, pile], 1, { low: true }), 79, HH - 2, 1);
  };
})();
