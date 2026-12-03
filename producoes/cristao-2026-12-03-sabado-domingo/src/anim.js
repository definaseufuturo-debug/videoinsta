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
    function week(y, k, hi, t, col) { const L = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']; for (let i = 0; i < 7; i++) { const x = 112 + i * 143, on = hi.includes(i); poly(box(x - 60, y - 65, 120, 130), prog(k, i * 0.06, 0.5 + i * 0.06), on ? col[hi.indexOf(i)] : CHALK, on ? 10 : 5, 500 + i); txt(L[i], x, y, on ? 70 + 5 * Math.sin(t * 7) : 56, { color: on ? col[hi.indexOf(i)] : CHALK, a: prog(k, i * 0.06, 0.5 + i * 0.06) }); } }
    function tablets(x, y, k) { for (const d of [-1, 1]) { const cx = x + d * 105; poly([[cx - 90, y + 120], [cx - 90, y - 70], [cx - 60, y - 115], [cx, y - 135], [cx + 60, y - 115], [cx + 90, y - 70], [cx + 90, y + 120], [cx - 90, y + 120]], k, CHALK, 7, 520 + d); for (let i = 0; i < 5; i++) poly([[cx - 55, y - 55 + i * 34], [cx + 55, y - 55 + i * 34]], prog(k, 0.3 + i * 0.1, 1), CHALK, 4, 530 + i + d * 7); } }
    function tomb(x, y, k, roll) { poly([[x - 190, y], [x - 170, y - 180], [x - 60, y - 280], [x + 90, y - 270], [x + 180, y - 160], [x + 200, y]], k, CHALK, 7, 540); poly([[x - 70, y], [x - 70, y - 110], [x - 40, y - 150], [x + 20, y - 150], [x + 50, y - 110], [x + 50, y]], k, GOLD, 7, 541); if (roll > 0) { ctx.save(); ctx.globalAlpha = 0.35 * roll; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(x - 66, y - 4); ctx.lineTo(x - 66, y - 108); ctx.lineTo(x - 38, y - 146); ctx.lineTo(x + 18, y - 146); ctx.lineTo(x + 46, y - 108); ctx.lineTo(x + 46, y - 4); ctx.fill(); ctx.restore(); } const sx = x - 10 + roll * 190; poly(circ(sx, y - 75, 78, 22), k, CHALK, 8, 542); poly([[sx, y - 75], [sx + Math.cos(roll * 6) * 55, y - 75 + Math.sin(roll * 6) * 55]], k, CHALK, 5, 543); }
    function bread(x, y, split, k) { if (k <= 0) return; for (const d of [-1, 1]) { const cx = x + d * (32 + split * 38); poly(circ(0, 0, 1, 18).map(([a, b]) => [cx + a * 38, y + b * 26]), k, GOLD, 7, 550 + d); } }
    function table2(k) { poly([[270, 1215], [810, 1215]], k, CHALK, 9, 560); poly([[300, 1215], [300, GROUND]], k, CHALK, 7, 561); poly([[780, 1215], [780, GROUND]], k, CHALK, 7, 562); }
    function synagogue(x, k) { poly(box(x - 150, GROUND - 420, 300, 420), k, CHALK, 6, 570); poly([[x - 175, GROUND - 420], [x, GROUND - 520], [x + 175, GROUND - 420]], k, CHALK, 7, 571); poly([[x - 55, GROUND], [x - 55, GROUND - 270], [x + 55, GROUND - 270], [x + 55, GROUND]], k, GOLD, 6, 572); }
    function jesus(o) { return figure(Object.assign({ c: GOLD, noface: true, beard: true, skirt: true }, o)); }

    const s1 = { sab: wt('c1', 'sabado'), dom: wt('c1', 'domingo'), sen: wt('c1', 'senhor'), div: wt('c1', 'divide'), sec: wt('c1', 'seculos') };
    const s2 = { lem: wt('c2', 'lembrate'), san: wt('c2', 'santificar'), dez: wt('c2', 'dez'), sei: wt('c2', 'seis'), set: wt('c2', 'setimo') };
    const s3 = { cri: wt('c3', 'criacao'), gen: wt('c3', 'genesis'), jes: wt('c3', 'jesus'), sin: wt('c3', 'sinagoga'), pau: wt('c3', 'paulo'), ato: wt('c3', 'atos') };
    const s4 = { res: wt('c4', 'ressuscitou'), pri: wt('c4', 'primeiro'), ato: wt('c4', 'atos'), par: wt('c4', 'partir'), pau: wt('c4', 'paulo'), ofe: wt('c4', 'oferta') };
    const s5 = { det: wt('c5', 'detalhe'), apo: wt('c5', 'apocalipse'), sen: wt('c5', 'senhor'), nao: wt('c5', 'nao'), cri: wt('c5', 'cristaos'), dom: wt('c5', 'domingo'), gua: wt('c5', 'guarda'), mar: wt('c5', 'marcos') };
    const s6 = { col: wt('c6', 'colossenses'), nin: wt('c6', 'ninguem'), rom: wt('c6', 'romanos'), men: wt('c6', 'mente'), lad: wt('c6', 'lados'), dif: wt('c6', 'diferentes') };
    const s7 = ctaA('c7', 'sabado', 'domingo');

    function scene1(t) {
      big('SÁBADO', 540, 190, 160, t, 0.05, GOLD); txt('ou', 540, 310, 60, { w: 700 }); big('DOMINGO?', 540, 435, 150, t, 0.1, RED);
      week(660, 1, [6, 0], t, [GOLD, RED]);
      const pull = Math.sin(t * 5) * 22;
      const a = figure({ x: 270 + pull, y: GROUND, s: 2.1, c: GOLD, lean: -0.22, mood: 'shock', pose: { legs: [[0.5, 0.2], [-0.1, -0.2]], arms: [[1.5, 1.6], [1.35, 1.5]] } });
      const b = figure({ x: 810 + pull, y: GROUND, s: 2.1, dir: -1, c: RED, lean: -0.22, mood: 'shock', pose: { legs: [[0.5, 0.2], [-0.1, -0.2]], arms: [[1.5, 1.6], [1.35, 1.5]] } });
      poly([a.hands[0], [540 + pull, a.hands[0][1] + 14], b.hands[0]], 1, CHALK, 8, 501);
      big('DIA DO SENHOR', 540, 850, 72, t, s1.sen - 0.2, CHALK);
    }
    function scene2(t) {
      const b = B[1]; verse('ÊXODO 20:8', ['"Lembra-te do dia do sábado,', 'para o santificar."'], 150, GOLD, t, s2.lem, 52);
      tablets(330, 700, lin(t, b + 0.2, s2.dez + 0.4)); big('10 MANDAMENTOS', 330, 880, 46, t, s2.dez, CHALK);
      week(1500 - 40, lin(t, s2.sei - 0.5, s2.sei + 0.3), t > s2.set - 0.2 ? [6] : [], t, [GOLD]);
      const rest = t > s2.set - 0.2;
      if (!rest) { const sw = Math.sin(t * 9); const f = figure({ x: 790, y: GROUND, s: 2, c: BLUE, lean: 0.2 + 0.1 * sw, pose: arms([[1.3 + 0.7 * sw, 1.6 + 0.8 * sw], [1.1 + 0.7 * sw, 1.4 + 0.8 * sw]]) }); poly([f.hands[0], [f.hands[0][0] + 90, f.hands[0][1] + 60]], 1, CHALK, 8, 580); poly([[f.hands[0][0] + 75, f.hands[0][1] + 90], [f.hands[0][0] + 115, f.hands[0][1] + 35]], 1, CHALK, 12, 581); big('6 DIAS', 790, 780, 76, t, s2.sei, CHALK); }
      else { figure({ x: 840, y: GROUND + 165, s: 2, dir: -1, c: BLUE, mood: 'smile', pose: { legs: [[1.6, 1.55], [1.5, 1.45]], arms: [[0.5, 1.4], [0.3, 1.2]] } }); big('7º: DESCANSO', 790, 960, 56, t, s2.set, GOLD); txt('z z', 940, 1070 - 20 * Math.sin(t * 3), 60, { color: GOLD, w: 700 }); }
    }
    function scene3(t) {
      const b = B[2]; big('LADO SÁBADO', 540, 180, 108, t, b + 0.2, GOLD);
      verse('GÊNESIS 2:2-3', ['Deus descansou no sétimo dia', 'e o santificou'], 290, GOLD, t, s3.cri, 46);
      const j = lin(t, s3.jes - 0.3, s3.jes + 0.3), pau = t > s3.pau - 0.3;
      synagogue(820, lin(t, b + 0.4, b + 1.4));
      if (!pau) { if (j > 0) { const k = sm(t, s3.jes - 0.2, s3.sin + 1.2, x => x); jesus({ x: lerp(60, 640, k), y: GROUND, s: 2, a: j, pose: k < 1 ? walkP(t, 7) : IDLE }); wr('LUCAS 4:16', 660, 56, t, s3.jes, GOLD, 340); wr('"segundo o seu costume"', 750, 40, t, s3.sin, CHALK, 340); } }
      else { wr('ATOS 17:2', 660, 56, t, s3.pau, GOLD, 340); wr('Paulo, por três sábados', 750, 46, t, s3.pau + 0.4, CHALK, 340); figure({ x: 480, y: GROUND, s: 2, c: BLUE, beard: true, pose: arms([[1.6 + 0.5 * Math.sin(t * 6), 2.2], [0.8, 1.6]]) }); for (let i = 0; i < 2; i++) figure({ x: 110 + i * 130, y: GROUND, s: 1.5, c: [PINK, GREEN][i], skirt: i === 0, mood: 'smile', pose: { legs: [[1.4, 0], [1.3, 0.1]], arms: [[0.6, 1.4], [0.4, 1.2]] } }); }
    }
    function scene4(t) {
      const b = B[3]; big('LADO DOMINGO', 540, 180, 100, t, b + 0.2, RED);
      if (t < s4.ato - 0.25) { wr('1º DIA DA SEMANA', 330, 62, t, s4.pri, GOLD); wr('MATEUS 28:1-6', 420, 46, t, s4.res + 0.2, CHALK); tomb(600, GROUND, lin(t, b + 0.2, b + 1), sm(t, s4.res - 0.1, s4.res + 0.9)); const w = figure({ x: 200, y: GROUND, s: 1.9, c: PINK, skirt: true, bun: true, mood: t > s4.res ? 'shock' : 'sad', pose: arms(t > s4.res + 0.3 ? [[2.3, 2.8], [-2.3, -2.8]] : [[0.2, 0.3], [-0.1, -0.1]]) }); big('RESSUSCITOU', 540, 640, 90, t, s4.res, GOLD); }
      else if (t < s4.pau - 0.25) { verse('ATOS 20:7', ['"No primeiro dia da semana,', 'ajuntando-se os discípulos', 'para partir o pão"'], 300, RED, t, s4.ato, 48); table2(1); bread(540, 1170, sm(t, s4.par, s4.par + 0.6), 1); figure({ x: 200, y: GROUND, s: 1.9, c: BLUE, beard: true, mood: 'smile', pose: arms([[1.2, 1.7], [0.9, 1.5]]) }); figure({ x: 890, y: GROUND, s: 1.9, dir: -1, c: GREEN, mood: 'smile', pose: arms([[1.2, 1.7], [0.9, 1.5]]) }); }
      else { verse('1 CORÍNTIOS 16:2', ['"No primeiro dia da semana,', 'cada um de vós ponha de parte..."'], 300, RED, t, s4.pau, 46); poly(box(640, 1130, 220, 210), 1, GOLD, 8, 590); poly([[700, 1130], [800, 1130]], 1, BOARD, 12, 591); for (let i = 0; i < 4; i++) { const u = ((t - s4.pau) * 1.3 + i * 0.25) % 1; coin(750, lerp(820, 1125, u * u), 22); } const k = sm(t, s4.pau - 0.2, s4.ofe, x => x); figure({ x: lerp(80, 470, k), y: GROUND, s: 2, c: BLUE, mood: 'smile', pose: Object.assign({}, k < 1 ? walkP(t, 8) : IDLE, { arms: [[1.5, 1.8], [-0.1, -0.1]] }) }); }
    }
    function scene5(t) {
      const b = B[4]; wr('O DETALHE DO TEXTO', 170, 66, t, b + 0.2, GOLD);
      if (t < s5.cri - 0.2) { verse('APOCALIPSE 1:10', ['"Fui arrebatado em espírito', 'no DIA DO SENHOR"'], 280, CHALK, t, s5.apo, 52); week(760, lin(t, s5.sen - 0.3, s5.sen + 0.4), [], t, []); big('QUAL DIA?', 540, 920, 100, t, s5.nao, RED, -0.03); figure({ x: 540, y: GROUND, s: 1.7, c: BLUE, beard: true, mood: 'shock', pose: arms([[2.2 + 0.3 * Math.sin(t * 5), 3], [0.6, 1.4]]) }); }
      else {
        poly([[540, 280], [540, GROUND - 20]], lin(t, s5.cri - 0.2, s5.cri + 0.5), CHALK, 7, 600);
        wr('CRISTÃOS ANTIGOS', 340, 42, t, s5.cri, RED, 285); big('DOMINGO', 285, 470, 80, t, s5.dom, RED); wr('"dia do Senhor"', 580, 44, t, s5.dom + 0.2, CHALK, 285); figure({ x: 285, y: GROUND, s: 2, c: RED, mood: 'smile', pose: arms([[2.0 + 0.2 * Math.sin(t * 6), 2.6], [-0.1, -0.1]]) });
        if (t > s5.gua - 0.2) { wr('MARCOS 2:28', 340, 46, t, s5.gua, GOLD, 800); wr('"O Filho do homem', 470, 40, t, s5.mar, CHALK, 800); wr('até do sábado', 535, 40, t, s5.mar + 0.4, CHALK, 800); wr('é Senhor."', 600, 40, t, s5.mar + 0.8, CHALK, 800); figure({ x: 800, y: GROUND, s: 2, dir: -1, c: GOLD, mood: 'smile', pose: arms([[2.0 + 0.2 * Math.sin(t * 6 + 2), 2.6], [-0.1, -0.1]]) }); }
      }
    }
    function scene6(t) {
      const b = B[5]; wr('E TEM MAIS...', 170, 66, t, b + 0.1, GOLD);
      verse('COLOSSENSES 2:16', ['"Ninguém vos julgue... por causa', 'dos dias de festa... ou dos sábados"'], 250, CHALK, t, s6.col, 44);
      verse('ROMANOS 14:5', ['"Cada um esteja inteiramente', 'seguro em seu próprio ânimo."'], 560, CHALK, t, s6.rom, 46);
      const read = Math.sin(t * 3);
      for (const [x, d, c] of [[280, 1, GOLD], [800, -1, RED]]) { const f = figure({ x, y: GROUND, s: 1.7, dir: d, c, mood: t > s6.dif ? 'shock' : undefined, pose: arms([[1.1, 1.9 + 0.1 * read], [0.8, 1.7]]) }); const h = f.hands[0]; poly(box(h[0] - 45, h[1] - 70, 90, 70), 1, CHALK, 5, 610 + d); poly([[h[0], h[1] - 70], [h[0], h[1]]], 1, CHALK, 4, 612 + d); }
      big('?', 540, 1100 + 12 * read, 150, t, s6.dif, CHALK);
    }
    function scene7(t) { ctaScene(t, s7, B[6], 0, 'SÁBADO', 'DOMINGO'); }
    const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    const shake = t => 0;

    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.dom, 'pop'); cue(s1.sen, 'reveal'); cue(s1.div, 'crack', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.lem, 'reveal'); cue(s2.dez, 'pop'); cue(s2.sei, 'tap'); cue(s2.sei + 0.4, 'tap'); cue(s2.set, 'ding', { gain: 0.6 });
    cue(B[2], 'swoosh'); cue(s3.cri, 'pop'); cue(s3.jes, 'tap'); cue(s3.sin, 'ding', { gain: 0.5 }); cue(s3.pau, 'pop');
    cue(B[3], 'swoosh'); cue(s4.res - 0.1, 'riser', { dur: 0.9 }); cue(s4.res + 0.7, 'reveal'); cue(s4.ato, 'pop'); cue(s4.par, 'crack', { gain: 0.4 }); cue(s4.pau, 'pop'); cue(s4.ofe, 'coin');
    cue(B[4], 'swoosh'); cue(s5.apo, 'reveal'); cue(s5.nao, 'impact', { gain: 0.6 }); cue(s5.dom, 'pop'); cue(s5.mar, 'pop');
    cue(B[5], 'swoosh'); cue(s6.col, 'pop'); cue(s6.rom, 'pop'); cue(s6.dif, 'minus');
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
