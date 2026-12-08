/* debate em lousa de giz, @e_cosdafe */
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
    let shakeAmt = 0;

    const shakeAt = () => 0;
    const pop = (t, a, x, y, s, col, sz = 100, rot = -0.03) => { if (t > a - 0.05) txt(s, x, y, sz, { color: col, scale: outBack(prog(t, a - 0.05, a + 0.3)), stroke: 12, rot }); };
    const ground = () => poly([[60, 1305], [1020, 1305]], 1, CHALK, 5, 299, 0.5);
    const heart = (x, y, k, col = GOLD, sc = 1) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * sc, k * sc); poly([[0, 70], [-90, -10], [-60, -75], [0, -30], [60, -75], [90, -10], [0, 70]], 1, col, 10, 330); ctx.restore(); };
    const pants = (x, y, k, col = CHALK, s = 1) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); poly([[-60, -110], [60, -110], [66, 130], [12, 130], [0, -10], [-12, 130], [-66, 130], [-60, -110]], k, col, 9, 401); poly([[-60, -85], [60, -85]], prog(k, 0.5, 1), col, 6, 402); ctx.restore(); };
    const lying = (x, y, s, c, a = 1, mood = 'smile') => { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); figure({ x: 0, y: 0, s, c, a, mood, pose: { legs: [[0.05, 0.05], [-0.05, -0.05]], arms: [[0.2, 0.1], [-0.2, -0.1]] } }); ctx.restore(); };
    function cta2(t, s) {
      const ck = sm(t, s.cmt - 0.1, s.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s.ver - 0.1, s.ver + 0.3) }); }
      if (t > s.mar - 0.1) { const mk3 = sm(t, s.mar - 0.1, s.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1220, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, s.seg - 0.3, s.seg + 0.1, outBack), press = t > s.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1420); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1423, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1540, 46, { color: CHALK, a: sm(t, s.seg + 0.8, s.seg + 1.2) });
    }
    const woman = (x, y, s, o = {}) => figure(Object.assign({ x, y, s, c: PINK, skirt: true, bun: true, pose: IDLE }, o));
    const man = (x, y, s, o = {}) => figure(Object.assign({ x, y, s, c: BLUE, pose: IDLE }, o));
    const raise = (t, f = 6) => ({ legs: IDLE.legs, arms: [[1.9 + 0.25 * Math.sin(t * f), 2.6], [-0.12, -0.1]] });
    const point = { legs: IDLE.legs, arms: [[1.45, 1.55], [-0.12, -0.1]] };
    const kk = (t, a, d = 0.6) => sm(t, a - 0.1, a + d, x => x);
    const lab = (t, a, s, x, y, size, col = CHALK) => { if (t > a - 0.1) txt(s, x, y, size, { color: col, a: sm(t, a - 0.1, a + 0.3), stroke: 10 }); };
    const cross = (x, y, r, k, col = RED) => { if (k <= 0) return; poly([[x - r, y - r], [x + r, y + r]], prog(k, 0, 0.6), col, 14, 610); poly([[x + r, y - r], [x - r, y + r]], prog(k, 0.4, 1), col, 14, 611); };
    function scroll(x, y, w, h, k, title, col = GOLD) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = outBack(k); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(14,30,22,0.92)'; rr(-w / 2, -h / 2, w, h, 18); ctx.fill(); poly(box(-w / 2, -h / 2, w, h), 1, col, 7, 620); poly(circ(-w / 2, -h / 2, 18, 14), 1, col, 6, 621); poly(circ(w / 2, h / 2, 18, 14), 1, col, 6, 622); const L = title.split('\n'); L.forEach((l, i) => txt(l, 0, (i - (L.length - 1) / 2) * 60, 50, { color: col })); ctx.restore(); }
    function sword(x, y, ang, k, s = 1, col = CHALK) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); poly([[-14, 0], [-14, -190], [0, -230], [14, -190], [14, 0], [-14, 0]], k, col, 7, 650); poly([[-55, 0], [55, 0]], prog(k, 0.5, 1), GOLD, 11, 651); poly([[0, 0], [0, 62]], prog(k, 0.6, 1), GOLD, 11, 652); poly(circ(0, 74, 11, 10), prog(k, 0.8, 1), GOLD, 7, 653); ctx.restore(); }
    function house(x, y, k) { if (k <= 0) return; poly(box(x, y - 280, 300, 280), k, CHALK, 8, 660); poly([[x - 25, y - 280], [x + 150, y - 410], [x + 325, y - 280]], k, CHALK, 8, 661); poly(box(x + 40, y - 150, 80, 150), k, GOLD, 7, 662); poly(box(x + 180, y - 200, 80, 70), k, GOLD, 6, 663); }
    const moon = (x, y, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = CHALK; ctx.beginPath(); ctx.arc(x, y, 55, 0, TAU); ctx.fill(); ctx.fillStyle = BOARD; ctx.beginPath(); ctx.arc(x + 28, y - 14, 50, 0, TAU); ctx.fill(); ctx.restore(); };
    const sun = (x, y, k) => { if (k <= 0) return; poly(circ(x, y, 55, 20), k, GOLD, 9, 670); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; poly([[x + Math.cos(a) * 75, y + Math.sin(a) * 75], [x + Math.cos(a) * 112, y + Math.sin(a) * 112]], prog(k, 0.5, 1), GOLD, 7, 671 + i); } };
    const s1 = { arm: wt('c1', 'armado'), com: wt('c1', 'comprar'), gua: wt('c1', 'guardar'), dis: wt('c1', 'discorda') };
    const s2 = { sim: wt('c2', 'sim'), luc: wt('c2', 'lucas'), ven: wt('c2', 'venda'), avi: wt('c2', 'avisou'), pre: wt('c2', 'preparar'), fe: wt('c2', 'falta') };
    const s3 = { exo: wt('c3', 'exodo'), lad: wt('c3', 'ladrao'), noi: wt('c3', 'noite'), san: wt('c3', 'sangue'), fam: wt('c3', 'familia') };
    const s4 = { nao: wt('c4', 'nao'), mat: wt('c4', 'mateus'), ped: wt('c4', 'pedro'), gua: wt('c4', 'guardar'), mor: wt('c4', 'morrera') };
    const s5 = { face: wt('c5', 'face'), out: wt('c5', 'outra'), dis: wt('c5', 'discipulos'), exe: wt('c5', 'exercito') };
    const s6 = { det: wt('c6', 'detalhe'), duas: wt('c6', 'duas'), bas: wt('c6', 'basta'), onze: wt('c6', 'onze'), suf: wt('c6', 'suficiente'), che: wt('c6', 'chega'), exo: wt('c6', 'exodo'), sol: wt('c6', 'sol'), cul: wt('c6', 'culpa') };
    const s7 = { a1: wt('c7', 'pode'), a2: wt('c7', 'nao'), cmt: wt('c7', 'comenta'), ver: wt('c7', 'versiculo'), mar: wt('c7', 'marca'), seg: wt('c7', 'segue') };
    const jesus = (x, y, s, o = {}) => man(x, y, s, Object.assign({ c: CHALK, beard: true }, o));
    function scene1(t) {
      ground(); txt('CRISTÃO PODE', 540, 200, 106, { color: CHALK, stroke: 12 }); txt('ANDAR ARMADO?', 540, 325, 106, { color: RED, stroke: 14, scale: 1 + 0.02 * Math.sin(t * 5) });
      const a = man(240, 1300, 2.1, { mood: 'shock', pose: raise(t, 3) }); man(840, 1300, 2.1, { dir: -1, c: GOLD, mood: 'shock', pose: point });
      sword(540, 975, Math.sin(t * 2) * 0.08, 1, 1.2);
      lab(t, s1.com, '"COMPRE ESPADA"', 540, 500, 70, GOLD); lab(t, s1.gua, '"GUARDE A ESPADA"', 540, 600, 70, RED);
      lab(t, s1.dis, 'A MESMA BÍBLIA', 540, 1430, 60);
    }
    function scene2(t) {
      txt('LADO SIM', 540, 190, 110, { color: GOLD, scale: outBack(prog(t, B[1] + 0.1, B[1] + 0.5)), stroke: 12 });
      lab(t, s2.luc, 'LUCAS 22:36', 540, 330, 76, GOLD); lab(t, s2.ven, '"VENDA A CAPA', 540, 450, 62); lab(t, s2.ven, 'E COMPRE UMA"', 540, 530, 62);
      ground(); const j = jesus(230, 1300, 2.0, { pose: point }); man(680, 1300, 1.8, { dir: -1 }); const g = man(890, 1300, 1.8, { dir: -1, c: GOLD, pose: { legs: IDLE.legs, arms: [[1.5, 1.7], [-0.12, -0.1]] } });
      sword(g.hands[0][0], g.hands[0][1], -0.15, kk(t, s2.ven + 0.4, 0.7), 0.7);
      lab(t, s2.avi, 'VÊM DIAS PERIGOSOS', 540, 670, 60, RED); lab(t, s2.fe, 'PREPARO NÃO É FALTA DE FÉ', 540, 1430, 54, GOLD);
    }
    function scene3(t) {
      txt('LADO SIM', 540, 190, 110, { color: GOLD, stroke: 12 });
      lab(t, s3.exo, 'ÊXODO 22:2', 540, 330, 76, GOLD);
      moon(880, 790, kk(t, s3.noi, 0.5)); ground(); house(90, 1300, 1);
      const w = sm(t, s3.lad - 0.4, s3.noi + 0.4); man(lerp(960, 640, w), 1300, 1.8, { dir: -1, c: RED, pose: w > 0 && w < 1 ? walkP(t) : IDLE, fall: sm(t, s3.san - 0.4, s3.san + 0.2, x => x) });
      man(480, 1300, 1.8, { pose: t > s3.lad ? point : IDLE }); woman(240, 1300, 1.0, { mood: 'shock' });
      lab(t, s3.lad, 'LADRÃO ARROMBA DE NOITE', 540, 460, 52); lab(t, s3.san, 'SEM CULPA DE SANGUE', 540, 680, 64); lab(t, s3.fam, 'PROTEGER A FAMÍLIA', 540, 1430, 60, GOLD);
    }
    function scene4(t) {
      txt('LADO NÃO', 540, 190, 110, { color: RED, scale: outBack(prog(t, B[3] + 0.1, B[3] + 0.5)), stroke: 12 });
      lab(t, s4.mat, 'MATEUS 26:52', 540, 330, 76, GOLD);
      ground(); const down = sm(t, s4.gua, s4.gua + 0.8);
      const p = man(300, 1300, 2.0, { mood: down > 0.5 ? 'sad' : 'shock', pose: down > 0.5 ? IDLE : { legs: IDLE.legs, arms: [[2.2, 2.4], [-0.1, -0.1]] } });
      const j = jesus(800, 1300, 2.1, { dir: -1, pose: t > s4.gua - 0.3 ? { legs: IDLE.legs, arms: [[1.6, 2.2], [-0.12, -0.1]] } : IDLE });
      sword(p.hands[0][0], p.hands[0][1], lerp(0.7, 3.0, down), 1, 0.8);
      lab(t, s4.ped, 'PEDRO', 300, 700, 56, BLUE);
      if (t > s4.gua - 0.1) bubble(690, 600, 500, 170, 'GUARDE!', 74, prog(t, s4.gua - 0.1, s4.gua + 0.3), j.head[0] - 20, j.head[1] - 60, RED);
      lab(t, s4.mor, '"À ESPADA MORRERÁ"', 540, 1430, 66, RED);
    }
    function scene5(t) {
      txt('LADO NÃO', 540, 190, 110, { color: RED, stroke: 12 });
      lab(t, s5.face, 'MATEUS 5:39', 540, 330, 76, GOLD); lab(t, s5.out, '"OFEREÇA A OUTRA"', 540, 450, 70);
      ground(); const hit = t > s5.face - 0.4 && t < s5.face + 0.4;
      man(330, 1300, 1.9, { c: RED, pose: hit ? point : IDLE }); man(620, 1300, 1.9, { dir: -1, c: GOLD, mood: 'smile', lean: hit ? -0.15 : 0 });
      dust(560, 940, s5.face - 0.1, t, 12);
      if (t > s5.dis - 0.1) { const k = kk(t, s5.dis, 0.5); for (let i = 0; i < 3; i++) man(780 + i * 85, 1300, 1.1, { dir: -1, a: k, mood: 'smile' }); }
      lab(t, s5.dis, 'PERSEGUIDOS,', 540, 620, 62); lab(t, s5.exe, 'SEM FORMAR EXÉRCITO', 540, 710, 62, GOLD);
    }
    function scene6(t) {
      txt('O DETALHE', 540, 190, 100, { color: GOLD, stroke: 12 });
      if (t < s6.exo - 0.1) {
        lab(t, s6.det, 'LUCAS 22:38', 540, 300, 56);
        sword(420, 640, -0.4, kk(t, s6.duas, 0.5), 1.1); sword(660, 640, 0.4, kk(t, s6.duas + 0.2, 0.5), 1.1);
        if (t > s6.bas - 0.1) pop(t, s6.bas, 540, 790, '"BASTA!"', RED, 100, -0.03);
        ground(); for (let i = 0; i < 11; i++) man(110 + i * 86, 1300, 1.0, { c: i % 2 ? BLUE : GOLD, a: kk(t, s6.onze - 0.8 + i * 0.07, 0.3), mood: t > s6.che ? 'shock' : '' });
        lab(t, s6.onze, '2 ESPADAS, 11 HOMENS', 540, 940, 62); lab(t, s6.suf, 'JÁ É SUFICIENTE?', 540, 1430, 60, GOLD);
        if (t > s6.che - 0.1) lab(t, s6.che, 'OU: CHEGA DESSA CONVERSA?', 540, 1530, 50, RED);
      } else {
        lab(t, s6.exo, 'ÊXODO 22:3', 540, 340, 76, GOLD); sun(540, 600, kk(t, s6.sol, 0.7)); ground(); house(90, 1300, 1); man(560, 1300, 1.8, { pose: IDLE, mood: 'sad' }); man(850, 1300, 1.8, { dir: -1, c: RED, mood: 'shock' });
        lab(t, s6.sol, 'COM O SOL JÁ NASCIDO,', 540, 800, 58); lab(t, s6.cul, 'MATAR ERA CULPA', 540, 1430, 70, RED);
      }
    }
    function scene7(t) {
      txt('E VOCÊ?', 540, 190, 130, { color: GOLD, scale: outBack(prog(t, B[6] + 0.15, B[6] + 0.6)), stroke: 14 });
      const jk = prog(t, s7.a1 - 0.3, s7.a1 + 0.1), dk = prog(t, s7.a2 - 0.3, s7.a2 + 0.1);
      txt('PODE', 540, 400, 120, { color: GOLD, scale: outBack(jk), stroke: 14 }); txt('ou', 540, 505, 52, { color: CHALK, w: 700, a: jk }); txt('NÃO PODE?', 540, 620, 120, { color: RED, scale: outBack(dk), stroke: 14 });
      cta2(t, s7);
    }
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    cue(0.2, 'wind', { dur: 4 }); cue(s1.arm, 'impact', { gain: 0.6 }); cue(s1.com, 'pop'); cue(s1.gua, 'pop');
    cue(B[1], 'swoosh'); cue(s2.luc, 'pop'); cue(s2.ven, 'tap'); cue(s2.avi, 'impact', { gain: 0.5 }); cue(s2.fe, 'ding');
    cue(B[2], 'swoosh'); cue(s3.exo, 'pop'); cue(s3.lad, 'tap'); cue(s3.san, 'impact', { gain: 0.5 }); cue(s3.fam, 'ding');
    cue(B[3], 'swoosh'); cue(s4.mat, 'pop'); cue(s4.gua, 'minus'); cue(s4.mor, 'impact', { gain: 0.6 });
    cue(B[4], 'swoosh'); cue(s5.face, 'tap'); cue(s5.out, 'pop'); cue(s5.exe, 'ding');
    cue(B[5], 'swoosh'); cue(s6.duas, 'pop'); cue(s6.bas, 'impact', { gain: 0.6 }); cue(s6.exo, 'swoosh'); cue(s6.cul, 'ding');
    cue(B[6], 'swoosh'); cue(s7.a1, 'pop'); cue(s7.a2, 'pop'); cue(s7.cmt, 'sms'); cue(s7.mar, 'pop'); cue(s7.seg + 0.3, 'success');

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
      const sh = shakeAt(t, i); if (sh > 0.1) ctx.translate((hash(Math.floor(t * 40)) - 0.5) * sh, (hash(Math.floor(t * 40) + 9) - 0.5) * sh);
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
