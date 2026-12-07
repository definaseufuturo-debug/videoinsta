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
    const s1 = { sac: wt('c1', 'sacrificasse'), fil: wt('c1', 'filho'), foi: wt('c1', 'foi'), gen: wt('c1', 'genesis'), bom: wt('c1', 'bom') };
    const s2 = { cem: wt('c2', 'cem'), isa: wt('c2', 'isaque'), toma: wt('c2', 'toma'), uni: wt('c2', 'unico'), hol: wt('c2', 'holocausto'), mad: wt('c2', 'madrugada') };
    const s3 = { tres: wt('c3', 'tres'), len: wt('c3', 'lenha'), cor: wt('c3', 'cordeiro'), pro: wt('c3', 'provera'), alt: wt('c3', 'altar'), faca: wt('c3', 'faca') };
    const s4 = { anj: wt('c4', 'anjo'), abr: wt('c4', 'abraao'), est: wt('c4', 'estendas'), tem: wt('c4', 'temes'), car: wt('c4', 'carneiro'), chi: wt('c4', 'chifres'), pro: wt('c4', 'proverá'.normalize('NFD').replace(/[̀-ͯ]/g, '')) };
    const s5 = { lado: wt('c5', 'lado'), tes: wt('c5', 'teste'), heb: wt('c5', 'hebreus'), res: wt('c5', 'ressuscitar'), conf: wt('c5', 'confianca') };
    const s6 = { lado: wt('c6', 'lado'), inc: wt('c6', 'incomoda'), jer: wt('c6', 'jeremias'), nun: wt('c6', 'nunca'), viv: wt('c6', 'vivo') };
    const s7 = { det: wt('c7', 'detalhe'), prov: wt('c7', 'provou'), a1: wt('c7', 'teste'), a2: wt('c7', 'ordem'), cmt: wt('c7', 'comenta'), ver: wt('c7', 'versiculo'), mar: wt('c7', 'marca'), seg: wt('c7', 'segue') };
    function altar(k) { poly(box(450, 1235, 380, 105), k, CHALK, 8, 410); poly([[450, 1235], [830, 1235]], k, GOLD, 8, 411); }
    function knife(h, up, col = CHALK) { poly([[h[0], h[1]], [h[0] + 36 * up, h[1] - 150 * Math.abs(up)]], 1, col, 9, 412); poly([[h[0] - 14, h[1] - 6], [h[0] + 18, h[1] + 6]], 1, GOLD, 8, 413); }
    function ram(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); poly(circ(0, -70, 70, 22).map(p => [p[0] * 1.3, p[1] * 0.8 - 20]), 1, CHALK, 8, 420); poly(circ(105, -105, 34, 14), 1, CHALK, 8, 421); poly(circ(122, -118, 36, 14).map(p => [p[0] + 6, p[1]]).slice(0, 12), 1, GOLD, 8, 422); for (const lx of [-70, -30, 30, 70]) poly([[lx, -30], [lx, 20]], 1, CHALK, 8, 423 + lx); ctx.restore(); }
    function bush(x, y, k) { for (let i = 0; i < 6; i++) poly([[x, y], [x + (i - 2.5) * 22, y - 70 * k - hash(i) * 30]], k, GREEN, 6, 430 + i); }
    function scene1(t) {
      ground(); write('GÊNESIS 22', 540, 190, 90, sm(t, 0.3, 1.2, x => x), { color: GOLD, stroke: 10 });
      figure({ x: 330, y: 1300, s: 2.0, c: GOLD, beard: true, mood: t > s1.bom ? 'sad' : 'smile', pose: IDLE });
      figure({ x: 760, y: 1300, s: 1.4, c: BLUE, mood: 'smile', pose: IDLE });
      pop(t, s1.sac, 540, 370, 'SACRIFICAR', RED, 120); pop(t, s1.fil, 540, 500, 'O PRÓPRIO FILHO', CHALK, 76, 0.02);
      pop(t, s1.foi, 540, 640, 'E O PAI FOI.', GOLD, 90); pop(t, s1.bom, 540, 800, 'COMO?', RED, 160, -0.04);
    }
    function scene2(t) {
      ground();
      const c = Math.round(100 * sm(t, s2.cem, s2.cem + 1.4, x => x)); if (t > s2.cem - 0.1) { txt(c + ' ANOS', 540, 260, 150, { color: GOLD, stroke: 14 }); txt('DE ESPERA POR UM FILHO', 540, 380, 52, { color: CHALK, a: sm(t, s2.cem + 1.2, s2.cem + 1.6), stroke: 8 }); }
      const wk = sm(t, s2.mad, s2.mad + 3.2, x => x), wp = walkP(t, 7);
      const ax = lerp(330, 640, wk);
      figure({ x: ax, y: 1300, s: 2.0, c: GOLD, beard: true, mood: 'shock', pose: wk > 0 && wk < 1 ? wp : IDLE });
      if (t > s2.isa - 0.1) figure({ x: 800, y: 1300, s: 1.4, c: BLUE, a: sm(t, s2.isa - 0.1, s2.isa + 0.3), mood: 'smile', pose: IDLE });
      const sk = sm(t, s2.mad - 0.3, s2.mad + 1.0); if (sk > 0) { ctx.save(); ctx.globalAlpha = sk; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(150, 1305 - sk * 150, 70, Math.PI, 0); ctx.fill(); ctx.restore(); }
      bubble(540, 640, 800, 210, "", 66, sm(t, s2.toma - 0.1, s2.toma + 0.35, x => x), 400, 820, GOLD); if (t > s2.toma) { /* fala do alto */ }
      if (t > s2.toma - 0.1) { const k = sm(t, s2.toma - 0.1, s2.toma + 0.35, x => x); if (k > 0.8) { txt('TOMA O TEU FILHO,', 540, 612, 60, { color: GOLD }); txt('O ÚNICO, A QUEM AMAS', 540, 682, 60, { color: CHALK, a: sm(t, s2.uni - 0.1, s2.uni + 0.3) }); } }
      pop(t, s2.hol, 540, 960, 'HOLOCAUSTO', RED, 100, 0.03);
      pop(t, s2.mad, 540, 1090, 'DE MADRUGADA', CHALK, 70, -0.02);
    }
    function scene3(t) {
      ground(); const dk = [s3.tres, s3.tres + 0.5, s3.tres + 1.0];
      for (let i = 0; i < 3; i++) { const k = sm(t, dk[i] - 0.1, dk[i] + 0.4, outBack); if (k > 0) { ctx.save(); ctx.translate(240 + i * 300, 280); ctx.scale(k, k); poly(circ(0, 0, 70, 20), 1, GOLD, 8, 440 + i); ctx.restore(); txt('DIA ' + (i + 1), 240 + i * 300, 282, 52, { color: GOLD, a: k }); } }
      const walking = t < s3.alt - 0.2;
      if (walking) { const wk = sm(t, 0, s3.alt - 0.2, x => x), wp = walkP(t, 7), x0 = lerp(160, 760, wk);
        figure({ x: x0, y: 1300, s: 1.5, c: BLUE, mood: 'smile', pose: wp, a: 1 }); poly([[x0 - 55, 1200 - 8], [x0 + 25, 1130]], sm(t, s3.len - 0.2, s3.len + 0.4), GOLD, 12, 450); poly([[x0 - 45, 1190], [x0 + 35, 1120]], sm(t, s3.len - 0.1, s3.len + 0.5), GOLD, 12, 451);
        figure({ x: x0 + 290, y: 1300, s: 1.9, c: GOLD, beard: true, mood: 'sad', pose: wp, a: 1 }); }
      if (t > s3.len - 0.1 && t < s3.cor - 0.1) txt('ISAQUE CARREGA A LENHA', 540, 520, 62, { color: BLUE, a: sm(t, s3.len - 0.1, s3.len + 0.3), stroke: 10 });
      const bk = sm(t, s3.cor - 0.1, s3.cor + 0.35, x => x); if (bk > 0 && walking) { bubble(540, 700, 820, 190, "", 62, bk, 420, 880, BLUE); if (bk > 0.8) { txt('PAI, ONDE ESTÁ', 540, 672, 62, { color: BLUE }); txt('O CORDEIRO?', 540, 742, 62, { color: BLUE }); } }
      if (walking) pop(t, s3.pro, 540, 960, 'DEUS PROVERÁ', GOLD, 90);
      if (!walking) { const ak = sm(t, s3.alt - 0.2, s3.alt + 0.6, x => x); altar(ak); lying(650, 1205, 1.3, BLUE, ak, 'shock');
        const up = outC(prog(t, s3.faca - 0.2, s3.faca + 0.3)); const ab = figure({ x: 300, y: 1300, s: 2.0, c: GOLD, beard: true, mood: 'sad', pose: { legs: IDLE.legs, arms: [[2.9 * up + 0.2 * (1 - up), 3.0 * up + 0.3 * (1 - up)], [-0.12, -0.1]] } });
        if (t > s3.faca - 0.2) knife(ab.hands[0], 1, RED); txt('NO ALTAR', 540, 520, 90, { color: CHALK, a: sm(t, s3.alt, s3.alt + 0.4), stroke: 12 }); pop(t, s3.faca, 540, 700, 'A FACA SOBE', RED, 100, -0.03); }
    }
    function scene4(t) {
      ground(); const T = B[3];
      pop(t, s4.abr, 540, 300, 'ABRAÃO! ABRAÃO!', GOLD, 84, 0);
      const ak = sm(t, s4.anj - 0.3, s4.anj + 0.5, outBack);
      if (ak > 0) { ctx.save(); ctx.translate(0, (1 - ak) * -120); ctx.translate(0,-60); poly([[540, 640], [420, 560], [380, 700], [540, 680]], 1, CHALK, 7, 460); poly([[540, 640], [660, 560], [700, 700], [540, 680]], 1, CHALK, 7, 461); poly(circ(540, 470, 52, 16), 1, GOLD, 7, 462); figure({ x: 540, y: 800, s: 1.1, c: CHALK, mood: 'smile', pose: { legs: IDLE.legs, arms: [[2.3, 2.6], [-2.3, -2.6]] }, a: ak }); ctx.restore(); }
      pop(t, s4.est, 540, 850, 'NÃO ESTENDAS A MÃO', RED, 62, 0.01);
      const fallk = prog(t, s4.est - 0.1, s4.est + 0.9);
      const ab = figure({ x: 220, y: 1300, s: 1.6, c: GOLD, beard: true, mood: 'shock', pose: { legs: IDLE.legs, arms: [[2.9 * (1 - fallk) + 0.3 * fallk, 3.0 * (1 - fallk) + 0.3 * fallk], [-0.12, -0.1]] } });
      if (fallk < 1) { ctx.save(); ctx.translate(0, fallk * fallk * 350); ctx.globalAlpha = 1 - fallk * 0.4; knife(ab.hands[0], 1, RED); ctx.restore(); }
      figure({ x: 470, y: 1300, s: 1.3, c: BLUE, a: sm(t, s4.est, s4.est + 0.6), mood: 'smile', pose: IDLE });
      bush(850, 1300, sm(t, s4.car - 0.2, s4.car + 0.4)); ram(840, 1300, sm(t, s4.car - 0.1, s4.car + 0.4, outBack));
      if (t > s4.chi - 0.1) pop(t, s4.chi, 700, 1075, 'PRESO PELOS CHIFRES', CHALK, 48, 0);
      pop(t, s4.pro, 540, 930, 'O SENHOR PROVERÁ', GOLD, 72, 0.02);
    }
    function scene5(t) {
      txt('LADO 1', 540, 190, 110, { color: GOLD, scale: outBack(prog(t, B[4] + 0.1, B[4] + 0.5)), stroke: 12 });
      write('TESTE DE FÉ', 540, 330, 100, sm(t, s5.tes, s5.tes + 0.8, x => x), { color: GOLD, stroke: 12 }); txt('HEBREUS 11:19', 540, 440, 58, { color: CHALK, a: sm(t, s5.heb - 0.1, s5.heb + 0.4), stroke: 8 });
      ground(); const k = sm(t, s5.res - 0.1, s5.res + 0.9);
      altar(1); if (k < 1) lying(650, 1205, 1.3, BLUE, 1 - k, 'smile');
      if (k > 0) { const rk = sm(t, s5.res - 0.1, s5.res + 1.4); ctx.save(); ctx.globalAlpha = 0.18 * rk; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(660, 500); ctx.lineTo(480, 1230); ctx.lineTo(840, 1230); ctx.closePath(); ctx.fill(); ctx.restore(); figure({ x: 650, y: 1235 - 12 * (1 - k), s: 1.3, c: BLUE, a: k, mood: 'smile', pose: { legs: IDLE.legs, arms: [[2.3, 2.5], [-2.3, -2.5]] } }); }
      figure({ x: 230, y: 1300, s: 1.6, c: GOLD, beard: true, mood: t > s5.res ? 'smile' : 'sad', pose: IDLE });
      if (t > s5.res - 0.1) pop(t, s5.res, 540, 620, 'DEUS PODE RESSUSCITAR', CHALK, 56, 0);
      heart(540, 770, sm(t, s5.conf - 0.1, s5.conf + 0.4, outBack), GOLD, 0.6); if (t > s5.conf) txt('CONFIANÇA', 540, 880, 64, { color: GOLD, stroke: 10, a: sm(t, s5.conf, s5.conf + 0.3) });
    }
    function scene6(t) {
      txt('LADO 2', 540, 190, 110, { color: RED, scale: outBack(prog(t, B[5] + 0.1, B[5] + 0.5)), stroke: 12 });
      write('O TEXTO INCOMODA', 540, 330, 82, sm(t, s6.inc, s6.inc + 0.9, x => x), { color: RED, stroke: 12 }); txt('JEREMIAS 7:31', 540, 440, 58, { color: CHALK, a: sm(t, s6.jer - 0.1, s6.jer + 0.4), stroke: 8 });
      ground();
      const fk = sm(t, s6.jer, s6.jer + 1.0); ctx.save(); ctx.translate(310, 1305); ctx.scale(1.7, 1.7); poly([[0, 0], [-46, -50], [-14, -60], [-30, -140], [10, -80], [22, -120], [52, -50], [30, -40], [0, 0]], fk, RED, 9, 470); ctx.restore();
      if (t > s6.nun - 0.1) { const xk = sm(t, s6.nun - 0.1, s6.nun + 0.5, x => x); poly([[160, 1000], [470, 1300]], xk, CHALK, 16, 471); poly([[470, 1000], [160, 1300]], prog(xk, 0.4, 1), CHALK, 16, 472); txt('NUNCA', 310, 760, 120, { color: RED, scale: outBack(prog(t, s6.nun - 0.1, s6.nun + 0.35)), stroke: 14, rot: -0.04 }); txt('MANDEI', 310, 880, 80, { color: CHALK, a: sm(t, s6.nun + 0.2, s6.nun + 0.5), stroke: 10 }); }
      if (t > s6.viv - 0.2) { const vk = sm(t, s6.viv - 0.2, s6.viv + 0.4, outBack); figure({ x: 790, y: 1300, s: 1.9, c: BLUE, mood: 'smile', a: vk, pose: { legs: IDLE.legs, arms: [[2.5 + 0.2 * Math.sin(t * 5), 2.7], [-2.5, -2.7]] } }); txt('FILHO VIVO', 790, 720, 76, { color: GOLD, scale: vk, stroke: 12 }); }
    }
    function scene7(t) {
      txt('O DETALHE', 540, 190, 100, { color: GOLD, scale: outBack(prog(t, B[6] + 0.15, B[6] + 0.6)), stroke: 14 });
      write('GÊNESIS 22:1', 540, 300, 62, sm(t, s7.det + 0.6, s7.det + 1.3, x => x), { color: CHALK, stroke: 10 });
      pop(t, s7.prov, 540, 410, 'DEUS PROVOU ABRAÃO', GOLD, 70, 0);
      const jk = prog(t, s7.a1 - 0.3, s7.a1 + 0.1), dk = prog(t, s7.a2 - 0.3, s7.a2 + 0.1);
      txt('TESTE DE FÉ', 540, 580, 104, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 675, 52, { color: CHALK, w: 700, a: jk }); txt('ORDEM DIFÍCIL DEMAIS?', 540, 780, 68, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      cta2(t, s7);
    }
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    cue(0.2, 'wind', { dur: 4 }); cue(s1.sac, 'impact', { gain: 0.6 }); cue(s1.foi, 'pop'); cue(s1.bom, 'error', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.cem, 'riser', { dur: 1.4 }); cue(s2.toma, 'reveal'); cue(s2.hol, 'impact', { gain: 0.5 });
    cue(B[2], 'swoosh'); cue(s3.tres, 'pop'); cue(s3.tres + 0.5, 'pop'); cue(s3.tres + 1.0, 'pop'); cue(s3.cor, 'tap'); cue(s3.alt, 'impact', { gain: 0.6 }); cue(s3.faca, 'riser', { dur: 1 });
    cue(B[3], 'swoosh'); cue(s4.abr, 'ding'); cue(s4.est, 'whoosh'); cue(s4.car, 'pop'); cue(s4.pro, 'tada', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.tes, 'pop'); cue(s5.res, 'reveal'); cue(s5.conf, 'ding');
    cue(B[5], 'swoosh'); cue(s6.inc, 'pop'); cue(s6.nun, 'impact', { gain: 0.7 }); cue(s6.viv, 'success');
    cue(B[6], 'swoosh'); cue(s7.prov, 'pop'); cue(s7.a1, 'pop'); cue(s7.a2, 'pop'); cue(s7.cmt, 'sms'); cue(s7.mar, 'pop'); cue(s7.seg + 0.3, 'success');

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
