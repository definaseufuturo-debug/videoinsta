/* A RECEITA DA VOVÓ (Dt 32:7): bonequinhos de palito, 30 s. Vermelho = a colher de pau. */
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
    const FIN = 26.8, GM = 1.3, TOP = FLOOR - 200, POT = { x: 560, w: 130 };
    const bun = () => { ctx.fillStyle = '#cfcfd4'; ctx.beginPath(); ctx.arc(-4, -226, 13, 0, TAU); ctx.fill(); ctx.fillStyle = WHITE; };
    const SITL = [[1.45, 0.05], [1.35, 0.12]];
    function kitchen(t, steam) {
      ctx.fillStyle = '#16151b'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1b1a1f'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      ctx.fillStyle = '#25252c'; ctx.fillRect(POT.x - 150, TOP, 300, 16); ctx.fillRect(POT.x - 140, TOP + 16, 16, FLOOR - TOP - 16); ctx.fillRect(POT.x + 124, TOP + 16, 16, FLOOR - TOP - 16);
      ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.roundRect(POT.x - POT.w / 2, TOP - 78, POT.w, 78, 10); ctx.fill(); ctx.fillRect(POT.x - POT.w / 2 - 18, TOP - 60, 18, 8); ctx.fillRect(POT.x + POT.w / 2, TOP - 60, 18, 8);
      if (steam > 0) for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; ctx.strokeStyle = `rgba(255,217,160,${0.35 * steam * (1 - ph)})`; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(POT.x - 34 + i * 34, TOP - 90 - ph * 20); ctx.quadraticCurveTo(POT.x - 34 + i * 34 + 14, TOP - 130 - ph * 60, POT.x - 34 + i * 34, TOP - 170 - ph * 100); ctx.stroke(); }
    }
    const spoon = (h, tip) => { ctx.strokeStyle = RED; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(tip[0], tip[1], 13, 18, 0.4, 0, TAU); ctx.fill(); };
    const f = (t, a, b, e) => sm(t, a, b, e);
    function world(t) {
      const age1 = t < 6.8, age2 = t >= 6.8 && t < 10.2, age3 = t >= 10.2 && t < 13.6, hoje = t >= 13.6 && t < 16.8, back = t >= 16.8;
      kitchen(t, hoje ? 0 : 1 - 0.6 * (age3 ? 1 : 0));
      const ph = t * 7, w = walkPose(ph, 0.9), stir = Math.sin(t * 6);
      // vovó
      const sitK = f(t, 13.9, 14.7) * (1 - f(t, 19.0, 19.8));
      const gx = lerp(380, 330, sitK) + (back ? 55 * f(t, 19.8, 20.8) : 0);
      const slow = age3 ? 0.45 : 1;
      let garms = [[0.95, 1.3 + 0.15 * stir * slow], [0.25, 0.25]]; if (sitK > 0.05) garms = lerpA(garms, [[0.2, 0.3], [0.3, 0.3]], sitK);
      const grandma = figure({ x: gx, y: lerp(FLOOR, FLOOR + 46 * GM - 6, sitK), s: GM, hr: 25, dir: 1, legs: sitK > 0.05 ? lerpA(STANDL, SITL, sitK) : STANDL, arms: garms, lean: 0.12 - 0.04 * sitK, extra: bun });
      if (sitK > 0.3) { ctx.fillStyle = '#2a2a33'; ctx.fillRect(gx - 70, FLOOR - 40, 90, 12); ctx.fillRect(gx - 70, FLOOR - 40, 10, 40); }
      // menina
      let gs = 0.7, gxx = 760, gy = FLOOR, show = 1;
      if (age2) { gs = 0.95; gy = FLOOR; } if (age3) { gs = 1.2; gxx = 740; }
      if (hoje) show = 0; if (back) { gs = 1.3; gxx = lerp(880, 700, f(t, 16.9, 19.0, x => x)); }
      if (age1) { gy = FLOOR - 60; ctx.fillStyle = '#2a2a33'; ctx.fillRect(gxx - 34, FLOOR - 60, 68, 60); }
      const walkingIn = back && t < 19.0;
      let gar = [[0.9, 1.35], [0.25, 0.25]]; let phone = 0;
      if (age3) { gar = [[0.6, 0.95], [0.7, 1.0]]; phone = 1; }
      if (back) { phone = 1 - f(t, 18.9, 19.5); gar = t < 18.9 ? [[0.6, 0.95], [0.7, 1.0]] : [[0.95, 1.3 + 0.15 * stir], [0.25, 0.25]]; if (walkingIn) gar = [[0.6, 0.95], [0.7, 1.0]]; }
      const gtail = () => { ctx.strokeStyle = WHITE; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(18, -198); ctx.quadraticCurveTo(52, -190, 44, -150); ctx.stroke(); };
      const sc = lerp(0, 1, 1);
      if (show) {
        const gl = figure({ x: gxx, y: gy, s: gs * FS, hr: 24, dir: -1, legs: walkingIn ? w.legs : STANDL, bob: walkingIn ? w.bob : 0, arms: gar, extra: gtail, headTilt: (age3 || (back && t < 19)) ? 0.35 * (1 - f(t, 18.5, 19.2)) * (back ? 1 : 1) : 0, a: age3 ? 1 - f(t, 13.0, 13.5) : 1 });
        if (phone > 0.02) { ga(phone * (age3 ? 1 - f(t, 13.0, 13.5) : 1)); ctx.fillStyle = '#9ad'; ctx.shadowColor = '#9ad'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(gl.hands[0][0] - 12 * phone, gl.hands[0][1] - 34 * phone, 24 * phone, 44 * phone, 4); ctx.fill(); ctx.shadowBlur = 0; ga(1); }
        const hasSpoon = age1 || age2 || (back && t >= 19.4);
        if (hasSpoon) spoon(gl.hands[0], [POT.x + 22 + 18 * stir, TOP - 30 + 6 * Math.cos(t * 6)]);
      }
      if (age3 || (back && t < 20.0 && t >= 16.8 && false)) { }
      if (age3 || t < 10.2 && false) spoon(grandma.hands[0], [POT.x - 18 + 14 * stir * slow, TOP - 30]);
      if (age3) spoon(grandma.hands[0], [POT.x - 18 + 14 * stir * slow, TOP - 30]);
      if (hoje) { ctx.strokeStyle = RED; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(POT.x - 20, TOP - 12); ctx.lineTo(POT.x + 90, TOP - 6); ctx.stroke(); }
      if (back && t < 19.4) { ctx.strokeStyle = RED; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(POT.x - 20, TOP - 12); ctx.lineTo(POT.x + 90, TOP - 6); ctx.stroke(); }
      if (back && t >= 19.4 && t < 25.5) { /* vovó guia com a mão livre */ }
      if (t >= 21 && t < 26.8) { const k = (t * 1.5) % 1; ga(0.6 * (1 - k)); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(POT.x, TOP - 120 - k * 80, 8, 0, TAU); ctx.fill(); ga(1); }
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); cue(3.3, 'pop'); cue(6.9, 'pop'); cue(10.3, 'pop'); cue(13.7, 'pop'); cue(14.4, 'sigh'); for (let k = 0; k < 4; k++) cue(17.2 + k * 0.5, 'step', { gain: 0.3 }); cue(19.4, 'warm'); cue(19.8, 'pop'); cue(FIN, 'final');
    for (let t0 = 3.6; t0 < 13; t0 += 1.05) cue(t0, 'copo', { gain: 0.25 }); for (let t0 = 20.2; t0 < 25.8; t0 += 1.05) cue(t0, 'copo', { gain: 0.25 });
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1560); ctx.scale(1.65, 1.65); ctx.translate(-500, -FLOOR); world(t); ctx.restore(); ga(1);
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) ['A RECEITA', 'DA VOVÓ SÓ', 'EXISTE NA', 'MÃO DELA.'].forEach((s, i) => txt(s, 540, 230 + i * 120, 104, { a: h1 * prog(t, i * 0.1, i * 0.1 + 0.3), color: i === 3 ? WHITE : WHITE }));
      for (const [a, b, s] of [[3.4, 6.6, '4 ANOS'], [7.0, 9.9, '9 ANOS'], [10.3, 13.3, '14 ANOS'], [13.8, 16.6, 'HOJE']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('A MEDIDA É SÓ MEMÓRIA DELA.', 540, 720, 34, { a: prog(t, 14.4, 15.0) * (1 - prog(t, 16.4, 16.8)), w: 800, sp: 8, color: AMBER });
      spaced('ELA CHEGOU A TEMPO.', 540, 640, 40, { a: prog(t, 19.6, 20.2) * (1 - prog(t, 25.8, 26.4)), w: 800, sp: 9, color: AMBER });
      const fa = prog(t, FIN, FIN + 0.6); if (fa > 0) { ga(0.88 * fa); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['RECEITA NÃO', 'SE LÊ.', 'SE APRENDE', 'COM ELA.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 110, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
