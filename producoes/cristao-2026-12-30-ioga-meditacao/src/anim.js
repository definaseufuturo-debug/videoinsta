/*
 * Lousa de giz @e_cosdafe (30/12/2026, ioga e meditação).
 * Bonequinhos de giz atuam cada cena (nada de texto parado): caem, andam, aplaudem, discutem. Tudo desenhado por código.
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
    let shakeAmt = 0; const shakes = [];
    function sun(x, y, r, k, col = GOLD) { if (k <= 0) return; poly(circ(x, y, r * k, 26), 1, col, 8, 201); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; poly([[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]], prog(k, 0.3, 1), col, 7, 210 + i); } }
    function moon(x, y, r, k, col = BLUE) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(x, y, r, 26), k, col, 8, 230); for (let i = 0; i < 4; i++) poly([[x - r * 0.5 + i * 12, y - r * 0.4 + i * 30], [x + r * 0.1 + i * 12, y - r * 0.4 + i * 30]], prog(k, 0.4, 1), col, 4, 240 + i); }
    function cloud(x, y, s, k, col = CHALK) { if (k <= 0) return; const P = [[-80, 20], [-95, -15], [-55, -40], [-25, -70], [25, -65], [50, -35], [95, -30], [110, 10], [80, 25], [-80, 20]].map(([a, b]) => [x + a * s, y + b * s]); poly(P, k, col, 7, 250); }
    function bolt(x, y, s, k, col = GOLD) { poly([[x, y], [x - 22 * s, y + 50 * s], [x + 6 * s, y + 50 * s], [x - 26 * s, y + 110 * s]], k, col, 9, 260); }
    function crown(x, y, s, col = GOLD) { poly([[x - 22 * s, y], [x - 26 * s, y - 28 * s], [x - 10 * s, y - 12 * s], [x, y - 34 * s], [x + 10 * s, y - 12 * s], [x + 26 * s, y - 28 * s], [x + 22 * s, y], [x - 22 * s, y]], 1, col, 5, 270); }
    function cross(x, y, r, k, col = RED) { poly([[x - r, y - r], [x + r, y + r]], k, col, 12, 280); poly([[x + r, y - r], [x - r, y + r]], prog(k, 0.4, 1), col, 12, 281); }
    function house(x, y, k, col = CHALK) { poly([[x, y], [x, y - 90], [x - 14, y - 90], [x + 50, y - 150], [x + 114, y - 90], [x + 100, y - 90], [x + 100, y], [x, y]], k, col, 6, 290 + Math.round(x)); }
    function sceneCTA(t, s8, u0, A, Bw, ca, cb, fs = 120) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, u0 + 0.15, u0 + 0.6)), stroke: 14 });
      const jk = prog(t, s8.a - 0.1, s8.a + 0.3), dk = prog(t, s8.b - 0.1, s8.b + 0.3);
      txt(A, 290, 520, fs, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 520, 56, { color: CHALK, w: 700, a: jk }); txt(Bw, 790, 520, fs, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      if (ca) txt(ca, 290, 640, 56, { color: GOLD, scale: outBack(jk), stroke: 10 }); if (cb) txt(cb, 790, 640, 56, { color: RED, scale: outBack(dk), stroke: 10 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1530, 46, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }
    const pop = (t, at, d = 0.35) => outBack(prog(t, at - 0.1, at - 0.1 + d));
    const fade = (t, at) => sm(t, at - 0.1, at + 0.3);
    const label = (s, x, y, size, col, t, at) => txt(s, x, y, size, { color: col, scale: pop(t, at), stroke: 11 });
    const woman = (o) => figure(Object.assign({ c: PINK, skirt: true, bun: true, y: GROUND, s: 2.3 }, o));
    const man = (o) => figure(Object.assign({ c: BLUE, y: GROUND, s: 2.3 }, o));
    function heart(x, y, s, k, col = RED) { if (k <= 0) return; const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; P.push([x + 16 * Math.pow(Math.sin(a), 3) * s, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s]); } ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.fillStyle = col; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore(); poly(P, k, col, 8, 801); }
    function flame(x, y, s, t, k) { if (k <= 0) return; const f = Math.sin(t * 11 + x) * 8; poly([[x - 26 * s, y], [x - 34 * s, y - 40 * s], [x - 8 * s, y - 34 * s], [x + f, y - 100 * s], [x + 14 * s, y - 44 * s], [x + 34 * s, y - 56 * s], [x + 26 * s, y], [x - 26 * s, y]], k, RED, 7, 900 + Math.round(x)); }
    function city(x, y, t, k) { if (k <= 0) return; const H2 = [110, 190, 140]; let px = x; H2.forEach((h, i) => { poly(box(px, y - h, 80, h), k, CHALK, 6, 910 + i); poly(box(px + 26, y - h + 30, 26, 30), k, GOLD, 4, 915 + i); px += 90; }); flame(x + 40, y - 115, 1, t, k); flame(x + 130, y - 195, 1.3, t, k); flame(x + 220, y - 145, 1.1, t, k); }
    const king = (o) => { const f = figure(Object.assign({ c: GOLD, beard: true, y: GROUND, s: 2.3 }, o)); if (!o.nocrown) crown(f.head[0], f.head[1] - 56, 1.9 * (o.s || 2.3) / 2.3); return f; };
    const soldier = (o) => { const f = figure(Object.assign({ c: BLUE, y: GROUND, s: 2.3 }, o)); if (!o.fall) { const d = o.dir || 1, h = f.hands[0]; poly([[h[0], h[1] + 130], [h[0], h[1] - 230]], o.a ?? 1, CHALK, 7, 601); poly([[h[0] - 16, h[1] - 195], [h[0], h[1] - 245], [h[0] + 16, h[1] - 195]], o.a ?? 1, CHALK, 7, 602); const g = f.hands[1]; ctx.save(); ctx.fillStyle = 'rgba(14,30,22,0.85)'; ctx.beginPath(); ctx.arc(g[0], g[1], 52, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(g[0], g[1], 52, 20), o.a ?? 1, BLUE, 7, 603); } return f; };
    const HOLD = { legs: IDLE.legs, arms: [[1.0, 1.7], [0.5, 1.2]] };
    const point = { legs: IDLE.legs, arms: [[1.5, 1.6], [-0.1, -0.1]] };
    const kneel = { legs: [[0.25, -1.5], [0.1, -1.5]], arms: [[0.8, 2.4], [0.6, 2.2]] };
    function letter(x, y, k = 1) { if (k <= 0) return; ctx.save(); ctx.fillStyle = 'rgba(14,30,22,0.95)'; ctx.fillRect(x - 55, y - 36, 110, 72); ctx.restore(); poly(box(x - 55, y - 36, 110, 72), k, GOLD, 6, 610); poly([[x - 55, y - 36], [x, y + 6], [x + 55, y - 36]], k, GOLD, 5, 611); ctx.save(); ctx.fillStyle = RED; ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(x, y + 8, 11, 0, TAU); ctx.fill(); ctx.restore(); }
    function door(x, y, k) { poly([[x, y], [x, y - 260], [x + 30, y - 310], [x + 90, y - 330], [x + 150, y - 310], [x + 180, y - 260], [x + 180, y]], k, CHALK, 8, 620); }
    function sleeper(x, y, col = BLUE) { poly([[x - 60, y - 24], [x + 90, y - 24]], 1, col, 22, 630); poly([[x + 90, y - 24], [x + 170, y - 62], [x + 230, y - 10]], 1, col, 20, 631); poly([[x - 20, y - 24], [x + 40, y - 6]], 1, col, 18, 632); ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - 108, y - 36, 46, 0, TAU); ctx.fill(); ctx.restore(); poly([[x - 128, y - 42], [x - 112, y - 42]], 1, BOARD, 6, 633); poly([[x - 98, y - 42], [x - 82, y - 42]], 1, BOARD, 6, 634); }
    function sword(x, y, s, k, col = RED) { if (k <= 0) return; const P = [[-24, -40], [24, -40], [24, 80], [0, 130], [-24, 80], [-24, -40]].map(([a, b]) => [x + a * s, y + b * s]); ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.5 * k; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore(); poly(P, k, col, 8, 640); poly([[x - 62 * s, y - 42 * s], [x + 62 * s, y - 42 * s]], k, GOLD, 16, 641); poly([[x, y - 45 * s], [x, y - 100 * s]], k, GOLD, 14, 642); poly(circ(x, y - 112 * s, 12 * s, 14), k, GOLD, 8, 643); }
    function throne(x, y, k = 1) { poly([[x - 90, y], [x - 90, y - 330], [x - 62, y - 370], [x - 34, y - 330], [x - 34, y - 130], [x + 90, y - 130], [x + 90, y]], k, GOLD, 9, 650); }
    function pig(x, y, s, t, k = 1, dir = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
      const B2 = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; B2.push([Math.cos(a) * 80, -70 + Math.sin(a) * 48]); }
      ctx.fillStyle = PINK; ctx.globalAlpha = 0.25 * k; ctx.beginPath(); B2.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill();
      poly(B2, 1, PINK, 7, 1300, k); poly(circ(95, -100, 38, 20), 1, PINK, 7, 1301, k); poly(circ(128, -92, 17, 12), 1, PINK, 6, 1302, k);
      poly([[75, -130], [70, -168], [100, -137]], 1, PINK, 6, 1303, k); poly(circ(100, -115, 5, 8), 1, PINK, 6, 1304, k);
      for (let i = 0; i < 4; i++) { const lx = -55 + i * 36, sw = Math.sin(t * 10 + i * 2) * 16; poly([[lx, -30], [lx + sw, 10]], 1, PINK, 9, 1305 + i, k); }
      poly([[-80, -80], [-110, -100], [-118, -70], [-98, -62]], 1, PINK, 6, 1310, k); ctx.restore(); }
    function waves(y, t, k, col = BLUE, x0 = 60, x1 = 1020) { for (let r = 0; r < 4; r++) { const P = []; for (let x = x0; x <= x1; x += 30) P.push([x, y + r * 55 + Math.sin(x / 70 + t * 3 + r) * 18]); poly(P, k, col, 7, 1320 + r); } }
    function tomb(x, y, s, k) { const P = [[-90, 0], [-90, -190]]; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; P.push([Math.cos(a) * 90, -190 + Math.sin(a) * 90]); } P.push([90, 0]); poly(P.map(([a, b]) => [x + a * s, y + b * s]), k, CHALK, 8, 1330 + Math.round(x)); poly([[x, y - 220 * s], [x, y - 120 * s]], k, CHALK, 6, 1331); poly([[x - 35 * s, y - 190 * s], [x + 35 * s, y - 190 * s]], k, CHALK, 6, 1332); }
    function chainAt(x0, y0, x1, y1, k) { for (let i = 0; i < 6; i++) poly(circ(lerp(x0, x1, i / 5), lerp(y0, y1, i / 5), 19, 12), k, GOLD, 6, 1340 + i); }
    function scales(x, y, k, tilt = 0) { if (k <= 0) return; poly([[x, y + 200], [x, y - 40]], k, GOLD, 10, 1100); poly([[x - 70, y + 200], [x + 70, y + 200]], k, GOLD, 12, 1101); const d = Math.sin(tilt) * 130, c = Math.cos(tilt) * 130; poly([[x - c, y - 20 - d], [x + c, y - 20 + d]], k, GOLD, 9, 1102); [[x - c, y - 20 - d], [x + c, y - 20 + d]].forEach(([px, py], i) => { poly([[px, py], [px - 46, py + 80], [px + 46, py + 80], [px, py]], k, CHALK, 5, 1103 + i); poly([[px - 52, py + 82], [px - 20, py + 100], [px + 20, py + 100], [px + 52, py + 82]], k, CHALK, 6, 1105 + i); }); }
    const WILD = t => ({ legs: walkP(t, 9).legs, arms: [[2.5 + 0.4 * Math.sin(t * 11), 2.9], [-2.5 - 0.4 * Math.cos(t * 10), -2.9]] });
    const DIG = t => ({ legs: IDLE.legs, arms: [[1.0 + 0.45 * Math.sin(t * 7), 0.6 + 0.6 * Math.sin(t * 7)], [0.7 + 0.45 * Math.sin(t * 7), 0.4 + 0.6 * Math.sin(t * 7)]], bob: 6 * Math.sin(t * 7) });
    function hole(x, k) { poly([[x - 130, GROUND], [x - 90, GROUND + 70], [x + 90, GROUND + 70], [x + 130, GROUND]], k, CHALK, 7, 1400); poly([[x + 140, GROUND], [x + 200, GROUND - 90], [x + 270, GROUND]], k, CHALK, 6, 1401); }
    const ap = (o) => figure(Object.assign({ c: BLUE, y: GROUND, s: 2.3, beard: true }, o));
    function zzz(x, y, t, k) { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; txt('Z', x + i * 26 + u * 30, y - u * 150, 44 + i * 14, { color: BLUE, a: k * (1 - u) }); } }
    function idol(x, y, k) { if (k <= 0) return; poly(box(x - 46, y - 150, 92, 150), k, RED, 7, 1500 + Math.round(x)); poly(circ(x, y - 205, 46, 20), k, RED, 7, 1501 + Math.round(x)); poly([[x - 36, y - 240], [x - 56, y - 285]], k, RED, 6, 1502); poly([[x + 36, y - 240], [x + 56, y - 285]], k, RED, 6, 1503); poly([[x - 20, y - 210], [x + 20, y - 210]], k, RED, 5, 1504); }
    const arrowF = (x0, y0, x1, y1, k, col = GOLD) => { if (k <= 0) return; poly([[x0, y0], [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]], 1, col, 8, 700 + Math.round(x0 + y1)); if (k > 0.95) { const a = Math.atan2(y1 - y0, x1 - x0); poly([[x1 - 30 * Math.cos(a - 0.5), y1 - 30 * Math.sin(a - 0.5)], [x1, y1], [x1 - 30 * Math.cos(a + 0.5), y1 - 30 * Math.sin(a + 0.5)]], 1, col, 8, 701 + Math.round(x1)); } };
    const ANGRY = { legs: IDLE.legs, arms: [[2.3, 2.7], [-2.3, -2.7]] };
    const owner = (o) => figure(Object.assign({ c: GOLD, beard: true, y: GROUND, s: 2.0 }, o));
    function star(x, y, r, k, col = GOLD) { if (k <= 0) return; const P = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr2 = i % 2 ? r * 0.42 : r; P.push([x + Math.cos(a) * rr2 * k, y + Math.sin(a) * rr2 * k]); } ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore(); poly(P, 1, col, 7, 4100 + Math.round(x)); for (let i = 0; i < 3; i++) poly([[x - 6 + i * 6, y + r * 1.1], [x - 30 + i * 30, y + r * 2.2 + i * 20]], k, col, 4, 4110 + i); }
    function gift(x, y, s, k, col = GOLD) { if (k <= 0) return; poly(box(x - 38 * s, y - 60 * s, 76 * s, 60 * s), k, col, 6, 4200 + Math.round(x)); poly([[x, y - 60 * s], [x, y]], k, col, 6, 4201); poly([[x - 38 * s, y - 36 * s], [x + 38 * s, y - 36 * s]], k, col, 6, 4202); poly([[x, y - 60 * s], [x - 24 * s, y - 88 * s], [x - 4 * s, y - 70 * s]], k, col, 6, 4203); poly([[x, y - 60 * s], [x + 24 * s, y - 88 * s], [x + 4 * s, y - 70 * s]], k, col, 6, 4204); }
    function censer(x, y, s, t, k) { if (k <= 0) return; poly([[x - 40 * s, y - 40 * s], [x - 20 * s, y], [x + 20 * s, y], [x + 40 * s, y - 40 * s], [x - 40 * s, y - 40 * s]], k, CHALK, 6, 4300); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - u) * k; ctx.strokeStyle = CHALK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + (i - 1) * 16 * s, y - 50 * s); ctx.quadraticCurveTo(x + (i - 1) * 16 * s + Math.sin(u * 6 + i) * 20, y - 90 * s - u * 60, x + (i - 1) * 16 * s, y - 110 * s - u * 90); ctx.stroke(); ctx.restore(); } }
    function jar(x, y, s, k, col = RED) { if (k <= 0) return; poly([[x - 16 * s, y - 100 * s], [x - 16 * s, y - 76 * s], [x - 44 * s, y - 40 * s], [x - 40 * s, y], [x + 40 * s, y], [x + 44 * s, y - 40 * s], [x + 16 * s, y - 76 * s], [x + 16 * s, y - 100 * s], [x - 16 * s, y - 100 * s]], k, col, 6, 4400); }
    function babe(x, y, s, k) { if (k <= 0) return; poly(circ(x, y - 30 * s, 26 * s, 16), k, CHALK, 6, 4500); poly([[x - 40 * s, y], [x - 30 * s, y - 14 * s], [x + 30 * s, y - 14 * s], [x + 40 * s, y], [x - 40 * s, y]], k, CHALK, 6, 4501); poly(circ(x, y - 30 * s, 40 * s, 22), k * 0.6, GOLD, 4, 4502); }
    function note(x, y, s, k, col = GOLD, rot = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col; ctx.globalAlpha = 0.45 * k; ctx.beginPath(); ctx.ellipse(0, 0, 26, 19, -0.4, 0, TAU); ctx.fill(); ctx.restore(); poly([[x + 22 * s, y - 6 * s], [x + 22 * s, y - 100 * s], [x + 62 * s, y - 80 * s]], k, col, 7, 6000 + Math.round(x)); poly(circ(x, y, 22 * s, 14), k, col, 6, 6001 + Math.round(x)); }
    function phones(f, k, col = GOLD) { if (k <= 0) return; const [hx, hy] = f.head, r = 66; const P = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; P.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.95]); } poly(P, k, col, 9, 6100 + Math.round(hx)); for (const sx of [-1, 1]) { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.5 * k; rr(hx + sx * r - 14, hy - 22, 28, 54, 10); ctx.fill(); ctx.restore(); poly(box(hx + sx * r - 14, hy - 22, 28, 54), k, col, 5, 6110 + sx); } }
    function floatNotes(t, t0, n, cols) { if (t < t0) return; for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.35 + i / n) % 1, x = 150 + hash(i + 7) * 780 + Math.sin(u * 9 + i) * 30, y = 1250 - u * 900; note(x, y, 0.8 + hash(i) * 0.5, Math.min(1, u * 6) * (1 - u * 0.5), cols[i % cols.length], Math.sin(u * 5 + i) * 0.2); } }
    function speaker(x, y, k, col = CHALK) { if (k <= 0) return; poly(box(x - 80, y - 130, 160, 260), k, col, 7, 6200); poly(circ(x, y - 50, 38, 16), k, col, 6, 6201); poly(circ(x, y + 55, 24, 14), k, col, 6, 6202); }
    function ear(x, y, k, col = RED) { if (k <= 0) return; poly([[x - 20, y - 70], [x + 30, y - 90], [x + 70, y - 40], [x + 40, y + 20], [x + 50, y + 70], [x, y + 90], [x - 20, y + 50]], k, col, 8, 6300); }
    function book(x, y, k, col = GOLD) { if (k <= 0) return; poly(box(x - 90, y - 60, 180, 120), k, col, 7, 6400); poly([[x, y - 60], [x, y + 60]], k, col, 6, 6401); poly([[x - 60, y - 25], [x - 20, y - 25]], k, col, 4, 6402); poly([[x + 20, y - 25], [x + 60, y - 25]], k, col, 4, 6403); }
    function pad(x, y, s, k, col = GOLD) { if (k <= 0) return; const P = [[-90, -40], [90, -40], [120, 10], [110, 60], [80, 60], [50, 25], [-50, 25], [-80, 60], [-110, 60], [-120, 10], [-90, -40]].map(([a, b]) => [x + a * s, y + b * s]);
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.18 * k; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore();
      poly(P, k, col, 7, 5200 + Math.round(x)); poly([[x - 62 * s, y - 12 * s], [x - 30 * s, y - 12 * s]], k, col, 6, 5201); poly([[x - 46 * s, y - 28 * s], [x - 46 * s, y + 4 * s]], k, col, 6, 5202); poly(circ(x + 44 * s, y - 6 * s, 9 * s, 10), k, col, 5, 5203); poly(circ(x + 68 * s, y - 20 * s, 9 * s, 10), k, col, 5, 5204); }
    function tree(x, y, k, col = GREEN) { if (k <= 0) return; poly([[x, y], [x, y - 150]], k, '#c9a46a', 14, 4700); poly(circ(x, y - 215, 80, 24), k, col, 8, 4701); poly([[x, y - 120], [x + 40, y - 170]], k, '#c9a46a', 8, 4702); }
    function mat(x, y, w, k, col) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.28 * k; ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - 8, w, 16); ctx.restore(); poly([[x - w / 2, y], [x + w / 2, y]], k, col, 6, 4710 + Math.round(x)); }
    const TREEP = t => ({ legs: [[0.05, 0.02], [0.75, -0.9]], arms: [[2.7 + 0.08 * Math.sin(t * 3), 3.0], [-2.7 - 0.08 * Math.sin(t * 3), -3.0]], bob: 2 * Math.sin(t * 3) });
    const STOP = { legs: IDLE.legs, arms: [[2.5, 3.0], [-0.1, -0.1]] };
    const s1 = { ioga: wt('c1', 'ioga'), med: wt('c1', 'meditacao'), por: wt('c1', 'porta'), rel: wt('c1', 'religiao'), sim: wt('c1', 'sim') };
    const s2 = { sal: wt('c2', 'salmo'), noi: wt('c2', 'noite'), isa: wt('c2', 'isaque'), tim: wt('c2', 'timoteo'), pro: wt('c2', 'proveito'), alo: wt('c2', 'alongar'), tem: wt('c2', 'templo') };
    const s3 = { cor: wt('c3', 'corintios'), sac: wt('c3', 'sacrificam'), par: wt('c3', 'participantes'), col: wt('c3', 'colossenses'), fil: wt('c3', 'filosofias'), nas: wt('c3', 'nasceu'), dev: wt('c3', 'devocao') };
    const s4 = { det: wt('c4', 'detalhe'), heb: wt('c4', 'hebraica'), mur: wt('c4', 'murmurar'), esv: wt('c4', 'esvaziar'), enc: wt('c4', 'encher'), aq: wt('c4', 'aquietai'), sil: wt('c4', 'silencio'), end: wt('c4', 'endereco') };
    const s5 = { enc: wt('c5', 'enchendo'), apr: wt('c5', 'aproxima'), tia: wt('c5', 'tiago'), tes: wt('c5', 'tessalonicenses'), exa: wt('c5', 'examinai'), ret: wt('c5', 'retende') };
    const s6 = { a: wt('c6', 'sim'), b: wt('c6', 'nao'), cmt: wt('c6', 'comenta'), ver: wt('c6', 'versiculo'), mar: wt('c6', 'marca'), seg: wt('c6', 'segue'), deb: wt('c6', 'debate') };
    shakes.push(s3.sac);
    function burst(x, y, t0, t, col, r = 150) { const u = t - t0; if (u < 0 || u > 1.6) return; const k = outC(u / 1.2); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly([[x + Math.cos(a) * r * k * 0.55, y + Math.sin(a) * r * k * 0.55], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], 1, col, 7, 3000 + i, clamp(1.4 - u)); } }
    function checks(x, y, t, ats) { ats.forEach((a, i) => { const k = sm(t, a - 0.1, a + 0.3); if (k <= 0) return; poly([[x - 150, y + i * 95], [x - 114, y + i * 95 + 36], [x - 50, y + i * 95 - 30]], k, GREEN, 9, 5100 + i); }); }
    function scene1(t) {
      txt('CRISTÃO PODE FAZER', 540, 190, 70, { color: CHALK, scale: outBack(prog(t, 0.02, 0.35)), stroke: 14 });
      txt('IOGA OU', 540, 330, 120, { color: GOLD, scale: outBack(prog(t, 0.1, 0.45)), rot: -0.02, stroke: 18 });
      txt('MEDITAÇÃO?', 540, 470, 120, { color: GOLD, scale: outBack(prog(t, 0.25, 0.6)), rot: 0.02, stroke: 18 });
      mat(220, GROUND + 10, 300, sm(t, 0.3, 0.9, x => x), GOLD); mat(860, GROUND + 10, 300, sm(t, 0.3, 0.9, x => x), PINK);
      man({ x: 220, s: 2.2, pose: TREEP(t), mood: 'smile' }); woman({ x: 860, s: 2.2, dir: -1, pose: TREEP(t + 1.3), mood: 'smile' });
      const dk = sm(t, s1.por - 0.2, s1.por + 0.6, x => x); door(450, 1250, dk);
      if (t > s1.rel) { const open = sm(t, s1.rel, s1.rel + 0.7); ctx.save(); ctx.globalAlpha = 0.5 * open; ctx.fillStyle = GOLD; ctx.fillRect(470, 960, 140, 290); ctx.restore(); }
      label('A PORTA PARA OUTRA RELIGIÃO?', 540, 1450, 50, GOLD, t, s1.por); label('SIM OU NÃO?', 540, 1560, 66, CHALK, t, s1.sim);
    }
    function scene2(t) {
      write('LADO SIM: SL 1:2 E 1TM 4:8', 540, 190, 58, sm(t, B[1] + 0.2, B[1] + 1.0, x => x), { color: GOLD, stroke: 10 });
      const wk = t > s2.isa && t < s2.isa + 3.2; const mx = wk ? lerp(130, 470, sm(t, s2.isa, s2.isa + 3.0, x => x)) : t >= s2.isa + 3.2 ? 470 : 230;
      man({ x: mx, s: 2.1, pose: wk ? walkP(t, 7) : TREEP(t), mood: 'smile' });
      woman({ x: 960, s: 1.9, dir: -1, pose: IDLE, mood: 'smile' });
      book(700, 560, sm(t, s2.sal - 0.1, s2.sal + 0.5, outBack)); tree(760, 1160, sm(t, s2.isa, s2.isa + 0.8, x => x));
      checks(430, 790, t, [s2.noi, s2.pro, s2.alo]); txt('MEDITAR DIA E NOITE', 490, 790, 38, { color: GOLD, a: fade(t, s2.noi), align: 'left', stroke: 10 }); txt('CORPO TEM PROVEITO', 490, 885, 38, { color: GOLD, a: fade(t, s2.pro), align: 'left', stroke: 10 }); txt('MENTE EM PAZ', 490, 980, 38, { color: GOLD, a: fade(t, s2.alo), align: 'left', stroke: 10 });
      burst(300, 650, s2.tem, t, GREEN, 170);
      label('A BÍBLIA MANDA MEDITAR', 540, 1400, 54, GOLD, t, s2.sal); label('CUIDAR DO TEMPLO', 540, 1510, 56, CHALK, t, s2.tem);
    }
    function scene3(t) {
      write('LADO NÃO: 1CO 10:20 E CL 2:8', 540, 190, 56, sm(t, B[2] + 0.2, B[2] + 1.0, x => x), { color: RED, stroke: 10 });
      man({ x: 230, s: 2.2, pose: t > s3.par ? STOP : IDLE, mood: t > s3.par ? 'shock' : 'sad' });
      idol(720, 800, sm(t, s3.sac - 0.2, s3.sac + 0.5, x => x)); if (t > s3.par) cross(720, 650, 110, sm(t, s3.par, s3.par + 0.6), RED);
      cloud(700, 420, 1.0, sm(t, s3.fil - 0.2, s3.fil + 0.5, x => x), CHALK); if (t > s3.fil) txt('?', 700, 430, 90, { color: GOLD, a: fade(t, s3.fil + 0.2) });
      label('NÃO QUERO QUE PARTICIPEM', 540, 980, 50, RED, t, s3.par);
      label('NASCEU COMO PRÁTICA RELIGIOSA', 540, 1400, 46, RED, t, s3.nas); label('CORPO E RESPIRAÇÃO = DEVOÇÃO', 540, 1500, 48, CHALK, t, s3.dev);
    }
    function scene4(t) {
      write('O DETALHE: JS 1:8 E SL 46:10', 540, 190, 58, sm(t, B[3] + 0.2, B[3] + 1.0, x => x), { color: GOLD, stroke: 10 });
      const hk = sm(t, s4.heb - 0.1, s4.heb + 0.7, x => x); poly(circ(320, 640, 160, 34), hk, CHALK, 8, 4800);
      txt('HAGAH', 780, 520, 72, { color: GOLD, a: fade(t, s4.heb), stroke: 12 }); txt('= MURMURAR', 780, 610, 50, { color: CHALK, a: fade(t, s4.mur), stroke: 10 });
      if (t > s4.esv) { const ek = sm(t, s4.esv, s4.esv + 0.5); ctx.save(); ctx.globalAlpha = 0.35 * (1 - sm(t, s4.enc - 0.2, s4.enc + 0.2)); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(320, 640, 150, 0, TAU); ctx.fill(); ctx.restore(); if (t < s4.enc) cross(320, 640, 90, ek, RED); }
      book(320, 640, sm(t, s4.enc - 0.1, s4.enc + 0.5, outBack));
      label('NÃO É ESVAZIAR A MENTE', 540, 900, 48, RED, t, s4.esv); label('É ENCHER COM A PALAVRA', 540, 985, 48, GOLD, t, s4.enc);
      moon(780, 1180, 90, sm(t, s4.aq - 0.2, s4.aq + 0.7, x => x), BLUE); label('AQUIETAI-VOS', 780, 1340, 46, BLUE, t, s4.aq);
      label('E SABEI QUE EU SOU DEUS', 540, 1440, 50, CHALK, t, s4.aq + 0.8); label('O SILÊNCIO TEM ENDEREÇO', 540, 1530, 54, GOLD, t, s4.end);
      man({ x: 200, s: 1.7, y: GROUND, pose: IDLE, mood: 'smile', a: t > s4.aq ? 1 : 0.9 });
    }
    function scene5(t) {
      write('UMA LIÇÃO PARA OS DOIS LADOS', 540, 190, 56, sm(t, B[4] + 0.2, B[4] + 1.0, x => x), { color: GOLD, stroke: 10 });
      man({ x: 250, s: 2.0, pose: point, mood: 'smile' });
      scales(760, 780, 1, t < s5.enc ? 0 : t < s5.apr ? -0.5 : 0.5);
      label('O QUE ESTOU ENCHENDO NA MENTE?', 540, 1390, 46, GOLD, t, s5.enc); label('ME APROXIMA DE DEUS?', 540, 1470, 50, CHALK, t, s5.apr);
      label('TG 1:5: PEÇA SABEDORIA A DEUS', 540, 1545, 44, BLUE, t, s5.tia); label('1TS 5:21: EXAMINAI TUDO, RETENDE O BEM', 540, 1610, 36, GOLD, t, s5.exa);
    }
    function scene6(t) { sceneCTA(t, s6, B[5], 'SIM', 'NÃO', 'SEM PROBLEMA', 'MELHOR EVITAR', 120); }
    cue(0.2, 'impact', { gain: 0.7 }); cue(0.6, 'reveal'); cue(s1.por, 'impact', { gain: 0.5 }); cue(B[1], 'swoosh'); cue(s2.noi, 'pop'); cue(s2.pro, 'pop'); cue(s2.alo, 'success', { gain: 0.5 });
    cue(B[2], 'swoosh'); cue(s3.sac, 'impact', { gain: 0.7 }); cue(s3.par, 'pop'); cue(s3.nas, 'pop'); cue(s3.dev, 'pop'); cue(B[3], 'swoosh'); cue(s4.heb, 'pop'); cue(s4.esv, 'pop'); cue(s4.enc, 'reveal'); cue(s4.end, 'pop');
    cue(B[4], 'swoosh'); cue(s5.enc, 'pop'); cue(s5.apr, 'pop'); cue(s5.tia, 'pop');
    cue(B[5], 'swoosh'); cue(s6.a, 'pop'); cue(s6.b, 'pop'); cue(s6.cmt, 'sms'); cue(s6.mar, 'pop'); cue(s6.seg + 0.3, 'success');
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6];

    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
      let pre = 0; for (const s of shakes) if (t >= s && t < s + 0.5) pre = 14 * (1 - (t - s) / 0.5);
      if (pre > 0.1) ctx.translate((hash(Math.floor(t * 40)) - 0.5) * pre, (hash(Math.floor(t * 40) + 9) - 0.5) * pre);
      sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
      const u = t - B[i]; if (i > 0 && u < 0.35) { const k = u / 0.35, ex = W * k; ctx.save(); ctx.beginPath(); ctx.rect(ex, 34, W - ex - 34, H - 68); ctx.clip(); ctx.drawImage(bgc, 0, 0); ctx.restore(); ctx.save(); ctx.fillStyle = '#d8cdb0'; rr(ex - 70, 700, 110, 420, 18); ctx.fill(); ctx.fillStyle = '#3a2a1a'; rr(ex - 70, 1060, 110, 60, 14); ctx.fill(); ctx.restore(); }
      ctx.drawImage(FRAME, 0, 0);
      captions(t);
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
