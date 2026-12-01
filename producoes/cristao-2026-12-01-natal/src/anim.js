/*
 * DEBATE DA FÉ: NATAL, FESTA CRISTÃ OU PAGÃ? — LOUSA DE GIZ ANIMADA, 9:16 (@e_cosdafe).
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

    function lock(x, y, s, k, col = RED, open = 0) { if (k <= 0) return; const w = 150 * s, h = 120 * s; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.22 * k; rr(x - w / 2, y, w, h, 14); ctx.fill(); ctx.restore(); poly(box(x - w / 2, y, w, h), k, col, 8, 71);
      const sh = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; sh.push([x + Math.cos(a) * w * 0.32, y - open * 40 * s + Math.sin(a) * w * 0.42]); } poly([[x - w * 0.32, y], ...sh, [x + w * 0.32, y]], prog(k, 0.2, 1), col, 8, 72);
      poly(circ(x, y + h * 0.42, 11 * s, 10), k, col, 7, 73); poly([[x, y + h * 0.5], [x, y + h * 0.75]], k, col, 7, 74); }
    function squig(x, y, k, col = RED) { if (k <= 0) return; for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 14; i++) pts.push([x - 70 + i * 10 + (hash(i + j) - 0.5) * 8, y - j * 34 + (i % 2 ? -14 : 14)]); poly(pts, 1, col, 5, 600 + j, k); } }
    function check(x, y, s, k, col = GREEN) { poly([[x - 28 * s, y], [x - 6 * s, y + 24 * s], [x + 34 * s, y - 28 * s]], k, col, 11, 77); }

    function star(x, y, r, k, col = GOLD) { if (k <= 0) return; const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr2 = i % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr2 * k, y + Math.sin(a) * rr2 * k]); } poly(p, 1, col, 7, 110); }
    function cal(x, y, w, h, k, label, col = CHALK, lc = GOLD) { if (k <= 0) return; poly(box(x, y, w, h), k, col, 7, 111); poly([[x, y + h * 0.28], [x + w, y + h * 0.28]], k, col, 6, 112); ctx.save(); ctx.globalAlpha = 0.25 * k; ctx.fillStyle = RED; ctx.fillRect(x + 4, y + 4, w - 8, h * 0.28 - 4); ctx.restore(); txt(label, x + w / 2, y + h * 0.64, Math.min(h * 0.5, 130), { color: lc, a: k }); }
    function xmark(x, y, s, k, col = RED) { poly([[x - 40 * s, y - 40 * s], [x + 40 * s, y + 40 * s]], k, col, 12, 113); poly([[x + 40 * s, y - 40 * s], [x - 40 * s, y + 40 * s]], prog(k, 0.3, 1), col, 12, 114); }

    // ---------------- âncoras das palavras ----------------
    const s1 = { nat: wt('c1', 'natal'), cri: wt('c1', 'crista'), pag: wt('c1', 'paga'), dis: wt('c1', 'discute') };
    const s2 = { fat: wt('c2', 'fato'), dat: wt('c2', 'data'), luc: wt('c2', 'lucas'), pas: wt('c2', 'pastores'), reb: wt('c2', 'rebanhos'), nin: wt('c2', 'ninguem'), dia: wt('c2', 'dia') };
    const s3 = { qua: wt('c3', 'quarto'), rom: wt('c3', 'roma'), vin: wt('c3', 'vinte'), dez: wt('c3', 'dezembro'), sol: wt('c3', 'sol'), inv: wt('c3', 'invicto') };
    const s4 = { lad: wt('c4', 'lado'), pag: wt('c4', 'paga'), dat: wt('c4', 'data'), rom: wt('c4', 'romana'), bib: wt('c4', 'biblia'), nun: wt('c4', 'nunca'), evi: wt('c4', 'evitar') };
    const s5 = { lad: wt('c5', 'lado'), cri: wt('c5', 'crista'), cel: wt('c5', 'celebra'), luc: wt('c5', 'lucas'), sal: wt('c5', 'salvador'), pau: wt('c5', 'paulo'), rom: wt('c5', 'romanos'), sen: wt('c5', 'senhor') };
    const s6 = { ter: wt('c6', 'terceira'), his: wt('c6', 'historiadores'), con: wt('c6', 'concepcao'), mar: wt('c6', 'marco'), nov: wt('c6', 'nove'), mes: wt('c6', 'meses'), cta: wt('c6', 'conta') };
    const s7 = { det: wt('c7', 'detalhe'), col: wt('c7', 'colossenses'), nin: wt('c7', 'ninguem'), fes: wt('c7', 'festa'), tex: wt('c7', 'texto'), cui: wt('c7', 'cuidado') };
    const s8 = { voc: wt('c8', 'voce'), cri: wt('c8', 'crista'), pag: wt('c8', 'paga'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), dis: wt('c8', 'discordar'), seg: wt('c8', 'segue'), deb: wt('c8', 'debate') };
    const HOM = (x, o = {}) => figure(Object.assign({ x, y: GROUND, dir: 1, c: CHALK, s: 2.3 }, o));
    const FAR = (x, o = {}) => figure(Object.assign({ x, y: GROUND, dir: -1, c: BLUE, s: 2.3 }, o));
    const POINT = t => [[1.5 + 0.12 * Math.sin(t * 8), 1.7], [-0.1, -0.1]];
    const PAS = (x, o = {}) => figure(Object.assign({ x, y: GROUND, dir: 1, c: CHALK, beard: true, staff: true, s: 2.3 }, o));

    // ---------------- cenas ----------------
    function scene1(t) {
      write('NATAL', 540, 170, 90, sm(t, 0.2, 1.0, x => x), { color: GOLD });
      tree(740, GROUND, sm(t, 0.3, 1.2)); star(740, GROUND - 440, 40, sm(t, 1.0, 1.5));
      HOM(260, { mood: t > s1.pag ? 'shock' : 'smile', arms: t > s1.pag ? [[1.3, 1.7], [1.1, 1.5]] : IDLE.arms });
      if (t > s1.cri - 0.2) txt('FESTA CRISTÃ', 540, 460, 100, { color: GOLD, scale: outBack(prog(t, s1.cri - 0.2, s1.cri + 0.2)), rot: -0.03, stroke: 14 });
      if (t > s1.cri + 0.5) txt('ou', 540, 570, 56, { color: CHALK, w: 700, a: sm(t, s1.cri + 0.5, s1.cri + 0.8) });
      if (t > s1.pag - 0.2) txt('PAGÃ?', 540, 690, 130, { color: RED, scale: outBack(prog(t, s1.pag - 0.2, s1.pag + 0.2)), rot: 0.03, stroke: 14 });
      if (t > s1.dis - 0.1) txt('TODO DEZEMBRO, A DISCUSSÃO', 540, 1480, 46, { color: CHALK, a: sm(t, s1.dis - 0.1, s1.dis + 0.3), stroke: 10 });
    }
    function scene2(t) {
      write('LUCAS 2:8', 540, 180, 66, sm(t, s2.luc - 0.2, s2.luc + 0.8, x => x), { color: GOLD });
      for (let i = 0; i < 6; i++) star(120 + i * 170, 300 + (i % 2) * 70, 18, sm(t, 0.3 + i * 0.1, 0.7 + i * 0.1), CHALK);
      PAS(250, { mood: 'smile', arms: t > s2.pas ? [[0.5, 0.9], [-0.12, -0.1]] : IDLE.arms });
      if (t > s2.pas - 0.1) txt('PASTORES', 250, 780, 52, { color: GOLD, a: sm(t, s2.pas - 0.1, s2.pas + 0.3), stroke: 10 });
      if (t > s2.reb - 0.6) for (let i = 0; i < 3; i++) { const k = sm(t, s2.reb - 0.6 + i * 0.2, s2.reb - 0.2 + i * 0.2); poly(circ(480 + i * 120, 1270, 42 * k, 12), 1, CHALK, 7, 120 + i); poly([[460 + i * 120, 1312], [460 + i * 120, 1340]], k, CHALK, 7, 125 + i); poly([[500 + i * 120, 1312], [500 + i * 120, 1340]], k, CHALK, 7, 130 + i); }
      cal(640, 480, 300, 340, sm(t, s2.dat - 0.3, s2.dat + 0.2), '?', CHALK, RED);
      if (t > s2.nin - 0.2) txt('NINGUÉM SABE O DIA', 640, 940, 54, { color: RED, scale: outBack(prog(t, s2.nin - 0.2, s2.nin + 0.2)), stroke: 12 });
    }
    function scene3(t) {
      write('SÉCULO 4 · ROMA', 540, 180, 66, sm(t, s3.qua - 0.4, s3.rom + 0.6, x => x), { color: GOLD });
      const sk = sm(t, s3.sol - 0.4, s3.sol + 0.3);
      if (sk > 0) { poly(circ(300, 560, 90 * sk, 24), 1, GOLD, 9, 140); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; poly([[300 + Math.cos(a) * 120, 560 + Math.sin(a) * 120], [300 + Math.cos(a) * 190 * sk, 560 + Math.sin(a) * 190 * sk]], sk, GOLD, 7, 141 + i); } txt('SOL INVICTO', 300, 800, 50, { color: GOLD, a: sk, stroke: 10 }); }
      cal(600, 400, 340, 380, sm(t, s3.vin - 0.4, s3.vin + 0.1), '25', CHALK, GOLD);
      if (t > s3.dez - 0.1) txt('DEZEMBRO', 770, 840, 54, { color: CHALK, a: sm(t, s3.dez - 0.1, s3.dez + 0.3), stroke: 10 });
      PAS(540, { s: 2.0, mood: 'sad', arms: IDLE.arms, c: BLUE, staff: false, beard: false, dir: -1 });
      if (t > s3.sol + 0.5) txt('MESMA DATA', 540, 1470, 64, { color: RED, a: sm(t, s3.sol + 0.5, s3.sol + 0.9), stroke: 12 });
    }
    function scene4(t) {
      txt('LADO 1', 270, 180, 100, { color: GOLD, scale: outBack(prog(t, B[3] + 0.1, B[3] + 0.5)), stroke: 14 });
      if (t > s4.pag - 0.2) txt('PAGÃ', 700, 330, 120, { color: RED, scale: outBack(prog(t, s4.pag - 0.2, s4.pag + 0.2)), rot: 0.04, stroke: 14 });
      tree(750, GROUND, 1);
      if (t > s4.rom - 0.3) { cal(560, 560, 240, 260, sm(t, s4.rom - 0.3, s4.rom + 0.1), '25', CHALK, GOLD); txt('FESTA ROMANA', 680, 870, 40, { color: RED, a: sm(t, s4.rom, s4.rom + 0.3), stroke: 10 }); }
      HOM(250, { mood: 'sad', arms: t > s4.nun ? [[1.0, 2.0], [-1.0, -2.0]] : IDLE.arms });
      if (t > s4.bib - 0.1) txt('BÍBLIA: SEM ORDEM', 540, 1440, 56, { color: CHALK, a: sm(t, s4.bib - 0.1, s4.bib + 0.3), stroke: 10 });
      if (t > s4.nun) txt('DE FESTEJAR', 540, 1520, 56, { color: CHALK, a: sm(t, s4.nun, s4.nun + 0.3), stroke: 10 });
      if (t > s4.evi - 0.1) xmark(750, 1000, 2.4, sm(t, s4.evi - 0.1, s4.evi + 0.5));
    }
    function scene5(t) {
      txt('LADO 2', 810, 180, 100, { color: GOLD, scale: outBack(prog(t, B[4] + 0.1, B[4] + 0.5)), stroke: 14 });
      if (t > s5.cri - 0.2) txt('CRISTÃ', 400, 330, 110, { color: GOLD, scale: outBack(prog(t, s5.cri - 0.2, s5.cri + 0.2)), rot: -0.03, stroke: 14 });
      HOM(250, { mood: 'smile', arms: t > s5.sal ? [[2.4, 2.8], [-2.4, -2.8]] : IDLE.arms });
      if (t > s5.sal - 0.3) { star(250, 640, 60, sm(t, s5.sal - 0.3, s5.sal + 0.2)); rays(250, 650, 5, 130, sm(t, s5.sal - 0.3, s5.sal + 0.3), GOLD); }
      if (t > s5.luc - 0.1) txt('LUCAS 2:11', 730, 560, 56, { color: GOLD, a: sm(t, s5.luc - 0.1, s5.luc + 0.3), stroke: 12 });
      if (t > s5.sal - 0.1) txt('NASCEU O SALVADOR', 720, 640, 44, { color: CHALK, a: sm(t, s5.sal - 0.1, s5.sal + 0.3), stroke: 10 });
      if (t > s5.rom - 0.1) txt('ROMANOS 14:5-6', 640, 1010, 56, { color: GOLD, a: sm(t, s5.rom - 0.1, s5.rom + 0.3), stroke: 12 });
      if (t > s5.sen - 0.3) txt('"PARA O SENHOR O FAZ"', 640, 1100, 46, { color: GREEN, scale: outBack(prog(t, s5.sen - 0.3, s5.sen + 0.1)), stroke: 10 });
    }
    function scene6(t) {
      write('OUTRA EXPLICAÇÃO', 540, 180, 62, sm(t, s6.ter - 0.2, s6.ter + 0.8, x => x), { color: GOLD });
      cal(110, 420, 300, 330, sm(t, s6.mar - 0.5, s6.mar - 0.1), '25', CHALK, GOLD); txt('MARÇO', 260, 800, 50, { color: CHALK, a: sm(t, s6.mar - 0.4, s6.mar), stroke: 10 });
      if (t > s6.con - 0.2) txt('CONCEPÇÃO', 260, 350, 46, { color: GOLD, a: sm(t, s6.con - 0.2, s6.con + 0.2), stroke: 10 });
      const ak = sm(t, s6.nov - 0.1, s6.mes + 0.3, x => x); poly([[430, 590], [640, 590]], ak, CHALK, 8, 150); poly([[610, 560], [645, 590], [610, 620]], prog(ak, 0.8, 1), CHALK, 8, 151);
      if (t > s6.nov - 0.1) txt('+ 9 MESES', 545, 520, 38, { color: RED, scale: outBack(prog(t, s6.nov - 0.1, s6.nov + 0.2)), stroke: 12 });
      cal(680, 420, 300, 330, sm(t, s6.mes, s6.mes + 0.4), '25', CHALK, GOLD); if (t > s6.mes) txt('DEZEMBRO', 830, 800, 50, { color: CHALK, a: sm(t, s6.mes, s6.mes + 0.4), stroke: 10 });
      HOM(540, { s: 2.0, mood: 'smile', arms: t > s6.his ? [[1.4, 1.9], [-0.1, -0.1]] : IDLE.arms });
      if (t > s6.cta - 0.1) txt('UMA CONTA, NÃO UMA FESTA?', 540, 1470, 48, { color: GREEN, a: sm(t, s6.cta - 0.1, s6.cta + 0.3), stroke: 10 });
    }
    function scene7(t) {
      write('O DETALHE DO TEXTO', 540, 180, 60, sm(t, s7.det - 0.1, s7.det + 0.8, x => x), { color: GOLD });
      if (t > s7.col - 0.1) txt('COLOSSENSES 2:16', 540, 330, 70, { color: GOLD, scale: outBack(prog(t, s7.col - 0.1, s7.col + 0.3)), stroke: 12 });
      if (t > s7.nin - 0.1) txt('NINGUÉM VOS JULGUE', 540, 460, 62, { color: CHALK, a: sm(t, s7.nin - 0.1, s7.nin + 0.3), stroke: 12 });
      if (t > s7.fes - 0.2) txt('POR DIA DE FESTA', 540, 550, 62, { color: GOLD, a: sm(t, s7.fes - 0.2, s7.fes + 0.2), stroke: 12 });
      const pk = t > s7.cui - 0.2;
      HOM(300, { mood: pk ? 'smile' : 'sad', arms: pk ? [[1.3, 1.8], [-0.1, -0.1]] : POINT(t) });
      FAR(780, { mood: pk ? 'smile' : 'sad', arms: pk ? [[1.3, 1.8], [-0.1, -0.1]] : POINT(t + 1) });
      if (pk) heart(540, 820, 60, prog(t, s7.cui - 0.2, s7.cui + 0.2), GREEN, 0);
      if (t > s7.tex - 0.1) txt('NÃO DEFINE A DATA', 540, 1450, 52, { color: CHALK, a: sm(t, s7.tex - 0.1, s7.tex + 0.3), stroke: 10 });
      if (t > s7.cui - 0.1) txt('PEDE CUIDADO AO JULGAR', 540, 1530, 52, { color: GREEN, a: sm(t, s7.cui - 0.1, s7.cui + 0.3), stroke: 10 });
    }
    function scene8(t) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B[7] + 0.15, B[7] + 0.6)), stroke: 14 });
      const jk = prog(t, s8.cri - 0.1, s8.cri + 0.3), dk = prog(t, s8.pag - 0.1, s8.pag + 0.3);
      txt('CRISTÃ', 540, 440, 120, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 540, 56, { color: CHALK, w: 700, a: jk }); txt('PAGÃ?', 540, 650, 120, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      HOM(130, { y: GROUND + 60, s: 1.45, a: 0.9, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] }); FAR(950, { y: GROUND + 60, s: 1.45, a: 0.9, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA A BÍBLIA QUE NINGUÉM PREGA', 540, 1530, 38, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }

    // ---------------- cues ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.nat, 'pop'); cue(s1.cri, 'ding', { gain: 0.5 }); cue(s1.pag, 'impact', { gain: 0.6 });
    cue(B[1], 'swoosh'); cue(s2.dat, 'pop'); cue(s2.pas, 'pop'); cue(s2.nin, 'impact', { gain: 0.6 });
    cue(B[2], 'swoosh'); cue(s3.sol, 'whoosh'); cue(s3.vin, 'pop'); cue(s3.sol + 0.5, 'impact', { gain: 0.6 });
    cue(B[3], 'swoosh'); cue(s4.pag, 'impact', { gain: 0.6 }); cue(s4.rom, 'pop'); cue(s4.evi, 'error', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.cri, 'ding', { gain: 0.5 }); cue(s5.sal, 'whoosh'); cue(s5.sen, 'success', { gain: 0.6 });
    cue(B[5], 'swoosh'); cue(s6.mar, 'pop'); cue(s6.nov, 'pop'); cue(s6.mes, 'ding', { gain: 0.6 });
    cue(B[6], 'swoosh'); cue(s7.col, 'pop'); cue(s7.fes, 'pop'); cue(s7.cui, 'success');
    cue(B[7], 'swoosh'); cue(s8.voc, 'impact', { gain: 0.5 }); cue(s8.cri, 'pop'); cue(s8.pag, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); cue(s8.seg + 0.3, 'success');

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
