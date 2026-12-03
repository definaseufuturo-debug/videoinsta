/* A CADEIRA DO AVÔ (Jó 12:12): bonequinhos de palito, 30 s. Vermelho = a cadeira de balanço. */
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
    const FIN = 26.8, CHX = 640, GS = 1.4;
    const SITL = [[1.52, 0.08], [1.4, -0.02]], FLOORL = [[1.75, 1.5], [1.6, 1.42]], DOWN = [[0.15, 0.2], [-0.1, 0.1]];
    const LAP = [[0.5, 1.5], [0.4, 1.4]], TELL = [[1.4, 2.2], [0.4, 1.4]], KNEE = [[0.8, 1.7], [0.7, 1.6]], UP = [[1.9, 2.6], [0.7, 1.6]];
    function porch() {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1c1a1d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#3a363a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      ctx.fillStyle = 'rgba(255,217,160,0.13)'; ctx.fillRect(285, FLOOR - 345, 130, 140); ctx.strokeStyle = '#4a4348'; ctx.lineWidth = 7; ctx.strokeRect(285, FLOOR - 345, 130, 140); ctx.beginPath(); ctx.moveTo(350, FLOOR - 345); ctx.lineTo(350, FLOOR - 205); ctx.stroke();
      ctx.fillStyle = '#1d1b21'; ctx.fillRect(722, FLOOR - 340, 120, 340); ctx.strokeStyle = '#4a4348'; ctx.strokeRect(722, FLOOR - 340, 120, 340);
    }
    function chair() {
      ctx.strokeStyle = RED; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.shadowColor = 'rgba(224,38,43,0.6)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(CHX - 88, FLOOR - 20); ctx.quadraticCurveTo(CHX, FLOOR + 18, CHX + 82, FLOOR - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(CHX - 58, FLOOR - 68); ctx.lineTo(CHX + 42, FLOOR - 68); ctx.lineTo(CHX + 70, FLOOR - 235); ctx.moveTo(CHX - 50, FLOOR - 68); ctx.lineTo(CHX - 56, FLOOR - 9); ctx.moveTo(CHX + 40, FLOOR - 68); ctx.lineTo(CHX + 46, FLOOR - 10); ctx.moveTo(CHX - 56, FLOOR - 68); ctx.lineTo(CHX - 56, FLOOR - 118); ctx.lineTo(CHX + 50, FLOOR - 118); ctx.stroke(); ctx.shadowBlur = 0;
    }
    function elder(f, d) { const [x, y] = f.head, r = 25 * GS; ctx.strokeStyle = '#9d9da6'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r + 5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + d * 4, y + 14); ctx.quadraticCurveTo(x + d * 18, y + 6, x + d * 32, y + 15); ctx.stroke(); ctx.strokeStyle = BG; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + d * 13, y - 4, 9, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x + d * 28, y - 4, 7, 0, TAU); ctx.stroke(); }
    function phones(f, s, down) { const [x, y] = f.head, r = 24 * s, dy = down * r * 1.5; ctx.strokeStyle = '#7fb6d8'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); if (down < 0.5) ctx.arc(x, y + dy, r + 7, Math.PI * 1.02, Math.PI * 1.98); else ctx.arc(x, y + r * 0.7, r * 0.85, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.fillStyle = '#7fb6d8'; if (down < 0.5) { for (const k of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + k * (r + 6) - 8, y + dy - 12, 16, 28, 7); ctx.fill(); } } }
    function story(x, y, k, t, kind) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k)); ga(clamp(k * 3)); ctx.fillStyle = 'rgba(255,217,160,0.12)'; ctx.strokeStyle = AMBER; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 92, 58, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(50, 70, 9, 0, TAU); ctx.stroke();
      ctx.lineWidth = 6; const w = Math.sin(t * 4) * 4; ctx.beginPath();
      if (kind === 0) { ctx.moveTo(-45, 12 + w); ctx.lineTo(45, 12 + w); ctx.lineTo(25, 32 + w); ctx.lineTo(-25, 32 + w); ctx.closePath(); ctx.moveTo(0, 12 + w); ctx.lineTo(0, -35 + w); ctx.lineTo(30, 0 + w); ctx.lineTo(0, 0 + w); }
      else if (kind === 1) { ctx.arc(-38, 14 + w, 17, 0, TAU); ctx.moveTo(55, 14 + w); ctx.arc(38, 14 + w, 17, 0, TAU); ctx.moveTo(-38, 14 + w); ctx.lineTo(-8, -16 + w); ctx.lineTo(24, -16 + w); ctx.lineTo(38, 14 + w); ctx.lineTo(4, 14 + w); ctx.lineTo(-8, -16 + w); }
      else { for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 17 : 40; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + w); } }
      ctx.stroke(); ctx.restore(); ga(1); }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e);
      porch();
      // avô: senta (0..15.4), levanta e entra (15.4..17.4), volta (21.3..23.3)
      const up = f(15.3, 15.9), out = f(15.9, 17.5, x => x), back = f(21.2, 22.8, x => x), sit = f(22.8, 23.4);
      const gone = t >= 17.5 && t < 21.2;
      const rockOn = t < 15.3 ? 1 : t < 21.2 ? Math.exp(-(t - 15.9 > 0 ? t - 15.9 : 0) * 0.28) : sit;
      const rock = 0.055 * Math.sin(t * (t > 15.9 && t < 21.2 ? 3.6 : 2.4)) * rockOn;
      const rotate = fn => { ctx.save(); ctx.translate(CHX, FLOOR); ctx.rotate(rock); ctx.translate(-CHX, -FLOOR); const r = fn(); ctx.restore(); return r; };
      rotate(chair);
      // neto
      const ks = (0.62 + 0.14 * f(6.6, 7.1) + 0.14 * f(9.8, 10.3) + 0.2 * f(12.9, 13.4)) * 1.15;
      let boy, bx = 410;
      const sitFloor = y => ({ x: 420, y: FLOOR - 14 + 92 * ks, legs: FLOORL, lean: 0.02 });
      if (t < 13.1) boy = figure(Object.assign(sitFloor(), { s: ks, hr: 24, dir: 1, arms: t > 10.2 ? UP : KNEE, headTilt: -0.12 }));
      else if (t < 19.1) { const w = f(13.4, 15.2, x => x), x = lerp(330, 380, w), mvk = w > 0 && w < 1, p = walkPose(t * 7, 0.6); boy = figure({ x, y: FLOOR, s: ks, hr: 24, dir: t < 16.4 ? -1 : 1, legs: mvk ? p.legs : STANDL, bob: mvk ? p.bob : 0, arms: t < 16.4 ? [[0.8, 2.0], [0.7, 1.9]] : DOWN, headTilt: t < 16.4 ? -0.25 : t > 17.2 ? 0.05 : 0, lean: 0.02 });
        if (t < 16.4) { const h = boy.hands[0]; ctx.fillStyle = '#7fb6d8'; ctx.beginPath(); ctx.roundRect(h[0] - 14, h[1] - 28, 24, 40, 5); ctx.fill(); } }
      else { const k = f(19.1, 19.9), hug = f(23.8, 24.6); boy = figure({ x: lerp(380, 440, k) + 14 * hug, y: lerp(FLOOR, FLOOR - 14 + 92 * ks, k), s: ks, hr: 24, dir: 1, legs: lerpA(STANDL, FLOORL, k), arms: lerpA(DOWN, KNEE, k), headTilt: -0.15 * k, lean: 0.02 + 0.1 * hug }); }
      if (t >= 13.1) phones(boy, ks, t < 17.2 ? 0 : f(17.2, 18.0));
      // avô
      if (!gone) {
        let g;
        if (t < 15.3 || t >= 22.8) { const k = t >= 22.8 ? sit : 1; const tell = (t > 4.4 && t < 13) || t > 24.2; g = rotate(() => { const r = figure({ x: CHX + 6, y: FLOOR - 76 + 92 * GS + (1 - k) * -52, s: GS, hr: 25, dir: -1, legs: lerpA(STANDL, SITL, k), arms: tell ? lerpA(LAP, TELL, 0.5 + 0.5 * Math.sin(t * 3)) : LAP, lean: -0.06 * k, headTilt: 0.08 }); elder(r, -1); return r; }); }
        else { const walking = (t >= 15.9 && t < 17.5) || (t >= 21.2 && t < 22.8), p = walkPose(t * 5, 0.55), x = t < 21.2 ? lerp(CHX + 6, 830, out) : lerp(830, CHX + 6, back), d = t < 21.2 ? (t < 15.9 ? -1 : 1) : -1; const a = t < 17.5 ? 1 - f(17.0, 17.5) : f(21.2, 21.7);
          g = figure({ x, y: t < 15.9 ? lerp(FLOOR - 76 + 92 * GS, FLOOR, up) : FLOOR, s: GS, hr: 25, dir: d, legs: walking ? p.legs : lerpA(SITL, STANDL, up), bob: walking ? p.bob : 0, arms: DOWN, lean: 0.12, a }); ga(a); elder(g, d); ga(1); }
      }
      // histórias e balões
      const win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      [[4.3, 6.4, 0], [8.0, 9.7, 1], [11.2, 12.8, 2]].forEach(([a, b, k]) => story(590, FLOOR - 345, win(a, b), t, k));
      const kb = (s, a, b, size) => bubble(s, 395, FLOOR - 285, win(a, b), { size, tail: 0, tailDir: 1 });
      kb('CONTA, VÔ!', 3.5, 5.4, 30); kb('E DEPOIS, VÔ?', 7.1, 9.0, 28); kb('DE NOVO!', 10.4, 12.2, 32);
      bubble('SABE AQUELA DO BARCO...?', 530, FLOOR - 345, win(13.6, 15.2), { size: 25, tail: 0.5, tailDir: 1 });
      bubble('VÔ... CONTA AQUELA DE NOVO?', 520, FLOOR - 275, win(19.9, 22.3), { size: 27, tail: -0.5 });
      bubble('A DO BARCO?', 585, FLOOR - 345, win(23.5, 24.8), { size: 30, tail: 0.4 });
      bubble('TODAS, VÔ.', 430, FLOOR - 265, win(25.0, 26.7), { size: 32, tail: -0.3 });
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); for (let t0 = 0.9; t0 < 13; t0 += 1.31) cue(t0, 'creak', { gain: 0.35 }); cue(3.5, 'pop'); cue(7.1, 'pop'); cue(10.4, 'pop'); cue(13.6, 'pop'); cue(13.3, 'toggle');
    for (let t0 = 16.0; t0 < 17.4; t0 += 0.5) cue(t0, 'step', { gain: 0.2 }); cue(16.6, 'creak', { gain: 0.5 }); cue(17.3, 'toggle'); cue(17.9, 'creak', { gain: 0.35 }); cue(18.6, 'sigh');
    cue(19.9, 'pop'); for (let t0 = 21.3; t0 < 22.8; t0 += 0.5) cue(t0, 'step', { gain: 0.25 }); cue(23.1, 'creak', { gain: 0.5 }); cue(23.5, 'pop'); cue(24.2, 'warm'); cue(25.0, 'pop'); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); drawAll(t); ctx.restore(); ga(1);
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('SEU AVÔ TEM', 540, 270, 112, { a: h1 }); txt('UMA HISTÓRIA', 540, 400, 108, { a: h1 }); txt('QUE NINGUÉM', 540, 530, 108, { a: h1 }); txt('ANOTOU.', 540, 660, 118, { a: h1, color: RED }); }
      for (const [a, b, s] of [[3.4, 6.6, '5 ANOS'], [7.0, 9.8, '8 ANOS'], [10.2, 12.9, '11 ANOS'], [13.3, 15.6, '14 ANOS']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('A CADEIRA FICA VAZIA.', 540, 700, 40, { a: prog(t, 16.8, 17.4) * (1 - prog(t, 19.3, 19.7)), w: 800, sp: 9 });
      spaced('AINDA DÁ TEMPO DE OUVIR.', 540, 700, 36, { a: prog(t, 23.4, 24.0) * (1 - prog(t, 26.4, 26.8)), w: 800, sp: 7, color: AMBER });
      const f = prog(t, FIN, FIN + 0.5); if (f > 0) { ga(0.9 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['UM AVÔ É UMA', 'BIBLIOTECA QUE', 'NÃO FICA ABERTA', 'PRA SEMPRE.'].forEach((s, i) => { const a0 = FIN + i * 0.4; txt(s, 540, 600 + i * 150, 100, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.2, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1500, 36, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
