/* O CARRINHO DE ROLIMÃ (Pv 17:6): bonequinhos de palito, 30 s. Vermelho = a corda do carrinho. */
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
    const DAD = 1.45, FIN = 26.8, CX = 560, DX = CX - 150;
    const SIT = [[1.45, 1.0], [1.3, 0.9]], DOWN = [[0.12, 0.2], [-0.05, 0.12]], PUSH = [[0.6, 0.95], [0.6, 0.95]], GRIPA = [[0.9, 1.4], [0.9, 1.4]], BIKEA = [[0.85, 1.3], [0.85, 1.3]];
    const mv = t => 1 - sm(t, 13.0, 13.5) + sm(t, 22.2, 22.8);
    const distAt = t => { let d = 0; for (let u = 0; u < t; u += 1 / 60) d += mv(u) * 150 / 60; return d; };
    function street(t, D) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1a1a1f'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const off = D % 380;
      for (let k = -1; k < 6; k++) { const x = k * 380 - off; ctx.fillStyle = '#25252c'; ctx.fillRect(x, FLOOR - 440, 14, 440); ctx.fillRect(x, FLOOR - 440, 70, 12); ctx.fillStyle = 'rgba(255,217,160,0.13)'; ctx.beginPath(); ctx.arc(x + 64, FLOOR - 420, 58, 0, TAU); ctx.fill(); }
    }
    function wheel(x, y, r, ang) { ctx.strokeStyle = WHITE; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = ang + i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); } }
    function cart(ang) { ctx.fillStyle = '#bdbdc2'; ctx.fillRect(CX - 72, FLOOR - 46, 144, 13); ctx.fillStyle = '#8c8c92'; ctx.fillRect(CX - 72, FLOOR - 36, 144, 3); wheel(CX - 50, FLOOR - 17, 17, ang); wheel(CX + 50, FLOOR - 17, 17, ang); }
    function bike(hx, hy, ang) { const fx = hx + 4, fy = FLOOR - 32, rx = fx - 96; wheel(fx, fy, 32, ang); wheel(rx, fy, 32, ang); ctx.strokeStyle = WHITE; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(hx, hy); ctx.moveTo(rx, fy); ctx.lineTo(rx + 40, fy - 62); ctx.lineTo(fx - 18, fy - 66); ctx.lineTo(rx, fy); ctx.moveTo(rx + 40, fy - 62); ctx.lineTo(rx + 34, fy - 76); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(hx - 4, hy); ctx.lineTo(hx + 16, hy - 2); ctx.stroke(); }
    function bubbleW(s, x, y, k, size) { bubble(s, x, y, k, { size, tail: -0.5, tailDir: 1 }); }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), D = distAt(t), wphase = D / 17;
      street(t, D);
      cart(wphase);
      // --- menino ---
      const ks = (0.55 + (0.7 - 0.55) * f(6.3, 7.0) + (0.85 - 0.7) * f(9.5, 10.2) + (0.95 - 0.85) * f(12.7, 13.4)) * FS;
      const sitK = t < 12.9 ? 1 : t < 19.8 ? 1 - f(12.9, 13.5) : f(19.8, 20.4);
      let bx, dirB = 1, walkB = false, showB = true, bikeOn = false;
      if (t < 13.5) bx = lerp(CX + 110, CX - 10, sitK);
      else if (t < 16.4) { bx = CX + 110 + (960 - CX - 110) * prog(t, 13.8, 16.3); walkB = t > 13.8; bikeOn = t > 13.8; }
      else if (t < 17.8) showB = false;
      else if (t < 19.7) { bx = 960 - (960 - CX - 110) * prog(t, 17.8, 19.6); dirB = -1; walkB = true; }
      else bx = lerp(CX + 110, CX - 10, sitK);
      const wB = walkPose(t * 7 + 1.2, 0.8), wD = walkPose(t * 7, 0.8), mvk = mv(t);
      const dadWalk = mvk > 0.35;
      const pk = 1 - f(13.0, 13.5) + f(20.4, 20.9) - (t > 20.9 ? 0 : 0);
      const dadArms = lerpA(DOWN, PUSH, clamp(pk));
      const dad = figure({ x: DX, y: FLOOR, s: DAD, hr: 25, dir: 1, legs: dadWalk ? wD.legs : STANDL, bob: dadWalk ? wD.bob : 0, arms: dadArms, lean: 0.03 + 0.1 * clamp(pk) });
      // cabo do carrinho
      ctx.strokeStyle = WHITE; ctx.lineWidth = 9; ctx.lineCap = 'round'; const rest = [CX - 112, FLOOR - 128], hnd = dad.hands[0], ph = clamp(pk), endp = [lerp(rest[0], hnd[0], ph), lerp(rest[1], hnd[1], ph)];
      ctx.beginPath(); ctx.moveTo(CX - 68, FLOOR - 44); ctx.lineTo(endp[0], endp[1]); ctx.stroke();
      let boy = null;
      if (showB) {
        const hipY = FLOOR - 44, by = lerp(FLOOR, hipY + 92 * ks, sitK);
        const baseLegs = walkB ? wB.legs : STANDL, legs = lerpA(baseLegs, SIT, sitK);
        const baseArms = bikeOn ? BIKEA : (walkB ? walkArms(t * 7 + 1.2, 0.6) : DOWN);
        const arms = lerpA(baseArms, GRIPA, sitK);
        boy = figure({ x: bx, y: by, s: ks, hr: 24, dir: dirB, legs, bob: walkB ? wB.bob * (1 - sitK) : 0, arms, lean: 0.02 });
        if (bikeOn) bike(boy.hands[0][0], boy.hands[0][1], -wphase * 0 - (t - 13.8) * 5);
      }
      // corda vermelha da direção
      const fr = [CX + 66, FLOOR - 42]; let en = [CX + 108, FLOOR - 6];
      if (boy && sitK > 0.01) en = [lerp(en[0], boy.hands[0][0], sitK), lerp(en[1], boy.hands[0][1], sitK)];
      ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fr[0], fr[1]); ctx.quadraticCurveTo((fr[0] + en[0]) / 2, Math.max(fr[1], en[1]) + 6, en[0], en[1]); ctx.stroke();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(en[0], en[1], 11, 0, TAU); ctx.fill();
      // balões
      if (boy) { const hx = boy.head[0], hy = FLOOR - 335;
        const bs = [[3.5, 5.2, 'EMPURRA, PAPAI!', 32], [7.1, 8.8, 'MAIS RÁPIDO, PAI!', 30], [10.3, 11.9, 'EMPURRA!', 36], [20.5, 22.1, 'EMPURRA.', 36]];
        for (const [a, b, s, sz] of bs) bubbleW(s, Math.min(hx + 40, 590), hy, prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25)), sz); }
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); for (let t0 = 0.8; t0 < 13.0; t0 += 0.5) cue(t0, 'step', { gain: 0.25 }); cue(3.5, 'pop'); cue(7.1, 'pop'); cue(10.3, 'pop'); cue(13.2, 'pop');
    for (let t0 = 14.0; t0 < 16.2; t0 += 0.5) cue(t0, 'step', { gain: 0.2 }); cue(16.4, 'sigh');
    for (let t0 = 17.9; t0 < 19.6; t0 += 0.5) cue(t0, 'step', { gain: 0.22 }); cue(20.5, 'pop'); cue(21.0, 'warm'); for (let t0 = 22.6; t0 < 26.5; t0 += 0.5) cue(t0, 'step', { gain: 0.22 }); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); ctx.beginPath(); ctx.rect(-100, -2000, 1400, 4000); ctx.clip();
      drawAll(t); ctx.restore(); ga(1);
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('UM DIA ELE', 540, 290, 118, { a: h1 }); txt('PARA DE PEDIR', 540, 420, 112, { a: h1 * prog(t, 0.1, 0.4) }); txt('PRA EMPURRAR.', 540, 550, 112, { a: h1 * prog(t, 0.2, 0.55) }); }
      for (const [a, b, s] of [[3.4, 6.6, '5 ANOS'], [7.0, 9.8, '8 ANOS'], [10.2, 12.9, '11 ANOS'], [13.3, 15.4, '14 ANOS']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('A BICICLETA CHEGOU.', 540, 700, 40, { a: prog(t, 14.2, 14.8) * (1 - prog(t, 15.6, 16.0)), w: 800, sp: 9 });
      spaced('O CARRINHO FICA ENCOSTADO.', 540, 700, 36, { a: prog(t, 16.4, 17.0) * (1 - prog(t, 17.6, 18.0)), w: 800, sp: 8 });
      spaced('UM DIA, ELE VOLTA E SENTA.', 540, 700, 34, { a: prog(t, 18.4, 19.0) * (1 - prog(t, 21.0, 21.5)), w: 800, sp: 7, color: AMBER });
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.88 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['UM DIA ELE SÓ', 'QUER SENTAR', 'E SER', 'EMPURRADO.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 108, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
