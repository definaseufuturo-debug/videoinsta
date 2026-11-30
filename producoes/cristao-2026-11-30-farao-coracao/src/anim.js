/*
 * A BÍBLIA QUE NINGUÉM PREGA: O CORAÇÃO DO FARAÓ (Êxodo 9:12) — LOUSA DE GIZ ANIMADA, 9:16 (perfil cristão @e_cosdafe). Bonequinhos de giz atuam cada cena; tudo desenhado por código.
 * Cenas = clips c1..c8 (narração). Eventos presos às palavras com wt(clip, palavra).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.F1Anim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outC = t => 1 - Math.pow(1 - clamp(t), 3);
  const outBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const sm = (t, a, b, e = inOut) => e(prog(t, a, b));
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const normWord = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

  const BOARD = '#1f3d30', CHALK = '#f3f0e4', GOLD = '#ffd36b', RED = '#ff6b5e', BLUE = '#8fd0ff', PINK = '#ffb3c7', GREEN = '#9be8a8';
  const GROUND = 1340;

  function create(TL, env) {
    const mk = env.createCanvas;
    let ctx = null;
    const clip = id => TL.clips.find(c => c.id === id);
    function wt(cid, w, occ = 0) { const n = normWord(w); let k = 0; for (const x of TL.words) if (x.clip === cid && x.norm.startsWith(n)) { if (k === occ) return x.start; k++; } console.error('palavra não encontrada', cid, w); return clip(cid).start + 0.6; }
    const END = TL.duration, NS = TL.clips.length;
    const B = [0]; for (let k = 2; k <= NS; k++) B.push(clip('c' + k).start - 0.3); B.push(END);
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +Math.max(0, t).toFixed(3), type }, o));
    const ga = a => { ctx.globalAlpha = clamp(a); };
    const scr = () => ctx.setTransform(1, 0, 0, 1, 0, 0);

    // ---------------- giz: texto e traços ----------------
    function txt(s, x, y, size, o = {}) {
      if (o.a !== undefined && o.a <= 0.001) return; if (o.scale !== undefined && o.scale <= 0.001) return;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); if (o.rot) ctx.rotate(o.rot);
      ctx.font = `${o.w || 900} ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
      const a = o.a ?? 1;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.sc || 'rgba(0,0,0,0.92)'; ctx.globalAlpha = a; ctx.strokeText(s, 0, 0); }
      ctx.shadowColor = o.color || CHALK; ctx.shadowBlur = 8; ctx.fillStyle = o.color || CHALK;
      ctx.globalAlpha = a * 0.55; ctx.fillText(s, 1.6, 1.2); ctx.globalAlpha = a * 0.95; ctx.fillText(s, 0, 0);
      ctx.restore();
    }
    const tw = (s, size, w = 900) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    // texto que o giz escreve da esquerda para a direita
    function write(s, x, y, size, k, o = {}) {
      if (k <= 0) return; const w = tw(s, size, o.w || 900), x0 = (o.align === 'left' ? x : x - w / 2);
      ctx.save(); ctx.beginPath(); ctx.rect(x0 - 10, y - size, (w + 20) * clamp(k), size * 2); ctx.clip(); txt(s, x, y, size, o); ctx.restore();
    }
    function poly(pts, k, col, lw, seed, a = 1) {
      if (k <= 0) return; let tot = 0; const L = [];
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
      ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = pass ? lw * 0.55 : lw; ctx.globalAlpha = a * (pass ? 0.4 : 0.9); let rem = tot * clamp(k);
        ctx.beginPath(); const j = i => (hash(seed * 31 + i * 7 + pass * 13) - 0.5) * 3.2;
        ctx.moveTo(pts[0][0] + j(0), pts[0][1] + j(1));
        for (let i = 1; i < pts.length; i++) {
          if (rem >= L[i - 1]) { ctx.lineTo(pts[i][0] + j(i * 2), pts[i][1] + j(i * 2 + 1)); rem -= L[i - 1]; }
          else { const f = rem / L[i - 1]; ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    const circ = (x, y, r, n = 30) => { const p = []; for (let i = 0; i <= n; i++) p.push([x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]); return p; };
    const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    // ---------------- cenário: lousa verde + moldura de madeira ----------------
    const bgc = (() => {
      const cv = mk(W, H), g = cv.getContext('2d'); const gr = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1250); gr.addColorStop(0, '#2a5240'); gr.addColorStop(1, '#14291f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + hash(i) * 0.03})`; g.beginPath(); g.ellipse(hash(i + 50) * W, hash(i + 90) * H, 80 + hash(i + 3) * 260, 30 + hash(i + 8) * 90, hash(i + 20) * 3, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(243,240,228,0.35)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, GROUND); for (let x = 70; x <= 1010; x += 20) g.lineTo(x, GROUND + (hash(x) - 0.5) * 3); g.stroke();
      return cv; })();
    const FRAME = (() => {
      const cv = mk(W, H), g = cv.getContext('2d'); const wg = g.createLinearGradient(0, 0, W, H); wg.addColorStop(0, '#8a5a30'); wg.addColorStop(0.5, '#6b4423'); wg.addColorStop(1, '#4a2e16'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(34, 34, W - 68, H - 68); g.globalCompositeOperation = 'source-over';
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(34, 34, W - 68, 6); g.fillRect(34, 34, 6, H - 68);
      g.fillStyle = '#5a3a1c'; g.fillRect(34, H - 120, W - 68, 86); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(34, H - 120, W - 68, 4);
      g.fillStyle = CHALK; g.fillRect(150, H - 96, 90, 14); g.fillRect(270, H - 92, 60, 12);
      return cv; })();

    // ---------------- bonequinho de giz ----------------
    function limb(x, y, a1, a2, l1, l2) { const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return [x2, y2]; }
    const lerpA = (A, Bv, k) => A.map((p, i) => p.map((v, j) => lerp(v, Bv[i][j], k)));
    const IDLE = { legs: [[0.07, 0.04], [-0.07, -0.04]], arms: [[0.12, 0.25], [-0.12, -0.1]] };
    const walkP = (t, sp = 8) => { const p = Math.sin(t * sp), q = Math.cos(t * sp); return { legs: [[0.55 * p, 0.55 * p - 0.3 * Math.max(0, q)], [-0.55 * p, -0.55 * p - 0.3 * Math.max(0, -q)]], arms: [[-0.5 * p, -0.5 * p + 0.2], [0.5 * p, 0.5 * p + 0.2]], bob: Math.abs(q) * -6 }; };
    function figure(o) {
      const s = o.s || 2.5, dir = o.dir || 1, hr = 23, col = o.c || CHALK, pose = o.pose || IDLE;
      ctx.save(); ctx.translate(o.x, o.y); if (o.fall) { ctx.rotate(-dir * outBack(o.fall) * 1.5); } ctx.scale(dir * s, s); ga(o.a ?? 1);
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.shadowColor = col; ctx.shadowBlur = 8;
      const bob = pose.bob || o.bob || 0, lean = o.lean || 0, hipY = -92 + bob, shY = -158 + bob, shX = Math.sin(lean) * 66;
      ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(shX, shY); ctx.stroke();
      if (o.skirt) { ctx.globalAlpha = (o.a ?? 1) * 0.35; ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(-34, hipY + 56); ctx.lineTo(34, hipY + 56); ctx.closePath(); ctx.fill(); ga(o.a ?? 1); ctx.beginPath(); ctx.moveTo(-34, hipY + 56); ctx.lineTo(0, hipY); ctx.lineTo(34, hipY + 56); ctx.stroke(); }
      for (const [a, b] of pose.legs) limb(0, hipY, a, b, 48, 46);
      const hands = (o.arms || pose.arms).map(([u, l]) => limb(shX, shY + 4, u, l, 40, 38));
      const hx = shX + Math.sin(lean) * (hr + 11), hy = shY - Math.cos(lean) * (hr + 11);
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      if (o.crown) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 17, hy - hr + 2); ctx.lineTo(hx - 19, hy - hr - 20); ctx.lineTo(hx - 7, hy - hr - 8); ctx.lineTo(hx, hy - hr - 26); ctx.lineTo(hx + 7, hy - hr - 8); ctx.lineTo(hx + 19, hy - hr - 20); ctx.lineTo(hx + 17, hy - hr + 2); ctx.closePath(); ctx.stroke(); }
      if (o.staff) { const hd = hands[0]; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(hd[0] + 4, hd[1] + 95); ctx.lineTo(hd[0] + 4, hd[1] - 120); ctx.stroke(); }
      if (o.wings) { ctx.lineWidth = 6; ctx.globalAlpha = (o.a ?? 1) * 0.8; for (const sg of [1, -1]) { ctx.beginPath(); ctx.moveTo(shX * 0.5 - 4, shY + 10); ctx.quadraticCurveTo(-40 - 30 * sg, shY - 70, -70 - 40 * sg * 0.3, shY - 20); ctx.quadraticCurveTo(-60, shY + 20, shX * 0.5 - 4, shY + 30); ctx.stroke(); break; } ga(o.a ?? 1); }
      if (o.halo) { ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.ellipse(hx, hy - hr - 12, 20, 6, 0, 0, TAU); ctx.stroke(); }
      if (o.bun) { ctx.beginPath(); ctx.arc(hx - 4, hy - hr - 8, 11, 0, TAU); ctx.fill(); }
      if (o.beard) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 8); ctx.quadraticCurveTo(hx + 20, hy + 44, hx + 2, hy + 40); ctx.stroke(); }
      ctx.fillStyle = BOARD; ctx.strokeStyle = BOARD; ctx.lineWidth = 3.2;
      if (o.dead || (o.fall && o.fall > 0.5)) { for (const ex of [hx + hr * 0.3, hx + hr * 0.7]) { ctx.beginPath(); ctx.moveTo(ex - 4, hy - 7); ctx.lineTo(ex + 4, hy + 1); ctx.moveTo(ex + 4, hy - 7); ctx.lineTo(ex - 4, hy + 1); ctx.stroke(); } }
      else { const ey = hy - 3; ctx.beginPath(); ctx.arc(hx + hr * 0.38, ey, 3.4, 0, TAU); ctx.arc(hx + hr * 0.72, ey, 3.4, 0, TAU); ctx.fill();
        if (o.mood === 'sad') { ctx.beginPath(); ctx.arc(hx + hr * 0.55, hy + 13, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } else if (o.mood === 'smile') { ctx.beginPath(); ctx.arc(hx + hr * 0.55, hy + 5, 7, 0.2, Math.PI - 0.2); ctx.stroke(); } else if (o.mood === 'shock') { ctx.beginPath(); ctx.arc(hx + hr * 0.55, hy + 11, 4, 0, TAU); ctx.fill(); } }
      ctx.restore(); ga(1);
      return { head: [o.x + dir * hx * s, o.y + hy * s], hands: hands.map(([x, y]) => [o.x + dir * x * s, o.y + y * s]) };
    }

    // ---------------- objetos ----------------
    function coin(x, y, r, k = 1, col = GOLD) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = col; ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(x, y, r * k, 16), 1, col, 4, Math.round(x + y)); txt('$', x, y + 1, r * 1.1 * k, { color: col, w: 900 }); }
    function sack(x, y, s, col, k = 1, label = '$') { if (k <= 0) return; const P = [[-26, -64], [-46, -28], [-58, 22], [-42, 58], [0, 68], [42, 58], [58, 22], [46, -28], [26, -64], [-26, -64]].map(([a, b]) => [x + a * s, y + b * s]);
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.18 * k; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore();
      poly(P, k, col, 6, 5); poly([[x - 36 * s, y - 56 * s], [x + 36 * s, y - 52 * s]], k, col, 5, 6); txt(label, x, y + 8 * s, 52 * s, { color: col, a: k }); }
    function bubble(x, y, w, h, s, size, k, tx, ty, col = CHALK, dark = true) { if (k <= 0) return; const sc = outBack(k); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
      ctx.fillStyle = dark ? 'rgba(14,30,22,0.92)' : 'rgba(0,0,0,0.5)'; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineJoin = 'round'; rr(x - w / 2, y - h / 2, w, h, 36); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 30, y + h / 2 - 2); ctx.lineTo(tx, ty); ctx.lineTo(x + 30, y + h / 2 - 2); ctx.fillStyle = 'rgba(14,30,22,0.92)'; ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(14,30,22,0.92)'; ctx.fillRect(x - 27, y + h / 2 - 8, 54, 10);
      const lines = s.split('\n'); lines.forEach((l, i) => txt(l, x, y + (i - (lines.length - 1) / 2) * size * 1.15, size, { color: col })); ctx.restore(); }
    function church(x, y, k) { const c = CHALK; poly(box(x, y - 260, 250, 260), prog(k, 0, 0.6), c, 7, 1); poly([[x - 24, y - 260], [x + 125, y - 400], [x + 274, y - 260]], prog(k, 0.3, 0.8), c, 7, 2); poly([[x + 125, y - 400], [x + 125, y - 500]], prog(k, 0.6, 0.9), GOLD, 7, 3); poly([[x + 95, y - 470], [x + 155, y - 470]], prog(k, 0.7, 1), GOLD, 7, 4); poly([[x + 90, y], [x + 90, y - 130], [x + 160, y - 130], [x + 160, y]], prog(k, 0.5, 1), c, 6, 5); poly(box(x + 25, y - 210, 40, 70), prog(k, 0.6, 1), c, 5, 6); poly(box(x + 185, y - 210, 40, 70), prog(k, 0.6, 1), c, 5, 7); }
    function clockFace(x, y, r, ang, k) { poly(circ(x, y, r, 36), k, CHALK, 8, 9); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly([[x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82], [x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94]], k, CHALK, 5, 20 + i); } poly([[x, y], [x + Math.sin(ang) * r * 0.78, y - Math.cos(ang) * r * 0.78]], k, GOLD, 8, 31); poly([[x, y], [x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5]], k, CHALK, 10, 32); }
    function dust(x, y, t0, t, n = 10, col = '243,240,228') { const u = t - t0; if (u < 0 || u > 1.2) return; for (let i = 0; i < n; i++) { const a = hash(i + t0 * 9) * TAU, d = 30 + hash(i + 40) * 120; ctx.fillStyle = `rgba(${col},${0.5 * (1 - u / 1.2)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d * outC(u), y + Math.sin(a) * d * 0.6 * outC(u) - u * 40, 4 + hash(i) * 8, 0, TAU); ctx.fill(); } }
    function dog(x, y, s, t, col = CHALK, a = 1, eat = false) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.ellipse(0, -46, 50, 28, 0, 0, TAU); ctx.stroke();
      const hy = eat ? -26 + Math.sin(t * 12) * 4 : -78; ctx.beginPath(); ctx.arc(58, hy, 22, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, hy - 18); ctx.lineTo(44, hy - 42); ctx.lineTo(62, hy - 24); ctx.stroke();
      ctx.beginPath(); ctx.arc(66, hy - 4, 3.5, 0, TAU); ctx.fill();
      for (const lx of [-34, -14, 18, 38]) { ctx.beginPath(); ctx.moveTo(lx, -24); ctx.lineTo(lx, 0); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-50, -52); ctx.quadraticCurveTo(-78, -78 + Math.sin(t * 9) * 14, -70, -96 + Math.sin(t * 9) * 10); ctx.stroke();
      ctx.restore(); ga(1);
    }
    function table(x, w, k, y0 = 1170) { poly([[x, y0], [x + w, y0]], k, CHALK, 8, 201); poly([[x + 24, y0], [x + 24, GROUND]], prog(k, 0.3, 1), CHALK, 7, 202); poly([[x + w - 24, y0], [x + w - 24, GROUND]], prog(k, 0.3, 1), CHALK, 7, 203); }
    function bread(x, y, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = GOLD; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r, 0, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(x, y, r * k, 14).map(([a, b]) => [x + (a - x) * 1.3, b]), 1, GOLD, 5, Math.round(x)); }
    let shakeAmt = 0;

    function heart(x, y, r, k = 1, col = RED, stone = 0) { if (k <= 0) return; const c = stone > 0.5 ? '#aab0aa' : col; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); ctx.globalAlpha = 0.28; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.4); ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.5, y - r * 0.2, x, y + r * 0.9); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke();
      if (stone > 0.5) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 0.4); ctx.lineTo(x + r * 0.15, y); ctx.lineTo(x - r * 0.2, y + r * 0.3); ctx.lineTo(x + r * 0.05, y + r * 0.7); ctx.stroke(); } ctx.restore(); }
    function rays(x, y, n, len, k, col = GOLD) { for (let i = 0; i < n; i++) { const a = Math.PI * 0.15 + i * Math.PI * 0.7 / (n - 1); poly([[x + Math.cos(a) * 60, y + Math.sin(a) * 60], [x + Math.cos(a) * (60 + len), y + Math.sin(a) * (60 + len)]], k, col, 6, 300 + i); } }
    function tree(x, y, k) { poly([[x, y], [x - 8, y - 200], [x + 4, y - 330]], k, CHALK, 11, 400); poly([[x - 4, y - 240], [x - 110, y - 330], [x - 190, y - 310]], prog(k, 0.3, 1), CHALK, 8, 401); poly([[x + 2, y - 300], [x + 120, y - 380], [x + 200, y - 350]], prog(k, 0.4, 1), CHALK, 8, 402); for (const [cx, cy, r] of [[x - 150, y - 340, 70], [x + 160, y - 370, 76], [x, y - 400, 90]]) poly(circ(cx, y - 0 + (cy - y), r * k, 18), prog(k, 0.5, 1), GREEN, 6, Math.round(cx)); }
    function cloud(x, y, s, k, col = '#9aa7a2') { if (k <= 0) return; for (const [dx, dy, r] of [[-60, 10, 44], [0, -14, 56], [62, 8, 46], [20, 24, 40], [-24, 26, 36]]) poly(circ(x + dx * s, y + dy * s, r * s * k, 18), 1, col, 7, Math.round(dx + dy + 500)); }

    // ---------------- âncoras das palavras ----------------
    const s1 = { deu: wt('c1', 'deus'), cor: wt('c1', 'coracao'), far: wt('c1', 'farao'), cul: wt('c1', 'culpa'), del: wt('c1', 'dele') };
    const s2 = { exo: wt('c2', 'exodo'), avi: wt('c2', 'avisa'), moi: wt('c2', 'moises'), end: wt('c2', 'endurecer'), pra: wt('c2', 'praga'), nao: wt('c2', 'nao', 1) };
    const s3 = { pri: wt('c3', 'primeiras'), end: wt('c3', 'endurece'), oit: wt('c3', 'oito'), quin: wt('c3', 'quinze'), ende: wt('c3', 'endureceu'), tri: wt('c3', 'trinta') };
    const s4 = { sex: wt('c4', 'sexta'), fer: wt('c4', 'feridas'), mud: wt('c4', 'muda'), nov: wt('c4', 'nove'), sen: wt('c4', 'senhor'), end: wt('c4', 'endureceu'), pri: wt('c4', 'primeira') };
    const s5 = { lad: wt('c5', 'lado'), sob: wt('c5', 'soberano'), tei: wt('c5', 'teimosia'), pau: wt('c5', 'paulo'), rom: wt('c5', 'romanos'), mis: wt('c5', 'misericordia'), end: wt('c5', 'endurece'), pod: wt('c5', 'poder') };
    const s6 = { lad: wt('c6', 'lado'), esc: wt('c6', 'escolheu'), mes: wt('c6', 'mesmo'), cha: wt('c6', 'chance'), rec: wt('c6', 'recuar'), nao: wt('c6', 'nao') };
    const s7 = { det: wt('c7', 'detalhe'), ver: wt('c7', 'verbo'), heb: wt('c7', 'hebraico'), fir: wt('c7', 'firmar'), for: wt('c7', 'fortalecer'), mui: wt('c7', 'muitos'), out: wt('c7', 'outros'), con: wt('c7', 'controle') };
    const s8 = { voc: wt('c8', 'voce'), dec: wt('c8', 'decidiu'), far: wt('c8', 'farao'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), dis: wt('c8', 'discordar'), seg: wt('c8', 'segue'), deb: wt('c8', 'biblia') };
    const FAR = (x, o = {}) => figure(Object.assign({ x, y: GROUND, dir: -1, c: BLUE, crown: true, s: 2.4 }, o));
    const MOI = (x, o = {}) => figure(Object.assign({ x, y: GROUND, dir: 1, c: CHALK, beard: true, staff: true, s: 2.4 }, o));
    const ARMS_X = [[0.9, 2.2], [-0.9, -2.2]], ARMS_NO = t => [[1.2 + 0.2 * Math.sin(t * 9), 2.0], [-1.0, -2.0]];

    // ---------------- cenas ----------------
    function scene1(t) {
      write('ÊXODO', 540, 170, 70, sm(t, 0.2, 1.0, x => x), { color: GOLD });
      const hard = sm(t, s1.cor - 0.1, s1.cor + 0.5);
      FAR(760, { mood: 'shock', arms: ARMS_NO(t) });
      heart(760, 640, 70, sm(t, s1.cor - 0.5, s1.cor), RED, hard); heart(760, 640, 70, 0, RED, 0);
      if (t > s1.deu - 0.2) rays(900, 120, 5, 200, sm(t, s1.deu - 0.2, s1.deu + 0.5), GOLD);
      MOI(260, { mood: 'sad', arms: [[0.3, 0.5], [-0.12, -0.1]] });
      txt('DELE?', 270, 560, 120, { color: BLUE, scale: outBack(prog(t, s1.cul, s1.cul + 0.35)), rot: -0.05, stroke: 12 });
      txt('DE DEUS?', 640, 400, 120, { color: GOLD, scale: outBack(prog(t, s1.cul + 0.5, s1.cul + 0.9)), rot: 0.04, stroke: 12 });
      if (t > s1.cul) txt('QUEM TEM A CULPA?', 540, 1450, 70, { color: RED, a: sm(t, s1.cul, s1.cul + 0.4), stroke: 12 });
    }
    function scene2(t) {
      write('ÊXODO 4:21', 540, 190, 66, sm(t, s2.exo - 0.1, s2.exo + 0.8, x => x), { color: GOLD });
      rays(840, 220, 4, 150, sm(t, s2.avi - 0.2, s2.avi + 0.4), GOLD);
      MOI(240, { mood: 'shock', arms: [[0.4, 0.7], [-0.12, -0.1]], lean: 0.05 });
      FAR(820, { mood: 'sad', arms: t > s2.pra ? ARMS_NO(t) : IDLE.arms });
      if (t > s2.end - 0.7) bubble(480, 560, 640, 190, 'EU VOU ENDURECER\nO CORAÇÃO DELE', 52, prog(t, s2.end - 0.7, s2.end - 0.3), 300, 800, GOLD);
      if (t > s2.pra - 0.1) { const k = sm(t, s2.pra - 0.1, s2.nao + 1, x => x); for (let i = 0; i < 6; i++) poly([[480 + i * 50, 1450], [480 + i * 50, 1520]], prog(k, i / 6, (i + 1) / 6), CHALK, 7, 330 + i); txt('PRAGA APÓS PRAGA', 700, 1400, 46, { color: CHALK, a: prog(k, 0, 0.2) }); }
      if (t > s2.nao - 0.1) bubble(840, 760, 300, 120, 'NÃO!', 70, prog(t, s2.nao - 0.1, s2.nao + 0.2), 830, 880, RED);
    }
    function scene3(t) {
      write('AS PRIMEIRAS PRAGAS', 540, 180, 60, sm(t, s3.pri - 0.2, s3.pri + 0.9, x => x), { color: GOLD });
      const hk = sm(t, s3.end - 0.2, s3.end + 0.5);
      FAR(700, { mood: t > s3.ende ? 'shock' : 'sad', arms: t > s3.ende ? [[1.3, 1.7], [1.1, 1.5]] : IDLE.arms });
      heart(640, 700, 60, 1, RED, hk);
      if (t > s3.oit - 0.2) txt('ÊX 8:15', 270, 480, 70, { color: GOLD, scale: outBack(prog(t, s3.oit - 0.2, s3.oit + 0.2)), rot: -0.05, stroke: 12 });
      if (t > s3.tri - 0.3) txt('ÊX 8:32', 270, 620, 70, { color: GOLD, scale: outBack(prog(t, s3.tri - 0.3, s3.tri + 0.1)), rot: 0.04, stroke: 12 });
      if (t > s3.ende - 0.2) { const k = prog(t, s3.ende - 0.2, s3.ende + 0.3); txt('O FARAÓ', 540, 1000, 96, { color: BLUE, scale: outBack(k), stroke: 12 }); write('ENDURECEU', 540, 1130, 110, sm(t, s3.ende, s3.ende + 0.7, x => x), { color: RED, stroke: 12 }); txt('O SEU CORAÇÃO', 540, 1250, 64, { color: CHALK, a: sm(t, s3.ende + 0.5, s3.ende + 0.9), stroke: 10 }); }
    }
    function scene4(t) {
      write('SEXTA PRAGA: FERIDAS', 540, 180, 60, sm(t, s4.sex - 0.2, s4.fer + 0.5, x => x), { color: GOLD });
      FAR(700, { mood: 'sad', arms: IDLE.arms });
      if (t > s4.fer - 0.2) for (let i = 0; i < 9; i++) { const k = sm(t, s4.fer - 0.2 + i * 0.05, s4.fer + 0.2 + i * 0.05); poly(circ(640 + hash(i) * 110, 900 + hash(i + 9) * 340, 9 * k, 8), 1, RED, 6, 340 + i); }
      if (t > s4.mud - 0.1) txt('O TEXTO MUDA', 540, 420, 90, { color: CHALK, scale: outBack(prog(t, s4.mud - 0.1, s4.mud + 0.3)), stroke: 12 });
      if (t > s4.sen - 0.5) rays(300, 420, 5, 200, sm(t, s4.sen - 0.5, s4.sen), GOLD);
      heart(300, 1000, 80, prog(t, s4.sen - 0.5, s4.sen), RED, sm(t, s4.end - 0.1, s4.end + 0.4));
      if (t > s4.sen - 0.2) { txt('O SENHOR', 300, 1180, 60, { color: GOLD, a: sm(t, s4.sen - 0.2, s4.sen + 0.2), stroke: 10 }); write('ENDURECEU', 300, 1260, 70, sm(t, s4.end - 0.1, s4.end + 0.6, x => x), { color: RED, stroke: 10 }); }
      txt('ÊX 9:12', 760, 1420, 70, { color: GOLD, a: sm(t, s4.nov - 0.1, s4.nov + 0.3), stroke: 12 });
      if (t > s4.pri - 0.1) txt('1ª VEZ', 540, 640, 130, { color: RED, scale: outBack(prog(t, s4.pri - 0.1, s4.pri + 0.3)), rot: -0.06, stroke: 14 });
    }
    function scene5(t) {
      txt('LADO 1', 270, 180, 100, { color: GOLD, scale: outBack(prog(t, B[4] + 0.1, B[4] + 0.5)), stroke: 14 });
      const pk = sm(t, s5.sob - 0.5, s5.sob + 0.3);
      if (pk > 0) { for (const dx of [-30, 0, 30]) poly([[800 + dx, 80], [800 + dx * 0.4, 700]], pk, GOLD, 4, 350 + dx); poly([[740, 60], [860, 60]], pk, GOLD, 12, 360); }
      FAR(800, { mood: 'sad', arms: [[2.5 * pk + 0.1 * (1 - pk), 2.8], [-2.4 * pk - 0.1 * (1 - pk), -2.7]] });
      txt('DEUS NO COMANDO', 400, 330, 54, { color: GOLD, a: sm(t, s5.sob, s5.sob + 0.4), stroke: 10 });
      if (t > s5.pau - 0.2) { const ak = sm(t, s5.pau - 0.2, s5.pau + 0.3); figure({ x: 250, y: GROUND, c: CHALK, beard: true, s: 2.2, a: ak, mood: 'smile', pose: { legs: IDLE.legs, arms: [[0.9, 1.4], [0.7, 1.2]] } }); poly(box(200, 930, 110, 70), ak, CHALK, 5, 370); txt('ROMANOS 9', 250, 800, 56, { color: GOLD, a: ak, stroke: 10 }); }
      if (t > s5.mis - 0.2) bubble(330, 600, 560, 170, 'DEUS TEM MISERICÓRDIA\nDE QUEM QUER...', 40, prog(t, s5.mis - 0.2, s5.mis + 0.15), 230, 780, GOLD);
      if (t > s5.end - 0.1) txt('...E ENDURECE A QUEM QUER', 540, 1420, 46, { color: RED, a: sm(t, s5.end - 0.1, s5.end + 0.3), stroke: 10 });
      if (t > s5.pod - 0.1) txt('MOSTRAR O SEU PODER', 540, 1510, 56, { color: GOLD, scale: outBack(prog(t, s5.pod - 0.1, s5.pod + 0.3)), stroke: 12 });
    }
    function scene6(t) {
      txt('LADO 2', 810, 180, 100, { color: RED, scale: outBack(prog(t, B[5] + 0.1, B[5] + 0.5)), stroke: 14 });
      poly([[540, 1340], [540, 1000], [260, 760]], sm(t, B[5] + 0.2, B[5] + 0.9), CHALK, 8, 380); poly([[540, 1000], [820, 760]], sm(t, B[5] + 0.4, B[5] + 1.0), CHALK, 8, 381);
      txt('RECUAR', 250, 700, 60, { color: GREEN, a: prog(t, s6.cha, s6.cha + 0.4), stroke: 10 }); txt('NÃO', 830, 700, 70, { color: RED, a: prog(t, s6.cha, s6.cha + 0.4), stroke: 10 });
      const k = sm(t, s6.rec + 0.4, s6.nao + 0.4, x => x); const px = lerp(540, 820, k), py = lerp(GROUND, 790, k) + 0;
      if (k < 1 || t < s6.nao) FAR(540 + (k > 0 ? (px - 540) * 0.0 : 0), { s: 2.0, mood: 'sad', arms: IDLE.arms, y: GROUND - (k > 0 ? 0 : 0) });
      else FAR(560, { s: 2.0, mood: 'shock', arms: ARMS_NO(t), a: 0.35 });
      if (t > s6.mes) { const hk = sm(t, s6.mes, s6.mes + 0.5); heart(540, 520, 60, 1, RED, hk); txt('ELE MESMO', 540, 400, 70, { color: BLUE, a: sm(t, s6.mes - 0.1, s6.mes + 0.3), stroke: 10 }); }
      if (t > s6.nao - 0.1) bubble(300, 1100, 300, 120, 'NÃO!', 70, prog(t, s6.nao - 0.1, s6.nao + 0.2), 470, 1170, RED);
      if (t > s6.cha - 0.1) txt('CADA PRAGA, UMA CHANCE', 540, 1480, 50, { color: CHALK, a: sm(t, s6.cha - 0.1, s6.cha + 0.4), stroke: 10 });
    }
    function scene7(t) {
      write('O DETALHE DO TEXTO', 540, 180, 60, sm(t, s7.det - 0.1, s7.det + 0.8, x => x), { color: GOLD });
      txt('CHAZAQ', 540, 340, 130, { color: CHALK, scale: outBack(prog(t, s7.heb, s7.heb + 0.35)), stroke: 14 });
      write('FIRMAR · FORTALECER', 540, 460, 60, sm(t, s7.fir - 0.1, s7.for + 0.6, x => x), { color: GOLD, stroke: 10 });
      const rows = 4; for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) { const k = sm(t, s7.for - 0.3 + (r * 4 + c) * 0.05, s7.for + 0.2 + (r * 4 + c) * 0.05); poly(box(560 + c * 95 + (r % 2) * 40, 1230 - r * 62, 95, 62), k, CHALK, 5, 390 + r * 4 + c); }
      txt('NÃO', 790, 1090, 80, { color: RED, a: sm(t, s7.for, s7.for + 0.4), stroke: 10 });
      FAR(430, { s: 2.0, mood: 'sad', arms: t > s7.for ? [[1.5, 1.7], [1.3, 1.5]] : IDLE.arms });
      if (t > s7.mui - 0.2) { txt('MUITOS:', 270, 640, 50, { color: GOLD, a: sm(t, s7.mui - 0.2, s7.mui + 0.2), stroke: 10 }); txt('FIRMA O NÃO', 270, 700, 54, { color: CHALK, a: sm(t, s7.mui, s7.mui + 0.4), stroke: 10 }); txt('QUE JÁ EXISTIA', 270, 760, 44, { color: CHALK, a: sm(t, s7.mui + 0.3, s7.mui + 0.7), stroke: 10 }); }
      if (t > s7.out - 0.2) { txt('OUTROS:', 810, 640, 50, { color: RED, a: sm(t, s7.out - 0.2, s7.out + 0.2), stroke: 10 }); txt('DEUS NO', 810, 700, 54, { color: CHALK, a: sm(t, s7.con - 0.2, s7.con + 0.2), stroke: 10 }); txt('CONTROLE', 810, 760, 54, { color: CHALK, a: sm(t, s7.con, s7.con + 0.4), stroke: 10 }); }
    }
    function scene8(t) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B[7] + 0.15, B[7] + 0.6)), stroke: 14 });
      const jk = prog(t, s8.dec - 0.1, s8.dec + 0.3), dk = prog(t, s8.far - 0.1, s8.far + 0.3);
      txt('DEUS', 290, 520, 130, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('DECIDIU', 290, 630, 70, { color: GOLD, scale: outBack(jk), stroke: 10 }); txt('ou', 540, 520, 56, { color: CHALK, w: 700, a: jk }); txt('FARAÓ', 790, 520, 120, { color: BLUE, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 }); txt('ESCOLHEU?', 790, 640, 70, { color: BLUE, scale: outBack(dk), stroke: 10 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      MOI(130, { y: GROUND + 60, s: 1.45, a: 0.9, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]], staff: false }); FAR(950, { y: GROUND + 60, s: 1.45, a: 0.9, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA A BÍBLIA QUE NINGUÉM PREGA', 540, 1530, 38, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }

    // ---------------- cues ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.cor, 'pop'); cue(s1.cor + 0.3, 'impact', { gain: 0.5 }); cue(s1.cul, 'reveal'); cue(s1.cul + 0.5, 'pop');
    cue(B[1], 'swoosh'); cue(s2.avi, 'whoosh'); cue(s2.end, 'impact', { gain: 0.6 }); cue(s2.nao, 'pop');
    cue(B[2], 'swoosh'); cue(s3.end, 'pop'); cue(s3.oit, 'ding', { gain: 0.5 }); cue(s3.ende, 'impact', { gain: 0.7 }); cue(s3.tri, 'ding', { gain: 0.5 });
    cue(B[3], 'swoosh'); cue(s4.fer, 'pop'); cue(s4.mud, 'reveal'); cue(s4.end, 'impact', { gain: 0.7 }); cue(s4.pri, 'error', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.sob, 'whoosh'); cue(s5.pau, 'pop'); cue(s5.mis, 'pop'); cue(s5.pod, 'ding', { gain: 0.6 });
    cue(B[5], 'swoosh'); cue(s6.esc, 'pop'); cue(s6.mes, 'pop'); cue(s6.nao, 'impact', { gain: 0.6 });
    cue(B[6], 'swoosh'); cue(s7.heb, 'pop'); cue(s7.for, 'plop'); cue(s7.mui, 'pop'); cue(s7.out, 'pop');
    cue(B[7], 'swoosh'); cue(s8.voc, 'impact', { gain: 0.5 }); cue(s8.dec, 'pop'); cue(s8.far, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); cue(s8.seg + 0.3, 'success');

    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }

    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      shakeAmt = 0; ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
      // a tremida precisa ser conhecida antes de desenhar: calcula pelas cenas 4 e 5
      const pre = 0;
      if (pre > 0.1) ctx.translate((hash(Math.floor(t * 40)) - 0.5) * pre, (hash(Math.floor(t * 40) + 9) - 0.5) * pre);
      sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
      // borracha varre a lousa na troca de cena
      const u = t - B[i]; if (i > 0 && u < 0.35) { const k = u / 0.35, ex = W * k; ctx.save(); ctx.beginPath(); ctx.rect(ex, 34, W - ex - 34, H - 68); ctx.clip(); ctx.drawImage(bgc, 0, 0); ctx.restore(); ctx.save(); ctx.fillStyle = '#d8cdb0'; rr(ex - 70, 700, 110, 420, 18); ctx.fill(); ctx.fillStyle = '#3a2a1a'; rr(ex - 70, 1060, 110, 60, 14); ctx.fill(); ctx.restore(); }
      ctx.drawImage(FRAME, 0, 0);
      captions(t);
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
