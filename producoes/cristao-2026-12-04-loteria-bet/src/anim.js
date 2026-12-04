/*
 * DEBATE DA FÉ: CRENTE PODE APOSTAR? (loteria e bet) (LOUSA DE GIZ, @e_cosdafe). Cenas = clips c1..c7.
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
    const s1 = { cre: wt('c1', 'crente'), lot: wt('c1', 'loteria'), bet: wt('c1', 'bet'), per: wt('c1', 'pergunta'), igr: wt('c1', 'igreja') };
    const s2 = { bib: wt('c2', 'biblia'), nom: wt('c2', 'nome'), sor: wt('c2', 'sorte'), din: wt('c2', 'dinheiro'), cor: wt('c2', 'coracao') };
    const s3 = { pro: wt('c3', 'proiba'), mat: wt('c3', 'matias'), ato: wt('c3', 'atos'), prv: wt('c3', 'proverbios'), lan: wt('c3', 'lanca'), sen: wt('c3', 'senhor') };
    const s4 = { prv: wt('c4', 'proverbios'), dim: wt('c4', 'diminui'), tra: wt('c4', 'trabalho'), tim: wt('c4', 'primeira'), ric: wt('c4', 'rico'), lac: wt('c4', 'laco'), amo: wt('c4', 'amor'), mal: wt('c4', 'males') };
    const s5 = { det: wt('c5', 'detalhe'), pag: wt('c5', 'pagou'), gan: wt('c5', 'ganhou'), ora: wt('c5', 'oraram'), apo: wt('c5', 'apostolo'), sor: wt('c5', 'sorteio'), ap2: wt('c5', 'aposta') };
    const s6 = { pau: wt('c6', 'paulo'), pri: wt('c6', 'primeira'), dom: wt('c6', 'dominar'), ap: wt('c6', 'aposta'), pro: wt('c6', 'procure'), fal: wt('c6', 'falta') };
    const s7 = ctaA('c7', 'sim', 'nao');
    function ball(x, y, r, n, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.25 * clamp(k); ctx.beginPath(); ctx.arc(x, y, r * k, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(x, y, r * k, 20), 1, col, 6, n); txt(String(n), x, y + 2, r * 0.95 * k, { color: col }); }
    function phone(x, y, k = 1) { if (k <= 0) return; ctx.save(); ctx.fillStyle = '#0e1e16'; rr(x - 34, y - 60, 68, 120, 12); ctx.fill(); ctx.restore(); poly(box(x - 34, y - 60, 68, 120), k, BLUE, 6, 701); txt('$', x, y, 52, { color: GOLD, a: k }); }
    function ticket(x, y, k = 1) { poly(box(x - 55, y - 38, 110, 76), k, GOLD, 6, 702); txt('06 21', x, y - 12, 26, { color: GOLD, a: k }); txt('33 48', x, y + 18, 26, { color: GOLD, a: k }); }
    function jar(x, y, t, shk) { const dx = Math.sin(t * 22) * 12 * shk; poly([[x - 70 + dx, y - 120], [x - 90 + dx, y], [x + 90 + dx, y], [x + 70 + dx, y - 120]], 1, BROWN, 9, 710); poly([[x - 85 + dx, y - 125], [x + 85 + dx, y - 125]], 1, BROWN, 10, 711); for (let i = 0; i < 3; i++) poly(circ(x - 40 + i * 40 + dx + Math.sin(t * 17 + i) * 10 * shk, y - 45 - Math.abs(Math.sin(t * 13 + i * 2)) * 45 * shk, 17, 10), 1, CHALK, 6, 712 + i); }
    function die(x, y, sz, ang, n) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); poly(box(-sz / 2, -sz / 2, sz, sz), 1, CHALK, 8, 720 + n); const P = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]][n % 5]; ctx.fillStyle = GOLD; for (const [a, b] of P) { ctx.beginPath(); ctx.arc(a * sz * 0.26, b * sz * 0.26, sz * 0.08, 0, TAU); ctx.fill(); } ctx.restore(); }
    function pile(x, n, col) { for (let i = 0; i < n; i++) { const y = GROUND - 22 - i * 34; poly(circ(0, 0, 1, 18).map(([a, b]) => [x + a * 60, y + b * 18]), 1, col, 5, 730 + i); } }
    function chain(a, b, k) { const n = 9; for (let i = 0; i < n * k; i++) { const u = (i + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 40; poly(circ(x, y, i % 2 ? 11 : 17, 8), 1, CHALK, 5, 750 + i); } }
    function scene1(t) {
      big('CRENTE PODE', 540, 190, 118, t, 0.05, CHALK); big('APOSTAR?', 540, 340, 160, t, 0.1, GOLD);
      big('LOTERIA', 300, 490, 70, t, 0.2, GOLD); big('ou', 540, 490, 50, t, 0.25, CHALK); big('BET', 770, 490, 84, t, s1.bet, RED);
      [[7, 150, GOLD], [23, 410, BLUE], [41, 680, PINK], [58, 930, GREEN]].forEach(([n, x, c], i) => ball(x, 680 + Math.abs(Math.sin(t * 3 + i * 1.3)) * -70, 58, n, c));
      const a = figure({ x: 270, y: GROUND, s: 2.1, c: BLUE, beard: true, mood: 'smile', pose: arms([[1.7 + 0.15 * Math.sin(t * 7), 2.4], [-0.1, -0.1]]) }); ticket(a.hands[0][0] + 20, a.hands[0][1] - 30);
      const b = figure({ x: 810, y: GROUND, s: 2.1, dir: -1, c: PINK, skirt: true, bun: true, mood: 'shock', pose: arms(t > s1.per ? [[2.4, 3.0], [-2.4, -3.0]] : [[1.5, 1.8], [-0.1, -0.1]]) });
      if (t <= s1.per) phone(b.hands[0][0] - 20, b.hands[0][1] - 30);
      big('?', 540, 1100 + 14 * Math.sin(t * 7), 150, t, s1.per, GOLD);
    }
    function scene2(t) {
      const b = B[1], k = lin(t, b + 0.15, b + 1.1);
      poly([[540, 330], [360, 290], [160, 330], [160, 620], [360, 585], [540, 630], [720, 585], [920, 620], [920, 330], [720, 290], [540, 330], [540, 630]], k, CHALK, 8, 760);
      for (let i = 0; i < 5; i++) { poly([[210, 380 + i * 44], [490, 392 + i * 44]], prog(k, 0.3 + i * 0.1, 1), CHALK, 4, 761 + i, 0.6); poly([[590, 392 + i * 44], [870, 380 + i * 44]], prog(k, 0.3 + i * 0.1, 1), CHALK, 4, 767 + i, 0.6); }
      wr('A BÍBLIA FALA DE', 160, 66, t, b + 0.15, GOLD);
      if (t > s2.nom - 0.3 && t < s2.sor - 0.1) big('NÃO CITA O NOME', 540, 720, 76, t, s2.nom - 0.2, RED);
      [[s2.sor, 'SORTE', GOLD], [s2.din, 'DINHEIRO RÁPIDO', RED], [s2.cor, 'QUEM MANDA EM VOCÊ', BLUE]].forEach(([a, s, c], i) => { if (t > a - 0.15) { card(540, 740 + i * 125, 760, 100, c, lin(t, a - 0.15, a + 0.25)); big(s, 540, 742 + i * 125, 52, t, a, c); } });
      const f = figure({ x: 130, y: GROUND, s: 1.2, c: GREEN, mood: 'smile', pose: arms([[2.0 + 0.2 * Math.sin(t * 5), 2.5], [-0.1, -0.1]]) });
      figure({ x: 950, y: GROUND, s: 1.2, dir: -1, c: PINK, skirt: true, bun: true, pose: arms([[1.4, 2.3], [0.2, 0.4]]) });
    }
    function scene3(t) {
      const b = B[2]; big('LADO SIM', 540, 180, 120, t, b + 0.15, GOLD);
      if (t < s3.prv - 0.25) {
        if (t < s3.mat - 0.4) { big('NENHUM VERSÍCULO', 540, 430, 76, t, s3.pro - 0.7, CHALK); big('PROÍBE PELO NOME', 540, 530, 76, t, s3.pro, GOLD); }
        else verse('ATOS 1:26', ['"E, lançando-lhes sortes,', 'caiu a sorte sobre Matias"'], 290, GOLD, t, s3.mat, 50);
        const shk = t < s3.ato ? 1 : 0; jar(540, GROUND - 5, t, shk);
        const chosen = t > s3.ato;
        figure({ x: 200, y: GROUND, s: 1.8, c: BLUE, beard: true, mood: 'smile', pose: arms([[1.4 + 0.3 * Math.sin(t * 8) * shk, 1.8], [0.9, 1.5]]) });
        if (chosen) rays(860, GROUND - 270, t, lin(t, s3.ato, s3.ato + 0.4));
        figure({ x: 860, y: GROUND, s: 1.8, dir: -1, c: chosen ? GOLD : GREEN, beard: true, mood: chosen ? 'shock' : undefined, pose: arms(chosen ? [[2.4, 3.0], [-2.4, -3.0]] : [[0.2, 0.3], [-0.1, -0.1]]) });
        if (chosen) big('MATIAS', 800, 720, 80, t, s3.ato + 0.1, GOLD);
      } else {
        verse('PROVÉRBIOS 16:33', ['"A sorte se lança no regaço,', 'mas do Senhor procede', 'toda a sua disposição."'], 290, GOLD, t, s3.prv, 48);
        const u = sm(t, s3.lan - 0.5, s3.lan + 0.6, x => x), h = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 260;
        die(lerp(380, 530, u), GROUND - 70 - h, 120, u * 9, 4); die(lerp(500, 700, u), GROUND - 70 - h * 0.7, 120, -u * 8, 2);
        figure({ x: 170, y: GROUND, s: 1.9, c: BLUE, beard: true, mood: 'smile', pose: arms(u < 0.3 ? [[0.6, 1.6], [-0.1, -0.1]] : [[1.7, 1.8], [-0.1, -0.1]]) });
        if (t > s3.sen - 0.5) { rays(850, GROUND - 300, t, lin(t, s3.sen - 0.5, s3.sen)); }
        figure({ x: 890, y: GROUND, s: 1.7, dir: -1, c: GREEN, mood: 'smile', pose: arms([[2.4, 2.9], [-0.1, -0.1]]) });
        big('A DECISÃO É DELE', 540, 1460, 72, t, s3.sen - 0.2, GOLD);
      }
    }
    function rays(x, y, t, k) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36, r = 150 + 14 * Math.sin(t * 3 + i); poly([[x + Math.cos(a) * 100, y + Math.sin(a) * 100], [x + Math.cos(a) * r, y + Math.sin(a) * r]], k, GOLD, 6, 780 + i, 0.8); } }
    function scene4(t) {
      const b = B[3]; big('LADO NÃO', 540, 180, 120, t, b + 0.15, RED);
      if (t < s4.tim - 0.25) {
        verse('PROVÉRBIOS 13:11', ['"A fazenda que procede da', 'vaidade diminuirá, mas quem', 'ajunta pelo trabalho', 'terá aumento."'], 270, RED, t, s4.prv, 46);
        const lose = sm(t, s4.dim - 0.5, s4.dim + 0.8, x => x), grow = sm(t, s4.dim - 0.2, s4.tra + 0.4, x => x);
        pile(310, Math.round(lerp(8, 1, lose)), RED); pile(770, Math.round(lerp(1, 8, grow)), GOLD);
        if (lose > 0 && lose < 1) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i * 0.25) % 1; coin(lerp(310, 200 + i * 60, u), lerp(GROUND - 260, GROUND - 20, u * u), 22, 1, RED); }
        figure({ x: 130, y: GROUND, s: 1.6, c: BLUE, beard: true, mood: lose > 0.4 ? 'sad' : 'smile', pose: arms(lose > 0.4 ? [[2.5, 3.4], [-2.5, -3.4]] : [[1.2, 1.6], [-0.1, -0.1]]) });
        const w = Math.sin(t * 9); figure({ x: 945, y: GROUND, s: 1.6, dir: -1, c: GREEN, mood: 'smile', pose: arms([[1.5 + 0.35 * w, 1.9 + 0.35 * w], [-0.1, -0.1]]) });
      } else {
        if (t < s4.amo - 0.35) verse('1 TIMÓTEO 6:9', ['"Os que querem ser ricos', 'caem em tentação,', 'e em laço..."'], 270, RED, t, s4.tim, 50);
        else verse('1 TIMÓTEO 6:10', ['"Porque o amor do dinheiro', 'é a raiz de toda', 'espécie de males."'], 270, RED, t, s4.amo, 50);
        const run = sm(t, s4.tim - 0.2, s4.lac - 0.1, x => x), caught = sm(t, s4.lac - 0.1, s4.lac + 0.3, x => x);
        const x = lerp(110, 560, run), sx = lerp(360, 760, run);
        const f = figure({ x, y: GROUND, s: 1.9, c: BLUE, beard: true, mood: caught > 0 ? 'shock' : 'smile', pose: caught > 0 ? arms([[2.2 + 0.3 * Math.sin(t * 15), 2.8], [-2.2, -2.8]]) : Object.assign({}, walkP(t, 11), { arms: [[1.55, 1.65], [1.35, 1.45]] }) });
        sack(sx + 40, 900 + 20 * Math.sin(t * 5), 1.2, GOLD); poly([[sx + 40, 650 + 190], [sx + 40, 825]], 1, CHALK, 4, 790);
        if (caught > 0) { const cy = lerp(660, GROUND, caught * caught); for (let i = -3; i <= 3; i++) poly([[x, cy - 470], [x + i * 62, cy]], 1, RED, 6, 800 + i); poly([[x - 190, cy], [x + 190, cy]], 1, RED, 9, 810); poly([[x - 130, cy - 150], [x + 130, cy - 150]], 1, RED, 5, 811); poly([[x - 70, cy - 300], [x + 70, cy - 300]], 1, RED, 5, 812); dust(x, GROUND - 10, s4.lac + 0.2, t, 14); }
        big(t < s4.amo ? 'O LAÇO' : 'AMOR AO DINHEIRO', 540, 1460, 76, t, t < s4.amo ? s4.lac : s4.amo, RED);
      }
    }
    function scene5(t) {
      const b = B[4]; wr('O DETALHE DO TEXTO', 170, 66, t, b + 0.15, GOLD);
      if (t < s5.sor - 0.6) {
        wr('ATOS 1:23-26', 290, 54, t, b + 0.5, CHALK);
        if (t < s5.ora - 0.2) { coin(300, 520, 95, pop(t, s5.pag - 0.2), GOLD); if (t > s5.pag) { poly([[200, 420], [400, 620]], lin(t, s5.pag, s5.pag + 0.2), RED, 16, 820); poly([[400, 420], [200, 620]], lin(t, s5.pag + 0.15, s5.pag + 0.35), RED, 16, 821); } big('NINGUÉM PAGOU', 710, 470, 52, t, s5.pag, CHALK); big('NINGUÉM GANHOU', 710, 580, 52, t, s5.gan, GOLD); }
        else { big('PRIMEIRO ORARAM', 540, 470, 76, t, s5.ora, GOLD); big('PARA ESCOLHER UM APÓSTOLO', 540, 580, 48, t, s5.apo - 0.3, CHALK); }
        const pray = t > s5.ora - 0.2;
        [[200, BLUE, 1], [540, GOLD, 1], [880, GREEN, -1]].forEach(([x, c, d], i) => figure({ x, y: GROUND, s: 1.7, dir: d, c, beard: true, mood: 'smile', pose: pray ? { legs: [[1.5, 0], [-0.2, -1.3]], arms: [[1.2, 2.5], [1.05, 2.35]] } : arms([[0.9 + 0.2 * Math.sin(t * 5 + i), 1.5], [-0.1, -0.1]]) }));
      } else {
        big('SORTEIO', 280, 430, 84, t, s5.sor, GOLD); big('≠', 540, 430, 120, t, s5.sor + 0.5, CHALK); big('APOSTA', 800, 430, 84, t, s5.ap2, RED);
        jar(280, GROUND - 5, t, 1); const f = figure({ x: 850, y: GROUND, s: 2, dir: -1, c: PINK, skirt: true, bun: true, pose: arms([[1.5, 2.2], [-0.1, -0.1]]) }); phone(f.hands[0][0] - 20, f.hands[0][1] - 40);
        for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i * 0.33) % 1; coin(f.hands[0][0] - 30 - u * 170, f.hands[0][1] - 60 - Math.sin(u * Math.PI) * 120 + u * 100, 22, 1, GOLD); }
      }
    }
    function scene6(t) {
      const b = B[5]; wr('O TESTE DE PAULO', 170, 66, t, b + 0.1, GOLD);
      verse('1 CORÍNTIOS 6:12', ['"... mas eu não me deixarei', 'dominar por nenhuma."'], 250, CHALK, t, s6.pri, 50);
      const free = t > s6.pro + 0.35;
      const f = figure({ x: 330, y: GROUND, s: 2.1, c: BLUE, beard: true, lean: free ? 0 : 0.18, mood: free ? 'smile' : 'sad', pose: arms(free ? [[1.6, 1.7], [-0.1, -0.1]] : [[1.2 + 0.1 * Math.sin(t * 6), 1.5], [0.9, 1.4]]) });
      if (!free) { const p = [820, GROUND - 270]; chain(f.hands[0], [p[0] - 30, p[1]], lin(t, s6.dom - 0.4, s6.dom + 0.3)); phone(p[0] + 20, p[1] + 5 * Math.sin(t * 8)); big('QUEM DOMINA QUEM?', 540, 640, 66, t, s6.dom, RED); }
      else { phone(520, GROUND - 62); dust(450, GROUND - 200, s6.pro + 0.35, t, 14); const k = sm(t, s6.pro - 0.3, s6.pro + 0.5, x => x); figure({ x: lerp(1020, 640, k), y: GROUND, s: 2.1, dir: -1, c: GREEN, mood: 'smile', pose: k < 1 ? walkP(t, 9) : arms([[1.55, 1.65], [-0.1, -0.1]]) }); big('PROCURE AJUDA', 540, 620, 88, t, s6.pro + 0.3, GOLD); txt('CAPS / SUS · CVV 188', 540, 720, 46, { color: CHALK, a: lin(t, s6.pro + 0.5, s6.pro + 0.9), stroke: 8 }); big('NÃO É FALTA DE FÉ', 540, 1460, 70, t, s6.fal - 0.3, CHALK); }
    }
    function scene7(t) { ctaScene(t, s7, B[6], 0, 'SIM', 'NÃO'); }
    const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    const shake = t => (t > s4.lac + 0.2 && t < s4.lac + 0.5 ? 18 : 0);



    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.lot, 'coin'); cue(s1.bet, 'pop'); cue(s1.per, 'crack', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.nom, 'minus'); cue(s2.sor, 'pop'); cue(s2.din, 'pop'); cue(s2.cor, 'ding', { gain: 0.6 });
    cue(B[2], 'swoosh'); cue(s3.mat, 'tap'); cue(s3.ato, 'reveal'); cue(s3.prv, 'pop'); cue(s3.lan, 'tap'); cue(s3.lan + 0.3, 'tap'); cue(s3.sen, 'ding', { gain: 0.6 });
    cue(B[3], 'swoosh'); cue(s4.dim, 'minus'); cue(s4.tra, 'coin'); cue(s4.tim, 'pop'); cue(s4.lac - 0.1, 'riser', { dur: 0.4 }); cue(s4.lac + 0.2, 'impact', { gain: 0.8 }); cue(s4.amo, 'reveal');
    cue(B[4], 'swoosh'); cue(s5.pag, 'crack', { gain: 0.4 }); cue(s5.gan, 'pop'); cue(s5.ora, 'reveal'); cue(s5.sor, 'pop'); cue(s5.ap2, 'impact', { gain: 0.5 });
    cue(B[5], 'swoosh'); cue(s6.dom, 'crack', { gain: 0.5 }); cue(s6.pro + 0.35, 'impact', { gain: 0.5 }); cue(s6.fal, 'ding', { gain: 0.6 });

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
