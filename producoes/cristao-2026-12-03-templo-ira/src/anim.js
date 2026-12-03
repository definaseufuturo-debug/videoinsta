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
      big(lc, 280, 470, lc.length > 4 ? 92 : 130, t, c.a, GOLD); txt('ou', 540, 470, 56, { color: CHALK, w: 700, a: prog(t, c.a, c.a + 0.3) }); big(B1, 800, 470, B1.length > 4 ? 92 : 130, t, c.b, RED);
      const ck = sm(t, c.cmt - 0.1, c.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 710); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-320, -90, 640, 180, 50); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 680, 70, { a: ck }); txt('+ O VERSÍCULO', 540, 755, 46, { color: GOLD, a: lin(t, c.ver - 0.1, c.ver + 0.3) }); }
      if (t > c.mar - 0.1) { big('MARQUE QUEM', 540, 890, 74, t, c.mar, CHALK); big('VAI DISCORDAR', 540, 975, 74, t, c.mar, RED); }
      figure({ x: 210, y: GROUND, s: 1.25, c: PINK, skirt: true, bun: true, mood: 'smile', pose: arms([[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]]) }); figure({ x: 870, y: GROUND, s: 1.25, dir: -1, c: BLUE, mood: 'smile', pose: arms([[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]]) });
      const bk = sm(t, c.seg - 0.3, c.seg + 0.1, outBack), press = t > c.seg + 0.5;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1430); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-300, -52, 600, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1433, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1550, 46, { color: CHALK, a: lin(t, c.deb - 0.1, c.deb + 0.4) });
    }
    const ctaA = (cid, a, b) => ({ a: wt(cid, a), b: wt(cid, b), cmt: wt(cid, 'comenta'), ver: wt(cid, 'versiculo'), mar: wt(cid, 'marca'), seg: wt(cid, 'segue'), deb: wt(cid, 'debate') });
    const ctaCues = (c, B0) => { cue(B0, 'swoosh'); cue(c.a, 'pop'); cue(c.b, 'pop'); cue(c.cmt, 'sms'); cue(c.mar, 'pop'); cue(c.seg + 0.5, 'success'); };
    function temple(k, y = GROUND, top = 620) { poly([[90, top], [540, top - 190], [990, top], [90, top]], prog(k, 0, 0.5), CHALK, 7, 301); for (let i = 0; i < 6; i++) { const x = 140 + i * 160; poly([[x - 18, top + 20], [x - 18, y - 30]], prog(k, 0.2 + i * 0.05, 0.8), 'rgba(243,240,228,0.55)', 6, 302 + i); poly([[x + 18, top + 20], [x + 18, y - 30]], prog(k, 0.25 + i * 0.05, 0.85), 'rgba(243,240,228,0.55)', 6, 310 + i); } poly([[80, y - 28], [1000, y - 28]], prog(k, 0.5, 1), CHALK, 6, 320); }
    function table(x, w, flip, k = 1) { ctx.save(); ctx.translate(x + flip * 60, GROUND - Math.sin(flip * Math.PI) * 130); ctx.rotate(flip * 2.6); poly([[-w / 2, -120 * (1 - flip) + 0], [w / 2, -120 * (1 - flip)]], k, GOLD, 10, 330 + x); poly([[-w / 2 + 20, -120 * (1 - flip)], [-w / 2 + 20, -120 * (1 - flip) + 120]], k, GOLD, 8, 331 + x); poly([[w / 2 - 20, -120 * (1 - flip)], [w / 2 - 20, -120 * (1 - flip) + 120]], k, GOLD, 8, 332 + x); ctx.restore(); }
    function spill(x, t, t0) { const u = prog(t, t0, t0 + 0.9); for (let i = 0; i < 9; i++) { const vx = (hash(i + x) - 0.3) * 320, y = lerp(GROUND - 145, GROUND - 18, u * u) - Math.sin(u * Math.PI) * (80 + hash(i + 3) * 220); coin(x - 60 + i * 15 + vx * u, y, 16); } }
    function sheep(x, y, s, col, k) { poly(circ(0, 0, 1, 22).map(([a, b]) => [x + a * 70 * s, y - 70 * s + b * 42 * s]), k, col, 6, 340); poly(circ(x + 82 * s, y - 100 * s, 24 * s, 14), k, col, 6, 341); for (const d of [-40, -14, 16, 42]) poly([[x + d * s, y - 34 * s], [x + d * s, y]], k, col, 6, 342 + d); }
    function dove(x, y, t, i) { const f = Math.sin(t * 14 + i) * 22; poly([[x - 34, y - f], [x, y], [x + 34, y - f]], 1, CHALK, 6, 360 + i); }
    function whip(h, t, dir = 1) { const w = Math.sin(t * 9); poly([h, [h[0] + dir * 55, h[1] - 60 - 40 * w], [h[0] + dir * 130, h[1] - 40 + 50 * w], [h[0] + dir * 190, h[1] + 20 - 30 * w]], 1, RED, 6, 370); }
    function jesus(o) { return figure(Object.assign({ c: GOLD, noface: true, beard: true, skirt: true }, o)); }
    function angryFace(f, k) { const [x, y] = f.head; if (k <= 0) return; poly([[x - 10, y - 38], [x + 22, y - 22]], k, RED, 7, 380); poly([[x + 62, y - 38], [x + 34, y - 22]], k, RED, 7, 381); }

    const s1 = { chi: wt('c1', 'chicote'), exp: wt('c1', 'expulsou'), cri: wt('c1', 'cristao'), rai: wt('c1', 'raiva') };
    const s2 = { pas: wt('c2', 'pascoa'), boi: wt('c2', 'bois'), ove: wt('c2', 'ovelhas'), pom: wt('c2', 'pombas'), cam: wt('c2', 'cambistas'), chi: wt('c2', 'chicote'), for: wt('c2', 'fora'), der: wt('c2', 'derruba') };
    const s3 = { sim: wt('c3', 'sim'), efe: wt('c3', 'efesios'), ira: wt('c3', 'iraivos'), mar: wt('c3', 'marcos'), ind: wt('c3', 'indignacao'), tri: wt('c3', 'triste') };
    const s4 = { nao: wt('c4', 'nao'), tia: wt('c4', 'tiago'), efe: wt('c4', 'efesios'), tir: wt('c4', 'tirar'), jes: wt('c4', 'jesus'), nos: wt('c4', 'nossa'), def: wt('c4', 'defende') };
    const s5 = { det: wt('c5', 'detalhe'), mar: wt('c5', 'marcos'), ves: wt('c5', 'vespera'), olh: wt('c5', 'olha'), emb: wt('c5', 'embora'), tar: wt('c5', 'tarde'), seg: wt('c5', 'seguinte'), vir: wt('c5', 'vira') };
    const s6 = { exp: wt('c6', 'explica'), cas: wt('c6', 'casa'), nac: wt('c6', 'nacoes'), mui: wt('c6', 'muitos'), com: wt('c6', 'comercio'), est: wt('c6', 'estrangeiros') };
    const s7 = { pen: wt('c7', 'pense'), pro: wt('c7', 'protege'), org: wt('c7', 'orgulho'), dor: wt('c7', 'dorme'), pau: wt('c7', 'paulo'), sol: wt('c7', 'sol') };
    const s8 = ctaA('c8', 'sim', 'nao');

    function scene1(t) {
      temple(1);
      big('CRISTÃO PODE', 540, 180, 100, t, 0.05, CHALK); big('TER RAIVA?', 540, 305, 130, t, 0.1, RED, -0.03);
      const hit = prog(t, s1.exp, s1.exp + 0.6);
      table(560, 240, hit); if (hit > 0) spill(600, t, s1.exp); else for (let i = 0; i < 6; i++) coin(490 + i * 28, GROUND - 140, 16);
      const j = jesus({ x: 290, y: GROUND, pose: arms([[1.9 + 0.5 * Math.sin(t * 9), 2.2], [-0.4, -0.6]]) }); whip(j.hands[0], t);
      const run = sm(t, s1.exp, s1.exp + 2.4, x => x); for (let i = 0; i < 2; i++) figure({ x: 760 + i * 130 + run * 420, y: GROUND, s: 2.1, c: [BLUE, PINK][i], pose: run > 0 && run < 1 ? walkP(t + i, 13) : arms([[1.8, 2.4], [-1.8, -2.4]]), mood: 'shock' });
      dust(640, GROUND - 20, s1.exp + 0.2, t, 14);
    }
    function scene2(t) {
      const b = B[1]; temple(1);
      wr('JOÃO 2:13-17', 170, 70, t, b + 0.2, GOLD); wr('PERTO DA PÁSCOA', 270, 54, t, s2.pas, CHALK);
      sheep(870, GROUND, 1.25, CHALK, lin(t, s2.boi - 0.3, s2.boi + 0.3)); sheep(700, GROUND, 0.8, PINK, lin(t, s2.ove - 0.2, s2.ove + 0.3));
      if (t > s2.pom - 0.2) { poly(box(830, 760, 160, 130), lin(t, s2.pom - 0.2, s2.pom + 0.3), CHALK, 5, 351); dove(875, 830, t, 1); dove(945, 850, t, 2); }
      const fl = prog(t, s2.der, s2.der + 0.6); table(500, 210, fl); if (fl > 0) spill(530, t, s2.der); else if (t > s2.cam - 0.3) for (let i = 0; i < 6; i++) coin(430 + i * 28, GROUND - 140, 16);
      const go = sm(t, s2.for, s2.for + 2, x => x);
      figure({ x: 620 + go * 560, y: GROUND, s: 1.9, c: BLUE, a: lin(t, s2.cam - 0.4, s2.cam), pose: go > 0 ? walkP(t, 13) : { legs: [[1.4, 0], [1.3, 0.1]], arms: [[0.8, 1.6], [0.5, 1.4]] }, mood: go > 0 ? 'shock' : 'smile' });
      const k = sm(t, s2.pas, s2.chi - 0.3, x => x), x = lerp(-120, 220, k); const j = jesus({ x, y: GROUND, pose: k < 1 ? walkP(t, 7) : arms([[t > s2.for - 0.3 ? 1.9 + 0.5 * Math.sin(t * 9) : 0.8, t > s2.for - 0.3 ? 2.2 : 1.4], [-0.2, -0.2]]) });
      if (t > s2.chi - 0.1) { whip(j.hands[0], t); big('CHICOTE DE CORDAS', 540, 480, 68, t, s2.chi, RED, -0.03); }
      big('MESAS NO CHÃO', 540, 700, 76, t, s2.der + 0.1, GOLD);
    }
    function scene3(t) {
      const b = B[2]; big('LADO SIM', 540, 190, 120, t, b + 0.2, GOLD); wr('EXISTE IRA JUSTA', 300, 60, t, s3.sim + 0.2);
      verse('EFÉSIOS 4:26', ['"Irai-vos', 'e não pequeis."'], 370, GOLD, t, s3.efe, 60);
      verse('MARCOS 3:5', ['Jesus olhou "com indignação",', 'triste com a dureza do coração'], 660, GOLD, t, s3.mar, 44);
      const f = figure({ x: 300, y: GROUND, s: 1.65, c: BLUE, mood: 'sad', pose: arms([[1.4 + 0.15 * Math.sin(t * 7), 2.3], [-0.2, -0.2]]) }); angryFace(f, lin(t, s3.ira, s3.ira + 0.3));
      figure({ x: 780, y: GROUND, s: 1.5, dir: -1, c: PINK, skirt: true, bun: true, mood: 'sad', pose: { legs: [[1.4, 0], [1.3, 0.1]], arms: [[0.8, 1.6], [0.5, 1.4]] } });
      big('DEFENDE', 570, 1150, 54, t, s3.tri, GOLD);
    }
    function scene4(t) {
      const b = B[3]; big('LADO NÃO', 540, 190, 120, t, b + 0.2, RED); wr('CUIDADO COM A IRA', 300, 60, t, b + 0.7);
      if (t < s4.jes - 0.15) { verse('TIAGO 1:20', ['"A ira do homem não opera', 'a justiça de Deus."'], 370, RED, t, s4.tia, 52); verse('EFÉSIOS 4:31', ['"Toda a... ira', 'seja tirada de entre vós."'], 660, RED, t, s4.efe, 52); }
      else { big('ELE:', 290, 480, 70, t, s4.jes, GOLD); wr('A CASA DO PAI', 590, 52, t, s4.jes + 0.3, GOLD, 290); poly([[160, 840], [290, 710], [420, 840]], lin(t, s4.jes, s4.jes + 0.5), GOLD, 7, 401); poly(box(190, 840, 200, 130), lin(t, s4.jes + 0.2, s4.jes + 0.7), GOLD, 7, 402); big('NÓS:', 790, 480, 70, t, s4.nos, RED); big('?', 790, 780, 300, t, s4.def, RED, 0.08); poly([[540, 420], [540, 1000]], lin(t, s4.jes, s4.jes + 0.5), CHALK, 6, 403); }
      const f = figure({ x: 760, y: GROUND, s: 1.7, dir: -1, c: RED, mood: 'sad', pose: arms([[1.7 + 0.5 * Math.sin(t * 12), 2.4], [-1.2 - 0.4 * Math.sin(t * 11), -2]]) }); angryFace(f, 1);
      const stop = lin(t, b + 0.3, b + 0.8); figure({ x: 300, y: GROUND, s: 1.7, c: BLUE, a: stop, mood: 'shock', pose: arms([[1.5, 1.9], [1.2, 1.7]]) });
    }
    function scene5(t) {
      const b = B[4]; wr('O DETALHE QUE QUASE', 170, 58, t, b + 0.2, GOLD); wr('NINGUÉM CONTA', 250, 58, t, b + 0.8, GOLD);
      const day2 = t > s5.seg - 0.3;
      big(day2 ? 'DIA SEGUINTE' : 'VÉSPERA', 540, 420, 110, t, day2 ? s5.seg : s5.ves, day2 ? RED : CHALK); wr('MARCOS 11:11-15', 530, 48, t, s5.mar, CHALK);
      temple(1, GROUND, 800);
      if (!day2) {
        const sk = lin(t, s5.ves, s5.tar + 0.6), sx = lerp(180, 900, sk), sy = 700 - Math.sin(sk * Math.PI * 0.8) * 90 + sk * 60; poly(circ(sx, sy, 40, 18), 1, GOLD, 7, 410);
        const leave = sm(t, s5.emb - 0.1, s5.emb + 1.6, x => x), look = t > s5.olh && leave === 0;
        jesus({ x: 420 - leave * 560, y: GROUND, dir: leave > 0 ? -1 : (look && Math.sin((t - s5.olh) * 4) < 0 ? -1 : 1), pose: leave > 0 ? walkP(t, 7) : IDLE });
        table(760, 210, 0); for (let i = 0; i < 6; i++) coin(690 + i * 28, GROUND - 140, 16);
        big('OLHA TUDO... E SAI', 540, 1450, 58, t, s5.olh + 0.4, CHALK);
      } else {
        const k = sm(t, s5.seg - 0.3, s5.vir - 0.2, x => x), fl = prog(t, s5.vir, s5.vir + 0.6); table(660, 230, fl); if (fl > 0) spill(690, t, s5.vir); else for (let i = 0; i < 6; i++) coin(590 + i * 28, GROUND - 140, 16);
        jesus({ x: lerp(-100, 380, k), y: GROUND, pose: k < 1 ? walkP(t, 8) : arms([[1.9, 2.2], [-0.3, -0.4]]) });
        big('NÃO FOI NO IMPULSO?', 540, 650, 66, t, s5.vir + 0.3, GOLD);
      }
    }
    function scene6(t) {
      const b = B[5]; verse('MARCOS 11:17', ['"Minha casa será chamada', 'casa de oração', 'para TODAS AS NAÇÕES"'], 150, GOLD, t, s6.cas, 56);
      const k = lin(t, b + 0.2, b + 1); poly(box(90, 700, 900, 640), k, CHALK, 7, 420); txt('PÁTIO DE FORA', 540, 760, 48, { color: CHALK, a: lin(t, s6.mui, s6.mui + 0.4) });
      const m = lin(t, s6.com - 0.3, s6.com + 0.3); if (m > 0) { table(470, 190, 0, m); table(720, 190, 0, m); sheep(870, GROUND, 0.9, CHALK, m); for (let i = 0; i < 5; i++) coin(420 + i * 28, GROUND - 140, 15, m); figure({ x: 600, y: GROUND, s: 1.6, c: RED, a: m, pose: arms([[1.6 + 0.4 * Math.sin(t * 9), 2], [-1.2, -1.8]]) }); }
      const e = lin(t, b + 0.5, b + 1.2); figure({ x: 190, y: GROUND, s: 1.7, c: BLUE, a: e, mood: 'sad', pose: { legs: [[1.4, 0], [0.1, -1.5]], arms: [[1.6, 2.7], [1.4, 2.7]] } });
      big('SEM LUGAR PARA ORAR', 540, 880, 62, t, s6.est, RED);
      txt('(leitura de muitos estudiosos)', 540, 970, 36, { color: CHALK, w: 700, a: lin(t, s6.mui, s6.mui + 0.4) });
    }
    function scene7(t) {
      const b = B[6]; big('SUA RAIVA...', 540, 190, 100, t, s7.pen, CHALK);
      if (t < s7.dor - 0.15) {
        poly([[540, 330], [540, 1000]], lin(t, b + 0.2, b + 0.8), CHALK, 7, 430); big('PROTEGE', 285, 400, 66, t, s7.pro, GOLD); big('ALGUÉM?', 285, 485, 66, t, s7.pro + 0.2, GOLD); big('OU SÓ O', 795, 400, 66, t, s7.org - 0.3, RED); big('ORGULHO?', 795, 485, 66, t, s7.org, RED);
        figure({ x: 330, y: GROUND, s: 1.9, dir: -1, c: GOLD, pose: arms([[1.5, 1.6], [-1.5, -1.6]]) }); figure({ x: 130, y: GROUND, s: 1.2, c: PINK, skirt: true, bun: true, mood: 'sad' });
        const f = figure({ x: 800, y: GROUND, s: 1.9, dir: -1, c: RED, lean: -0.15, pose: arms([[0.5, -0.9], [-0.5, 0.9]]) }); angryFace(f, 1);
      } else {
        const sk = lin(t, s7.dor, s7.sol + 1.2); const sy = lerp(520, 1030, sk); poly(circ(850, sy, 80, 26), 1, GOLD, 9, 431); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; poly([[850 + Math.cos(a) * 105, sy + Math.sin(a) * 105], [850 + Math.cos(a) * 135, sy + Math.sin(a) * 135]], 1, GOLD, 6, 432 + i); }
        poly([[640, 1115], [1010, 1115]], 1, CHALK, 7, 450);
        verse('EFÉSIOS 4:26', ['"Não se ponha o sol', 'sobre a vossa ira."'], 310, GOLD, t, s7.pau, 56);
        poly([[110, 1260], [600, 1260]], 1, CHALK, 8, 451); poly([[110, 1170], [110, GROUND]], 1, CHALK, 8, 452); poly([[600, 1220], [600, GROUND]], 1, CHALK, 8, 453);
        const f = figure({ x: 480, y: 1235, s: 1.9, fall: 1, dir: 1, c: BLUE, noface: true }); txt('grr...', 330, 1060 + Math.sin(t * 4) * 12, 64, { color: RED, w: 700 });
      }
    }
    function scene8(t) { ctaScene(t, s8, B[7], 0, 'SIM', 'NÃO'); }
    const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
    const shake = t => { for (const a of [s1.exp, s2.der, s5.vir]) if (t >= a && t < a + 0.5) return 14 * (1 - prog(t, a, a + 0.5)); return 0; };

    cue(0.15, 'impact', { gain: 0.6 }); cue(s1.chi, 'whoosh'); cue(s1.exp, 'crack'); cue(s1.exp + 0.15, 'coin'); cue(s1.rai, 'impact', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.boi, 'pop'); cue(s2.ove, 'pop'); cue(s2.pom, 'swoosh'); cue(s2.cam, 'coin'); cue(s2.chi, 'whoosh'); cue(s2.der, 'crack'); cue(s2.der + 0.3, 'coin');
    cue(B[2], 'swoosh'); cue(s3.sim, 'ding', { gain: 0.6 }); cue(s3.efe, 'pop'); cue(s3.mar, 'pop'); cue(s3.tri, 'reveal');
    cue(B[3], 'swoosh'); cue(s4.nao, 'error', { gain: 0.5 }); cue(s4.tia, 'pop'); cue(s4.efe, 'pop'); cue(s4.jes, 'reveal'); cue(s4.def, 'impact', { gain: 0.6 });
    cue(B[4], 'swoosh'); cue(s5.det, 'riser', { dur: 1.2 }); cue(s5.olh, 'tap'); cue(s5.emb, 'tap'); cue(s5.seg, 'reveal'); cue(s5.vir, 'crack'); cue(s5.vir + 0.2, 'coin');
    cue(B[5], 'swoosh'); cue(s6.cas, 'reveal'); cue(s6.com, 'coin'); cue(s6.est, 'minus');
    cue(B[6], 'swoosh'); cue(s7.pro, 'pop'); cue(s7.org, 'pop'); cue(s7.dor, 'swoosh'); cue(s7.pau, 'reveal');
    ctaCues(s8, B[7]);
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
