/*
 * A BÍBLIA QUE NINGUÉM PREGA: "NÃO JULGUEIS" (Mt 7:1) (LOUSA DE GIZ, @e_cosdafe). Cenas = clips c1..c7.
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
    const s1 = { nao: wt('c1', 'nao'), jul: wt('c1', 'julgueis'), cre: wt('c1', 'crente'), nin: wt('c1', 'ninguem'), fra: wt('c1', 'frases') };
    const s2 = { mat: wt('c2', 'mateus'), jul: wt('c2', 'julgados'), com: wt('c2', 'completa'), med: wt('c2', 'medida'), tam: wt('c2', 'tambem') };
    const s3 = { sim: wt('c3', 'sim'), joa: wt('c3', 'joao'), jul: wt('c3', 'julgai'), no: wt('c3', 'mesmo'), fru: wt('c3', 'frutos'), pau: wt('c3', 'paulo'), den: wt('c3', 'dentro') };
    const s4 = { tia: wt('c4', 'tiago'), jui: wt('c4', 'juiz'), rom: wt('c4', 'romanos'), que: wt('c4', 'quem'), ser: wt('c4', 'servo'), luc: wt('c4', 'lucas'), con: wt('c4', 'condeneis') };
    const s5 = { det: wt('c5', 'detalhe'), ver: wt('c5', 'versiculo'), tir: wt('c5', 'tira'), tra: wt('c5', 'trave'), via: wt('c5', 'viga'), ent: wt('c5', 'entao'), cis: wt('c5', 'cisco') };
    const s6 = { dep: wt('c6', 'depois'), cae: wt('c6', 'caes'), san: wt('c6', 'santas'), dis: wt('c6', 'discernir'), med: wt('c6', 'medida'), jul: wt('c6', 'julga', 0) };
    const s7 = ctaA('c7', 'sim', 'nao');
    const point = (s) => [[1.55 + 0.08 * s, 1.62 + 0.1 * s], [-0.15, -0.1]];
    function gavel(x, y, ang, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); poly([[0, 0], [0, -110]], k, BROWN, 12, 700); poly(box(-55, -160, 110, 55), k, GOLD, 8, 701); ctx.restore(); }
    function scales(x, y, tilt, k) { poly([[x, GROUND], [x, y]], k, CHALK, 10, 710); poly([[x - 90, GROUND], [x + 90, GROUND]], k, CHALK, 8, 711); const dx = 270 * Math.cos(tilt), dy = 270 * Math.sin(tilt); poly([[x - dx, y - dy], [x + dx, y + dy]], k, GOLD, 10, 712); for (const d of [-1, 1]) { const px = x + d * dx, py = y + d * dy; poly([[px, py], [px - 85, py + 160]], k, CHALK, 4, 713 + d); poly([[px, py], [px + 85, py + 160]], k, CHALK, 4, 716 + d); poly([[px - 100, py + 160], [px - 60, py + 192], [px + 60, py + 192], [px + 100, py + 160], [px - 100, py + 160]], k, d < 0 ? BLUE : PINK, 7, 719 + d); txt(d < 0 ? 'VOCÊ' : 'O OUTRO', px, py + 245, 46, { color: d < 0 ? BLUE : PINK, a: k, stroke: 8 }); } poly(circ(x, y, 16, 12), k, GOLD, 10, 725); }
    function chair(x, k) { poly(box(x - 90, GROUND - 520, 180, 250), k, GOLD, 8, 730); poly([[x - 120, GROUND - 270], [x + 120, GROUND - 270]], k, GOLD, 12, 731); poly([[x - 105, GROUND - 270], [x - 105, GROUND]], k, GOLD, 9, 732); poly([[x + 105, GROUND - 270], [x + 105, GROUND]], k, GOLD, 9, 733); poly([[x - 90, GROUND - 520], [x - 50, GROUND - 575], [x, GROUND - 530], [x + 50, GROUND - 575], [x + 90, GROUND - 520]], k, GOLD, 7, 734); }
    function rays(x, y, t, k) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, r = 170 + 14 * Math.sin(t * 3 + i); poly([[x + Math.cos(a) * 130, y + Math.sin(a) * 130], [x + Math.cos(a) * (r + 40), y + Math.sin(a) * (r + 40)]], k, GOLD, 5, 740 + i, 0.7); } }
    function tree(x, k, t) { poly([[x - 25, GROUND], [x - 12, GROUND - 230], [x + 12, GROUND - 230], [x + 25, GROUND]], k, BROWN, 9, 750); poly(circ(x, GROUND - 360, 175, 22), k, GREEN, 8, 751); [[-90, -380], [30, -460], [85, -340], [-20, -300]].forEach(([a, b], i) => { const u = pop(t, s3.fru + i * 0.12); if (t > s3.fru + i * 0.12 - 0.1) { ctx.save(); ctx.fillStyle = RED; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(x + a, GROUND + b, 26 * u, 0, TAU); ctx.fill(); ctx.restore(); } }); }
    function dog(x, y, t, k) { const w = Math.sin(t * 14) * 14; poly([[x - 90, y - 90], [x - 115, y - 125]], k, BROWN, 18, 759); poly([[x - 90, y - 90], [x + 70, y - 90]], k, BROWN, 36, 760); [-75, -45, 35, 62].forEach((a, i) => poly([[x + a, y - 80], [x + a + (i % 2 ? 8 : -6), y]], k, BROWN, 10, 761 + i)); poly(circ(x - 120, y - 135, 40, 14), k, BROWN, 10, 766); poly([[x - 150, y - 125], [x - 195, y - 118], [x - 155, y - 105]], k, BROWN, 9, 767); poly([[x - 115, y - 170], [x - 95, y - 210], [x - 85, y - 160]], k, BROWN, 9, 768); poly([[x + 80, y - 100], [x + 125, y - 150 + w]], k, BROWN, 10, 769); ctx.fillStyle = CHALK; ctx.beginPath(); ctx.arc(x - 133, y - 142, 6, 0, TAU); ctx.fill(); }
    function scene1(t) {
      big('"NÃO', 540, 190, 150, t, 0.05, GOLD); big('JULGUEIS"', 540, 350, 150, t, 0.1, GOLD);
      big('CRENTE PODE JULGAR?', 540, 520, 70, t, 0.15, CHALK);
      const s = Math.sin(t * 8);
      const a = figure({ x: 270, y: GROUND, s: 2.2, c: BLUE, beard: true, lean: 0.08, pose: arms(point(s)) });
      const stop = t > s1.nin - 0.2;
      figure({ x: 810, y: GROUND, s: 2.2, dir: -1, c: PINK, skirt: true, bun: true, mood: 'shock', lean: -0.1, pose: arms(stop ? [[1.7, 2.9], [1.5, 2.7]] : [[0.3, 0.5], [-0.1, -0.1]]) });
      if (t > s1.nin - 0.2) bubble(750, 690, 440, 120, 'NÃO JULGUE!', 52, prog(t, s1.nin - 0.2, s1.nin + 0.1), 790, 840, RED);
      else bubble(330, 690, 480, 120, 'ISSO É PECADO!', 48, prog(t, s1.cre - 0.2, s1.cre + 0.1), 310, 840, BLUE);
      big('?', 540, 1010 + 14 * s, 150, t, s1.cre, GOLD);
    }
    function scene2(t) {
      const b = B[1]; verse('MATEUS 7:1-2', ['"Não julgueis, para que', 'não sejais julgados."'], 150, GOLD, t, s2.mat, 56);
      const sw = t < s2.med ? 0.03 * Math.sin(t * 3) : t < s2.tam ? 0.2 * sm(t, s2.med, s2.med + 0.5, outBack) : lerp(0.2, -0.2, sm(t, s2.tam - 0.2, s2.tam + 0.4, outBack));
      scales(540, 740, sw, lin(t, b + 0.2, b + 1.2));
      if (t > s2.com - 0.2) big('A MESMA MEDIDA', 540, 560, 76, t, s2.med, RED, -0.02);
      figure({ x: 130, y: GROUND, s: 1.25, c: BLUE, beard: true, mood: t > s2.tam ? 'shock' : undefined, pose: arms(point(Math.sin(t * 6))) });
      figure({ x: 950, y: GROUND, s: 1.25, dir: -1, c: PINK, skirt: true, bun: true, mood: t > s2.tam ? 'smile' : 'sad' });
      if (t > s2.tam - 0.2) txt('VOLTA PRA VOCÊ', 540, 1440, 56, { color: GOLD, stroke: 10, a: lin(t, s2.tam - 0.2, s2.tam + 0.2) });
    }
    function scene3(t) {
      const b = B[2]; big('LADO SIM', 540, 180, 120, t, b + 0.15, GOLD);
      if (t < s3.no - 0.35) {
        verse('JOÃO 7:24', ['"Não julgueis segundo a', 'aparência, mas julgai', 'segundo a reta justiça."'], 290, GOLD, t, s3.joa, 52);
        jesus({ x: 240, y: GROUND, s: 2.1, pose: arms([[1.7 + 0.1 * Math.sin(t * 5), 2.0], [-0.1, -0.1]]) });
        const f = figure({ x: 820, y: GROUND, s: 2.1, dir: -1, c: BLUE, mood: 'smile' });
        const k = sm(t, s3.jul - 0.3, s3.jul + 0.4), lx = lerp(520, 800, k) + 20 * Math.sin(t * 3), ly = f.head[1] + 120 * Math.sin(t * 2) * k + 60;
        poly(circ(lx, ly, 100, 26), lin(t, b + 0.4, b + 1), CHALK, 10, 770); poly([[lx - 72, ly + 72], [lx - 150, ly + 150]], lin(t, b + 0.6, b + 1.1), BROWN, 16, 771);
        big('RETA JUSTIÇA', 540, 1450, 80, t, s3.jul + 0.5, GOLD);
      } else if (t < s3.pau - 0.2) {
        verse('MATEUS 7:16', ['"Pelos seus frutos', 'os conhecereis."'], 300, GOLD, t, s3.no, 56);
        tree(710, lin(t, s3.no - 0.3, s3.no + 0.6), t);
        const f = figure({ x: 230, y: GROUND, s: 2.1, c: GREEN, mood: 'smile', pose: arms([[2.0 + 0.1 * Math.sin(t * 6), 2.2], [-0.1, -0.1]]) });
        big('OLHE O FRUTO', 540, 1450, 80, t, s3.fru, RED);
      } else {
        verse('1 CORÍNTIOS 5:12', ['"Não julgais vós os', 'que estão dentro?"'], 300, GOLD, t, s3.pau, 56);
        church(600, GROUND, lin(t, s3.pau - 0.2, s3.pau + 0.8));
        figure({ x: 160, y: GROUND, s: 2, c: BLUE, beard: true, pose: arms(point(Math.sin(t * 7))) });
        [[380, PINK], [490, GREEN]].forEach(([x, c], i) => figure({ x, y: GROUND, s: 1.4, c, skirt: i === 0, mood: 'shock', pose: arms([[0.4, 1.6], [0.2, 1.3]]) }));
        big('OS DE DENTRO', 540, 1450, 80, t, s3.den, GOLD);
      }
    }
    function scene4(t) {
      const b = B[3]; big('LADO NÃO', 540, 180, 120, t, b + 0.15, RED);
      if (t < s4.rom - 0.25) {
        verse('TIAGO 4:12', ['"Há só um Legislador', 'e um Juiz."'], 290, RED, t, s4.tia, 56);
        rays(540, GROUND - 420, t, lin(t, s4.jui - 0.5, s4.jui)); chair(540, lin(t, b + 0.2, b + 1.2));
        figure({ x: 170, y: GROUND, s: 1.7, c: BLUE, beard: true, pose: { legs: [[1.5, 0], [-0.2, -1.3]], arms: [[1.2, 2.4], [1.0, 2.2]] } });
        figure({ x: 910, y: GROUND, s: 1.7, dir: -1, c: PINK, skirt: true, bun: true, pose: { legs: [[1.5, 0], [-0.2, -1.3]], arms: [[1.2, 2.4], [1.0, 2.2]] } });
        big('UM SÓ JUIZ', 540, 1460, 90, t, s4.jui, GOLD);
      } else if (t < s4.luc - 0.25) {
        verse('ROMANOS 14:4', ['"Quem és tu, que julgas', 'o servo alheio?"'], 290, RED, t, s4.rom, 56);
        chair(660, 1);
        const up = sm(t, s4.rom - 0.2, s4.que, x => x), fall = sm(t, s4.ser - 0.1, s4.ser + 0.4, x => x);
        const x = lerp(120, 640, up), y = GROUND - 275 * sm(t, s4.que - 0.4, s4.que) * (1 - fall);
        const f = figure({ x: x - 240 * fall, y, s: 1.8, c: BLUE, beard: true, fall: fall > 0 ? fall : 0, mood: fall > 0 ? 'shock' : 'smile', pose: up < 1 ? walkP(t, 9) : arms([[2.2 + 0.4 * Math.sin(t * 8), 2.6], [-0.1, -0.1]]) });
        if (fall <= 0) gavel(f.hands[0][0], f.hands[0][1], 0.6 + 0.4 * Math.sin(t * 8)); else gavel(lerp(780, 920, fall), lerp(850, GROUND - 20, fall), 6 * fall);
        dust(420, GROUND - 10, s4.ser + 0.35, t, 14);
        big('ESSA CADEIRA É SUA?', 540, 1460, 66, t, s4.que, GOLD);
      } else {
        verse('LUCAS 6:37', ['"Não julgueis, e não sereis', 'julgados; não condeneis,', 'e não sereis condenados."'], 290, RED, t, s4.luc, 50);
        const drop = sm(t, s4.con, s4.con + 0.45, x => x * x);
        const f = figure({ x: 300, y: GROUND, s: 2.1, c: BLUE, beard: true, mood: drop > 0.5 ? 'smile' : 'sad', pose: arms(drop < 0.1 ? [[2.5, 2.9], [-0.1, -0.1]] : [[0.9, 1.2], [-0.1, -0.1]]) });
        const sx = drop <= 0 ? f.hands[0][0] : 440, sy = drop <= 0 ? f.hands[0][1] - 30 : lerp(820, GROUND - 38, drop);
        poly(circ(sx, sy, 38, 9), 1, CHALK, 9, 780); dust(440, GROUND - 10, s4.con + 0.45, t, 12);
        figure({ x: 800, y: GROUND, s: 2.1, dir: -1, c: PINK, skirt: true, bun: true, mood: drop > 0.5 ? 'smile' : 'shock', pose: arms(drop > 0.5 ? [[0.2, 0.3], [-0.1, -0.1]] : [[1.7, 2.9], [1.5, 2.7]]) });
        big('NÃO CONDENE', 540, 1460, 80, t, s4.con, RED);
      }
    }
    function scene5(t) {
      const b = B[4]; wr('O DETALHE DO TEXTO', 170, 66, t, b + 0.15, GOLD);
      verse('MATEUS 7:5', ['"Tira primeiro a trave', 'do teu olho..."'], 250, CHALK, t, s5.ver, 56);
      const off = sm(t, s5.ent - 0.1, s5.ent + 0.5, x => x), sw = Math.sin(t * 4) * 0.05 * (1 - off);
      const f = figure({ x: 250, y: GROUND, s: 2.3, c: BLUE, beard: true, lean: -0.04 + sw, mood: off > 0.8 ? 'smile' : undefined, pose: arms(off > 0.8 ? [[1.7 + 0.1 * Math.sin(t * 9), 1.8], [-0.1, -0.1]] : [[1.4 + 0.2 * Math.sin(t * 8), 1.9], [-0.1, -0.1]]) });
      const g = figure({ x: 850, y: GROUND, s: 2.3, dir: -1, c: PINK, skirt: true, bun: true, mood: off > 0.8 && t > s5.cis ? 'smile' : 'shock' });
      const k = lin(t, b + 0.3, s5.tra + 0.2);
      ctx.save(); const bx = lerp(f.head[0] + 22, 470, off), by = lerp(f.head[1] - 6, GROUND - 45, off * off); ctx.translate(bx, by); ctx.rotate(lerp(sw * 2 - 0.02, 0, off));
      const len = 430 * clamp(k); if (len > 5) { ctx.fillStyle = 'rgba(217,164,91,0.55)'; ctx.fillRect(0, -30, len, 60); poly(box(0, -30, len, 60), 1, BROWN, 8, 790); poly([[30, -8], [len * 0.7, -4]], 1, BROWN, 4, 791); poly([[len * 0.3, 14], [len - 30, 12]], 1, BROWN, 4, 792); } ctx.restore();
      if (t < s5.cis + 0.9) { const cx = g.head[0] - 22, cy = g.head[1] - 6; ctx.fillStyle = BROWN; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, TAU); ctx.fill(); poly(circ(cx, cy, 30 + 5 * Math.sin(t * 8), 16), lin(t, b + 0.8, b + 1.3), GOLD, 4, 793); }
      if (t < s5.ent - 0.2) big('TRAVE = VIGA!', 540, 720, 96, t, s5.via, RED, -0.03);
      else { big('PRIMEIRO A SUA', 540, 700, 76, t, s5.ent, GOLD); big('DEPOIS O CISCO', 540, 800, 76, t, s5.cis, CHALK); }
    }
    function scene6(t) {
      const b = B[5]; wr('E LOGO DEPOIS...', 170, 66, t, b + 0.1, GOLD);
      verse('MATEUS 7:6', ['"Não deis aos cães', 'as coisas santas..."'], 250, CHALK, t, s6.dep, 56);
      const keep = sm(t, s6.san, s6.san + 0.5);
      const f = figure({ x: 290, y: GROUND, s: 2.1, c: GOLD === '' ? CHALK : BLUE, beard: true, mood: t > s6.dis ? 'smile' : 'shock', pose: arms(keep > 0.5 ? [[2.4, 2.8], [-0.1, -0.1]] : [[1.5, 1.7], [-0.1, -0.1]]) });
      const h = f.hands[0]; ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 35 + 10 * Math.sin(t * 5); ctx.fillStyle = 'rgba(255,211,107,0.45)'; ctx.fillRect(h[0] - 45, h[1] - 80, 90, 70); ctx.restore(); poly(box(h[0] - 45, h[1] - 80, 90, 70), 1, GOLD, 7, 800);
      dog(lerp(1250, 780, sm(t, b + 0.2, s6.cae + 0.2)) , GROUND, t, 1);
      if (t < s6.med - 0.25) big('DISCERNIR', 540, 700, 110, t, s6.dis, GOLD);
      else { big('A MEDIDA VOLTA', 540, 680, 84, t, s6.med, RED); const k = lin(t, s6.med, s6.med + 1.1); const p = []; for (let i = 0; i <= 26; i++) { const a = -0.2 + i / 26 * 4.4; p.push([540 + Math.cos(a) * 230, 860 - Math.sin(a) * 90]); } poly(p, k, RED, 10, 801); if (k > 0.95) { const e = p[p.length - 1], q = p[p.length - 3], an = Math.atan2(e[1] - q[1], e[0] - q[0]); for (const d of [-0.5, 0.5]) poly([e, [e[0] - Math.cos(an + d) * 55, e[1] - Math.sin(an + d) * 55]], 1, RED, 10, 802 + d); } }
    }
    function scene7(t) { ctaScene(t, s7, B[6], 0, 'SIM', 'NÃO'); }
    const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    const shake = t => (t > s4.ser + 0.35 && t < s4.ser + 0.65 ? 16 : t > s5.ent + 0.4 && t < s5.ent + 0.65 ? 18 : 0);



    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.cre, 'pop'); cue(s1.nin, 'crack', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.mat, 'reveal'); cue(s2.med, 'tap'); cue(s2.tam, 'ding', { gain: 0.6 });
    cue(B[2], 'swoosh'); cue(s3.joa, 'pop'); cue(s3.jul + 0.5, 'reveal'); cue(s3.fru, 'pop'); cue(s3.pau, 'pop'); cue(s3.den, 'ding', { gain: 0.5 });
    cue(B[3], 'swoosh'); cue(s4.tia, 'pop'); cue(s4.jui, 'reveal'); cue(s4.rom, 'pop'); cue(s4.ser + 0.35, 'impact', { gain: 0.7 }); cue(s4.luc, 'pop'); cue(s4.con + 0.45, 'impact', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.tra, 'riser', { dur: 0.8 }); cue(s5.via, 'impact', { gain: 0.6 }); cue(s5.ent + 0.45, 'impact', { gain: 0.8 }); cue(s5.cis, 'ding', { gain: 0.6 });
    cue(B[5], 'swoosh'); cue(s6.cae, 'pop'); cue(s6.san, 'reveal'); cue(s6.dis, 'pop'); cue(s6.med, 'minus');

    ctaCues(s7, B[6]);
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
