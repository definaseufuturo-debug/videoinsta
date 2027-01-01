/* BONEQUINHOS 30 s: o abraço na rodoviária */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.F1Anim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 1080, H = 1920, TAU = Math.PI * 2, END = 30;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outC = t => 1 - Math.pow(1 - clamp(t), 3);
  const outBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const sm = (t, a, b, e = inOut) => e(prog(t, a, b));
  const lerpA = (A, B, k) => A.map((p, i) => p.map((v, j) => lerp(v, B[i][j], k)));
  const WHITE = '#efefef', RED = '#e0262b', BG = '#0a0a0c', AMBER = '#ffd9a0';
  const FLOOR = 1390, FS = 1.45, Z = 1.6, CAMX = 655;

  function create(TL, env) {
    const mk = env.createCanvas;
    let ctx = null;
    const ga = a => { ctx.globalAlpha = clamp(a); };
    function txt(s, x, y, size, o = {}) { if (o.scale !== undefined && o.scale <= 0.001) return; ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); ctx.font = `${o.w || 900} ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha *= o.a ?? 1; if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 30; } ctx.fillStyle = o.color || WHITE; ctx.fillText(s, 0, 0); ctx.restore(); }
    const tw = (s, size, w = 900) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    function spaced(s, x, y, size, o = {}) { const sp = o.sp ?? size * 0.35, w = o.w || 800; let tot = 0; const ws = [...s].map(c => { const v = tw(c, size, w); tot += v + sp; return v; }); tot -= sp; let cx = x - tot / 2; [...s].forEach((c, i) => { txt(c, cx + ws[i] / 2, y, size, { w, color: o.color || WHITE, a: o.a ?? 1 }); cx += ws[i] + sp; }); }
    // ---------- bonequinho (mesmo motor dos vídeos campeões) ----------
    function limb(x, y, a1, a2, l1, l2) { const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return [x2, y2]; }
    function figure(o) {
      const s = o.s, dir = o.dir || 1, hr = o.hr || 23; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(dir * s, s); ga(o.a ?? 1);
      ctx.strokeStyle = o.col || WHITE; ctx.fillStyle = o.col || WHITE; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.shadowColor = 'rgba(255,255,255,0.25)'; ctx.shadowBlur = 10;
      const bob = o.bob || 0, lean = o.lean || 0, hipY = -92 + bob, shY = -158 + bob, shX = Math.sin(lean) * 66;
      ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(shX, shY); ctx.stroke();
      for (const [a, b] of o.legs) limb(0, hipY, a, b, 48, 46);
      const hands = o.arms.map(([u, l]) => limb(shX, shY + 4, u, l, 40, 38));
      const tilt = o.headTilt || 0, hx = shX + Math.sin(lean + tilt) * (hr + 11), hy = shY - Math.cos(lean + tilt) * (hr + 11);
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; if (o.extra) o.extra();
      if (o.eyes !== false) { ctx.fillStyle = BG; const ey = hy - 3 + tilt * 10; ctx.beginPath(); ctx.arc(hx + hr * 0.38, ey, 3.4, 0, TAU); ctx.arc(hx + hr * 0.72, ey, 3.4, 0, TAU); ctx.fill(); }
      ctx.restore(); ga(1);
      return { head: [o.x + dir * hx * s, o.y + hy * s], hands: hands.map(([x, y]) => [o.x + dir * x * s, o.y + y * s]) };
    }
    const walkPose = (ph, k = 1) => { const a = 0.42 * Math.sin(ph) * k; return { legs: [[a, a - 0.35 * Math.max(0, Math.sin(ph + 1.4)) * k], [-a, -a - 0.35 * Math.max(0, Math.sin(ph + 1.4 + Math.PI)) * k]], bob: -Math.abs(Math.cos(ph)) * 6 * k }; };
    const walkArms = (ph, k = 1) => [[-0.45 * Math.sin(ph) * k, -0.25 * Math.sin(ph) * k + 0.2], [0.45 * Math.sin(ph) * k, 0.25 * Math.sin(ph) * k + 0.2]];
    const STANDL = [[0.1, 0.06], [-0.1, -0.06]];
    const CARRYL = [[1.35, 0.35], [1.2, 0.25]];
    const A_DOWN = [[0.15, 0.2], [-0.1, 0.1]], A_GRAB = [[0.9, 0.55], [0.8, 0.45]], A_HOLD2 = [[0.95, 1.7], [1.05, 1.85]], A_BACK = [[0.15, 0.2], [-0.7, 0.25]];
    const K_LIMP = [[0.25, 0.2], [0.05, 0.1]], K_HUG = [[1.9, 2.5], [1.75, 2.35]];
    const carryPos = (fx, d, ks) => ({ x: fx + d * 82, y: FLOOR - 172 + 92 * ks });
    const seatY = s => FLOOR - 155 + 192 * s;

    function bubble(s, x, y, k, o = {}) { if (k <= 0) return; const size = o.size || 38, w = tw(s, size) + 56, h = size * 1.75; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k)); ga(clamp(k * 3) * (o.alpha ?? 1));
      ctx.fillStyle = o.bg || '#f4f4f4'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill(); const tx = (o.tail || 0) * w * 0.3; ctx.beginPath(); ctx.moveTo(tx - 14, h / 2 - 2); ctx.lineTo(tx + (o.tailDir || 1) * 26, h / 2 + 30); ctx.lineTo(tx + 16, h / 2 - 2); ctx.fill();
      txt(s, 0, 3, size, { color: o.color || '#222' }); ctx.restore(); ga(1); }
    const DOWN = [[0.15, 0.2], [-0.1, 0.1]], SHOW = [[2.1, 2.7], [-0.1, 0.1]], GIVE = [[1.35, 1.65], [0.6, 1.2]], HOLD = [[0.8, 1.75], [0.65, 1.65]], REACH = [[1.2, 1.35], [0.2, 0.3]], HUGM = [[1.65, 2.1], [1.45, 1.95]], HEART = [[0.5, 2.3], [-0.1, 0.1]];
    const KNEEL = [[1.35, 0.0], [-0.1, -1.5]];
    function mom(o) { const f = figure(Object.assign({ y: FLOOR, s: 1.45, hr: 25, dir: 1, legs: STANDL }, o)); const [x, y] = f.head, d = o.dir || 1, r = 25 * (o.s || 1.45); ga(o.a ?? 1); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x - d * r * 0.85, y - r * 0.65, r * 0.46, 0, TAU); ctx.fill(); ga(1); return f; }
    function kid(o) { return figure(Object.assign({ col: AMBER, y: FLOOR, hr: 25, dir: -1, legs: STANDL }, o)); }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    const FINAL = ['O ABRAÇO DELA', 'CHEGA ANTES', 'DO SEU', 'ÔNIBUS.'];
    const DX = 430, KX = 575;
    const KB = { tail: 0.3, bg: '#ffe9c4' };
    function clockAng(t) { return t < 13.2 ? [0.6, 1.9, 3.1][t < 6.8 ? 0 : t < 10 ? 1 : 2] : t < 17.4 ? 3.1 + (t - 13.2) * 1.6 : 9.8; }
    function mala(x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = RED; ctx.shadowColor = 'rgba(224,38,43,0.6)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.roundRect(-22 * s, -58 * s, 44 * s, 58 * s, 6); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#6b1013'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10 * s, -58 * s); ctx.lineTo(-10 * s, -70 * s); ctx.lineTo(10 * s, -70 * s); ctx.lineTo(10 * s, -58 * s); ctx.stroke(); ctx.restore(); }
    function bg(t) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      // plataforma: pilares, placa e relógio
      ga(prog(t, 3.0, 3.5));
      ctx.fillStyle = '#1d1c22'; ctx.fillRect(330, FLOOR - 520, 26, 520); ctx.fillRect(760, FLOOR - 520, 26, 520);
      ctx.fillStyle = '#2b2a33'; ctx.fillRect(330, FLOOR - 540, 456, 26);
      txt('PLATAFORMA 4', 558, FLOOR - 527, 18, { w: 800, color: '#8a8994' });
      ctx.fillStyle = '#eaeaea'; ctx.beginPath(); ctx.arc(558, FLOOR - 430, 42, 0, TAU); ctx.fill(); ctx.strokeStyle = BG; ctx.lineWidth = 4; const a = clockAng(t);
      ctx.beginPath(); ctx.moveTo(558, FLOOR - 430); ctx.lineTo(558 + Math.sin(a) * 32, FLOOR - 430 - Math.cos(a) * 32); ctx.stroke(); ctx.beginPath(); ctx.moveTo(558, FLOOR - 430); ctx.lineTo(558 + Math.sin(a / 12) * 20, FLOOR - 430 - Math.cos(a / 12) * 20); ctx.lineWidth = 6; ctx.stroke();
      ga(1);
      // banco
      ctx.fillStyle = '#2a2830'; ctx.fillRect(650, FLOOR - 70, 130, 12); ctx.fillRect(656, FLOOR - 58, 8, 58); ctx.fillRect(766, FLOOR - 58, 8, 58); ctx.fillRect(650, FLOOR - 130, 130, 10);
      // faixa de luz do ônibus
      const bk = prog(t, 3.2, 3.6) * (1 - prog(t, 4.2, 4.8)) + prog(t, 6.8, 7.2) * (1 - prog(t, 7.8, 8.4)) + prog(t, 10.0, 10.4) * (1 - prog(t, 11.0, 11.6)) + prog(t, 17.2, 17.6) * (1 - prog(t, 18.2, 18.8));
      if (bk > 0) { ga(0.16 * bk); ctx.fillStyle = '#ffe9c4'; ctx.fillRect(700, FLOOR - 200, 220, 200); ga(1); }
    }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      const ph = t < 6.8 ? 0 : t < 10 ? 1 : t < 13.05 ? 2 : t < 17.4 ? 3 : 4;
      const ks = ph === 0 ? 0.8 : ph === 1 ? 1.0 : ph === 2 ? 1.25 : 1.55;
      bg(t);
      const by = FLOOR - 455;
      const bub = (s, a, b, x, y, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 26, tail: 0.2 }, o));
      // avó (sempre lá)
      const avoArms = ph === 0 ? HUGM : ph === 1 ? lerpA(A_DOWN, HUGM, 0.55) : ph === 2 ? A_DOWN : ph === 3 ? [[0.12, 0.2], [-0.05, 0.1]] : lerpA(A_DOWN, HUGM, prog(t, 19.0, 19.5));
      const avoDir = ph === 3 ? -1 : 1;
      mom({ x: DX, s: 1.45, dir: avoDir, legs: STANDL, arms: avoArms, lean: ph === 3 ? -0.04 : 0.04, headTilt: ph === 3 ? 0.12 : 0.05 * Math.sin(t * 2) });
      // neto
      const kx = ph === 0 ? KX - 70 : ph === 1 ? KX - 40 : ph === 2 ? KX - 10 : KX;
      if (ph <= 2) {
        const arms = ph === 0 ? HUGM : ph === 1 ? lerpA(A_DOWN, HUGM, 0.5) : A_DOWN;
        kid({ x: kx, s: ks, dir: -1, legs: STANDL, arms, lean: ph === 0 ? -0.02 : -0.07, headTilt: ph === 2 ? 0.1 : -0.04 });
        mala(kx + 88 * ks / 1.0, FLOOR, ks, 0);
      } else if (ph === 4) {
        const w = f(17.6, 19.0);
        if (w < 1) { const wp = walkPose(t * 8, 1); kid({ x: lerp(940, KX, w), s: 1.55, dir: -1, legs: wp.legs, arms: walkArms(t * 8, 1), bob: wp.bob, headTilt: 0.18 }); mala(lerp(940, KX, w) + 90, FLOOR - Math.abs(Math.sin(t * 8)) * 6, 1.55, 0.05 * Math.sin(t * 8)); }
        else { const hg = prog(t, 19.0, 19.5); kid({ x: KX, s: 1.55, dir: -1, legs: STANDL, arms: lerpA(A_DOWN, HUGM, hg), lean: -0.12 * hg, headTilt: 0.2 }); mala(KX + 96, FLOOR, 1.55, 0); }
      }
      if (ph === 0) { bub('VÓÓÓ!', 3.8, 5.2, 560, by, Object.assign({ size: 34 }, KB)); bub('MEU NETINHO!', 5.3, 6.6, 485, by, { size: 26, tail: -0.3 }); }
      if (ph === 1) { bub('OI, VÓ. O ÔNIBUS ATRASOU.', 7.5, 8.9, 545, by, Object.assign({ size: 19 }, KB)); bub('EU ESPEREI.', 9.0, 9.9, 485, by, { size: 26, tail: -0.3 }); }
      if (ph === 2) { bub('CHEGUEI.', 10.6, 11.6, 570, by, Object.assign({ size: 28 }, KB)); bub('EU SEI, MEU BEM.', 11.7, 12.9, 485, by, { size: 22, tail: -0.3 }); }
      if (ph === 3) { bub('ELE JÁ DEVE ESTAR CHEGANDO...', 13.5, 17.0, 525, by, { size: 17, tail: -0.2 }); }
      if (t >= 19.4) { bub('DESCULPA A DEMORA, VÓ.', 19.5, 22.6, 575, by, Object.assign({ size: 20 }, KB)); bub('EU ESPEREI O ANO TODO.', 22.7, 25.4, 490, by, { size: 20, tail: -0.3 }); }
      const dip = Math.max(prog(t, 6.6, 6.8) * (1 - prog(t, 6.8, 7.0)), prog(t, 9.8, 10.0) * (1 - prog(t, 10.0, 10.2)), prog(t, 12.85, 13.05) * (1 - prog(t, 13.05, 13.3)), prog(t, 17.1, 17.35) * (1 - prog(t, 17.35, 17.6))); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    function HEAD(t) {
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('A VÓ ESPERA', 540, 290, 112, { a: h1 }); txt('NA RODOVIÁRIA', 540, 425, 100, { a: h1, color: RED }); txt('DESDE CEDO.', 540, 565, 112, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, 'AOS 6 ANOS'], [7.0, 9.7, 'AOS 11 ANOS'], [10.2, 12.7, 'AOS 15 ANOS'], [13.4, 15.2, 'AOS 19 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 250, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 298, 140, 5); ga(1); } }
      spaced('ELE ATRASA. ELA ESPERA.', 540, 250, 40, { a: prog(t, 15.4, 15.9) * (1 - prog(t, 17.0, 17.3)), w: 900, sp: 8, color: AMBER });
      spaced('ELE CHEGA DE CABEÇA BAIXA.', 540, 250, 36, { a: prog(t, 17.8, 18.3) * (1 - prog(t, 20.2, 20.6)), w: 900, sp: 8 });
      spaced('E ELA ABRE OS BRAÇOS.', 540, 250, 40, { a: prog(t, 20.9, 21.4) * (1 - prog(t, 24.0, 24.4)), w: 900, sp: 8, color: AMBER });
    }
    cue(0.2, 'carro'); cue(3.4, 'toggle'); cue(3.5, 'carro'); cue(3.9, 'pop'); cue(5.4, 'pop'); cue(7.0, 'toggle'); cue(7.1, 'carro'); cue(7.6, 'pop'); cue(9.1, 'pop'); cue(10.2, 'toggle'); cue(10.3, 'carro'); cue(10.7, 'pop'); cue(11.8, 'pop'); cue(12.3, 'sigh');
    cue(13.4, 'toggle'); cue(13.6, 'pop'); cue(15.5, 'sigh'); cue(17.2, 'carro'); cue(17.7, 'step'); cue(18.4, 'step'); cue(19.2, 'click'); cue(19.5, 'pop'); cue(21.0, 'sigh'); cue(22.8, 'pop'); cue(23.0, 'warm'); cue(25.0, 'warm'); cue(26.7, 'final');
    const FIN = 26.5;
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1790); ctx.scale(2.8, 2.8); ctx.translate(-545, -FLOOR); drawAll(t); ctx.restore(); ga(1);
      HEAD(t);
      const f = prog(t, FIN, FIN + 0.4); if (f > 0) { ga(0.92 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        FINAL.forEach((s, i) => { const a0 = FIN + i * 0.35; txt(s, 540, 620 + i * 150, 108, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.18, 1, outC(prog(t, a0, a0 + 0.45))), color: i > 1 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1500, 36, { a: prog(t, 28.5, 29.1), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
