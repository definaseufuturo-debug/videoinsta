/* UM DIA ELA SOLTA A SUA MÃO (Is 41:13): bonequinhos de palito, 30 s. Vermelho = a luvinha dela. */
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
    const DAD = 1.45, STX = 330, FIN = 26.8;
    const segs = [[3.2, 6.6, '3 ANOS', 0.75, 105, 1], [6.8, 9.8, '7 ANOS', 0.95, 125, 1], [10.0, 12.9, '11 ANOS', 1.15, 190, 0], [13.1, 15.4, '15 ANOS', 1.3, 300, 0]];
    const tail = () => { ctx.strokeStyle = WHITE; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-18, -198); ctx.quadraticCurveTo(-52, -190, -44, -150); ctx.stroke(); };
    function street(t, walk) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1a1a1f'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const off = (t * 150 * walk) % 380;
      for (let k = -1; k < 6; k++) { const x = k * 380 - off; ctx.fillStyle = '#25252c'; ctx.fillRect(x, FLOOR - 440, 14, 440); ctx.fillRect(x, FLOOR - 440, 70, 12); ctx.fillStyle = 'rgba(255,217,160,0.13)'; ctx.beginPath(); ctx.arc(x + 64, FLOOR - 420, 58, 0, TAU); ctx.fill(); }
    }
    const mitt = (h, r) => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(h[0], h[1], r, 0, TAU); ctx.fill(); };
    function drawAll(t) {
      // tamanho e distância da menina em cada fase
      let gs = 0.75, gap = 105, hold = 1;
      for (const [a, b, , s, g, h] of segs) { if (t >= a - 0.5) { gs = s; gap = g; hold = h; } }
      const f = (a, b, e) => sm(t, a, b, e);
      gs = 0.75 + (0.95 - 0.75) * f(6.3, 7.0) + (1.15 - 0.95) * f(9.5, 10.2) + (1.3 - 1.15) * f(12.7, 13.4);
      gap = 105 + (125 - 105) * f(6.3, 7.0) + (190 - 125) * f(9.5, 10.2) + (300 - 190) * f(12.7, 13.4);
      hold = 1 - f(9.6, 10.0);
      let dadx = STX, gx;
      const walking = t < 17.4 || t > 22.2; const stopG = t >= 16.9 && t < 22.0;
      const reach = f(17.2, 18.0) * (1 - f(21.8, 22.3));
      dadx = STX + 150 * f(18.4, 21.2, x => x);
      gx = STX + gap;
      const ph = t * 7, w = walkPose(ph, 0.8), sit = !walking;
      const dadStopped = t > 16.0 && t < 18.3;
      const dw = !dadStopped && (t < 16.0 || (t >= 18.3 && t < 21.4) || t > 22.2), gw = t < 16.9 || t > 22.2;
      const dadHold = hold; // braço dela estendido para ele
      const dadArms = (dadHold > 0.5 || reach > 0.5) ? [[0.15, 0.2], [1.0, 0.85]] : (dw ? walkArms(ph, 0.5) : [[0.12, 0.2], [-0.05, 0.12]]);
      const dad = figure({ x: dadx, y: FLOOR, s: DAD, hr: 25, dir: 1, legs: dw ? w.legs : STANDL, bob: dw ? w.bob : 0, arms: dadArms, lean: 0.03 });
      const gArms = (hold > 0.5) ? [[-0.95, -0.55], [0.25, 0.3]] : (reach > 0.5 ? [[-1.45, -1.35], [0.2, 0.25]] : (gw ? walkArms(ph + 1, 0.6) : [[0.12, 0.2], [-0.1, 0.1]]));
      const wg = walkPose(ph + 1.2, 0.8);
      const gl = figure({ x: gx, y: FLOOR, s: gs * FS, hr: 24, dir: 1, legs: gw ? wg.legs : STANDL, bob: gw ? wg.bob : 0, arms: gArms, extra: tail, lean: 0.02 });
      mitt(gl.hands[0], 11 + 4 * gs);
      if (hold > 0.5 || (reach > 0.5 && t > 20.0 && t < 22.2)) { ctx.strokeStyle = WHITE; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(dad.hands[1][0], dad.hands[1][1]); ctx.lineTo(gl.hands[0][0], gl.hands[0][1]); ctx.stroke(); mitt(gl.hands[0], 11 + 4 * gs); }
    }
    const fadeB = (u, a, b) => prog(u, a, a + 0.3) * (1 - prog(u, b - 0.3, b));
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); for (let t0 = 0.8; t0 < 16.4; t0 += 0.5) cue(t0, 'step', { gain: 0.25 }); cue(3.3, 'pop'); cue(6.9, 'pop'); cue(10.1, 'pop'); cue(13.2, 'pop'); cue(15.8, 'sigh');
    cue(17.4, 'pop'); for (let t0 = 18.6; t0 < 21.2; t0 += 0.5) cue(t0, 'step', { gain: 0.25 }); cue(21.3, 'warm'); for (let t0 = 22.6; t0 < 26.5; t0 += 0.5) cue(t0, 'step', { gain: 0.22 }); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1560); ctx.scale(1.65, 1.65); ctx.translate(-500, -FLOOR);
      const moving = (t < 16.0 ? 1 : t < 18.3 ? 0.2 : t < 21.4 ? 0 : t > 22.2 ? 1 : 0);
      street(t, moving); drawAll(t); ctx.restore(); ga(1);
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('UM DIA ELA', 540, 290, 112, { a: h1 }); txt('SOLTA A', 540, 420, 128, { a: h1 * prog(t, 0.1, 0.4) }); txt('SUA MÃO.', 540, 550, 128, { a: h1 * prog(t, 0.2, 0.55) }); }
      for (const [a, b, s] of [[3.4, 6.6, '3 ANOS'], [7.0, 9.8, '7 ANOS'], [10.2, 12.9, '11 ANOS'], [13.3, 15.4, '15 ANOS']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('ELA SEGUE EM FRENTE.', 540, 700, 40, { a: prog(t, 15.5, 16.1) * (1 - prog(t, 17.0, 17.4)), w: 800, sp: 9 });
      spaced('SEM OLHAR PRA TRÁS, ELA ESTENDE A MÃO.', 540, 700, 34, { a: prog(t, 18.0, 18.6) * (1 - prog(t, 21.0, 21.5)), w: 800, sp: 7, color: AMBER });
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.88 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['UM DIA ELA', 'SOLTA.', 'NÃO SOLTE', 'PRIMEIRO.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 110, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
