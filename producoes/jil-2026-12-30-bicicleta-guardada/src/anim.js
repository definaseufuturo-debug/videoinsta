/* BONEQUINHOS 30 s */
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
    const FINAL = ['A ESTRADA', 'AINDA ESTÁ AÍ.', 'CONVIDE', 'ELE.'];
    const GREY = '#8d8c97';
    const ik = (dx, dy, l1, l2, sign) => { const d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5)), th = Math.atan2(dx, dy), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); const a1 = th + sign * al, kx = Math.sin(a1) * l1, ky = Math.cos(a1) * l1; return [a1, Math.atan2(dx - kx, dy - ky)]; };
    const SC = 2.6;
    function pts(x, s) { return { R: [x - 55 * s, FLOOR - 36 * s], F: [x + 55 * s, FLOOR - 36 * s], BB: [x - 2 * s, FLOOR - 30 * s], S: [x - 22 * s, FLOOR - 92 * s], Hd: [x + 38 * s, FLOOR - 96 * s], G: [x + 30 * s, FLOOR - 112 * s] }; }
    function wheel(cx, cy, r, ang) { ctx.strokeStyle = '#55545d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = ang + k * TAU / 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); } }
    function bike(x, s, sp, o = {}) {
      const P = pts(x, s); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      wheel(P.R[0], P.R[1], 36 * s, sp * 0.03 / s); wheel(P.F[0], P.F[1], 36 * s, sp * 0.03 / s);
      ctx.strokeStyle = o.col || GREY; ctx.lineWidth = 7 * s;
      const L = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
      L(P.R, P.BB); L(P.BB, P.S); L(P.S, P.R); L(P.BB, P.Hd); L(P.S, P.Hd); L(P.Hd, P.F); L(P.Hd, P.G); L([P.G[0] - 14 * s, P.G[1]], [P.G[0] + 12 * s, P.G[1]]);
      ctx.lineWidth = 9 * s; L([P.S[0] - 12 * s, P.S[1]], [P.S[0] + 8 * s, P.S[1]]);
      if (o.bell) { ctx.fillStyle = RED; ctx.shadowColor = 'rgba(224,38,43,0.8)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(P.G[0] + 10 * s, P.G[1] - 9 * s, 9 * s, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
        if (o.ring > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 3.5; for (let i = 1; i <= 2; i++) { ctx.globalAlpha = o.ring * (1 - i * 0.3); ctx.beginPath(); ctx.arc(P.G[0] + 10 * s, P.G[1] - 9 * s, (12 + i * 11) * s * (1 + 0.15 * Math.sin(o.t * 40)), -2.2, -0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(P.G[0] + 10 * s, P.G[1] - 9 * s, (12 + i * 11) * s * (1 + 0.15 * Math.sin(o.t * 40)), -3.9, -5.5 + 0.0); ctx.stroke(); } ctx.globalAlpha = 1; } }
      ctx.restore();
    }
    function rider(x, s, sp, o = {}) {
      const P = pts(x, s), phi = sp * 0.05 + (o.ph || 0), r = 24 * s, lean = o.lean ?? 0.35, shX = Math.sin(lean) * 66;
      const leg = k => { const px = P.BB[0] + r * Math.cos(phi + k), py = P.BB[1] + r * Math.sin(phi + k); return ik((px - P.S[0]) / s, (py - P.S[1]) / s, 48, 46, 1); };
      const arm = () => ik((P.G[0] - P.S[0]) / s - shX, 62 + (P.G[1] - P.S[1]) / s, 40, 38, -1);
      figure({ x: P.S[0], y: P.S[1] + 92 * s, s, dir: 1, hr: 25, col: o.col, legs: [leg(0), leg(Math.PI)], arms: [arm(), arm()], lean, bob: 0 });
    }
    function bgRoad(t, sc) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -900, 1800, FLOOR + 900); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const g = ctx.createRadialGradient(520, FLOOR - 520, 20, 520, FLOOR - 520, 520); g.addColorStop(0, 'rgba(255,217,160,0.16)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(-100, FLOOR - 1000, 1300, 1100);
      for (let i = 0; i < 8; i++) { const x = ((i * 230 - sc * 0.5) % 1840 + 1840) % 1840 - 340; ctx.fillStyle = '#25242b'; ctx.fillRect(x, FLOOR - 400, 9, 400); ctx.fillRect(x - 30, FLOOR - 404, 70, 9); ctx.fillStyle = 'rgba(255,217,160,0.5)'; ctx.beginPath(); ctx.arc(x - 28, FLOOR - 392, 7, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 9; i++) { const x = ((i * 210 - sc) % 1890 + 1890) % 1890 - 340; ctx.fillStyle = '#3a3942'; ctx.fillRect(x, FLOOR + 38, 90, 7); }
    }
    function bgGarage(t) {
      ctx.fillStyle = '#141318'; ctx.fillRect(-300, -900, 1800, FLOOR + 900); ctx.fillStyle = '#1c1b21'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      ctx.strokeStyle = '#1e1d24'; ctx.lineWidth = 3; for (let y = FLOOR - 560; y < FLOOR; y += 70) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y); ctx.stroke(); }
      const g = ctx.createRadialGradient(560, FLOOR - 520, 10, 560, FLOOR - 520, 360); g.addColorStop(0, 'rgba(255,217,160,0.3)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(160, FLOOR - 900, 800, 800);
      ctx.fillStyle = '#2a2830'; ctx.fillRect(552, FLOOR - 640, 16, 90); ctx.fillStyle = AMBER; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(560, FLOOR - 530, 24, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#23222a'; ctx.fillRect(700, FLOOR - 420, 120, 14); ctx.fillRect(700, FLOOR - 300, 120, 14);
    }
    function dust(t, a, b, x0, y0) { const k = prog(t, a, b); if (k <= 0 || k >= 1) return; ctx.save(); for (let i = 0; i < 16; i++) { const ang = i * 2.4, rr = 20 + k * (50 + (i % 5) * 18); ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = '#8d8c97'; ctx.beginPath(); ctx.arc(x0 + Math.cos(ang) * rr * 1.4, y0 - 10 - Math.abs(Math.sin(ang)) * rr - k * 30, 4 + (i % 3) * 2, 0, TAU); ctx.fill(); } ctx.restore(); }
    let ctxScroll = 0;
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      const road = t < 13.05;
      const bub = (s, a, b, x, y, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 28, tail: 0.2 }, o));
      const KB = { tail: -0.4, bg: '#ffe9c4' };
      if (road) {
        const sp = t * 170; bgRoad(t, sp);
        const ph = t < 6.8 ? 0 : t < 10 ? 1 : 2;
        const ks = ph === 0 ? 0.8 : ph === 1 ? lerp(0.8, 1.0, outBack(prog(t, 6.8, 7.5))) : lerp(1.0, 1.3, outBack(prog(t, 10, 10.7)));
        const dx = ph === 0 ? 600 : ph === 1 ? lerp(600, 610, sm(t, 6.8, 7.6)) : lerp(610, 430, sm(t, 10, 11));
        const kx = ph === 0 ? 410 : ph === 1 ? lerp(410, 470, sm(t, 6.8, 7.6)) : lerp(470, 625, sm(t, 10, 11));
        const bob = Math.sin(t * 9) * 1.5;
        ctx.save(); ctx.translate(0, bob);
        bike(dx, 1.25, sp); rider(dx, 1.25, sp);
        bike(kx, ks, sp, { bell: true, t }); rider(kx, ks, sp, { col: AMBER, ph: 1.2 });
        ctx.restore();
        const by = FLOOR - 470;
        if (ph === 0) bub('PAI, ME ESPERA!', 3.8, 6.3, 480, by, Object.assign({ size: 30 }, KB));
        if (ph === 1) bub('CORRE, PAI!', 7.3, 9.6, 560, by, Object.assign({ size: 32 }, KB));
        if (ph === 2) bub('TÔ NA FRENTE!', 10.5, 12.7, 560, by, Object.assign({ size: 30 }, KB));
        const dip = prog(t, 12.85, 13.05); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -900, 1800, 2700); ga(1); }
        return;
      }
      bgGarage(t);
      const covered = t < 17.6, ring = (t > 20.9 && t < 22.4) ? 1 - prog(t, 20.9, 22.4) * 0.3 : 0;
      // bike do pai (com capa de pó)
      bike(480, 1.25, 0);
      if (covered || t < 18.4) { const k = 1 - prog(t, 17.6, 18.4); ctx.save(); ctx.globalAlpha = 0.93 * k; ctx.translate(75, -prog(t, 17.6, 18.4) * 60); ctx.fillStyle = '#6e6d77'; ctx.beginPath(); ctx.moveTo(345, FLOOR - 4); ctx.quadraticCurveTo(335, FLOOR - 110, 370, FLOOR - 135); ctx.lineTo(450, FLOOR - 130); ctx.quadraticCurveTo(480, FLOOR - 100, 475, FLOOR - 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
      dust(t, 17.7, 19.2, 485, FLOOR - 80);
      bike(640, 1.3, 0, { bell: true, ring, t });
      // pai
      let dxp = 300, dd = 1, legs = STANDL, arms = A_DOWN, bob = 0, lean = 0, tilt = 0;
      if (t < 14.9) { const w = f(13.6, 14.9, inOut); dxp = lerp(300, 375, w); const wp = walkPose(t * 8, w < 1 ? 1 : 0), wa = walkArms(t * 8, w < 1 ? 1 : 0); if (w < 1) { legs = wp.legs; arms = wa; bob = wp.bob; } }
      else if (t < 19.8) { dxp = 375; tilt = t < 17.4 ? 0.18 : 0; if (t >= 17.5 && t < 19.4) arms = [[1.3 + 0.35 * Math.sin(t * 7), 1.5], [1.1, 1.4]]; if (t >= 15.1 && t < 17.4) arms = [[0.1, 0.25], [-0.05, 0.1]]; }
      else { const w = f(19.8, 21.2, inOut); dxp = lerp(375, 550, w); const wp = walkPose(t * 8, w < 1 ? 1 : 0), wa = walkArms(t * 8, w < 1 ? 1 : 0); if (w < 1) { legs = wp.legs; arms = wa; bob = wp.bob; } else { arms = [[1.45 + 0.06 * Math.sin(t * 40), 1.55], [0.1, 0.2]]; } }
      figure({ x: dxp, y: FLOOR, s: 1.45, dir: 1, hr: 25, legs, arms, bob, lean, headTilt: tilt });
      // filho chega
      if (t > 21.5) { const w = f(21.5, 23.0, inOut), kxp = lerp(830, 745, w), wp = walkPose(t * 8, w < 1 ? 1 : 0); kid({ x: kxp, y: FLOOR, s: 1.55, legs: w < 1 ? wp.legs : STANDL, arms: w < 1 ? walkArms(t * 8, 1) : A_DOWN, bob: w < 1 ? wp.bob : 0, lean: 0.05 }); }
      if (t >= 22.8) bub('PAI?', 23.1, 24.4, 700, FLOOR - 470, Object.assign({ size: 34 }, KB));
      if (t >= 21.1 && t < 22.8) {}
      bub('BORA PEDALAR?', 21.8, 24.3, 520, FLOOR - 470, { size: 28, tail: 0.3 });
      bub('BORA.', 24.5, 26.4, 710, FLOOR - 470, Object.assign({ size: 38 }, KB));
    }
    function HEAD(t) {
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('CHAME ELE', 540, 290, 118, { a: h1 }); txt('PRA PEDALAR', 540, 425, 110, { a: h1, color: RED }); txt('MAIS UMA VEZ.', 540, 565, 100, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, 'AOS 7 ANOS'], [7.0, 9.7, 'AOS 10 ANOS'], [10.2, 12.7, 'AOS 13 ANOS'], [13.4, 15.0, 'AOS 16 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 250, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 298, 140, 5); ga(1); } }
      spaced('A BICICLETA DELE ESTÁ COBERTA DE PÓ.', 540, 250, 30, { a: prog(t, 15.3, 15.8) * (1 - prog(t, 17.0, 17.3)), w: 800, sp: 6, color: AMBER });
      spaced('MAS ELE TIRA O PÓ.', 540, 250, 40, { a: prog(t, 17.7, 18.2) * (1 - prog(t, 19.8, 20.2)), w: 900, sp: 9 });
      spaced('E TOCA A CAMPAINHA DELE.', 540, 250, 36, { a: prog(t, 20.6, 21.1) * (1 - prog(t, 23.0, 23.4)), w: 900, sp: 8, color: AMBER });
    }
    cue(0.2, 'amb'); cue(0.4, 'pop'); cue(3.4, 'toggle'); cue(3.9, 'pop'); cue(7.0, 'toggle'); cue(7.4, 'pop'); cue(10.2, 'toggle'); cue(10.6, 'pop'); cue(12.2, 'whoosh');
    cue(13.6, 'step'); cue(14.6, 'step'); cue(15.6, 'sigh'); cue(17.6, 'swipe'); cue(18.2, 'swipe'); cue(19.9, 'step'); cue(20.7, 'step'); cue(21.0, 'ding'); cue(21.5, 'ding'); cue(21.9, 'pop'); cue(22.3, 'step'); cue(23.2, 'pop'); cue(24.5, 'warm'); cue(26.7, 'final');
    const FIN = 26.5;
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); const sc = t < 13.05 ? SC : 2.3; ctx.translate(540, 1790); ctx.scale(sc, sc); ctx.translate(t < 13.05 ? -520 : -560, -FLOOR); drawAll(t); ctx.restore(); ga(1);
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
