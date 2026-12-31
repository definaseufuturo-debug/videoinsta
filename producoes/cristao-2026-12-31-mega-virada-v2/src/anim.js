/*
 * "MEGA DA VIRADA: CRISTÃO PODE JOGAR?", DEBATE em LOUSA DE GIZ ANIMADA, 9:16 (perfil cristão @e_cosdafe). Lado SIM x lado NÃO com versículos (ARC).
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
    let shakeAmt = 0;

    // ---------------- âncoras das palavras ----------------
    const s1 = { mega: wt('c1', 'mega'), bil: wt('c1', 'bilhao'), cri: wt('c1', 'cristao'), jog: wt('c1', 'jogar') };
    const s2 = { ama: wt('c2', 'amanha'), onz: wt('c2', 'onze'), seis: wt('c2', 'seis'), cha: wt('c2', 'chance'), cin: wt('c2', 'cinquenta'), mil: wt('c2', 'milhoes') };
    const s3 = { sim: wt('c3', 'sim'), pec: wt('c3', 'pecado'), pau: wt('c3', 'paulo'), tod: wt('c3', 'todas'), cony: wt('c3', 'convem') };
    const s4 = { nao: wt('c4', 'nao'), amor: wt('c4', 'amor'), din: wt('c4', 'dinheiro'), raiz: wt('c4', 'raiz'), males: wt('c4', 'males'), tim: wt('c4', 'timoteo') };
    const s5 = { pau: wt('c5', 'pausa'), noy: wt('c5', 'noventa'), nov: wt('c5', 'nove'), seg: wt('c5', 'segue'), vol: wt('c5', 'voltando') };
    const s6 = { det: wt('c6', 'detalhe'), prov: wt('c6', 'proverbios'), vai: wt('c6', 'vaidade'), dim: wt('c6', 'diminui'), aum: wt('c6', 'aumenta'), prob: wt('c6', 'problema'), lot: wt('c6', 'loteria'), poe: wt('c6', 'poe'), esp: wt('c6', 'esperanca') };
    const s7 = { ant: wt('c7', 'antes'), ape: wt('c7', 'apostar'), per: wt('c7', 'perder'), fam: wt('c7', 'familia'), vic: wt('c7', 'vicio'), aju: wt('c7', 'ajuda'), fe: wt('c7', 'fe') };
    const s8 = { voc: wt('c8', 'voce'), sim: wt('c8', 'sim'), nao: wt('c8', 'nao'), cmt: wt('c8', 'comenta'), ver: wt('c8', 'versiculo'), mar: wt('c8', 'marca'), dis: wt('c8', 'discordar') };

    // ---------------- cenas ----------------
    // cena 1: o bilhão e a pergunta
    function scene1(t) {
      const u = t - B[0];
      write('MEGA DA VIRADA', 540, 170, 66, sm(t, 0.2, 1.0, x => x), { color: GOLD });
      const tk = sm(t, 0.2, 0.9); poly(box(290, 290, 500, 240), tk, GOLD, 8, 11); poly([[290, 370], [790, 370]], tk, GOLD, 4, 12);
      if (t > s1.bil - 0.2) txt('R$ 1 BI', 540, 470, 118, { color: GOLD, scale: outBack(prog(t, s1.bil - 0.2, s1.bil + 0.3)), rot: -0.04, stroke: 12 });
      const up = t > s1.bil;
      figure({ x: 300, y: GROUND, s: 1.9, c: BLUE, pose: up ? { legs: IDLE.legs, arms: [[-1.5, -1.6], [-0.1, -0.1]] } : IDLE, mood: up ? 'shock' : 'smile' });
      figure({ x: 780, y: GROUND, s: 1.9, dir: -1, c: PINK, skirt: true, bun: true, pose: up ? { legs: IDLE.legs, arms: [[-1.5, -1.6], [-0.1, -0.1]] } : IDLE, mood: up ? 'shock' : 'smile' });
      for (let i = 0; i < 5; i++) coin(540 + (i - 2) * 70, 780 - Math.abs(Math.sin(t * 3 + i)) * 20, 22, sm(t, s1.bil + i * 0.06, s1.bil + 0.35 + i * 0.06), GOLD);
      write('CRISTÃO PODE JOGAR?', 540, 660, 72, sm(t, s1.cri - 0.1, s1.jog + 0.4, x => x), { color: CHALK, stroke: 12 });
      poly([[200, 710], [880, 708]], sm(t, s1.jog + 0.3, s1.jog + 0.8), RED, 10, 77);
    }
    // cena 2: sorteio, relógio e a chance
    function scene2(t) {
      const u = t - B[1];
      write('SORTEIO AMANHÃ, 11H', 540, 170, 62, sm(t, B[1] + 0.2, B[1] + 1.0, x => x), { color: GOLD });
      const ck = sm(t, B[1] + 0.1, B[1] + 0.8, x => x), ang = lerp(0, TAU * 2 + TAU * 11 / 12, sm(t, s2.ama, s2.onz + 0.5, inOut));
      clockFace(330, 440, 130, ang, ck);
      coin(800, 440, 60, sm(t, s2.seis - 0.2, s2.seis + 0.3), GOLD); txt('R$ 6', 800, 440, 46, { color: GOLD, a: sm(t, s2.seis - 0.2, s2.seis + 0.3) });
      txt('1 EM 50 MILHÕES', 540, 660, 90, { color: RED, a: sm(t, B[1] + 1.6, B[1] + 2.1), stroke: 12 });
      for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
        const i = r * 10 + c, x = 230 + c * 62, y = 880 + r * 66, last = i === 49;
        const k = sm(t, B[1] + 2.0 + i * 0.03, B[1] + 2.3 + i * 0.03, x => x);
        poly(circ(x, y, 17, 14), k, last ? GOLD : CHALK, last ? 6 : 3, 200 + i, last ? 1 : 0.7);
        if (last && t > s2.mil) poly(circ(x, y, 30, 18), prog(t, s2.mil, s2.mil + 0.4), GOLD, 6, 300);
      }
      txt('1 CHANCE', 540, 1260, 56, { color: GOLD, a: sm(t, s2.mil, s2.mil + 0.4) });
      txt('EM 50 MILHÕES DE JOGOS', 540, 1340, 46, { color: CHALK, a: sm(t, s2.mil + 0.2, s2.mil + 0.6) });
    }
    // cena 3: LADO SIM (dourado)
    function scene3(t) {
      const u = t - B[2];
      write('LADO SIM', 540, 190, 84, sm(t, B[2] + 0.1, B[2] + 0.8, x => x), { color: GOLD, stroke: 10 });
      const bk = sm(t, s3.pau - 0.4, s3.pau + 0.4); poly(box(140, 320, 800, 320), bk, GOLD, 8, 21);
      if (t > s3.pau) { txt('1 CORÍNTIOS 6:12 (ARC)', 540, 390, 44, { color: GOLD }); txt('"TODAS AS COISAS ME SÃO LÍCITAS,', 540, 485, 38, { color: CHALK }); txt('MAS NEM TODAS CONVÊM"', 540, 555, 38, { color: CHALK }); }
      bubble(540, 790, 760, 170, 'JOGAR NÃO É\nPECADO EM SI', 58, prog(t, s3.sim, s3.sim + 0.3), 540, 905, GOLD);
      figure({ x: 540, y: GROUND, s: 1.8, c: GOLD, pose: t > s3.pec ? { legs: IDLE.legs, arms: [[-1.5, -1.6], [-0.1, -0.1]] } : IDLE, mood: 'smile' });
    }
    // cena 4: LADO NÃO (vermelho)
    function scene4(t) {
      const u = t - B[3];
      write('LADO NÃO', 540, 190, 84, sm(t, B[3] + 0.1, B[3] + 0.8, x => x), { color: RED, stroke: 10 });
      const bk = sm(t, s4.tim - 0.4, s4.tim + 0.4); poly(box(140, 320, 800, 320), bk, RED, 8, 41);
      if (t > s4.tim - 0.2) { txt('1 TIMÓTEO 6:10 (ARC)', 540, 390, 44, { color: RED }); txt('"O AMOR DO DINHEIRO É RAIZ', 540, 485, 40, { color: CHALK }); txt('DE TODOS OS MALES"', 540, 555, 40, { color: CHALK }); }
      bubble(540, 790, 760, 170, 'O DINHEIRO\nVIRA SEU DONO', 58, prog(t, s4.amor, s4.amor + 0.3), 540, 905, RED);
      const sk = sm(t, s4.din - 0.3, s4.din + 0.5, outBack);
      figure({ x: 470, y: GROUND, s: 1.8, c: RED, lean: 0.12, mood: 'sad', pose: { legs: IDLE.legs, arms: [[0.9, 1.5], [-0.1, -0.1]] } });
      sack(800, 1200, 1.0, GOLD, sk);
    }
    // cena 5: o detalhe, vaidade diminui, trabalho aumenta
    // cena 5 (CTA no meio): 99% dos visualizadores não são seguidores
    function scene5(t) {
      write('PAUSA RÁPIDA', 540, 190, 72, sm(t, B[4] + 0.1, B[4] + 0.7, x => x), { color: GOLD, stroke: 10 });
      const dk = sm(t, s5.noy - 0.3, s5.noy + 0.6);
      const ring = (f0, f1, col, seed) => { const pts = []; for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + TAU * (f0 + (f1 - f0) * i / 60); pts.push([540 + Math.cos(a) * 250, 720 + Math.sin(a) * 250]); } poly(pts, dk, col, 44, seed); };
      ring(0, 0.99, BLUE, 501); ring(0.99, 1, GOLD, 502);
      txt('99%', 540, 700, 120, { color: GOLD, a: sm(t, s5.noy + 0.2, s5.noy + 0.6), stroke: 10 });
      txt('NÃO SEGUEM', 540, 790, 40, { color: CHALK, a: sm(t, s5.noy + 0.2, s5.noy + 0.6) });
      txt('99% NÃO SÃO SEGUIDORES', 540, 1060, 58, { color: RED, a: sm(t, s5.nov - 0.1, s5.nov + 0.4), stroke: 10 });
      const bk = sm(t, s5.seg - 0.3, s5.seg + 0.1, outBack);
      if (bk > 0) { ctx.save(); ctx.translate(540, 1230); ctx.scale(bk, bk); ctx.fillStyle = GOLD; rr(-290, -52, 580, 104, 52); ctx.fill(); ctx.restore(); txt('+ SEGUIR @e_cosdafe', 540, 1233, 46 * bk, { color: '#14291f' }); }
      txt('VOLTANDO AO DEBATE', 540, 1420, 44, { color: CHALK, a: sm(t, s5.vol - 0.3, s5.vol + 0.2) });
    }
    function scene6(t) {
      const u = t - B[5];
      write('O DETALHE', 540, 170, 84, sm(t, B[5] + 0.1, B[5] + 0.8, x => x), { color: GOLD, stroke: 10 });
      txt('PROVÉRBIOS 13:11', 540, 270, 46, { color: CHALK, a: sm(t, s6.prov - 0.1, s6.prov + 0.4) });
      const k = sm(t, s6.vai - 0.2, s6.vai + 0.5);
      sack(300, 980, lerp(1.25, 0.45, sm(t, s6.dim, s6.dim + 1.0)), RED, k);
      sack(780, 980, lerp(0.45, 1.25, sm(t, s6.aum - 0.2, s6.aum + 0.8)), GREEN, k);
      txt('VAIDADE', 300, 1130, 52, { color: RED, a: sm(t, s6.vai, s6.vai + 0.4), stroke: 8 });
      txt('TRABALHO', 780, 1130, 52, { color: GREEN, a: sm(t, s6.aum - 0.2, s6.aum + 0.2), stroke: 8 });
      if (t > s6.prob - 0.1) { write('O PROBLEMA NÃO É A LOTERIA.', 540, 1280, 50, sm(t, s6.prob - 0.1, s6.lot + 0.5, x => x), { color: CHALK, stroke: 8 }); }
      if (t > s6.poe - 0.1) { txt('É ONDE VOCÊ PÕE A ESPERANÇA', 540, 1400, 50, { color: GOLD, scale: outBack(prog(t, s6.poe - 0.1, s6.poe + 0.4)), stroke: 10 }); }
    }
    // cena 6: pergunta antes de apostar, e a ajuda
    function scene7(t) {
      const u = t - B[6];
      write('ANTES DE APOSTAR', 540, 170, 70, sm(t, B[6] + 0.1, B[6] + 0.8, x => x), { color: GOLD });
      bubble(540, 560, 900, 250, 'CONSIGO PERDER ESSE\nVALOR SEM PREJUDICAR\nA MINHA FAMÍLIA?', 46, prog(t, s7.per - 0.2, s7.per + 0.3), 540, 900, GOLD);
      figure({ x: 540, y: GROUND, s: 1.9, c: PINK, skirt: true, bun: true, mood: t > s7.fam ? 'shock' : 'sad', pose: { legs: IDLE.legs, arms: [[2.2, 2.6], [-0.1, -0.1]] } });
      if (t > s7.vic - 0.2) { txt('SE VIROU VÍCIO,', 540, 1420, 50, { color: RED, a: sm(t, s7.vic - 0.2, s7.vic + 0.3), stroke: 8 }); }
      if (t > s7.fe - 0.3) { txt('BUSCAR AJUDA NÃO É FALTA DE FÉ', 540, 1490, 42, { color: GOLD, a: sm(t, s7.fe - 0.3, s7.fe + 0.3), stroke: 8, sc: 'rgba(0,0,0,0.92)' }); }
    }
    // cena 7: CTA
    function scene8(t) {
      txt('E VOCÊ?', 540, 230, 150, { color: GOLD, scale: outBack(prog(t, B[7] + 0.15, B[7] + 0.6)), stroke: 14 });
      const jk = prog(t, s8.sim - 0.1, s8.sim + 0.3), dk = prog(t, s8.nao - 0.1, s8.nao + 0.3);
      txt('SIM', 290, 520, 120, { color: GOLD, scale: outBack(jk) * (1 + 0.02 * Math.sin(t * 6)), stroke: 14 }); txt('ou', 540, 520, 56, { color: CHALK, w: 700, a: jk }); txt('NÃO?', 790, 520, 120, { color: RED, scale: outBack(dk) * (1 + 0.02 * Math.sin(t * 6 + 1)), stroke: 14 });
      const ck = sm(t, s8.cmt - 0.1, s8.cmt + 0.4, outBack); if (ck > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(ck, ck); ctx.fillStyle = 'rgba(14,30,22,0.9)'; ctx.strokeStyle = CHALK; ctx.lineWidth = 7; rr(-300, -90, 600, 180, 50); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 90); ctx.lineTo(-100, 150); ctx.lineTo(0, 90); ctx.fill(); ctx.stroke(); ctx.restore(); txt('COMENTA', 540, 870, 70, { color: CHALK, a: ck }); txt('+ O VERSÍCULO', 540, 945, 46, { color: GOLD, a: sm(t, s8.ver - 0.1, s8.ver + 0.3) }); }
      if (t > s8.mar - 0.1) { const mk3 = sm(t, s8.mar - 0.1, s8.mar + 0.4, outBack); txt('MARCA QUEM', 540, 1130, 78, { color: CHALK, scale: mk3, stroke: 12 }); txt('VAI DISCORDAR', 540, 1225, 78, { color: RED, scale: mk3, stroke: 12 }); }
      figure({ x: 130, y: GROUND + 60, s: 1.45, c: PINK, skirt: true, bun: true, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7), 2.6], [-0.1, -0.1]] } }); figure({ x: 950, y: GROUND + 60, s: 1.45, dir: -1, c: BLUE, a: 0.9, pose: { legs: IDLE.legs, arms: [[2.2 + 0.4 * Math.sin(t * 7 + 1), 2.6], [-0.1, -0.1]] } });
    }

    // ---------------- cues (sons de cena reais) ----------------
    cue(0.2, 'wind', { dur: 5 }); cue(s1.mega, 'tap'); cue(s1.bil, 'coin'); cue(s1.cri, 'reveal'); cue(s1.jog, 'impact', { gain: 0.5 });
    cue(B[1], 'swoosh'); cue(s2.ama, 'tap'); cue(s2.seis, 'coin'); cue(s2.mil, 'impact', { gain: 0.5 }); cue(s2.mil + 0.4, 'success');
    cue(B[2], 'swoosh'); cue(s3.sim, 'pop'); cue(s3.pau, 'whoosh'); cue(s3.cony, 'ding', { gain: 0.5 });
    cue(B[3], 'swoosh'); cue(s4.nao, 'pop'); cue(s4.amor, 'impact', { gain: 0.6 }); cue(s4.din, 'coin'); cue(s4.males, 'error', { gain: 0.5 });
    cue(B[4], 'swoosh'); cue(s5.pau, 'pop'); cue(s5.noy, 'riser', { dur: 1 }); cue(s5.seg, 'success');
    cue(B[5], 'swoosh'); cue(s6.prov, 'tap'); cue(s6.dim, 'riser', { dur: 1 }); cue(s6.aum, 'pop'); cue(s6.poe, 'ding', { gain: 0.5 });
    cue(B[6], 'swoosh'); cue(s7.per, 'pop'); cue(s7.vic, 'impact', { gain: 0.5 }); cue(s7.fe, 'ding', { gain: 0.5 });
    cue(B[7], 'swoosh'); cue(s8.voc, 'impact', { gain: 0.5 }); cue(s8.sim, 'pop'); cue(s8.nao, 'pop'); cue(s8.cmt, 'sms'); cue(s8.mar, 'pop'); 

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
      ctx.save(); ctx.beginPath(); ctx.rect(34, 34, W - 68, H - 68); ctx.clip();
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
