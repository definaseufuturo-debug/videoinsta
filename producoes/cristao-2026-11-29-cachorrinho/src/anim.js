/*
 * "A BÍBLIA QUE NINGUÉM PREGA: A MULHER E OS CACHORRINHOS" (Mateus 15:21-28), DEBATE em LOUSA DE GIZ ANIMADA, 9:16 (perfil cristão @e_cosdafe).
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
    function dog(x, y, s, t, col = CHALK, a = 1, eat = false) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.ellipse(0, -46, 50, 28, 0, 0, TAU); ctx.stroke();
      const hy = eat ? -26 + Math.sin(t * 12) * 4 : -78; ctx.beginPath(); ctx.arc(58, hy, 22, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, hy - 18); ctx.lineTo(44, hy - 42); ctx.lineTo(62, hy - 24); ctx.stroke();
      ctx.beginPath(); ctx.arc(66, hy - 4, 3.5, 0, TAU); ctx.fill();
      for (const lx of [-34, -14, 18, 38]) { ctx.beginPath(); ctx.moveTo(lx, -24); ctx.lineTo(lx, 0); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-50, -52); ctx.quadraticCurveTo(-78, -78 + Math.sin(t * 9) * 14, -70, -96 + Math.sin(t * 9) * 10); ctx.stroke();
      ctx.restore(); ga(1);
    }
    function table(x, w, k, y0 = 1170) { poly([[x, y0], [x + w, y0]], k, CHALK, 8, 201); poly([[x + 24, y0], [x + 24, GROUND]], prog(k, 0.3, 1), CHALK, 7, 202); poly([[x + w - 24, y0], [x + w - 24, GROUND]], prog(k, 0.3, 1), CHALK, 7, 203); }
    function bread(x, y, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = GOLD; ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r, 0, 0, TAU); ctx.fill(); ctx.restore(); poly(circ(x, y, r * k, 14).map(([a, b]) => [x + (a - x) * 1.3, b]), 1, GOLD, 5, Math.round(x)); }
    let shakeAmt = 0;

    // ---------------- âncoras das palavras ----------------
    const s1 = { jes: wt('c1', 'jesus'), mul: wt('c1', 'mulher'), cac: wt('c1', 'cachorrinho'), agr: wt('c1', 'agradeceu') };
    const s2 = { tir: wt('c2', 'tiro'), mul: wt('c2', 'mulher'), gri: wt('c2', 'gritar'), sen: wt('c2', 'senhor'), mis: wt('c2', 'misericordia'), fil: wt('c2', 'filha'), sof: wt('c2', 'sofre') };
    const s3 = { pal: wt('c3', 'palavra'), dis: wt('c3', 'discipulos'), man: wt('c3', 'manda'), emb: wt('c3', 'embora'), ove: wt('c3', 'ovelhas'), isr: wt('c3', 'israel') };
    const s4 = { ajo: wt('c4', 'ajoelha'), soc: wt('c4', 'socorre'), pes: wt('c4', 'pesada'), pao: wt('c4', 'pao'), fil: wt('c4', 'filhos'), cac: wt('c4', 'cachorrinhos') };
    const s5 = { nao: wt('c5', 'nao'), mig: wt('c5', 'migalhas'), mes: wt('c5', 'mesa'), gra: wt('c5', 'grande'), cur: wt('c5', 'curada') };
    const s6 = { det: wt('c6', 'detalhe'), cac: wt('c6', 'cachorrinho'), dim: wt('c6', 'diminutivo'), den: wt('c6', 'dentro'), deb: wt('c6', 'debaixo'), rua: wt('c6', 'rua') };
    const s7 = { uns: wt('c7', 'uns'), tes: wt('c7', 'teste'), fe: wt('c7', 'fe'), out: wt('c7', 'outros'), dur: wt('c7', 'duro'), abr: wt('c7', 'abrir') };
    const s8 = { voc: wt('c8', 'voce'), tes: wt('c8', 'teste'), dur: wt('c8', 'dura'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), dis: wt('c8', 'discordar'), seg: wt('c8', 'segue'), deb: wt('c8', 'biblia') };
    const JES = (x, t, o = {}) => figure(Object.assign({ x, y: GROUND, dir: -1, c: GOLD, beard: true }, o));

    // ---------------- cenas ----------------
    function scene1(t) {
      write('MATEUS 15:21-28', 540, 170, 62, sm(t, 0.2, 1.0, x => x), { color: GOLD });
      JES(860, t, { mood: 'smile', pose: { legs: IDLE.legs, arms: [[-0.4, -0.7], [-0.1, -0.1]] } });
      const k = sm(t, 0.2, s1.mul - 0.2, x => x), wx = lerp(-100, 380, k), walking = k < 1;
      figure({ x: wx, y: GROUND, c: PINK, skirt: true, bun: true, pose: walking ? walkP(t) : { legs: IDLE.legs, arms: [[2.2 + 0.3 * Math.sin(t * 8), 2.6], [-0.1, -0.1]] }, mood: 'sad' });
      if (t > s1.cac - 0.2) { const dk = sm(t, s1.cac - 0.2, s1.cac + 0.4); dog(lerp(-100, 600, outC(dk)), GROUND, 1.3, t, CHALK, dk); }
      txt('CACHORRINHO?', 540, 520, 112, { color: RED, scale: outBack(prog(t, s1.cac - 0.05, s1.cac + 0.35)), rot: -0.04, stroke: 12 });
      if (t > s1.agr - 0.1) { write('E ELA AGRADECEU?', 540, 760, 76, sm(t, s1.agr - 0.1, s1.agr + 0.9, x => x), { color: GOLD, stroke: 12 }); }
    }
    function scene2(t) {
      write('REGIÃO DE TIRO E SIDOM', 540, 190, 56, sm(t, s2.tir - 0.2, s2.tir + 0.9, x => x), { color: GOLD });
      for (let i = 0; i < 4; i++) poly(box(80 + i * 90, 500 - (i % 2) * 70, 70, 140 + (i % 2) * 70), prog(t, B[1] + 0.2 + i * 0.1, B[1] + 1.0 + i * 0.1), CHALK, 5, 210 + i);
      JES(880, t, { s: 2.3, mood: 'smile' });
      const k = sm(t, B[1] + 0.1, s2.gri, x => x), wx = lerp(-100, 520, k), walking = k < 1;
      figure({ x: wx, y: GROUND, c: PINK, skirt: true, bun: true, pose: walking ? walkP(t) : { legs: IDLE.legs, arms: [[2.4 + 0.4 * Math.sin(t * 9), 2.6], [-0.1, -0.1]] }, mood: 'sad' });
      if (t > s2.sen - 0.2) bubble(430, 780, 600, 150, 'SENHOR, TEM\nMISERICÓRDIA!', 54, prog(t, s2.sen - 0.2, s2.sen + 0.15), wx + 20, 1000, GOLD);
      if (t > s2.fil - 0.1) { const fk = sm(t, s2.fil - 0.1, s2.fil + 0.5); poly([[90, 1250], [330, 1250]], fk, CHALK, 7, 220); figure({ x: 250, y: 1235, s: 1.2, c: BLUE, fall: 0.99, a: fk, mood: 'sad' }); txt('FILHA SOFRE', 210, 1090, 56, { color: RED, a: sm(t, s2.sof - 0.1, s2.sof + 0.3), stroke: 10 }); }
    }
    function scene3(t) {
      write('E JESUS...', 540, 190, 70, sm(t, B[2] + 0.1, B[2] + 0.8, x => x), { color: GOLD });
      const sx = 5 * Math.sin(t * 40) * (t > s3.pal && t < s3.pal + 0.0 ? 1 : 0);
      JES(820, t, { s: 2.5, mood: 'sad' });
      figure({ x: 200, y: GROUND, c: PINK, skirt: true, bun: true, mood: 'sad', a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.3 * Math.sin(t * 8), 2.6], [-0.1, -0.1]] } });
      if (t > s3.pal - 0.8) txt('. . .', 740, 620, 110, { color: CHALK, a: sm(t, s3.pal - 0.8, s3.pal - 0.4) * (1 - sm(t, s3.dis - 0.2, s3.dis)), stroke: 10 });
      if (t > s3.pal) txt('SILÊNCIO', 540, 440, 118, { color: RED, scale: outBack(prog(t, s3.pal, s3.pal + 0.35)), rot: -0.03, stroke: 12 });
      if (t > s3.dis - 0.1) { for (let i = 0; i < 2; i++) figure({ x: 560 + i * 90, y: GROUND - i * 12, c: [BLUE, GREEN][i], s: 1.9, dir: -1, a: sm(t, s3.dis - 0.1, s3.dis + 0.3), mood: 'shock' }); bubble(420, 880, 500, 130, 'MANDA ELA\nEMBORA', 50, prog(t, s3.man - 0.1, s3.man + 0.25), 560, 1000, BLUE); }
      if (t > s3.ove - 0.2) { write('OVELHAS DE ISRAEL', 540, 1120, 58, sm(t, s3.ove - 0.2, s3.isr + 0.4, x => x), { color: GOLD, stroke: 10 }); for (let i = 0; i < 3; i++) { const px = 350 + i * 190, k = sm(t, s3.ove + i * 0.12, s3.ove + 0.5 + i * 0.12); poly(circ(px, 1210, 48 * k, 14), 1, CHALK, 6, 230 + i); poly([[px - 20, 1250], [px - 20, 1290]], k, CHALK, 5, 240 + i); poly([[px + 20, 1250], [px + 20, 1290]], k, CHALK, 5, 250 + i); } }
    }
    function scene4(t) {
      write('A FRASE PESADA', 540, 190, 66, sm(t, B[3] + 0.1, B[3] + 0.9, x => x), { color: GOLD });
      JES(880, t, { s: 2.3, mood: 'sad', pose: { legs: IDLE.legs, arms: t > s4.pes - 0.6 ? [[-0.9, -1.2], [-0.1, -0.1]] : IDLE.arms } });
      const kn = sm(t, s4.ajo - 0.2, s4.ajo + 0.5);
      figure({ x: 250, y: GROUND + kn * 25, c: PINK, skirt: true, bun: true, mood: 'sad', lean: 0.3 * kn, pose: { legs: [[0.6 * kn, -1.0 * kn], [-0.1, 0.5 * kn]], arms: [[2.4, 2.8], [2.0, 2.4]] } });
      if (t > s4.soc - 0.2) txt('SOCORRE-ME!', 330, 480, 70, { color: PINK, a: sm(t, s4.soc - 0.2, s4.soc + 0.2), stroke: 10 });
      if (t > s4.pes - 0.3) bubble(640, 740, 640, 190, 'NÃO É BOM PEGAR\nO PÃO DOS FILHOS...', 48, prog(t, s4.pes - 0.3, s4.pes + 0.1), 840, 960, GOLD);
      table(430, 330, sm(t, s4.pao - 0.5, s4.pao - 0.1), 1170);
      for (let i = 0; i < 3; i++) bread(500 + i * 90, 1140, 30, sm(t, s4.pao, s4.pao + 0.3 + i * 0.1));
      if (t > s4.fil - 0.1) for (let i = 0; i < 2; i++) figure({ x: 470 + i * 140, y: GROUND + 40, s: 1.2, c: i ? GREEN : BLUE, a: sm(t, s4.fil - 0.1, s4.fil + 0.3), mood: 'smile' });
      if (t > s4.cac - 0.1) { const dk = sm(t, s4.cac - 0.1, s4.cac + 0.4); dog(lerp(1000, 780, outC(dk)), GROUND + 80, 0.8, t, CHALK, dk); txt('?', 780, 1200, 90, { color: RED, a: dk, stroke: 10 }); }
    }
    function scene5(t) {
      figure({ x: 220, y: GROUND, c: PINK, skirt: true, bun: true, mood: t > s5.gra ? 'smile' : 'sad', pose: { legs: IDLE.legs, arms: [[0.9, 1.5], [-0.1, -0.1]] } });
      JES(880, t, { s: 2.3, mood: t > s5.gra ? 'smile' : 'sad' });
      table(330, 380, sm(t, B[4] + 0.1, B[4] + 0.5), 1170);
      for (let i = 0; i < 3; i++) bread(430 + i * 80, 1140, 28, 1);
      if (t > s5.mig - 0.2) bubble(380, 640, 620, 150, 'ATÉ OS CACHORRINHOS\nCOMEM AS MIGALHAS!', 44, prog(t, s5.mig - 0.2, s5.mig + 0.15), 240, 800, PINK);
      if (t > s5.mig) for (let i = 0; i < 6; i++) { const u = ((t - s5.mig) * 0.8 + i * 0.17) % 1, cx = 420 + i * 45; ctx.fillStyle = GOLD; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(cx, 1180 + u * 140, 7, 0, TAU); ctx.fill(); ga(1); }
      if (t > s5.mes - 0.3) dog(lerp(1000, 560, outC(sm(t, s5.mes - 0.3, s5.mes + 0.5))), GROUND + 20, 0.9, t, CHALK, 1, t > s5.mes + 0.6);
      if (t > s5.gra - 0.1) { const k = prog(t, s5.gra - 0.1, s5.gra + 0.35); txt('GRANDE É', 540, 330, 100, { color: GOLD, scale: outBack(k), stroke: 12 }); txt('A TUA FÉ!', 540, 450, 118, { color: GOLD, scale: outBack(k), stroke: 12 }); for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; poly([[540 + Math.cos(a) * 480, 390 + Math.sin(a) * 150 - 40], [540 + Math.cos(a) * 530, 390 + Math.sin(a) * 180 - 50]], prog(t, s5.gra + 0.1, s5.gra + 0.45), GOLD, 5, 90 + i); } }
      if (t > s5.cur - 0.1) { const k = sm(t, s5.cur - 0.1, s5.cur + 0.5); figure({ x: 700, y: GROUND, s: 1.5, c: BLUE, a: k, mood: 'smile', pose: { legs: IDLE.legs, arms: [[2.4 + 0.4 * Math.sin(t * 8), 2.7], [-2.4 - 0.3 * Math.sin(t * 8), -2.7]] } }); txt('CURADA!', 700, 640, 70, { color: GREEN, a: k, stroke: 10 }); }
    }
    function scene6(t) {
      write('O DETALHE DO TEXTO', 540, 180, 62, sm(t, s6.det - 0.1, s6.det + 0.8, x => x), { color: GOLD });
      table(250, 580, sm(t, B[5] + 0.2, B[5] + 0.7), 900);
      for (let i = 0; i < 3; i++) bread(400 + i * 130, 870, 30, sm(t, B[5] + 0.5, B[5] + 0.9));
      if (t > s6.dim - 0.8) { const dk = sm(t, s6.cac - 0.1, s6.cac + 0.6); dog(540, 900 + 400 * (1 - dk) * 0 + 360, 1.6, t, CHALK, dk); }
      if (t > s6.cac - 0.1) txt('CACHORRINHO', 540, 400, 100, { color: CHALK, scale: outBack(prog(t, s6.cac - 0.1, s6.cac + 0.3)), stroke: 12 });
      if (t > s6.dim - 0.1) { txt('DIMINUTIVO', 540, 520, 96, { color: GOLD, scale: outBack(prog(t, s6.dim - 0.1, s6.dim + 0.3)), stroke: 12, rot: -0.03 }); }
      if (t > s6.den - 0.2) write('DE DENTRO DE CASA', 540, 650, 60, sm(t, s6.den - 0.2, s6.den + 0.8, x => x), { color: GREEN, stroke: 10 });
      if (t > s6.rua - 0.3) { txt('NÃO O CÃO DE RUA', 540, 1450, 60, { color: CHALK, a: sm(t, s6.rua - 0.3, s6.rua + 0.2), stroke: 10 }); poly([[170, 1450], [910, 1446]], sm(t, s6.rua + 0.2, s6.rua + 0.7), RED, 10, 260); }
    }
    function scene7(t) {
      const u = t - B[6];
      poly([[540, 160], [540, 1540]], prog(u, 0.1, 0.7), CHALK, 8, 131); txt('x', 540, 860, 80, { color: CHALK, a: prog(u, 0.4, 0.8), w: 700 });
      write('TESTE', 290, 250, 100, sm(t, s7.tes - 0.2, s7.tes + 0.5, x => x), { color: GOLD, stroke: 12 }); write('DE FÉ', 290, 360, 80, sm(t, s7.tes + 0.2, s7.tes + 0.8, x => x), { color: GOLD, stroke: 10 });
      figure({ x: 200, y: GROUND, s: 2.3, c: GOLD, beard: true, pose: { legs: IDLE.legs, arms: [[1.2 + 0.2 * Math.sin(t * 6), 1.5], [-0.1, -0.1]] }, mood: 'smile' });
      if (t > s7.fe - 0.1) { bubble(285, 880, 400, 130, 'MOSTRAR A FÉ\nDELA A TODOS', 40, prog(t, s7.fe - 0.1, s7.fe + 0.2), 230, 1000, GOLD); for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; poly([[290 + Math.cos(a - 1.57) * 120, 600 + Math.sin(a - 1.57) * 100], [290 + Math.cos(a - 1.57) * 170, 600 + Math.sin(a - 1.57) * 140]], sm(t, s7.fe, s7.fe + 0.5), GOLD, 6, 270 + i); } }
      write('DURO', 810, 250, 100, sm(t, s7.dur - 0.2, s7.dur + 0.5, x => x), { color: RED, stroke: 12 }); write('DEMAIS', 810, 360, 80, sm(t, s7.dur + 0.1, s7.dur + 0.7, x => x), { color: RED, stroke: 10 });
      figure({ x: 860, y: GROUND, s: 2.3, dir: -1, c: RED, pose: { legs: IDLE.legs, arms: [[1.0, 1.6], [-0.2 + 0.2 * Math.sin(t * 5), -0.3]] }, mood: 'sad' });
      if (t > s7.abr - 0.4) { const hk = sm(t, s7.abr - 0.4, s7.abr + 0.4); poly([[810, 560], [770, 520], [760, 480], [790, 450], [810, 480], [830, 450], [860, 480], [850, 520], [810, 560]], hk, RED, 7, 280); bubble(805, 880, 400, 130, 'ELA O FEZ\nABRIR O CORAÇÃO', 38, prog(t, s7.abr - 0.2, s7.abr + 0.1), 850, 1000, RED); }
    }
    function scene8(t) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B[7] + 0.15, B[7] + 0.6)), stroke: 14 });
      const jk = prog(t, s8.tes - 0.1, s8.tes + 0.3), dk = prog(t, s8.dur - 0.1, s8.dur + 0.3);
      txt('TESTE', 290, 520, 120, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('DE FÉ', 290, 630, 70, { color: GOLD, scale: outBack(jk), stroke: 10 }); txt('ou', 540, 520, 56, { color: CHALK, w: 700, a: jk }); txt('DURO', 790, 520, 120, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 }); txt('DEMAIS?', 790, 640, 70, { color: RED, scale: outBack(dk), stroke: 10 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
      const bk = sm(t, s8.seg - 0.3, s8.seg + 0.1, outBack), press = t > s8.seg + 0.3;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1390); ctx.scale(bk, bk); ctx.fillStyle = press ? 'rgba(14,30,22,0.9)' : GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR @e_cosdafe', 540, 1393, 46 * bk, { color: press ? GOLD : '#14291f' }); }
      txt('TODO DIA A BÍBLIA QUE NINGUÉM PREGA', 540, 1530, 38, { color: CHALK, a: sm(t, s8.deb - 0.1, s8.deb + 0.4) });
    }

    // ---------------- cues (sons de cena reais) ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.mul, 'tap'); cue(s1.cac, 'pop'); cue(s1.cac + 0.2, 'impact', { gain: 0.5 }); cue(s1.agr, 'reveal');
    cue(B[1], 'swoosh'); cue(s2.gri, 'whoosh'); cue(s2.sen, 'pop'); cue(s2.sof, 'minus');
    cue(B[2], 'swoosh'); cue(s3.pal, 'impact', { gain: 0.7 }); cue(s3.dis, 'pop'); cue(s3.man, 'pop'); cue(s3.ove, 'plop');
    cue(B[3], 'swoosh'); cue(s4.ajo, 'plop'); cue(s4.soc, 'pop'); cue(s4.pes, 'impact', { gain: 0.6 }); cue(s4.pao, 'coin'); cue(s4.cac, 'error', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.mig, 'pop'); cue(s5.gra, 'reveal'); cue(s5.gra + 0.2, 'tada', { gain: 0.6 }); cue(s5.cur, 'success');
    cue(B[5], 'swoosh'); cue(s6.cac, 'pop'); cue(s6.dim, 'ding', { gain: 0.6 }); cue(s6.rua, 'minus');
    cue(B[6], 'swoosh'); cue(s7.tes, 'pop'); cue(s7.dur, 'pop'); cue(s7.abr, 'ding', { gain: 0.5 });
    cue(B[7], 'swoosh'); cue(s8.voc, 'impact', { gain: 0.5 }); cue(s8.tes, 'pop'); cue(s8.dur, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); cue(s8.seg + 0.3, 'success');


    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }

    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      shakeAmt = 0; ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
      // a tremida precisa ser conhecida antes de desenhar: calcula pelas cenas 4 e 5
      const pre = 0;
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
