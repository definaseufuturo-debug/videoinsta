/*
 * DEBATE DA FÉ: O INFERNO É ETERNO? (LOUSA DE GIZ, @e_cosdafe). Cenas = clips c1..c7.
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
    const s1 = { inf: wt('c1', 'inferno'), sem: wt('c1', 'sempre'), cri: wt('c1', 'cristaos'), mes: wt('c1', 'mesma'), dif: wt('c1', 'diferentes') };
    const s2 = { lad: wt('c2', 'lado'), mat: wt('c2', 'mateus'), tor: wt('c2', 'tormento'), jus: wt('c2', 'justos'), vid: wt('c2', 'vida') };
    const s3 = { apo: wt('c3', 'apocalipse'), fum: wt('c3', 'fumaca'), sem: wt('c3', 'sempre'), con: wt('c3', 'consciente'), aca: wt('c3', 'acaba') };
    const s4 = { lad: wt('c4', 'lado'), jes: wt('c4', 'jesus'), per: wt('c4', 'perecer'), alm: wt('c4', 'alma'), dix: wt('c4', 'perecer', 1), exi: wt('c4', 'existir') };
    const s5 = { pau: wt('c5', 'paulo'), sal: wt('c5', 'salario'), mor: wt('c5', 'morte'), ete: wt('c5', 'eterno'), des: wt('c5', 'destruicao'), vol: wt('c5', 'volta') };
    const s6 = { det: wt('c6', 'detalhe'), gre: wt('c6', 'grego'), ete: wt('c6', 'eterno'), cas: wt('c6', 'castigo'), vid: wt('c6', 'vida'), gee: wt('c6', 'geena'), val: wt('c6', 'vale'), jer: wt('c6', 'jerusalem'), inf: wt('c6', 'inferno') };
    const s7 = ctaA('c7', 'sim', 'nao');
    const up = s => [[2.3 + 0.15 * s, 2.7 + 0.1 * s], [-2.3 - 0.15 * s, -2.7]];
    function flame(x, y, s, t, i, k = 1) { if (k <= 0) return; const f = 1 + 0.16 * Math.sin(t * 9 + i * 2), w = 7 * Math.sin(t * 7 + i); const P = [[x - 40 * s, y], [x - 55 * s, y - 55 * s], [x - 18 * s, y - 80 * s * f], [x - 8 * s + w, y - 160 * s * f], [x + 22 * s, y - 85 * s * f], [x + 45 * s, y - 105 * s * f], [x + 52 * s, y - 45 * s], [x + 35 * s, y]]; ctx.save(); ctx.fillStyle = RED; ctx.globalAlpha = 0.3 * k; ctx.beginPath(); P.forEach((p, j) => (j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.fill(); ctx.restore(); poly(P, k, RED, 7, 900 + i); poly([[x - 15 * s, y - 5], [x - 20 * s, y - 35 * s], [x + w * 0.6, y - 75 * s * f], [x + 18 * s, y - 35 * s], [x + 12 * s, y - 5]], k, GOLD, 5, 920 + i); }
    function inf8(x, y, a, t, k, col) { const p = []; for (let i = 0; i <= 60; i++) { const u = i / 60 * TAU, d = 1 + Math.sin(u) ** 2; p.push([x + a * Math.cos(u) / d, y + a * Math.sin(u) * Math.cos(u) / d]); } poly(p, k, col, 14, 930); if (k >= 1) { const u = t * 2.4, d = 1 + Math.sin(u) ** 2; ctx.fillStyle = CHALK; ctx.beginPath(); ctx.arc(x + a * Math.cos(u) / d, y + a * Math.sin(u) * Math.cos(u) / d, 18, 0, TAU); ctx.fill(); } }
    function sun(x, y, r, t, k) { poly(circ(x, y, r, 24), k, GOLD, 8, 940); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.4; poly([[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]], k, GOLD, 6, 941 + i); } }
    function scene1(t) {
      big('O INFERNO', 540, 200, 150, t, -1, CHALK); big('É ETERNO?', 540, 370, 150, t, -1, RED);
      inf8(540, 640, 270, t, lin(t, 0.1, 1), GOLD);
      for (let i = 0; i < 7; i++) flame(120 + i * 140, GROUND + 130, 0.75, t, i, lin(t, 0.05, 0.6));
      const dif = t > s1.dif - 0.5;
      const a = figure({ x: 270, y: GROUND, s: 1.9, c: GOLD, beard: true, mood: dif ? 'shock' : undefined, pose: arms(dif ? point(Math.sin(t * 8)) : [[0.9, 2.4], [0.7, 2.2]]) });
      const b = figure({ x: 810, y: GROUND, s: 1.9, dir: -1, c: RED, skirt: true, bun: true, mood: dif ? 'shock' : undefined, pose: arms(dif ? point(Math.sin(t * 8 + 2)) : [[0.9, 2.4], [0.7, 2.2]]) });
      if (t > s1.mes - 0.3) for (const h of [a.hands[0], b.hands[0]]) { const k = lin(t, s1.mes - 0.3, s1.mes + 0.2); poly(box(h[0] - 42, h[1] - 60, 84, 64), k, CHALK, 6, 950); poly([[h[0], h[1] - 60], [h[0], h[1] + 4]], k, CHALK, 4, 951); }
      big('MESMA BÍBLIA', 540, 880, 82, t, s1.mes, CHALK);
    }
    function scene2(t) {
      const b = B[1]; big('LADO SIM', 540, 180, 120, t, b + 0.15, GOLD);
      verse('MATEUS 25:46', ['"E irão estes para o', 'tormento eterno, mas os', 'justos, para a vida eterna."'], 290, GOLD, t, s2.mat, 52);
      poly([[540, GROUND], [540, 900]], lin(t, b + 0.4, b + 1), CHALK, 7, 960);
      for (let i = 0; i < 3; i++) flame(130 + i * 140, GROUND, 1.1, t, i, lin(t, s2.tor - 0.3, s2.tor + 0.2));
      sun(810, 880, 75, t, lin(t, s2.jus - 0.2, s2.jus + 0.5));
      const go = sm(t, s2.mat, s2.tor, x => x), go2 = sm(t, s2.tor + 0.2, s2.vid, x => x);
      figure({ x: lerp(480, 270, go), y: GROUND - 20, s: 1.5, dir: -1, c: BLUE, mood: 'sad', pose: go > 0 && go < 1 ? walkP(t, 9) : arms(up(Math.sin(t * 9))) });
      figure({ x: lerp(600, 810, go2), y: GROUND, s: 1.5, c: PINK, skirt: true, bun: true, mood: 'smile', pose: go2 > 0 && go2 < 1 ? walkP(t, 8) : go2 >= 1 ? arms(up(Math.sin(t * 4))) : IDLE });
      if (t > s2.tor - 0.1) txt('TORMENTO', 270, 1440, 58, { color: RED, stroke: 10, a: lin(t, s2.tor - 0.1, s2.tor + 0.2) });
      if (t > s2.vid - 0.1) txt('VIDA', 810, 1440, 58, { color: GOLD, stroke: 10, a: lin(t, s2.vid - 0.1, s2.vid + 0.2) });
    }
    function scene3(t) {
      const b = B[2]; big('LADO SIM', 540, 180, 120, t, b + 0.15, GOLD);
      verse('APOCALIPSE 14:11', ['"E a fumaça do seu', 'tormento sobe para', 'todo o sempre."'], 290, GOLD, t, s3.apo, 54);
      const k = lin(t, s3.fum - 0.3, s3.fum + 0.4);
      for (let i = 0; i < 16; i++) { const u = (t * 0.28 + i / 16) % 1; poly(circ(540 + Math.sin(u * 8 + i) * (40 + u * 150), GROUND - 150 - u * 470, 24 + u * 52, 16), k, CHALK, 5, 970 + i, 0.55 * (1 - u)); }
      for (let i = 0; i < 4; i++) flame(390 + i * 100, GROUND, 1.1, t, i, lin(t, b + 0.3, b + 0.9));
      figure({ x: 150, y: GROUND, s: 1.7, c: BLUE, beard: true, mood: 'shock', pose: arms([[2.4, 2.9 + 0.1 * Math.sin(t * 5)], [-0.1, -0.1]]) });
      clockFace(910, 940, 95, t * 5, lin(t, s3.sem - 0.4, s3.sem + 0.3));
      figure({ x: 920, y: GROUND, s: 1.3, dir: -1, c: GREEN, mood: 'sad' });
      if (t < s3.con - 0.25) big('PARA TODO O SEMPRE', 540, 1460, 72, t, s3.sem, RED);
      else big('CONSCIENTE E SEM FIM', 540, 1460, 66, t, s3.con, RED);
    }
    function scene4(t) {
      const b = B[3]; big('LADO NÃO', 540, 180, 120, t, b + 0.15, RED);
      verse('MATEUS 10:28', ['"Temei antes aquele que', 'pode fazer perecer no', 'inferno a alma e o corpo."'], 290, RED, t, s4.jes, 52);
      jesus({ x: 210, y: GROUND, s: 2, pose: arms([[1.6 + 0.12 * Math.sin(t * 5), 2.0], [-0.1, -0.1]]) });
      const gone = sm(t, s4.dix - 0.1, s4.exi + 0.6, x => x);
      if (gone < 0.99) figure({ x: 790, y: GROUND, s: 2, dir: -1, c: BLUE, a: 1 - gone, mood: 'sad' });
      for (let i = 0; i < 110; i++) { if (gone <= 0) break; const hx = 790 + (hash(i) - 0.5) * 110, hy = GROUND - hash(i + 7) * 390, u = clamp(gone * 1.7 - (1 - hash(i + 7)) * 0.7); if (u <= 0) continue; ctx.fillStyle = BLUE; ctx.globalAlpha = 0.85 * (1 - u); ctx.beginPath(); ctx.arc(hx + u * (60 + hash(i + 3) * 180), hy - u * (40 + hash(i + 5) * 160), 3 + hash(i + 9) * 6, 0, TAU); ctx.fill(); } ga(1);
      for (let i = 0; i < 3; i++) flame(690 + i * 100, GROUND, 0.7, t, i, lin(t, s4.per - 0.3, s4.per + 0.3));
      if (t < s4.exi - 0.35) big('PERECER', 540, 1460, 110, t, s4.per, RED);
      else big('DEIXAR DE EXISTIR', 540, 1460, 76, t, s4.exi - 0.2, CHALK);
    }
    function scene5(t) {
      const b = B[4]; big('LADO NÃO', 540, 180, 120, t, b + 0.15, RED);
      verse('ROMANOS 6:23', ['"Porque o salário do', 'pecado é a morte."'], 290, RED, t, s5.pau, 56);
      const out = sm(t, s5.mor, s5.mor + 0.5);
      poly(box(480, 930, 120, 410), lin(t, b + 0.3, b + 1), CHALK, 9, 990); poly([[540, 930], [540, 890]], lin(t, b + 0.6, b + 1), CHALK, 7, 991);
      if (out < 1) flame(540, 888, 0.9 * (1 - out) + 0.05, t, 3, lin(t, b + 0.6, b + 1) * (1 - out));
      if (out > 0) for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1; poly(circ(540 + Math.sin(u * 9) * 30, 860 - u * 180, 10 + u * 20, 10), 1, CHALK, 4, 992 + i, 0.5 * (1 - u) * out); }
      const f = figure({ x: 220, y: GROUND, s: 1.9, c: BLUE, beard: true, mood: out > 0.5 ? 'sad' : 'smile', pose: arms([[1.2, 1.8], [-0.1, -0.1]]) });
      sack(f.hands[0][0] + 25, f.hands[0][1] + 20, 0.7, BROWN, lin(t, s5.sal - 0.2, s5.sal + 0.3), '?');
      figure({ x: 860, y: GROUND, s: 1.9, dir: -1, c: PINK, skirt: true, bun: true, mood: out > 0.5 ? 'shock' : undefined, pose: arms([[1.4 + 0.1 * Math.sin(t * 5), 1.9], [-0.1, -0.1]]) });
      if (t < s5.ete - 0.3) big('SALÁRIO = MORTE', 540, 1460, 80, t, s5.mor, RED);
      else big('DESTRUIÇÃO SEM VOLTA', 540, 1460, 66, t, s5.ete, CHALK);
    }
    function scene6(t) {
      const b = B[5]; wr('O DETALHE DO GREGO', 180, 70, t, b + 0.15, GOLD);
      if (t < s6.gee - 1.0) {
        card(540, 420, 820, 250, GOLD, lin(t, s6.gre - 0.4, s6.gre + 0.2)); big('AIÓNIOS', 540, 390, 130, t, s6.gre, GOLD); txt('"eterno"', 540, 495, 50, { w: 700, a: lin(t, s6.ete - 0.1, s6.ete + 0.3) });
        poly([[420, 570], [270, 760]], lin(t, s6.cas - 0.3, s6.cas + 0.1), RED, 10, 1000); poly([[660, 570], [810, 760]], lin(t, s6.vid - 0.3, s6.vid + 0.1), GOLD, 10, 1001);
        big('CASTIGO', 270, 840, 70, t, s6.cas, RED); big('VIDA', 810, 840, 80, t, s6.vid, GOLD);
        figure({ x: 540, y: GROUND, s: 1.7, c: BLUE, beard: true, pose: arms(up(Math.sin(t * 5))) });
        big('A MESMA PALAVRA', 540, 1460, 76, t, s6.ete + 0.3, CHALK);
      } else {
        const st = s6.gee - 1.0;
        verse('MATEUS 10:28 · "INFERNO"', ['no grego: GEENA', '(o vale de Hinom)'], 270, GOLD, t, st + 0.2, 56);
        const k = lin(t, st, st + 1.2);
        poly([[40, 900], [300, 920], [440, 1250], [560, 1330], [680, 1250], [760, 1000], [1040, 980]], k, BROWN, 11, 1002);
        poly(box(780, 830, 230, 150), lin(t, s6.jer - 0.9, s6.jer), CHALK, 8, 1003); for (let j = 0; j < 5; j++) poly(box(780 + j * 50, 800, 28, 30), lin(t, s6.jer - 0.7, s6.jer), CHALK, 5, 1004 + j);
        if (t > s6.jer - 0.4) txt('JERUSALÉM', 840, 750, 46, { color: CHALK, stroke: 8, a: lin(t, s6.jer - 0.4, s6.jer) });
        big('GEENA', 560, 1140, 74, t, s6.gee, RED);
        figure({ x: 170, y: 908, s: 1.15, c: BLUE, mood: 'shock', pose: arms(point(Math.sin(t * 5))) });
        big('UM VALE DE VERDADE', 540, 1460, 72, t, s6.val, GOLD);
      }
    }
    function scene7(t) { ctaScene(t, s7, B[6], 0, 'SIM', 'NÃO'); }
    const shake = t => (t > s4.dix && t < s4.dix + 0.25 ? 12 : 0);
    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.mes, 'pop'); cue(s1.dif, 'crack', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.mat, 'reveal'); cue(s2.tor, 'impact', { gain: 0.5 }); cue(s2.vid, 'ding', { gain: 0.5 });
    cue(B[2], 'swoosh'); cue(s3.apo, 'reveal'); cue(s3.sem, 'pop'); cue(s3.con, 'impact', { gain: 0.5 });
    cue(B[3], 'swoosh'); cue(s4.jes, 'reveal'); cue(s4.per, 'impact', { gain: 0.6 }); cue(s4.dix, 'riser', { dur: 1.0 });
    cue(B[4], 'swoosh'); cue(s5.pau, 'reveal'); cue(s5.sal, 'pop'); cue(s5.mor, 'impact', { gain: 0.6 }); cue(s5.des, 'pop');
    cue(B[5], 'swoosh'); cue(s6.gre, 'impact', { gain: 0.6 }); cue(s6.cas, 'pop'); cue(s6.vid, 'pop'); cue(s6.gee, 'impact', { gain: 0.7 }); cue(s6.val, 'ding', { gain: 0.5 });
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
