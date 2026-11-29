/*
 * "DEBATE DA FÉ: FALAR EM BATISMO DE BEBÊ?" em LOUSA DE GIZ ANIMADA, 9:16 (@e_cosdafe). Lado SIM dourado x NÃO vermelho.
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
    let shakeAmt = 0;

    const s1 = { bat: wt('c1', 'batizar'), beb: wt('c1', 'bebe'), dec: wt('c1', 'decidiu'), div: wt('c1', 'dividem') };
    const s2 = { lad: wt('c2', 'lados'), tex: wt('c2', 'texto'), big: wt('c2', 'biblia') };
    const s3 = { sim: wt('c3', 'sim'), atos: wt('c3', 'atos'), car: wt('c3', 'carcereiro'), cas: wt('c3', 'casa'), est: wt('c3', 'estefanas'), ped: wt('c3', 'pedro'), pro: wt('c3', 'promessa'), fil: wt('c3', 'filhos') };
    const s4 = { jes: wt('c4', 'jesus'), men: wt('c4', 'meninos'), cri: wt('c4', 'crianca'), fam: wt('c4', 'familia') };
    const s5 = { nao: wt('c5', 'nao'), mar: wt('c5', 'marcos'), crer: wt('c5', 'crer'), pri: wt('c5', 'primeiro'), bap: wt('c5', 'batizar'), eti: wt('c5', 'etiope'), imp: wt('c5', 'impede'), res: wt('c5', 'resposta'), cres: wt('c5', 'cres'), cor: wt('c5', 'coracao') };
    const s6 = { jes: wt('c6', 'jesus'), dis: wt('c6', 'discipulos'), mat: wt('c6', 'mateus'), atos: wt('c6', 'atos'), pal: wt('c6', 'palavra') };
    const s7 = { det: wt('c7', 'detalhe'), col: wt('c7', 'colossenses'), cir: wt('c7', 'circuncisao'), oit: wt('c7', 'oitavo'), ali: wt('c7', 'alianca'), fil: wt('c7', 'filhos'), out: wt('c7', 'outros'), beb: wt('c7', 'bebe') };
    const s8 = { sim: wt('c8', 'sim'), nao: wt('c8', 'nao'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), seg: wt('c8', 'segue'), deb: wt('c8', 'dia'), am: wt('c8', 'amanha') };
    const shake = t => 0;
    const HDR = (t, s, t0, col = GOLD) => write(s, 540, 175, 60, sm(t, t0 + 0.1, t0 + 1.0, x => x), { color: col });
    const houseP = (x, y, k) => { poly([[x, y], [x, y - 200], [x - 50, y - 200], [x + 110, y - 330], [x + 270, y - 200], [x + 220, y - 200], [x + 220, y], [x, y]], k, CHALK, 7, 81); };
    const doorP = (x, y, k) => poly([[x + 70, y], [x + 70, y - 120], [x + 150, y - 120], [x + 150, y]], k, GOLD, 6, 82);
    const tablet = (x, y, w, h, k, col = CHALK) => { poly(box(x - w / 2, y - h / 2, w, h), k, col, 7, 91); };
    const armsUp = (t, ph = 0) => [[2.4 + 0.3 * Math.sin(t * 6 + ph), 2.7], [-0.15, -0.1]];
    const say = (x, y, w, h, s, size, k, tx, ty, col) => { if (k > 0) bubble(x, y, w, h, s, size, k, tx, ty, col); };
    function splitBoard(t, t0) { const u = t - t0; poly([[540, 160], [540, 1540]], prog(u, 0.1, 0.7), CHALK, 8, 131); }
    // CTA padrão (última cena): headline, dois lados, comenta, marca, segue
    function ctaScene(t, B0, A, L1, L2, c1, c2, extra) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B0 + 0.15, B0 + 0.6)), stroke: 14 });
      const jk = prog(t, A.a - 0.1, A.a + 0.3), dk = prog(t, A.b - 0.1, A.b + 0.3);
      txt(L1, 290, 520, (extra[2] || 84), { color: c1, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 12 }); txt('ou', 540, 520, 50, { color: CHALK, w: 700, a: jk }); txt(L2, 790, 520, (extra[2] || 84), { color: c2, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 12 });
      const ck = sm(t, A.cmt - 0.1, A.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, A.ver - 0.1, A.ver + 0.3) }); }
      if (t > A.mar - 0.1) { const m3 = sm(t, A.mar - 0.1, A.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: m3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: m3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, A.seg - 0.3, A.seg + 0.1, outBack), press = t > A.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt(extra[0], 540, 1490, 42, { color: CHALK, a: sm(t, A.deb - 0.1, A.deb + 0.4) });
      if (extra[1]) txt(extra[1], 540, 1560, 36, { color: GOLD, a: sm(t, A.am - 0.1, A.am + 0.4) });
    }
    const crossP = (x, y, k, col = CHALK) => { poly([[x, y], [x, y - 360]], k, col, 9, 301); poly([[x - 100, y - 270], [x + 100, y - 270]], k, col, 9, 302); };
    const xmark = (x, y, r, k) => { poly([[x - r, y - r], [x + r, y + r]], k, RED, 12, 311); poly([[x + r, y - r], [x - r, y + r]], prog(k, 0.4, 1) , RED, 12, 312); };
    function flame(x, y, s, k, t, col = GOLD) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.globalAlpha = 0.9; const f = 1 + 0.12 * Math.sin(t * 14 + x); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -24, -4, -62 * f); ctx.quadraticCurveTo(2, -40, 10, -48); ctx.quadraticCurveTo(30, -24, 0, 0); ctx.fill(); ctx.restore(); }
    function wave(x, y, w, k, t, col = CHALK) { if (k <= 0) return; const p = []; for (let i = 0; i <= 24; i++) p.push([x + (i / 24 - 0.5) * w, y + Math.sin(i * 0.9 + t * 8) * 9]); poly(p, k, col, 5, 61); }
    function book(x, y, k, col = CHALK) { poly(box(x - 70, y - 90, 140, 180), k, col, 7, 71); poly([[x - 40, y - 50], [x + 40, y - 50]], prog(k, 0.4, 1), col, 5, 72); poly([[x - 40, y - 10], [x + 40, y - 10]], prog(k, 0.5, 1), col, 5, 73); poly([[x - 40, y + 30], [x + 20, y + 30]], prog(k, 0.6, 1), col, 5, 74); }
    function cymbals(x, y, k, t, col = RED) { if (k <= 0) return; const sh = Math.sin(t * 30) * 4 * k; poly([[x - 110, y - 40 + sh], [x - 10, y - 10], [x - 110, y + 30 - sh]], k, col, 9, 81); poly([[x + 110, y - 40 - sh], [x + 10, y - 10], [x + 110, y + 30 + sh]], k, col, 9, 82); }
    const sp = (t, ph = 0, a0 = 1.2) => ({ legs: IDLE.legs, arms: [[a0 + 0.3 * Math.sin(t * 6 + ph), a0 + 0.4], [-0.1, -0.1]] });
    function font(x, y, k, t) { if (k <= 0) return; poly([[x - 120, y - 70], [x - 95, y], [x + 95, y], [x + 120, y - 70]], k, BLUE, 8, 401); poly([[x, y], [x, y + 60]], k, BLUE, 8, 402); poly([[x - 70, y + 60], [x + 70, y + 60]], k, BLUE, 8, 403); wave(x, y - 70, 220, k, t, BLUE); }
    function drops(x, y0, y1, t0, t, n = 4) { for (let i = 0; i < n; i++) { const u = ((t - t0 - i * 0.18) % 0.9) / 0.9; if (t < t0 + i * 0.18 || u < 0) continue; ctx.fillStyle = BLUE; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x + (i - (n - 1) / 2) * 22, lerp(y0, y1, u * u), 7, 0, TAU); ctx.fill(); ga(1); } }
    function water(x, w, y, t, k) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = 0.28 * k; ctx.fillStyle = BLUE; ctx.fillRect(x, y, w, GROUND - y + 30); ctx.restore(); wave(x + w / 2, y, w, k, t, BLUE); }
    function scene1(t) {
      txt('BATISMO', 540, 215, 150, { color: GOLD, stroke: 14, rot: -0.02 });
      txt('DE BEBÊ?', 540, 395, 170, { color: RED, stroke: 14, rot: 0.02, scale: 1 + 0.025 * Math.sin(t * 5) });
      // mãe com bebê no colo, junto da pia
      const mk = sm(t, 0.2, 1.2, x => x), mx = lerp(-100, 190, mk), w = mk < 1 ? walkP(t) : IDLE;
      const m = figure({ x: mx, y: GROUND, c: PINK, skirt: true, bun: true, s: 2.4, pose: Object.assign({}, w, { arms: [[0.9, 1.5], w.arms[1]] }), mood: 'smile' });
      figure({ x: m.hands[0][0] + 24, y: m.hands[0][1] + 70, c: CHALK, s: 0.8, pose: IDLE, mood: 'smile', fall: 0 });
      font(560, GROUND - 90, sm(t, 0.3, 1.2, x => x), t);
      drops(560, GROUND - 330, GROUND - 170, 0.9, t, 3);
      // adulto que decidiu
      const ak = prog(t, s1.dec - 0.2, s1.dec + 0.4);
      figure({ x: 900, y: GROUND, dir: -1, c: BLUE, s: 2.4, pose: { legs: IDLE.legs, arms: [[2.5 + 0.3 * Math.sin(t * 6) * ak, 2.7], [-0.1, -0.1]] }, mood: 'smile' });
      if (ak > 0) txt('EU ESCOLHI', 800, 690, 54, { color: BLUE, a: ak, stroke: 10 });
      if (t > s1.bat - 0.2) txt('OU SÓ QUEM JÁ ESCOLHEU?', 540, 1500, 46, { color: CHALK, a: sm(t, s1.beb, s1.beb + 0.6), stroke: 8 });
      if (t > s1.div) { txt('SIM', 200, 1010, 90, { color: GOLD, scale: outBack(prog(t, s1.div - 0.1, s1.div + 0.3)), stroke: 12 }); txt('NÃO', 880, 1010, 90, { color: RED, scale: outBack(prog(t, s1.div + 0.1, s1.div + 0.4)), stroke: 12 }); }
    }
    function scene2(t) {
      splitBoard(t, B[1]); txt('x', 540, 860, 80, { color: CHALK, a: prog(t - B[1], 0.4, 0.8), w: 700 });
      write('OS DOIS LADOS', 540, 250, 76, sm(t, B[1] + 0.2, B[1] + 1.2, x => x), { color: CHALK, stroke: 10 });
      const lk = sm(t, s2.lad - 0.1, s2.lad + 0.5);
      txt('SIM', 290, 520, 150, { color: GOLD, scale: outBack(lk), stroke: 14 }); txt('NÃO', 790, 520, 150, { color: RED, scale: outBack(sm(t, s2.lad + 0.15, s2.lad + 0.65)), stroke: 14 });
      figure({ x: 250, y: GROUND, s: 2.4, c: GOLD, pose: sp(t, 0, 1.4), mood: 'smile' }); figure({ x: 830, y: GROUND, s: 2.4, dir: -1, c: RED, pose: sp(t, 1, 1.4), mood: 'smile' });
      if (t > s2.tex) { const k = sm(t, s2.tex, s2.tex + 0.5); book(540, 1160, k); }
      if (t > s2.big) txt('SÓ A BÍBLIA', 540, 760, 64, { color: GOLD, a: sm(t, s2.big, s2.big + 0.4), stroke: 10 });
    }
    function scene3(t) {
      txt('LADO SIM', 540, 190, 100, { color: GOLD, scale: outBack(prog(t, s3.sim - 0.1, s3.sim + 0.3)), stroke: 12 });
      const tk = sm(t, s3.atos - 0.2, s3.atos + 0.7); tablet(540, 350, 760, 130, tk, GOLD); txt('ATOS 16:33 · O CARCEREIRO', 540, 350, 48, { color: GOLD, a: tk });
      houseP(120, GROUND, sm(t, s3.cas - 0.3, s3.cas + 0.7, x => x));
      const hk = sm(t, s3.cas, s3.cas + 0.4);
      [[170, BLUE, 1.9, 0], [260, PINK, 1.7, 1], [350, GREEN, 1.1, 0]].forEach(([x, c, s, sk], i) => { figure({ x, y: GROUND, c, s, skirt: !!sk, bun: !!sk, pose: sp(t, i, 1.7), mood: 'smile', a: hk }); drops(x, GROUND - 400, GROUND - 270 * s / 1.9 - 60, s3.cas + 0.3 + i * 0.1, t, 2); });
      const ek = sm(t, s3.est - 0.2, s3.est + 0.7); tablet(540, 560, 760, 120, ek, GOLD); txt('1 CORÍNTIOS 1:16 · ESTÉFANAS', 540, 560, 42, { color: GOLD, a: ek });
      [[700, PINK], [800, BLUE], [900, GREEN]].forEach(([x, c], i) => figure({ x, y: GROUND, c, s: i === 2 ? 1.2 : 1.7, skirt: i === 0, bun: i === 0, pose: sp(t, i + 3, 1.7), mood: 'smile', a: sm(t, s3.est - 0.1 + i * 0.1, s3.est + 0.4 + i * 0.1) }));
      const pk = sm(t, s3.ped - 0.2, s3.ped + 0.7); tablet(540, 760, 760, 150, pk, GOLD); txt('ATOS 2:39', 540, 730, 50, { color: GOLD, a: pk }); txt('A PROMESSA É PARA VÓS E VOSSOS FILHOS', 540, 800, 32, { color: CHALK, a: sm(t, s3.pro - 0.2, s3.pro + 0.4) });
      if (t > s3.fil - 0.1) txt('CASA INTEIRA', 540, 915, 80, { color: GOLD, scale: outBack(prog(t, s3.fil - 0.1, s3.fil + 0.3)), stroke: 12 });
    }
    function scene4(t) {
      write('MARCOS 10:14', 540, 190, 70, sm(t, B[3] + 0.1, B[3] + 1, x => x), { color: GOLD, stroke: 8 });
      const lk = sm(t, s4.jes - 0.2, s4.jes + 0.6); ctx.save(); ctx.translate(200, 900); const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 230); gl.addColorStop(0, 'rgba(255,211,107,0.55)'); gl.addColorStop(1, 'rgba(255,211,107,0)'); ctx.globalAlpha = lk; ctx.fillStyle = gl; ctx.fillRect(-240, -240, 480, 480); ctx.restore();
      crossP(200, GROUND - 40, lk, GOLD);
      bubble(640, 520, 640, 250, '', 44, prog(t, s4.jes, s4.jes + 0.3), 250, 760, GOLD);
      txt('DEIXAI VIR A MIM', 640, 490, 54, { color: GOLD, a: sm(t, s4.jes + 0.1, s4.jes + 0.4) }); txt('OS MENINOS', 640, 560, 66, { color: CHALK, a: sm(t, s4.men - 0.1, s4.men + 0.3) });
      [[BLUE, 1.2], [PINK, 1.0], [GREEN, 1.3], [CHALK, 0.9]].forEach(([c, s], i) => { const k = sm(t, s4.men - 0.2 + i * 0.25, s4.men + 1.4 + i * 0.25, x => x), x = lerp(1050, 360 + i * 120, k); figure({ x, y: GROUND, c, s: s * 1.5, dir: -1, skirt: i === 1, pose: k < 1 ? walkP(t + i, 10) : sp(t, i, 1.6), mood: 'smile' }); });
      if (t > s4.cri) txt('CRIANÇA TAMBÉM É', 540, 1480, 50, { color: CHALK, a: sm(t, s4.cri, s4.cri + 0.4), stroke: 8 }); if (t > s4.fam - 0.1) txt('DA FAMÍLIA DA FÉ', 540, 1560, 66, { color: GOLD, scale: outBack(prog(t, s4.fam - 0.1, s4.fam + 0.3)), stroke: 12 });
    }
    function scene5(t) {
      txt('LADO NÃO', 540, 190, 100, { color: RED, scale: outBack(prog(t, s5.nao - 0.1, s5.nao + 0.3)), stroke: 12 });
      const tk = sm(t, s5.mar - 0.2, s5.mar + 0.7); tablet(540, 340, 760, 130, tk, RED); txt('MARCOS 16:16', 540, 340, 54, { color: RED, a: tk });
      if (t > s5.crer - 0.2) { const a = sm(t, s5.crer - 0.2, s5.crer + 0.3); txt('1 CRER', 280, 540, 74, { color: GOLD, a, scale: outBack(prog(t, s5.crer - 0.2, s5.crer + 0.2)), stroke: 10 }); }
      if (t > s5.pri) { const a = sm(t, s5.bap - 0.2, s5.bap + 0.3); poly([[450, 540], [590, 540], [560, 515]], sm(t, s5.pri, s5.pri + 0.4), CHALK, 8, 421); poly([[590, 540], [560, 565]], sm(t, s5.pri + 0.3, s5.pri + 0.5), CHALK, 8, 422); txt('2 BATIZAR', 800, 540, 68, { color: BLUE, a, scale: outBack(prog(t, s5.bap - 0.2, s5.bap + 0.2)), stroke: 10 }); }
      const ek = sm(t, s5.eti - 0.2, s5.eti + 0.6); tablet(540, 700, 760, 90, ek, RED); txt('ATOS 8:36-37 · O ETÍOPE', 540, 700, 42, { color: RED, a: ek });
      const ex = lerp(-100, 230, sm(t, s5.eti - 0.2, s5.eti + 0.8, x => x));
      figure({ x: ex, y: GROUND, c: BLUE, s: 2, pose: t < s5.eti + 0.8 ? walkP(t) : IDLE, mood: t > s5.imp ? 'shock' : 'smile' }); water(380, 300, GROUND - 120, t, sm(t, s5.imp - 0.3, s5.imp + 0.4));
      say(330, 850, 520, 130, 'O QUE IMPEDE\nEU SER BATIZADO?', 36, prog(t, s5.imp - 0.1, s5.imp + 0.25), 240, 1000, BLUE);
      figure({ x: 930, y: GROUND, dir: -1, c: GOLD, s: 2, beard: true, pose: sp(t, 2, 1.4), mood: 'smile', a: sm(t, s5.res - 0.2, s5.res + 0.3) });
      say(730, 990, 470, 130, 'SE CRÊS DE TODO\nO CORAÇÃO', 36, prog(t, s5.cres - 0.1, s5.cres + 0.25), 900, 1090, GOLD);
      if (t > s5.cor) txt('♥', 540, 1180, 120, { color: PINK, a: sm(t, s5.cor, s5.cor + 0.3), scale: 1 + 0.06 * Math.sin(t * 8) });
    }
    function scene6(t) {
      txt('MATEUS 28:19', 540, 190, 76, { color: RED, a: sm(t, B[5] + 0.1, B[5] + 0.7), stroke: 10 });
      const jk = sm(t, s6.jes - 0.2, s6.jes + 0.6); ctx.save(); ctx.translate(200, 520); const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 200); gl.addColorStop(0, 'rgba(255,211,107,0.5)'); gl.addColorStop(1, 'rgba(255,211,107,0)'); ctx.globalAlpha = jk; ctx.fillStyle = gl; ctx.fillRect(-210, -210, 420, 420); ctx.restore();
      flame(200, 570, 2.2, jk, t); txt('FAZEI DISCÍPULOS', 640, 440, 62, { color: GOLD, a: sm(t, s6.jes + 0.2, s6.jes + 0.7), stroke: 10 }); txt('E BATIZAI-OS', 640, 530, 62, { color: BLUE, a: sm(t, s6.dis + 0.3, s6.dis + 0.8), stroke: 10 });
      [[GOLD, 0], [PINK, 1], [GREEN, 2]].forEach(([c, i]) => { const k = sm(t, s6.dis - 0.2 + i * 0.3, s6.dis + 1.6 + i * 0.3, x => x); figure({ x: lerp(-60, 170 + i * 150, k), y: GROUND, c, s: 1.8, skirt: i === 1, pose: k < 1 ? walkP(t + i, 9) : sp(t, i, 1.5), mood: 'smile' }); });
      water(640, 400, GROUND - 100, t, sm(t, s6.dis + 0.2, s6.dis + 0.8));
      const ak = sm(t, s6.atos - 0.2, s6.atos + 0.7); tablet(540, 860, 760, 120, ak, GOLD); txt('ATOS 2:41', 540, 860, 54, { color: GOLD, a: ak });
      if (t > s6.pal - 0.1) { txt('RECEBERAM A PALAVRA', 540, 990, 54, { color: CHALK, a: sm(t, s6.pal - 0.1, s6.pal + 0.4), stroke: 8 }); txt('= BATIZADOS', 540, 1070, 74, { color: BLUE, scale: outBack(prog(t, s6.pal + 0.4, s6.pal + 0.8)), stroke: 12 }); book(540, 1230, sm(t, s6.pal, s6.pal + 0.6), GOLD); }
    }
    function scene7(t) {
      txt('O DETALHE', 540, 190, 100, { color: GOLD, scale: outBack(prog(t, s7.det - 0.1, s7.det + 0.3)), stroke: 12 });
      const tk = sm(t, s7.col - 0.2, s7.col + 0.7); tablet(540, 330, 760, 110, tk, GOLD); txt('COLOSSENSES 2:11-12', 540, 330, 48, { color: GOLD, a: tk });
      if (t > s7.cir - 0.1) { txt('CIRCUNCISÃO: 8º DIA DE VIDA', 540, 440, 44, { color: CHALK, a: sm(t, s7.cir - 0.1, s7.cir + 0.4), stroke: 8 }); }
      for (let i = 0; i < 8; i++) { const k = sm(t, s7.oit - 1.2 + i * 0.13, s7.oit - 0.8 + i * 0.13), last = i === 7, x = 120 + i * 120; poly(box(x - 40, 500, 80, 80), k, last ? GOLD : CHALK, 6, 440 + i); txt(String(i + 1), x, 541, 42, { color: last ? GOLD : CHALK, a: k }); }
      if (t > s7.oit) { const k = sm(t, s7.oit, s7.oit + 0.5); txt('ALIANÇA', 540, 660, 56, { color: GOLD, a: sm(t, s7.ali - 0.1, s7.ali + 0.4), stroke: 10 }); }
      figure({ x: 220, y: GROUND, s: 2.3, c: GOLD, pose: sp(t, 0, 1.3), mood: 'smile', a: sm(t, s7.ali - 0.2, s7.ali + 0.4) });
      say(300, 830, 440, 160, 'A ALIANÇA\nINCLUÍA OS FILHOS', 36, prog(t, s7.ali, s7.ali + 0.3), 230, 990, GOLD);
      figure({ x: 860, y: GROUND, s: 2.3, dir: -1, c: RED, pose: sp(t, 1, 1.0), mood: 'shock', a: sm(t, s7.out - 0.2, s7.out + 0.4) });
      say(780, 830, 440, 160, 'MAS NÃO DIZ QUE\nHAVIA BEBÊ', 36, prog(t, s7.beb - 0.4, s7.beb - 0.1), 850, 990, RED);
    }
    function scene8(t) { ctaScene(t, B[7], { a: s8.sim, b: s8.nao, cmt: s8.cmt, ver: s8.ver, mar: s8.mar, seg: s8.seg, deb: s8.deb, am: s8.am }, 'SIM', 'NÃO', GOLD, RED, ['TODO DIA UM DEBATE DA FÉ', 'AMANHÃ: DEPRESSÃO É FALTA DE FÉ?', 130]); }
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
    cue(0.2, 'wind', { dur: 5 }); cue(0.5, 'pop'); cue(s1.dec, 'pop'); cue(s1.div, 'reveal');
    cue(B[1], 'swoosh'); cue(s2.lad, 'pop'); cue(s2.lad + 0.15, 'pop'); cue(s2.tex, 'reveal');
    cue(B[2], 'swoosh'); cue(s3.sim, 'pop'); cue(s3.atos, 'reveal'); cue(s3.cas, 'ding', { gain: 0.5 }); cue(s3.est, 'reveal'); cue(s3.ped, 'reveal'); cue(s3.fil, 'impact', { gain: 0.4 });
    cue(B[3], 'swoosh'); cue(s4.jes, 'ding', { gain: 0.5 }); cue(s4.men, 'pop'); cue(s4.fam, 'success', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.nao, 'pop'); cue(s5.mar, 'reveal'); cue(s5.crer, 'pop'); cue(s5.bap, 'pop'); cue(s5.imp, 'pop'); cue(s5.cres, 'ding', { gain: 0.5 });
    cue(B[5], 'swoosh'); cue(s6.jes, 'ding', { gain: 0.5 }); cue(s6.atos, 'reveal'); cue(s6.pal, 'pop');
    cue(B[6], 'swoosh'); cue(s7.det, 'pop'); cue(s7.col, 'reveal'); cue(s7.oit, 'pop'); cue(s7.ali, 'ding', { gain: 0.5 }); cue(s7.beb - 0.4, 'minus');
    cue(B[7], 'swoosh'); cue(s8.sim, 'pop'); cue(s8.nao, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); cue(s8.seg + 0.3, 'success');
    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }

    cues.sort((a, b) => a.t - b.t);
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
      const sh = shake(t); if (sh > 0.1) ctx.translate((hash(Math.floor(t * 40)) - 0.5) * sh, (hash(Math.floor(t * 40) + 9) - 0.5) * sh);
      sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
      const u = t - B[i]; if (i > 0 && u < 0.35) { const k = u / 0.35, ex = W * k; ctx.save(); ctx.beginPath(); ctx.rect(ex, 34, W - ex - 34, H - 68); ctx.clip(); ctx.drawImage(bgc, 0, 0); ctx.restore(); ctx.save(); ctx.fillStyle = '#d8cdb0'; rr(ex - 70, 700, 110, 420, 18); ctx.fill(); ctx.fillStyle = '#3a2a1a'; rr(ex - 70, 1060, 110, 60, 14); ctx.fill(); ctx.restore(); }
      ctx.drawImage(FRAME, 0, 0);
      captions(t);
    }
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
