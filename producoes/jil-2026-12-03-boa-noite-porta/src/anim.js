/* BONEQUINHOS 30 s. Vermelho = a luz do quarto. */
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
      ctx.strokeStyle = WHITE; ctx.fillStyle = WHITE; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.shadowColor = 'rgba(255,255,255,0.25)'; ctx.shadowBlur = 10;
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
    function ageChip(s, k) { if (k <= 0) return; ctx.save(); ga(k); spaced(s, 540, 640, 50, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 686, 140, 5); ctx.restore(); ga(1); }
    const FIN = 26.8, DL = 505, DR = 705, DT = FLOOR - 350, MS = 1.4;
    const SITB = [[1.6, 1.5], [1.48, 1.38]], DOWN = [[0.15, 0.2], [-0.1, 0.1]], WAVE = [[2.2, 2.8], [-0.1, 0.1]], TOUCH = [[1.55, 1.95], [-0.1, 0.1]], HUGM = [[1.65, 2.1], [1.45, 1.95]], HEART = [[0.5, 2.3], [-0.1, 0.1]];
    // quanto a porta está aberta (1 = escancarada, 0 = fechada)
    const openAt = t => t < 9.9 ? 1 : t < 13.2 ? 1 - 0.4 * sm(t, 9.9, 10.4) : t < 21.9 ? 0.6 * (1 - sm(t, 13.2, 13.9)) : sm(t, 21.9, 22.7);
    function mom(o) { const f = figure(o); const [x, y] = f.head, d = o.dir || 1, r = 25 * o.s; ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x - d * r * 0.85, y - r * 0.65, r * 0.46, 0, TAU); ctx.fill(); const hy = o.y - 92 * o.s; ctx.globalAlpha = 0.9; ctx.fillStyle = '#c9c9ce'; ctx.beginPath(); ctx.moveTo(o.x - 8, hy - 8); ctx.lineTo(o.x - 40, hy + 52); ctx.lineTo(o.x + 36, hy + 52); ctx.lineTo(o.x + 8, hy - 8); ctx.fill(); ga(1); return f; }
    function room(t, o, kid) {
      ctx.save(); ctx.beginPath(); ctx.rect(DL, DT, DR - DL, FLOOR - DT); ctx.clip();
      ctx.fillStyle = '#4a382a'; ctx.fillRect(DL, DT, DR - DL, FLOOR - DT);
      const g = ctx.createRadialGradient(675, FLOOR - 200, 5, 675, FLOOR - 200, 120); g.addColorStop(0, 'rgba(224,38,43,0.65)'); g.addColorStop(1, 'rgba(224,38,43,0)'); ctx.fillStyle = g; ctx.fillRect(DL, DT, DR - DL, 350);
      ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(660, FLOOR - 190); ctx.lineTo(692, FLOOR - 190); ctx.lineTo(685, FLOOR - 220); ctx.lineTo(667, FLOOR - 220); ctx.fill(); ctx.fillRect(673, FLOOR - 190, 6, 26); ctx.fillRect(650, FLOOR - 165, 55, 7);
      ctx.fillStyle = '#7a7480'; ctx.fillRect(DL + 10, FLOOR - 62, 190, 18); ctx.fillRect(DL + 20, FLOOR - 46, 10, 46); ctx.fillRect(DL + 180, FLOOR - 46, 10, 46); ctx.fillRect(DR - 18, FLOOR - 125, 10, 65);
      if (kid) kid();
      ctx.restore();
    }
    function door(t, o) {
      const w = (DR - DL) * (1 - 0.9 * o), x = DR - w;
      ctx.fillStyle = '#2b2830'; ctx.fillRect(x, DT, w, FLOOR - DT - 7); ctx.strokeStyle = '#57525e'; ctx.lineWidth = 6; ctx.strokeRect(x, DT, w, FLOOR - DT - 7);
      if (w > 120) { ctx.strokeRect(x + 28, DT + 35, w - 56, 105); ctx.strokeRect(x + 28, DT + 190, w - 56, 105); }
      ctx.fillStyle = '#d8d8dc'; ctx.beginPath(); ctx.arc(x + 16, FLOOR - 165, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6a646f'; ctx.lineWidth = 11; ctx.strokeRect(DL - 5, DT - 6, DR - DL + 10, FLOOR - DT + 6);
    }
    function glow(t, k) { if (k <= 0) return; const p = 0.85 + 0.15 * Math.sin(t * 2.5); ga(k * p); ctx.shadowColor = RED; ctx.shadowBlur = 30; ctx.fillStyle = RED; ctx.fillRect(DL + 2, FLOOR - 8, DR - DL - 4, 9); ctx.shadowBlur = 0; ga(k * p * 0.28); ctx.beginPath(); ctx.moveTo(DL, FLOOR); ctx.lineTo(DR, FLOOR); ctx.lineTo(DR + 30, FLOOR + 70); ctx.lineTo(DL - 70, FLOOR + 70); ctx.fill(); ga(1); }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), o = openAt(t), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const ks = (0.6 + 0.2 * f(6.6, 7.1) + 0.3 * f(9.9, 10.4) + 0.2 * f(13.0, 13.4));
      room(t, o, t < 21.9 ? () => { figure({ x: 640 - 50 * f(9.9, 10.4), y: FLOOR - 62 + 92 * ks, s: ks, hr: 24, dir: -1, legs: SITB, arms: (t > 3.4 && t < 9.7) ? [[2.3, 2.9 + 0.2 * Math.sin(t * 7)], [0.6, 1.2]] : [[0.7, 1.5], [0.5, 1.3]], headTilt: t > 10 ? -0.2 : 0 }); } : null);
      door(t, o); glow(t, 1 - clamp(o * 4));
      // filho sai do quarto
      const out = f(22.5, 23.6, x => x), hug = f(23.6, 24.4);
      // mãe
      const near = f(17.2, 18.4, x => x), back = f(22.2, 22.9, x => x);
      let mx = 400 + 70 * near - 45 * back;
      const walking = (near > 0 && near < 1) || (back > 0 && back < 1), p = walkPose(t * 7, 0.45);
      let arms = DOWN;
      if (t < 9.8) arms = t > 5 && t < 6.6 || t > 8.4 ? WAVE : DOWN;
      else if (t > 18.2 && t < 20.4) arms = lerpA(DOWN, TOUCH, f(18.2, 18.9));
      else if (t >= 20.4 && t < 22.2) arms = lerpA(TOUCH, HEART, f(20.4, 21.0));
      else if (t >= 22.2) arms = lerpA(DOWN, HUGM, f(23.0, 23.9));
      let kidf = null;
      if (t >= 21.9) { const kx = lerp(620, 532, out) - 14 * hug, w = walkPose(t * 7, 0.5), a = f(22.1, 22.6); ga(1); kidf = figure({ x: kx, y: FLOOR, s: 1.3, hr: 24, dir: -1, a, legs: out > 0 && out < 1 ? w.legs : STANDL, bob: out > 0 && out < 1 ? w.bob : 0, arms: lerpA(DOWN, HUGM, hug), lean: 0.16 * hug, headTilt: 0.12 * hug }); }
      mom({ x: mx + 12 * hug, y: FLOOR, s: MS, hr: 25, dir: 1, legs: walking ? p.legs : STANDL, bob: walking ? p.bob : 0, arms, lean: 0.02 + (t > 15.6 && t < 22 ? 0.06 : 0) + 0.12 * hug, headTilt: t > 15.4 && t < 19.9 ? 0.25 * f(15.4, 16.2) : 0.08 * hug });
      const mb = (s, a, b, size = 28) => bubble(s, 428, FLOOR - 385, win(a, b), { size, tail: 0.2 });
      const kb = (s, a, b, size = 28, y = FLOOR - 300) => bubble(s, 620, y, win(a, b), { size, tail: -0.4, bg: '#ffe9c4' });
      mb('BOA NOITE, FILHO.', 3.5, 5.0); kb('FICA MAIS, MÃE!', 4.9, 6.5, 26);
      mb('BOA NOITE, FILHO.', 7.1, 8.3); kb('BOA NOITE, MÃE!', 8.2, 9.6, 26);
      mb('BOA NOITE, FILHO.', 10.5, 11.8); kb('...NOITE.', 11.7, 12.9, 28);
      mb('BOA NOITE...', 14.1, 15.5, 30);
      bubble('BOA NOITE, MÃE.', 590, FLOOR - 270, win(19.9, 22.0), { size: 30, tail: -0.3, bg: '#ffe9c4' });
      bubble('FICA MAIS UM POUCO?', 520, FLOOR - 385, win(24.6, 26.7), { size: 27, tail: 0.1, bg: '#ffe9c4' });
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); cue(3.5, 'pop'); cue(4.9, 'pop'); cue(7.1, 'pop'); cue(8.2, 'pop'); cue(9.9, 'creak', { gain: 0.8 }); cue(10.5, 'pop'); cue(11.7, 'pop'); cue(13.2, 'creak'); cue(13.9, 'knock', { gain: 0.5 }); cue(14.1, 'pop'); cue(16.3, 'sigh');
    cue(17.3, 'step', { gain: 0.2 }); cue(17.8, 'step', { gain: 0.2 }); cue(18.9, 'knock', { gain: 0.25 }); cue(19.9, 'pop'); cue(21.9, 'creak'); cue(22.6, 'step', { gain: 0.25 }); cue(23.1, 'step', { gain: 0.25 }); cue(23.7, 'warm'); cue(24.6, 'pop'); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); drawAll(t); ctx.restore(); ga(1);
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('UM DIA A PORTA', 540, 290, 106, { a: h1 }); txt('DO QUARTO DELE', 540, 420, 102, { a: h1 }); txt('VAI FECHAR.', 540, 560, 120, { a: h1, color: RED }); }
      for (const [a, b, s] of [[3.4, 6.6, '4 ANOS'], [7.0, 9.7, '7 ANOS'], [10.2, 12.8, '12 ANOS'], [13.3, 15.8, '15 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 420, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 468, 140, 5); ga(1); } }
      spaced('DO OUTRO LADO, SILÊNCIO.', 540, 480, 38, { a: prog(t, 16.0, 16.6) * (1 - prog(t, 19.3, 19.7)), w: 800, sp: 8 });
      spaced('ELE AINDA ESTÁ OUVINDO.', 540, 480, 38, { a: prog(t, 20.4, 21.0) * (1 - prog(t, 22.6, 23.0)), w: 800, sp: 8, color: AMBER });
      const f = prog(t, FIN, FIN + 0.5); if (f > 0) { ga(0.9 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['A PORTA FECHA,', 'MAS O BOA-NOITE', 'AINDA', 'ATRAVESSA.'].forEach((s, i) => { const a0 = FIN + i * 0.4; txt(s, 540, 600 + i * 150, 104, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.2, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1500, 36, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
