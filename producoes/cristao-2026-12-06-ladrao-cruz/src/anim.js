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

    // ---------------- âncoras ----------------
    const s1 = { cri: wt('c1', 'criminoso'), ped: wt('c1', 'pediu'), par: wt('c1', 'paraiso'), bat: wt('c1', 'batismo'), igr: wt('c1', 'igreja'), obr: wt('c1', 'obra'), com: wt('c1', 'como') };
    const s2 = { luc: wt('c2', 'lucas'), tre: wt('c2', 'tres'), xin: wt('c2', 'xingando'), mud: wt('c2', 'muda') };
    const s3 = { rep: wt('c3', 'repreende'), nem: wt('c3', 'nem'), mer: wt('c3', 'merecemos'), lem: wt('c3', 'lembra'), rei: wt('c3', 'reino') };
    const s4 = { jes: wt('c4', 'jesus'), hoj: wt('c4', 'hoje'), par: wt('c4', 'paraiso'), lis: wt('c4', 'lista'), exi: wt('c4', 'exigencias') };
    const s5 = { sim: wt('c5', 'sim'), gra: wt('c5', 'graca'), fe: wt('c5', 'fe'), efe: wt('c5', 'efesios'), nin: wt('c5', 'ninguem'), bat: wt('c5', 'batismo') };
    const s6 = { nao: wt('c6', 'nao'), res: wt('c6', 'ressurreicao'), bat: wt('c6', 'batismo'), mar: wt('c6', 'marcos'), exc: wt('c6', 'excecao') };
    const s7 = { det: wt('c7', 'detalhe'), vir: wt('c7', 'virgulas'), dep: wt('c7', 'depois'), sen: wt('c7', 'sentido'), dis: wt('c7', 'discussao') };
    const s8 = { voc: wt('c8', 'voce'), cre: wt('c8', 'crer'), sim: wt('c8', 'sim'), nao: wt('c8', 'nao'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), seg: wt('c8', 'segue'), deb: wt('c8', 'debate') };
    const shakeAt = () => 0;
    const ARMS_X = [[1.45, 1.5], [-1.45, -1.5]], LEGS_T = [[0.04, 0], [-0.04, 0]];

    function crosses(t, o = {}) {
      const k = o.k ?? 1, gl = o.glow || 0;
      poly([[250, 1020], [250, 1340]], k, CHALK, 9, 201); poly([[150, 1100], [350, 1100]], k, CHALK, 9, 202);
      poly([[830, 1020], [830, 1340]], k, CHALK, 9, 203); poly([[730, 1100], [930, 1100]], k, CHALK, 9, 204);
      poly([[540, 900], [540, 1340]], k, GOLD, 10, 205); poly([[420, 1000], [660, 1000]], k, GOLD, 10, 206);
      if (gl > 0) for (let i = 0; i < 13; i++) { const a = -Math.PI + i * Math.PI / 12, r1 = 150, r2 = 150 + 90 * gl * (0.8 + 0.2 * Math.sin(t * 5 + i)); poly([[540 + Math.cos(a) * r1, 1000 + Math.sin(a) * r1 * 0.8], [540 + Math.cos(a) * r2, 1000 + Math.sin(a) * r2 * 0.8]], 1, GOLD, 5, 210 + i, gl); }
      const fk = prog(k, 0.5, 1);
      if (fk > 0) { figure({ x: 250, y: 1290, s: 1.2, c: o.l || RED, arms: ARMS_X, pose: { legs: LEGS_T, arms: ARMS_X }, mood: o.lm || 'sad', a: fk }); figure({ x: 830, y: 1290, s: 1.2, dir: -1, c: o.r || RED, arms: ARMS_X, pose: { legs: LEGS_T, arms: ARMS_X }, mood: o.rm || 'sad', a: fk }); }
    }

    // ---------------- cenas ----------------
    function scene1(t) {
      crosses(t, { k: sm(t, 0.2, 1.4, x => x), glow: sm(t, s1.par - 0.1, s1.par + 0.7), r: t > s1.par ? GOLD : RED, rm: t > s1.par ? 'smile' : 'sad' });
      write('UM CRIMINOSO NA CRUZ', 540, 190, 62, sm(t, s1.cri - 0.1, s1.cri + 0.9, x => x), { color: GOLD, stroke: 8 });
      const pop = (a, y, txtS, col, sz = 100) => { if (t > a - 0.05) txt(txtS, 540, y, sz, { color: col, scale: outBack(prog(t, a - 0.05, a + 0.3)), stroke: 12, rot: -0.03 }); };
      pop(s1.bat, 340, 'SEM BATISMO', CHALK); pop(s1.igr, 480, 'SEM IGREJA', CHALK); pop(s1.obr, 620, 'SEM OBRAS', CHALK);
      if (t > s1.obr + 0.5) { poly([[170, 345], [910, 340]], sm(t, s1.obr + 0.3, s1.obr + 0.7), RED, 9, 220); }
      pop(s1.com, 790, 'COMO PODE?', GOLD, 130);
    }
    function scene2(t) {
      const mud = t > s2.mud;
      crosses(t, { glow: 0.2, r: mud ? GOLD : RED, rm: mud ? 'smile' : 'shock', lm: 'shock' });
      write('LUCAS 23', 540, 190, 80, sm(t, B[1] + 0.1, B[1] + 0.9, x => x), { color: GOLD, stroke: 8 });
      if (t > s2.tre - 0.1) txt('3 CRUZES', 540, 380, 120, { color: CHALK, scale: outBack(prog(t, s2.tre - 0.1, s2.tre + 0.3)), stroke: 12 });
      if (t > s2.xin - 0.1 && !mud) { bubble(250, 720, 300, 120, '#@!*', 60, prog(t, s2.xin - 0.1, s2.xin + 0.2), 250, 1000, RED); bubble(830, 720, 300, 120, '*!#@', 60, prog(t, s2.xin, s2.xin + 0.3), 830, 1000, RED); }
      if (mud) { txt('MUDOU!', 540, 620, 130, { color: GOLD, scale: outBack(prog(t, s2.mud - 0.05, s2.mud + 0.3)), stroke: 12, rot: 0.03 }); txt('um deles', 830, 860, 52, { color: GOLD, w: 700, a: sm(t, s2.mud, s2.mud + 0.4) }); }
    }
    function scene3(t) {
      crosses(t, { glow: 0.3, r: GOLD, rm: 'sad', lm: 'shock' });
      write('O DIÁLOGO NA CRUZ', 540, 190, 66, sm(t, B[2] + 0.1, B[2] + 0.9, x => x), { color: GOLD, stroke: 8 });
      if (t >= s3.nem - 0.1 && t < s3.mer - 0.1) bubble(640, 640, 560, 150, 'NEM A DEUS\nTEMES?', 54, prog(t, s3.nem - 0.1, s3.nem + 0.25), 790, 1040, GOLD);
      if (t >= s3.mer - 0.1 && t < s3.lem - 0.15) bubble(640, 600, 600, 220, 'RECEBEMOS O\nQUE MERECEMOS', 50, prog(t, s3.mer - 0.1, s3.mer + 0.25), 790, 1040, GOLD);
      if (t >= s3.lem - 0.15) { bubble(560, 560, 640, 170, 'LEMBRA-TE\nDE MIM', 64, prog(t, s3.lem - 0.15, s3.lem + 0.2), 580, 880, GOLD); if (t > s3.rei - 0.1) txt('NO TEU REINO', 540, 790, 78, { color: CHALK, scale: outBack(prog(t, s3.rei - 0.1, s3.rei + 0.3)), stroke: 12 }); }
    }
    function scene4(t) {
      crosses(t, { glow: sm(t, s4.jes, s4.jes + 0.6), r: GOLD, rm: 'smile', lm: 'sad' });
      if (t > s4.hoj - 0.1) txt('HOJE', 540, 330, 220, { color: GOLD, scale: outBack(prog(t, s4.hoj - 0.1, s4.hoj + 0.35)) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 });
      write('ESTARÁS COMIGO', 540, 530, 86, sm(t, s4.hoj + 0.3, s4.par - 0.1, x => x), { color: CHALK, stroke: 12 });
      if (t > s4.par - 0.1) txt('NO PARAÍSO', 540, 680, 100, { color: GOLD, scale: outBack(prog(t, s4.par - 0.1, s4.par + 0.3)), stroke: 12 });
      if (t > s4.lis - 0.2) { const k = sm(t, s4.lis - 0.2, s4.lis + 0.5, x => x); ctx.save(); ctx.globalAlpha = 1; poly(box(740, 780, 240, 230), k, CHALK, 6, 230); for (let i = 0; i < 3; i++) { poly(box(760, 810 + i * 62, 34, 34), prog(k, 0.3 + i * 0.1, 1), CHALK, 4, 231 + i); poly([[815, 828 + i * 62], [955, 826 + i * 62]], prog(k, 0.3 + i * 0.1, 1), CHALK, 4, 235 + i); } ctx.restore(); poly([[720, 770], [1000, 1020]], sm(t, s4.exi - 0.2, s4.exi + 0.4), RED, 12, 240); poly([[1000, 770], [720, 1020]], sm(t, s4.exi + 0.1, s4.exi + 0.6), RED, 12, 241); }
    }
    function scene5(t) {
      const u = t - B[4];
      txt('LADO SIM', 540, 190, 110, { color: GOLD, scale: outBack(prog(t, B[4] + 0.1, B[4] + 0.5)), stroke: 12 });
      // presente (graça) cai do alto até as mãos do boneco
      const gk = sm(t, s5.gra - 0.2, s5.gra + 0.7), gy = lerp(380, 800, gk * gk), gx = lerp(540, 470, gk);
      const hf = figure({ x: 380, y: GROUND, s: 2.3, c: GOLD, pose: { legs: IDLE.legs, arms: [[2.6 - 0.5 * gk, 2.9], [-0.1, -0.1]] }, mood: 'smile' });
      if (t > s5.gra - 0.2) { poly(box(gx - 90, gy - 70, 180, 140), 1, GOLD, 8, 250); poly([[gx, gy - 70], [gx, gy + 70]], 1, GOLD, 8, 251); poly([[gx - 90, gy], [gx + 90, gy]], 1, GOLD, 8, 252); poly([[gx, gy - 70], [gx - 40, gy - 120], [gx - 10, gy - 80], [gx + 40, gy - 120], [gx, gy - 70]], 1, GOLD, 7, 253); txt('GRAÇA', 540, 420, 100, { color: GOLD, a: sm(t, s5.gra, s5.gra + 0.3), stroke: 12 }); }
      if (t > s5.fe - 0.1) txt('+ FÉ', 540, 560, 100, { color: CHALK, scale: outBack(prog(t, s5.fe - 0.1, s5.fe + 0.3)), stroke: 12 });
      if (t > s5.efe - 0.1) write('EFÉSIOS 2:8-9', 540, 690, 60, sm(t, s5.efe - 0.1, s5.efe + 0.6, x => x), { color: GOLD, stroke: 8 });
      if (t > s5.nin - 0.2) { txt('BATISMO', 780, 1000, 90, { color: CHALK, stroke: 12, a: sm(t, s5.nin - 0.2, s5.nin + 0.3) }); txt('não é condição', 780, 1090, 50, { color: GOLD, w: 700, a: sm(t, s5.bat, s5.bat + 0.4) }); poly([[560, 1005], [1000, 996]], sm(t, s5.bat - 0.1, s5.bat + 0.4), RED, 11, 254); }
    }
    function scene6(t) {
      txt('LADO NÃO', 540, 190, 110, { color: RED, scale: outBack(prog(t, B[5] + 0.1, B[5] + 0.5)), stroke: 12 });
      const L = sm(t, B[5] + 0.3, B[5] + 1.4, x => x); poly([[100, 760], [980, 760]], L, CHALK, 8, 260);
      const mk = (x, s, lbl, col) => { poly([[x, 740], [x, 780]], s, col, 8, Math.round(x)); if (s > 0) txt(lbl, x, 830, 44, { color: col, a: s }); };
      mk(200, sm(t, B[5] + 0.9, B[5] + 1.4), 'CRUZ', GOLD); mk(540, sm(t, s6.res - 0.2, s6.res + 0.3), 'RESSURREIÇÃO', CHALK); mk(880, sm(t, s6.bat - 0.2, s6.bat + 0.3), 'BATISMO', RED);
      const hf = figure({ x: 200, y: 760, s: 1.3, c: GOLD, mood: 'sad', pose: IDLE, a: sm(t, B[5] + 0.9, B[5] + 1.4) });
      const sk = sm(t, s6.res, s6.res + 1.0, x => x); if (t > s6.res) { const x = lerp(200, 540, sk); poly([[210, 700], [530, 700]], sk, GOLD, 6, 261); }
      if (t > s6.bat - 0.2) { figure({ x: 880, y: 760, s: 1.3, dir: -1, c: RED, mood: 'smile', pose: { legs: IDLE.legs, arms: [[2.4, 2.7], [-2.4, -2.7]] }, a: sm(t, s6.bat - 0.2, s6.bat + 0.4) }); poly([[780, 790], [830, 780], [880, 792], [930, 780], [980, 790]], sm(t, s6.bat, s6.bat + 0.5), BLUE, 6, 262); }
      if (t > s6.mar - 0.1) write('MARCOS 16:16', 880, 950, 46, sm(t, s6.mar - 0.1, s6.mar + 0.6, x => x), { color: GOLD, stroke: 8 });
      if (t > s6.exc - 0.1) { txt('EXCEÇÃO', 540, 1180, 150, { color: RED, scale: outBack(prog(t, s6.exc - 0.1, s6.exc + 0.35)), rot: -0.07, stroke: 14 }); poly([[150, 1280], [930, 1262]], sm(t, s6.exc + 0.2, s6.exc + 0.7), RED, 10, 263); }
    }
    function scene7(t) {
      write('O DETALHE', 540, 190, 90, sm(t, B[6] + 0.1, B[6] + 0.8, x => x), { color: GOLD, stroke: 10 });
      const L1 = 'TE DIGO HOJE', sz = 120, w1 = tw(L1, sz), x0 = 540 - w1 / 2, wA = tw('TE DIGO', sz), sp = tw(' ', sz);
      const k1 = sm(t, B[6] + 0.5, s7.vir, x => x);
      write(L1, 540, 560, sz, k1, { color: CHALK, stroke: 12 });
      const mv = sm(t, s7.dep, s7.sen - 0.2), cx = lerp(x0 + wA + 6, x0 + w1 + 10, mv);
      if (t > s7.vir) txt(',', cx, 590, 190, { color: GOLD, scale: outBack(prog(t, s7.vir, s7.vir + 0.3)), stroke: 10 });
      write('ESTARÁS COMIGO NO PARAÍSO', 540, 760, 52, sm(t, B[6] + 1.0, s7.vir, x => x), { color: CHALK, stroke: 10 });
      if (t > s7.vir) txt('SEM VÍRGULAS', 660, 960, 84, { color: RED, scale: outBack(prog(t, s7.vir, s7.vir + 0.3)), stroke: 12, rot: -0.03 });
      if (t > s7.sen) txt('O SENTIDO MUDA', 640, 1120, 70, { color: GOLD, scale: outBack(prog(t, s7.sen, s7.sen + 0.3)), stroke: 12 });
      figure({ x: 190, y: GROUND, s: 2.0, c: CHALK, mood: t > s7.sen ? 'shock' : 'smile', pose: { legs: IDLE.legs, arms: [[2.4 + 0.1 * Math.sin(t * 5), 2.6], [-0.1, -0.1]] } });
      if (t > s7.dis - 0.1) txt('?', 880, 1230, 240, { color: GOLD, scale: outBack(prog(t, s7.dis - 0.1, s7.dis + 0.3)) * (1 + 0.04 * Math.sin(t * 7)), stroke: 14 });
    }
    function scene8(t) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B[7] + 0.15, B[7] + 0.6)), stroke: 14 });
      txt('BASTA CRER?', 540, 410, 120, { color: CHALK, scale: outBack(prog(t, s8.cre - 0.6, s8.cre - 0.2)), stroke: 14 });
      const jk = prog(t, s8.sim - 0.1, s8.sim + 0.3), dk = prog(t, s8.nao - 0.1, s8.nao + 0.3);
      txt('SIM', 290, 620, 150, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 620, 56, { color: CHALK, w: 700, a: jk }); txt('NÃO', 790, 620, 150, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA UM DEBATE DA FÉ', 540, 1530, 46, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }
    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];

    // ---------------- sons de cena ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.cri, 'tap'); cue(s1.par, 'reveal'); cue(s1.bat, 'impact', { gain: 0.5 }); cue(s1.igr, 'impact', { gain: 0.5 }); cue(s1.obr, 'impact', { gain: 0.5 }); cue(s1.com, 'pop');
    cue(B[1], 'swoosh'); cue(s2.tre, 'pop'); cue(s2.xin, 'error', { gain: 0.5 }); cue(s2.mud, 'ding');
    cue(B[2], 'swoosh'); cue(s3.nem, 'pop'); cue(s3.mer, 'pop'); cue(s3.lem, 'reveal');
    cue(B[3], 'swoosh'); cue(s4.hoj, 'impact', { gain: 0.8 }); cue(s4.par, 'reveal'); cue(s4.exi, 'minus');
    cue(B[4], 'swoosh'); cue(s5.gra, 'tada', { gain: 0.5 }); cue(s5.fe, 'pop'); cue(s5.bat, 'minus');
    cue(B[5], 'swoosh'); cue(s6.res, 'riser', { dur: 1.0 }); cue(s6.bat, 'plop'); cue(s6.exc, 'impact', { gain: 0.8 });
    cue(B[6], 'swoosh'); cue(s7.vir, 'pop'); cue(s7.dep, 'whoosh'); cue(s7.sen, 'impact', { gain: 0.5 });
    cue(B[7], 'swoosh'); cue(s8.voc, 'impact', { gain: 0.5 }); cue(s8.sim, 'pop'); cue(s8.nao, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); cue(s8.seg + 0.3, 'success');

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
