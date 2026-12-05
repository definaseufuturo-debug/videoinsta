/*
 * A BÍBLIA QUE NINGUÉM PREGA: DEUS SE ARREPENDEU? (Gn 6:6) (LOUSA DE GIZ, @e_cosdafe). Cenas = clips c1..c7.
 * Motor reaproveitado de pipeline/exemplos/lousa-giz.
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
      if (o.noface) {} else if (o.dead || (o.fall && o.fall > 0.5)) { for (const ex of [hx + hr * 0.3, hx + hr * 0.7]) { ctx.beginPath(); ctx.moveTo(ex - 4, hy - 7); ctx.lineTo(ex + 4, hy + 1); ctx.moveTo(ex + 4, hy - 7); ctx.lineTo(ex - 4, hy + 1); ctx.stroke(); } }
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

    // ---------------- objetos comuns ----------------
    const lin = (t, a, b) => sm(t, a, b, x => x);
    const pop = (t, a, d = 0.35) => outBack(prog(t, a - 0.1, a + d));
    const wr = (s, y, size, t, a, col = CHALK, x = 540, d = 0.8) => write(s, x, y, size, lin(t, a - 0.1, a + d), { color: col, stroke: 10 });
    const big = (s, x, y, size, t, a, col = CHALK, rot = 0) => { if (t > a - 0.1) txt(s, x, y, size, { color: col, scale: pop(t, a), stroke: 12, rot }); };
    const arms = a => ({ legs: IDLE.legs, arms: a });
    function card(x, y, w, h, col, k) { if (k <= 0) return; ctx.save(); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.globalAlpha = clamp(k); rr(x - w / 2, y - h / 2, w, h, 30); ctx.fill(); ctx.restore(); poly(box(x - w / 2, y - h / 2, w, h), k, col, 6, 200 + Math.round(y)); }
    function verse(ref, lines, y, col, t, a, size = 52) { const k = lin(t, a - 0.15, a + 0.45), h = 130 + lines.length * size * 1.25; card(540, y + h / 2, 880, h, col, k); txt(ref, 540, y + 58, 46, { color: col, a: k }); lines.forEach((l, i) => write(l, 540, y + 135 + i * size * 1.25, size, lin(t, a + 0.2 + i * 0.4, a + 0.8 + i * 0.4), { color: CHALK, w: 700 })); }
    function ctaScene(t, c, B0, A, lc, B1) {
      big('E VOCÊ?', 540, 210, 140, t, B0 + 0.2, GOLD);
      big(lc, lc.length > 4 ? 265 : 280, 470, lc.length > 4 ? 78 : 130, t, c.a, GOLD); txt('ou', 540, 470, 56, { color: CHALK, w: 700, a: prog(t, c.a, c.a + 0.3) }); big(B1, B1.length > 4 ? 815 : 800, 470, B1.length > 4 ? 78 : 130, t, c.b, RED);
      const ck = sm(t, c.cmt - 0.1, c.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 710); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-320, -90, 640, 180, 50); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 680, 70, { a: ck }); txt('+ O VERSÍCULO', 540, 755, 46, { color: GOLD, a: lin(t, c.ver - 0.1, c.ver + 0.3) }); }
      if (t > c.mar - 0.1) { big('MARQUE QUEM', 540, 890, 74, t, c.mar, CHALK); big('VAI DISCORDAR', 540, 975, 74, t, c.mar, RED); }
      figure({ x: 210, y: GROUND, s: 1.25, c: PINK, skirt: true, bun: true, mood: 'smile', pose: arms([[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]]) }); figure({ x: 870, y: GROUND, s: 1.25, dir: -1, c: BLUE, mood: 'smile', pose: arms([[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]]) });
      const bk = sm(t, c.seg - 0.3, c.seg + 0.1, outBack), press = t > c.seg + 0.5;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1430); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-300, -52, 600, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1433, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1550, 46, { color: CHALK, a: lin(t, c.deb - 0.1, c.deb + 0.4) });
    }
    const ctaA = (cid, a, b) => ({ a: wt(cid, a), b: wt(cid, b), cmt: wt(cid, 'comenta'), ver: wt(cid, 'versiculo'), mar: wt(cid, 'marca'), seg: wt(cid, 'segue'), deb: wt(cid, 'debate') });
    const ctaCues = (c, B0) => { cue(B0, 'swoosh'); cue(c.a, 'pop'); cue(c.b, 'pop'); cue(c.cmt, 'sms'); cue(c.mar, 'pop'); cue(c.seg + 0.5, 'success'); };
    function table2(k) { poly([[270, 1215], [810, 1215]], k, CHALK, 9, 560); poly([[300, 1215], [300, GROUND]], k, CHALK, 7, 561); poly([[780, 1215], [780, GROUND]], k, CHALK, 7, 562); }
    function jesus(o) { return figure(Object.assign({ c: GOLD, noface: true, beard: true, skirt: true }, o)); }

    const BROWN = '#d9a45b';
    const point = (s) => [[1.55 + 0.08 * s, 1.62 + 0.1 * s], [-0.15, -0.1]];
    const s1 = { deu: wt('c1', 'deus'), fei: wt('c1', 'feito'), bib: wt('c1', 'biblia'), hom: wt('c1', 'homem'), err: wt('c1', 'erra') };
    const s2 = { gen: wt('c2', 'genesis'), mal: wt('c2', 'maldade'), ter: wt('c2', 'terra'), arr: wt('c2', 'arrependeu'), pes: wt('c2', 'pesou'), cor: wt('c2', 'coracao', 1) };
    const s3 = { num: wt('c3', 'numeros'), con: wt('c3', 'contrario'), deu: wt('c3', 'deus'), min: wt('c3', 'minta'), arr: wt('c3', 'arrependa') };
    const s4 = { vez: wt('c4', 'vez'), sau: wt('c4', 'saul'), rei: wt('c4', 'rei'), nin: wt('c4', 'ninive'), mud: wt('c4', 'mudou'), vol: wt('c4', 'voltou') };
    const s5 = { det: wt('c5', 'detalhe'), nah: wt('c5', 'naham'), lam: wt('c5', 'lamentar'), mud: wt('c5', 'mudar'), con: wt('c5', 'consolar'), noe: wt('c5', 'noe') };
    const s6 = { pes: wt('c6', 'pesou'), raiz: wt('c6', 'raiz'), par: wt('c6', 'parto'), gen: wt('c6', 'genesis'), ind: wt('c6', 'indiferente'), sof: wt('c6', 'sofre') };
    const s7 = ctaA('c7', 'sim', 'nao');
    const up = s => [[2.3 + 0.15 * s, 2.7 + 0.1 * s], [-2.3 - 0.15 * s, -2.7]];
    function cloud(x, y, k, col = GOLD) { const p = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = 1 + 0.16 * Math.abs(Math.sin(a * 5)); p.push([x + Math.cos(a) * 230 * r, y + Math.sin(a) * 90 * r]); } poly(p, k, col, 7, 900); }
    function rays(x, y, t, k) { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.28; poly([[x + Math.sin(a) * 250, y + Math.cos(a) * 110], [x + Math.sin(a) * (370 + 14 * Math.sin(t * 3 + i)), y + Math.cos(a) * (230 + 14 * Math.sin(t * 3 + i))]], k, GOLD, 5, 910 + i, 0.6); } }
    function heart(x, y, r, k, col, fill = 0.2) { if (k <= 0) return; const p = []; for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU; p.push([x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); } ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = fill * k; ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.fill(); ctx.restore(); poly(p, k, col, 9, 920); }
    function crown(x, y, ang, k = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); poly([[-55, 0], [-65, -75], [-28, -35], [0, -90], [28, -35], [65, -75], [55, 0], [-55, 0]], k, GOLD, 8, 930); ctx.restore(); }
    function ark(x, y, k) { poly([[x - 190, y - 100], [x + 190, y - 100], [x + 130, y], [x - 130, y], [x - 190, y - 100]], k, BROWN, 10, 940); poly(box(x - 100, y - 190, 200, 90), k, BROWN, 8, 941); poly([[x - 120, y - 190], [x, y - 245], [x + 120, y - 190]], k, BROWN, 8, 942); poly([[x - 160, y - 60], [x + 160, y - 60]], k, BROWN, 4, 943); }
    function scene1(t) {
      big('DEUS SE', 540, 190, 150, t, -1, GOLD); big('ARREPENDEU?', 540, 350, 132, t, -1, RED);
      big('DE TER FEITO VOCÊ?', 540, 490, 74, t, -1, CHALK);
      cloud(540, 700, lin(t, 0.1, 0.8)); rays(540, 700, t, lin(t, 0.5, 1.2)); txt('DEUS', 540, 702, 76, { color: GOLD, a: lin(t, 0.3, 0.7) });
      const sh = t > s1.err - 0.2;
      figure({ x: 270, y: GROUND, s: 2.1, c: BLUE, beard: true, mood: 'shock', pose: arms(sh ? up(Math.sin(t * 8)) : [[2.4 + 0.15 * Math.sin(t * 7), 2.9], [-0.1, -0.1]]) });
      figure({ x: 810, y: GROUND, s: 2.1, dir: -1, c: PINK, skirt: true, bun: true, mood: sh ? 'shock' : 'sad', pose: arms(sh ? up(Math.sin(t * 8 + 1)) : [[1.2, 2.6], [-0.1, -0.1]]) });
      big('?', 540, 1030 + 14 * Math.sin(t * 8), 150, t, s1.bib, GOLD);
      big('DEUS ERRA?', 540, 1460, 90, t, s1.err, GOLD);
    }
    function scene2(t) {
      const b = B[1]; verse('GÊNESIS 6:6', ['"Arrependeu-se o Senhor', 'de haver feito o homem', 'sobre a terra..."'], 150, GOLD, t, s2.gen, 54);
      const cols = [BLUE, PINK, GREEN, BROWN, BLUE, PINK];
      [100, 270, 440, 640, 810, 980].forEach((x, i) => { const a = s2.mal - 0.2 + i * 0.22; if (t < a) return; const d = i % 2 ? -1 : 1; figure({ x: x + d * 22 * Math.sin(t * 6 + i), y: GROUND, s: 1.25, dir: d, c: cols[i], lean: 0.18 * Math.max(0, Math.sin(t * 6 + i)), skirt: i === 1 || i === 5, pose: arms([[1.6 + 0.5 * Math.sin(t * 12 + i), 1.8], [0.9, 2.2]]) }); if (Math.sin(t * 6 + i) > 0.8) dust(x + d * 80, GROUND - 220, Math.floor(t * 2) / 2, t, 6, '255,107,94'); });
      const k = lin(t, s2.pes - 0.3, s2.cor); 
      if (t < s2.arr - 0.3) big('MALDADE SE MULTIPLICOU', 540, 790, 64, t, s2.mal, RED);
      else if (t < s2.pes - 0.35) big('ARREPENDEU-SE', 540, 790, 96, t, s2.arr, GOLD, -0.03);
      else { heart(540, 780, 150 * (1 + 0.04 * Math.sin(t * 7)), k, RED); poly([[540, 690], [505, 760], [570, 800], [525, 870], [540, 925]], lin(t, s2.cor, s2.cor + 0.5), CHALK, 9, 950); }
      big('PESOU NO CORAÇÃO', 540, 1460, 72, t, s2.cor, RED);
    }
    function scene3(t) {
      const b = B[2]; big('MAS ESPERA...', 540, 180, 100, t, b + 0.15, RED);
      verse('NÚMEROS 23:19', ['"Deus não é homem,', 'para que minta; nem filho', 'de homem, para que', 'se arrependa."'], 290, RED, t, s3.num, 54);
      const clash = sm(t, s3.con - 0.2, s3.con + 0.5);
      card(270, 850, 420, 190, GOLD, lin(t, b + 0.3, b + 0.8)); txt('GN 6:6', 270, 815, 52, { color: GOLD, a: lin(t, b + 0.4, b + 0.9) }); txt('ARREPENDEU', 270, 890, 48, { a: lin(t, b + 0.5, b + 1) });
      card(810, 850, 420, 190, RED, clash); txt('NM 23:19', 810, 815, 52, { color: RED, a: clash }); txt('NÃO SE ARREPENDE', 810, 890, 38, { a: clash });
      big('≠', 540, 1060, 170, t, s3.con + 0.3, CHALK);
      figure({ x: 200, y: GROUND, s: 1.6, c: GOLD, mood: 'shock', pose: arms([[2.1 + 0.2 * Math.sin(t * 7), 2.5], [-0.1, -0.1]]) });
      figure({ x: 880, y: GROUND, s: 1.6, dir: -1, c: RED, beard: true, skirt: true, pose: arms(point(Math.sin(t * 7))) });
      big('CONTRADIÇÃO?', 540, 1460, 86, t, s3.arr, GOLD);
    }
    function scene4(t) {
      const b = B[3];
      if (t < s4.nin - 0.45) {
        big('NÃO É SÓ UMA VEZ', 540, 190, 84, t, b + 0.15, GOLD);
        verse('1 SAMUEL 15:11', ['"Arrependo-me de haver', 'posto a Saul como rei."'], 300, GOLD, t, s4.sau, 56);
        const fall = sm(t, s4.rei - 0.1, s4.rei + 0.5, x => x * x);
        const f = figure({ x: 540, y: GROUND, s: 2.4, c: BLUE, beard: true, skirt: true, mood: fall > 0.3 ? 'sad' : 'smile', lean: 0.15 * fall, pose: arms(fall > 0.5 ? [[0.3, 0.2], [-0.3, -0.2]] : [[0.9, 2.0], [-0.9, -2.0]]) });
        crown(lerp(f.head[0], 830, fall), lerp(f.head[1] - 55, GROUND - 5, fall), 2.6 * fall, lin(t, b + 0.3, b + 0.9)); dust(830, GROUND - 10, s4.rei + 0.5, t, 12, '255,211,107');
        big('REI REJEITADO', 540, 1460, 84, t, s4.rei + 0.3, RED);
      } else {
        verse('JONAS 3:10', ['"E Deus se arrependeu', 'do mal que tinha dito', 'que lhes faria."'], 150, GOLD, t, s4.nin, 54);
        const k = lin(t, s4.nin - 0.35, s4.nin + 0.4);
        [[90, 330], [300, 420], [590, 360], [800, 450]].forEach(([x, h], i) => { poly(box(x, GROUND - h, 180, h), k, CHALK, 5, 960 + i, 0.55); for (let j = 0; j < 4; j++) poly([[x + j * 50, GROUND - h], [x + j * 50, GROUND - h - 28], [x + j * 50 + 26, GROUND - h - 28], [x + j * 50 + 26, GROUND - h]], k, CHALK, 4, 970 + i * 5 + j, 0.55); });
        const kn = sm(t, s4.mud - 0.2, s4.mud + 0.3);
        [200, 430, 660, 890].forEach((x, i) => figure({ x, y: GROUND + 30 * kn, s: 1.35, c: [BLUE, PINK, GREEN, BROWN][i], skirt: i % 2 === 1, mood: t > s4.vol ? 'smile' : 'sad', lean: 0.2 * kn, pose: kn > 0.5 ? { legs: [[1.4, -1.5], [0.2, -1.7]], arms: [[1.9, 2.9], [1.7, 2.7]] } : IDLE }));
        const gone = sm(t, s4.vol - 0.1, s4.vol + 0.6);
        for (let i = 0; i < 4; i++) { const x = 270 + i * 180, y = 640 + 20 * Math.sin(t * 9 + i) - 40 * gone; poly([[x, y + 60], [x - 40, y + 10], [x - 8, y - 60], [x + 6, y - 15], [x + 35, y - 35], [x + 40, y + 20], [x, y + 60]], lin(t, s4.nin, s4.nin + 0.5) * (1 - gone), RED, 8, 980 + i, 1 - gone); }
        big('DEUS VOLTOU ATRÁS', 540, 1460, 74, t, s4.vol, GOLD);
      }
    }
    function scene5(t) {
      const b = B[4]; wr('O DETALHE DA PALAVRA', 180, 66, t, b + 0.15, GOLD);
      card(540, 390, 800, 240, GOLD, lin(t, s5.nah - 0.4, s5.nah + 0.2)); big('NAHAM', 540, 365, 130, t, s5.nah, GOLD); txt('hebraico', 540, 465, 44, { w: 700, a: lin(t, s5.nah, s5.nah + 0.4) });
      big('LAMENTAR', 540, 620, 84, t, s5.lam, BLUE); big('MUDAR DE ATITUDE', 540, 730, 70, t, s5.mud, PINK); big('CONSOLAR', 540, 840, 84, t, s5.con, GREEN);
      ark(720, GROUND, lin(t, s5.con + 0.2, s5.noe + 0.1));
      figure({ x: 260, y: GROUND, s: 1.8, c: BROWN, beard: true, skirt: true, mood: 'smile', pose: arms([[1.8 + 0.25 * Math.sin(t * 6), 2.1], [-0.1, -0.1]]) });
      if (t > s5.noe - 0.1) { txt('GÊNESIS 5:29', 540, 1400, 46, { color: GOLD, stroke: 8, a: lin(t, s5.noe, s5.noe + 0.3) }); big('NOÉ: "NOS CONSOLARÁ"', 540, 1490, 62, t, s5.noe, CHALK); }
    }
    function scene6(t) {
      const b = B[5]; wr('"PESOU-LHE NO CORAÇÃO"', 180, 62, t, b + 0.15, GOLD);
      const beat = 1 + 0.05 * Math.pow(Math.max(0, Math.sin(t * 6)), 4);
      heart(540, 520, 230 * beat, lin(t, b + 0.2, b + 1.1), RED, 0.25);
      big('DOR', 540, 490, 120, t, s6.raiz, CHALK);
      if (t < s6.ind - 0.4) {
        if (t > s6.par - 0.4) { verse('GÊNESIS 3:16', ['"Com dor darás', 'à luz filhos."'], 790, GOLD, t, s6.par - 0.1, 48); }
        figure({ x: 130, y: GROUND, s: 1.5, c: PINK, skirt: true, bun: true, mood: 'sad', lean: 0.2, pose: arms([[0.7, 2.0], [0.5, 1.8]]) });
        figure({ x: 950, y: GROUND, s: 1.5, dir: -1, c: BLUE, beard: true, mood: 'sad' });
        big('MESMA RAIZ', 540, 1460, 90, t, s6.raiz, GOLD);
      } else {
        cloud(540, 900, lin(t, s6.ind - 0.4, s6.ind + 0.2));
        for (let i = 0; i < 10; i++) { const u = (t * 0.9 + hash(i)) % 1; ctx.fillStyle = BLUE; ctx.globalAlpha = 0.8 * lin(t, s6.ind, s6.ind + 0.4); ctx.beginPath(); ctx.ellipse(340 + i * 45, 990 + u * 300, 7, 15, 0, 0, TAU); ctx.fill(); } ga(1);
        figure({ x: 200, y: GROUND, s: 1.4, c: BLUE, beard: true, mood: 'sad' }); figure({ x: 880, y: GROUND, s: 1.4, dir: -1, c: PINK, skirt: true, bun: true, mood: 'shock' });
        big('UM DEUS QUE SOFRE', 540, 1460, 76, t, s6.sof - 0.2, GOLD);
      }
    }
    function scene7(t) { ctaScene(t, s7, B[6], 0, 'SIM', 'NÃO'); }
    const shake = t => (t > s4.rei + 0.45 && t < s4.rei + 0.7 ? 14 : 0);
    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.bib, 'pop'); cue(s1.err, 'crack', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.gen, 'reveal'); cue(s2.mal, 'pop'); cue(s2.arr, 'impact', { gain: 0.5 }); cue(s2.cor, 'crack', { gain: 0.6 });
    cue(B[2], 'swoosh'); cue(s3.num, 'reveal'); cue(s3.con + 0.3, 'impact', { gain: 0.7 }); cue(s3.arr, 'pop');
    cue(B[3], 'swoosh'); cue(s4.sau, 'pop'); cue(s4.rei + 0.45, 'impact', { gain: 0.7 }); cue(s4.nin, 'reveal'); cue(s4.vol, 'ding', { gain: 0.6 });
    cue(B[4], 'swoosh'); cue(s5.nah, 'impact', { gain: 0.6 }); cue(s5.lam, 'pop'); cue(s5.mud, 'pop'); cue(s5.con, 'pop'); cue(s5.noe, 'ding', { gain: 0.6 });
    cue(B[5], 'swoosh'); cue(s6.raiz, 'impact', { gain: 0.6 }); cue(s6.par, 'reveal'); cue(s6.sof, 'ding', { gain: 0.5 });
    ctaCues(s7, B[6]);
    const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    let _u = 0;
    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }

    const sceneFns = SCENES;
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      shakeAmt = 0; ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
      const pre = shake(t);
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
