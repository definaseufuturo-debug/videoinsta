/*
 * "A BÍBLIA QUE NINGUÉM PREGA: ANANIAS E SAFIRA" (Atos 5:1-11), DEBATE em LOUSA DE GIZ ANIMADA, 9:16 (perfil cristão @e_cosdafe).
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
    function sceneCTA(t, s8, u0, A, Bw, ca, cb) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, u0 + 0.15, u0 + 0.6)), stroke: 14 });
      const jk = prog(t, s8.a - 0.1, s8.a + 0.3), dk = prog(t, s8.b - 0.1, s8.b + 0.3);
      txt(A, 290, 520, 120, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 520, 56, { color: CHALK, w: 700, a: jk }); txt(Bw, 790, 520, 120, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      if (ca) txt(ca, 290, 640, 56, { color: GOLD, scale: outBack(jk), stroke: 10 }); if (cb) txt(cb, 790, 640, 56, { color: RED, scale: outBack(dk), stroke: 10 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1530, 46, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }
    const s1 = { luz: wt('c1', 'luz'), tre: wt('c1', 'trevas'), paz: wt('c1', 'paz'), mal: wt('c1', 'mal', 1), aut: wt('c1', 'autor') };
    const s2 = { cla: wt('c2', 'claro'), ass: wt('c2', 'assume'), amo: wt('c2', 'amos'), cid: wt('c2', 'cidade'), con: wt('c2', 'controle') };
    const s3 = { tia: wt('c3', 'tiago'), ten: wt('c3', 'tentado'), gen: wt('c3', 'genesis'), mui: wt('c3', 'muito') };
    const s4 = { heb: wt('c4', 'hebraica'), ra: wt('c4', 'ra'), des: wt('c4', 'desgraca'), cal: wt('c4', 'calamidade'), paz: wt('c4', 'paz'), opo: wt('c4', 'oposto'), tra: wt('c4', 'traduzem') };
    const s5 = { cir: wt('c5', 'ciro'), per: wt('c5', 'persia'), doi: wt('c5', 'dois'), tre: wt('c5', 'trevas'), sou: wt('c5', 'sou'), out: wt('c5', 'outro') };
    const s6 = { uma: wt('c6', 'uma'), per: wt('c6', 'permite'), jui: wt('c6', 'juizo'), out: wt('c6', 'outra'), lib: wt('c6', 'liberdade'), pec: wt('c6', 'pecado'), esc: wt('c6', 'escolha') };
    const s7 = { a: wt('c7', 'sim'), b: wt('c7', 'nao'), cmt: wt('c7', 'comenta'), ver: wt('c7', 'versiculo'), mar: wt('c7', 'marca'), seg: wt('c7', 'segue'), deb: wt('c7', 'debate') };
    shakes.push(s1.mal + 0.05);

    function scene1(t) {
      write('ISAÍAS 45:7', 540, 170, 66, sm(t, 0.2, 1.0, x => x), { color: GOLD });
      sun(260, 520, 70, outC(prog(t, s1.luz - 0.3, s1.luz + 0.4)));
      moon(820, 520, 80, outC(prog(t, s1.tre - 0.3, s1.tre + 0.4)));
      txt('LUZ', 260, 700, 70, { color: GOLD, a: sm(t, s1.luz, s1.luz + 0.3), stroke: 10 }); txt('TREVAS', 820, 700, 70, { color: BLUE, a: sm(t, s1.tre, s1.tre + 0.3), stroke: 10 });
      txt('PAZ', 540, 860, 90, { color: GREEN, scale: outBack(prog(t, s1.paz - 0.05, s1.paz + 0.3)), stroke: 12 });
      txt('MAL?', 660, 1040, 190, { color: RED, scale: outBack(prog(t, s1.mal - 0.05, s1.mal + 0.35)), rot: -0.05, stroke: 16 });
      const k = sm(t, 0.3, 2.2, x => x), x = lerp(-100, 180, k), walking = k < 1;
      figure({ x, y: GROUND, c: BLUE, pose: walking ? walkP(t) : { legs: IDLE.legs, arms: [[2.4 + 0.3 * Math.sin(t * 5), 2.8], [-0.1, -0.1]] }, mood: t > s1.mal ? 'shock' : 'smile', s: 2.3 });
      if (t > s1.aut) bubble(760, 1230, 380, 110, 'AUTOR?', 60, prog(t, s1.aut, s1.aut + 0.3), 600, 1300, RED);
      dust(540, GROUND - 10, s1.mal + 0.2, t, 10);
    }
    function scene2(t) {
      const u = t - B[1];
      write('LADO SIM', 540, 190, 84, sm(t, B[1] + 0.2, B[1] + 1.0, x => x), { color: GOLD, stroke: 10 });
      house(120, 760, prog(t, s2.cid - 0.4, s2.cid + 0.4)); house(330, 760, prog(t, s2.cid - 0.2, s2.cid + 0.6)); house(540, 760, prog(t, s2.cid, s2.cid + 0.8));
      const ck = sm(t, s2.cid, s2.cid + 0.5); cloud(480, 480, 2.2, ck, RED); bolt(420, 560, 2.2, sm(t, s2.cid + 0.3, s2.cid + 0.6)); if (t > s2.cid + 0.3 && t < s2.cid + 0.5) { ctx.fillStyle = '#fff'; ga(0.3); ctx.fillRect(0, 0, W, H); ga(1); }
      write('AMÓS 3:6', 540, 330, 60, sm(t, s2.amo - 0.1, s2.amo + 0.6, x => x), { color: GOLD });
      figure({ x: 820, y: GROUND, dir: -1, s: 2.4, c: GOLD, pose: { legs: IDLE.legs, arms: [[-1.2 + 0.2 * Math.sin(t * 5), -1.5], [-0.1, -0.1]] }, mood: 'smile' });
      if (t > s2.ass - 0.2) bubble(700, 1000, 520, 130, 'DEUS ASSUME\nTUDO', 52, prog(t, s2.ass - 0.2, s2.ass + 0.15), 790, 1110, GOLD);
      if (t > s2.con - 0.1) txt('SOB CONTROLE', 400, 1180, 80, { color: GOLD, scale: outBack(prog(t, s2.con - 0.1, s2.con + 0.3)), stroke: 12 });
    }
    function scene3(t) {
      const u = t - B[2];
      write('LADO NÃO', 540, 190, 84, sm(t, B[2] + 0.2, B[2] + 1.0, x => x), { color: RED, stroke: 10 });
      write('TIAGO 1:13', 540, 330, 60, sm(t, s3.tia - 0.1, s3.tia + 0.6, x => x), { color: CHALK });
      figure({ x: 250, y: GROUND, s: 2.4, c: RED, pose: { legs: IDLE.legs, arms: [[1.2, 1.6], [-0.1, -0.1]] }, mood: 'sad' });
      if (t > s3.ten - 0.2) { bubble(400, 700, 560, 130, 'NÃO TENTA\nNINGUÉM', 52, prog(t, s3.ten - 0.2, s3.ten + 0.15), 280, 900, RED); }
      const gk = sm(t, s3.gen - 0.1, s3.gen + 0.6, x => x); write('GÊNESIS 1:31', 700, 1000, 60, gk, { color: CHALK });
      const mk = outBack(prog(t, s3.mui - 0.1, s3.mui + 0.3)); txt('MUITO BOM', 700, 1150, 110, { color: GREEN, scale: mk, stroke: 12, rot: -0.04 });
      poly([[600, 1250], [650, 1300], [760, 1190]], sm(t, s3.mui + 0.2, s3.mui + 0.6), GREEN, 14, 301);
      for (let i = 0; i < 5; i++) sun(120 + i * 0.1, 1100, 0, 0);
    }
    function scene4(t) {
      const u = t - B[3];
      write('NO HEBRAICO', 540, 190, 70, sm(t, B[3] + 0.2, B[3] + 1.0, x => x), { color: GOLD });
      txt('RA', 540, 480, 260, { color: RED, scale: outBack(prog(t, s4.ra - 0.1, s4.ra + 0.4)), stroke: 18, rot: -0.03 });
      txt('= DESGRAÇA', 540, 680, 80, { color: CHALK, a: sm(t, s4.des - 0.1, s4.des + 0.3), stroke: 10 });
      txt('= CALAMIDADE', 540, 790, 80, { color: CHALK, a: sm(t, s4.cal - 0.1, s4.cal + 0.3), stroke: 10 });
      // balança paz x calamidade
      const bk = sm(t, s4.paz - 0.3, s4.paz + 0.6, x => x), tilt = 0.12 * Math.sin(t * 2);
      ctx.save(); ctx.translate(540, 1000); ctx.rotate(tilt); poly([[-300, 0], [300, 0]], bk, CHALK, 9, 311); ctx.restore(); poly([[540, 1000], [540, 1300]], bk, CHALK, 9, 312); poly([[440, 1300], [640, 1300]], bk, CHALK, 9, 313);
      txt('PAZ', 240 , 1000 + Math.sin(tilt) * -300 - 70, 70, { color: GREEN, a: sm(t, s4.paz, s4.paz + 0.3), stroke: 10 });
      txt('CALAMIDADE', 830, 1000 + Math.sin(tilt) * 300 - 70, 56, { color: RED, a: sm(t, s4.opo, s4.opo + 0.3), stroke: 10 });
      figure({ x: 130, y: GROUND + 40, dir: 1, s: 1.5, c: GOLD, a: sm(t, s4.tra, s4.tra + 0.4), pose: { legs: IDLE.legs, arms: [[-1.2, -1.5], [-0.1, -0.1]] } });
    }
    function scene5(t) {
      const u = t - B[4];
      write('O CONTEXTO', 540, 180, 70, sm(t, B[4] + 0.2, B[4] + 1.0, x => x), { color: GOLD });
      const ch = figure({ x: 260, y: GROUND, c: BLUE, s: 2.3, mood: 'smile', beard: true, pose: IDLE });
      poly([[ch.head[0] - 40, ch.head[1] - 40], [ch.head[0] - 46, ch.head[1] - 70], [ch.head[0] - 22, ch.head[1] - 52], [ch.head[0], ch.head[1] - 78], [ch.head[0] + 22, ch.head[1] - 52], [ch.head[0] + 46, ch.head[1] - 70], [ch.head[0] + 40, ch.head[1] - 40], [ch.head[0] - 40, ch.head[1] - 40]], sm(t, s5.cir - 0.1, s5.cir + 0.4), GOLD, 6, 321);
      txt('CIRO · PÉRSIA', 540, 330, 66, { color: BLUE, a: sm(t, s5.cir, s5.cir + 0.3), stroke: 10 });
      const dk = sm(t, s5.doi - 0.2, s5.doi + 0.5); sun(560, 700, 55, dk); moon(850, 700, 62, dk); txt('2 DEUSES?', 700, 900, 80, { color: CHALK, a: dk, stroke: 10 });
      const ok = sm(t, s5.out - 0.3, s5.out + 0.3); if (t > s5.out - 0.3) { cross(560, 700, 90, ok); cross(850, 700, 90, ok); }
      if (t > s5.sou - 0.2) bubble(700, 1100, 520, 130, 'SOU EU. SÓ EU.', 50, prog(t, s5.sou - 0.2, s5.sou + 0.15), 520, 1220, GOLD);
      sun(820, 1330, 30, prog(t, s5.sou, s5.sou + 0.4));
    }
    function scene6(t) {
      const u = t - B[5];
      poly([[540, 150], [540, 1540]], prog(u, 0.1, 0.7), CHALK, 8, 331); txt('x', 540, 860, 80, { color: CHALK, a: prog(u, 0.4, 0.8), w: 700 });
      write('PERMITE', 290, 240, 80, sm(t, s6.per - 0.2, s6.per + 0.5, x => x), { color: GOLD, stroke: 12 });
      const ck = sm(t, s6.jui - 0.3, s6.jui + 0.4); cloud(290, 520, 1.8, ck, GOLD); bolt(250, 590, 1.6, sm(t, s6.jui, s6.jui + 0.4)); txt('JUÍZO', 290, 800, 64, { color: GOLD, a: ck, stroke: 10 });
      figure({ x: 230, y: GROUND, s: 2.3, c: GOLD, mood: 'smile', pose: { legs: IDLE.legs, arms: [[1.2, 1.5], [-0.1, -0.1]] } });
      write('LIBERDADE', 810, 240, 62, sm(t, s6.lib - 0.2, s6.lib + 0.6, x => x), { color: RED, stroke: 12 });
      const pk = sm(t, s6.lib, s6.lib + 0.8); poly([[810, 1250], [810, 900]], pk, CHALK, 8, 332); poly([[810, 900], [700, 640]], prog(pk, 0.4, 1), GREEN, 8, 333); poly([[810, 900], [920, 640]], prog(pk, 0.4, 1), RED, 8, 334);
      txt('ESCOLHA', 810, 560, 56, { color: CHALK, a: sm(t, s6.esc - 0.1, s6.esc + 0.3), stroke: 10 });
      const wk = sm(t, s6.pec - 0.2, s6.esc + 0.2, x => x); figure({ x: lerp(810, 920, sm(t, s6.esc, s6.esc + 0.8)), y: lerp(GROUND, 1010, wk * 0 + sm(t, s6.esc, s6.esc + 0.8) * 0), s: 1.6, dir: 1, c: RED, a: 0.9, pose: wk > 0 && wk < 1 ? walkP(t, 8) : IDLE, mood: 'sad' });
    }
    function scene7(t) { sceneCTA(t, s7, B[6], 'SIM', 'NÃO', 'CRIOU', 'NÃO CRIOU'); }

    cue(0.2, 'wind', { dur: 5 }); cue(s1.luz, 'pop'); cue(s1.tre, 'pop'); cue(s1.paz, 'ding', { gain: 0.5 }); cue(s1.mal, 'impact', { gain: 0.8 }); cue(s1.aut, 'error', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.cid + 0.3, 'crack'); cue(s2.ass, 'pop'); cue(s2.con, 'reveal');
    cue(B[2], 'swoosh'); cue(s3.ten, 'pop'); cue(s3.mui, 'success', { gain: 0.6 });
    cue(B[3], 'swoosh'); cue(s4.ra, 'impact', { gain: 0.7 }); cue(s4.paz, 'ding', { gain: 0.5 }); cue(s4.opo, 'minus');
    cue(B[4], 'swoosh'); cue(s5.doi, 'pop'); cue(s5.out, 'error', { gain: 0.6 }); cue(s5.sou, 'reveal');
    cue(B[5], 'swoosh'); cue(s6.jui, 'crack', { gain: 0.5 }); cue(s6.lib, 'pop'); cue(s6.esc, 'pop');
    cue(B[6], 'swoosh'); cue(s7.a, 'pop'); cue(s7.b, 'pop'); cue(s7.cmt, 'sms'); cue(s7.mar, 'pop'); cue(s7.seg + 0.3, 'success');
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];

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
