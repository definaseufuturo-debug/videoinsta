/*
 * "CELULAR NA MESA" (JesusIsLove): tema POLÊMICO, pais e filhos, LOUSA DE GIZ NARRADA, 9:16 (1080x1920).
 * Uma mãe, um menino e um celular. Dois lados apresentados (quem defende x quem é contra), sem veredito.
 * Cenas = clips c1..c6 (narração). Eventos presos às palavras com wt(clip, palavra).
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

    // ---------------- âncoras das palavras ----------------
    const s1 = { rest: wt('c1', 'restaurante'), men: wt('c1', 'menino'), cel: wt('c1', 'celular'), cin: wt('c1', 'cinco') };
    const s2 = { qui: wt('c2', 'quinze'), bat: wt('c2', 'bateria'), cho: wt('c2', 'chora'), fil: wt('c2', 'fila'), car: wt('c2', 'carro') };
    const s3 = { tira: wt('c3', 'tira'), gri: wt('c3', 'grita'), ama: wt('c3', 'ama'), res: wt('c3', 'responder') };
    const s4 = { oms: wt('c4', 'oms'), nen: wt('c4', 'nenhuma'), dec: wt('c4', 'decide'), reg: wt('c4', 'regra') };
    const s5 = { def: wt('c5', 'defende'), paz: wt('c5', 'paz'), con: wt('c5', 'contra'), esp: wt('c5', 'esperar') };
    const s6 = { cui: wt('c6', 'cuidado'), aba: wt('c6', 'abandono'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca') };

    // botão de giz que cresce
    function button(x, y, label, col, k) {
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k));
      ctx.fillStyle = 'rgba(14,30,22,0.92)'; ctx.strokeStyle = col; ctx.lineWidth = 7; rr(-170, -80, 340, 160, 40); ctx.fill(); ctx.stroke();
      txt(label, 0, 2, 84, { color: col }); ctx.restore();
    }
    const MOM = { c: PINK, skirt: true, bun: true };

    // ---------------- cenas (uma por clip) ----------------
    // 1) restaurante, menino, celular
    function scene1(t) {
      write('RESTAURANTE', 540, 170, 66, sm(t, s1.rest - 0.1, s1.rest + 0.6, x => x), { color: GOLD });
      poly([[260, 1230], [820, 1230]], prog(t, B[0] + 0.2, B[0] + 0.9), CHALK, 8, 11);
      poly([[300, 1230], [300, GROUND]], prog(t, B[0] + 0.3, B[0] + 0.9), CHALK, 7, 12);
      poly([[780, 1230], [780, GROUND]], prog(t, B[0] + 0.3, B[0] + 0.9), CHALK, 7, 13);
      figure({ x: 300, y: GROUND, s: 2.1, dir: 1, ...MOM, mood: 'smile', pose: { legs: IDLE.legs, arms: [[0.4, 1.2], [-0.1, -0.1]] } });
      figure({ x: 760, y: GROUND, s: 1.4, dir: -1, c: BLUE, mood: 'smile', pose: { legs: IDLE.legs, arms: [[0.7, 1.4], [-0.1, -0.1]] } });
      const pk = sm(t, s1.cel - 0.2, s1.cel + 0.5, outBack);
      if (pk > 0) { poly(box(700, 1000, 60, 100), 1, RED, 6, 14); }
      write('CINCO MINUTOS', 540, 520, 84, sm(t, s1.cin - 0.1, s1.cin + 0.5), { color: GOLD, stroke: 10 });
    }

    // 2) quinze minutos de paz, bateria acaba, criança chora, fila, carro
    function scene2(t) {
      write('QUINZE MINUTOS DE PAZ', 540, 200, 64, sm(t, s2.qui, s2.qui + 0.6), { color: GOLD, stroke: 8 });
      const sad = t > s2.cho;
      figure({ x: 380, y: GROUND, s: 2.1, dir: 1, ...MOM, mood: 'smile', pose: { legs: IDLE.legs, arms: [[0.4, 1.2], [-0.1, -0.1]] } });
      figure({ x: 720, y: GROUND, s: 1.4, dir: -1, c: BLUE, mood: sad ? 'sad' : 'smile', pose: { legs: IDLE.legs, arms: [[0.7, 1.4], [-0.1, -0.1]] } });
      poly(box(640, 1000, 60, 100), sm(t, s2.qui, s2.qui + 0.3), RED, 6, 21);
      write('BATERIA ACABA', 540, 640, 66, sm(t, s2.bat, s2.bat + 0.5), { color: RED, stroke: 10 });
      if (sad) write('ELE CHORA', 540, 760, 60, sm(t, s2.cho, s2.cho + 0.4), { color: CHALK, stroke: 8 });
      write('FILA · BANHO · CARRO', 540, 1420, 56, sm(t, s2.fil, s2.car + 0.6), { color: CHALK, stroke: 8 });
    }

    // 3) a mãe tira o aparelho; "você não me ama mais?"
    function scene3(t) {
      write('MAS A MÃE TIRA', 540, 200, 64, sm(t, s3.tira, s3.tira + 0.6), { color: GOLD, stroke: 8 });
      const reach = sm(t, s3.tira, s3.tira + 0.6);
      figure({ x: 300, y: GROUND, s: 2.1, dir: 1, ...MOM, mood: 'shock', pose: { legs: IDLE.legs, arms: [[0.2 + 0.9 * reach, 0.5 + 0.9 * reach], [-0.1, -0.1]] } });
      figure({ x: 760, y: GROUND, s: 1.4, dir: -1, c: BLUE, mood: 'sad', pose: { legs: IDLE.legs, arms: [[1.2, 1.7], [-0.1, -0.1]] } });
      bubble(600, 740, 780, 140, 'VOCÊ NÃO ME AMA MAIS?', 50, prog(t, s3.gri, s3.gri + 0.3), 760, 900, RED);
      if (t > s3.res) write('SEM SABER O QUE RESPONDER', 540, 1420, 56, sm(t, s3.res, s3.res + 0.6), { color: CHALK, stroke: 8 });
    }

    // 4) OMS: até 2 anos, nenhuma tela; depois, a regra da casa
    function scene4(t) {
      write('OMS E SBP', 540, 200, 66, sm(t, s4.oms - 0.1, s4.oms + 0.5, x => x), { color: GOLD, stroke: 8 });
      figure({ x: 300, y: GROUND, s: 1.2, dir: 1, c: PINK, pose: { legs: IDLE.legs, arms: [[1.4, 1.7], [-0.1, -0.1]] }, mood: 'smile' });
      poly(box(480, 1040, 220, 150), sm(t, s4.oms, s4.oms + 0.5), CHALK, 7, 31);
      const xk = sm(t, s4.nen, s4.nen + 0.5);
      poly([[500, 1060], [680, 1170]], xk, RED, 10, 32); poly([[680, 1060], [500, 1170]], xk, RED, 10, 33);
      write('ATÉ 2 ANOS: NENHUMA TELA', 540, 760, 58, sm(t, s4.nen, s4.nen + 0.6), { color: RED, stroke: 8 });
      if (t > s4.dec) write('DEPOIS: A REGRA DA CASA', 540, 900, 56, sm(t, s4.dec, s4.dec + 0.6), { color: GOLD, stroke: 8 });
      if (t > s4.reg) write('HORÁRIO E LUGAR', 540, 1010, 52, sm(t, s4.reg, s4.reg + 0.5), { color: CHALK, stroke: 8 });
    }

    // 5) quem defende x quem é contra
    function scene5(t) {
      write('DEFENDE', 270, 340, 60, sm(t, s5.def, s5.def + 0.5), { color: GOLD, stroke: 8 });
      write('É CONTRA', 810, 340, 60, sm(t, s5.con, s5.con + 0.5), { color: RED, stroke: 8 });
      figure({ x: 270, y: GROUND, s: 2.0, dir: 1, ...MOM, mood: t > s5.paz ? 'smile' : undefined, pose: { legs: IDLE.legs, arms: [[0.4, 1.2], [-0.1, -0.1]] } });
      figure({ x: 810, y: GROUND, s: 1.5, dir: -1, c: BLUE, mood: t > s5.esp ? 'sad' : undefined, pose: { legs: IDLE.legs, arms: [[0.7, 1.4], [-0.1, -0.1]] } });
      write('PAZ', 270, 620, 80, sm(t, s5.paz, s5.paz + 0.4), { color: GOLD, stroke: 10 });
      write('ESPERAR?', 810, 620, 70, sm(t, s5.esp, s5.esp + 0.4), { color: RED, stroke: 10 });
    }

    // 6) cuidado ou abandono? comenta e marca
    function scene6(t) {
      write('CUIDADO', 540, 520, 118, sm(t, s6.cui - 0.1, s6.cui + 0.4, x => x), { color: GOLD, stroke: 12 });
      write('OU', 540, 640, 56, sm(t, s6.cui + 0.2, s6.cui + 0.6, x => x), { color: CHALK, stroke: 8 });
      write('ABANDONO?', 540, 760, 118, sm(t, s6.aba - 0.1, s6.aba + 0.4, x => x), { color: RED, stroke: 12 });
      const ck = sm(t, s6.com - 0.1, s6.com + 0.4, outBack);
      if (ck > 0) { ctx.save(); ctx.translate(540, 940); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -80, 600, 160, 50); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA CUIDADO OU ABANDONO', 540, 942, 40 * ck, { color: CHALK }); }
      if (t > s6.mar - 0.1) { const mk = sm(t, s6.mar - 0.1, s6.mar + 0.4, outBack); txt('MARCA QUEM VAI DISCORDAR', 540, 1160, 60 * mk, { color: RED }); }
    }

    // ---------------- cues (sons de cena reais) ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.rest, 'swoosh'); cue(s1.cel, 'pop'); cue(s1.cin, 'tada');
    cue(s2.qui, 'pop'); cue(s2.bat, 'minus'); cue(s2.cho, 'impact', { gain: 0.5 }); cue(s2.fil, 'tap');
    cue(s3.tira, 'swoosh'); cue(s3.gri, 'error', { gain: 0.6 }); cue(s3.res, 'minus');
    cue(s4.oms, 'reveal'); cue(s4.nen, 'impact', { gain: 0.5 }); cue(s4.dec, 'ding', { gain: 0.5 });
    cue(s5.def, 'pop'); cue(s5.paz, 'ding'); cue(s5.con, 'pop'); cue(s5.esp, 'minus');
    cue(s6.cui, 'pop'); cue(s6.aba, 'impact', { gain: 0.6 }); cue(s6.com, 'sms'); cue(s6.mar, 'success');

    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr(); const size = 62, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2; g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : '#ffffff', stroke: 14, sc: 'rgba(0,0,0,0.92)' }); x += ws[i] + sp; }); ctx.restore();
    }

    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6];
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(bgc, 0, 0);
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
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
