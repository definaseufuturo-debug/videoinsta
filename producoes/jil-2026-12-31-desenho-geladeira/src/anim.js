/* BONEQUINHOS 30 s: o colo que não cabe mais */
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
    const FINAL = ['AMOR', 'GUARDADO', 'NÃO FICA', 'VELHO.'];
    const KX = 450, MX = 560;
    const FR = { x0: 626, top: FLOOR - 335 };
    const SLOTS = [[664, FLOOR - 262], [714, FLOOR - 212], [666, FLOOR - 146]];
    const TA = [3.5, 7.2, 10.4], TG1 = [4.5, 8.3, 11.4], TG2 = [5.0, 8.8, 11.9], TE = [5.6, 9.4, 12.5], TR = [15.8, 16.3, 16.8];
    const KB = { tail: -0.4, bg: '#ffe9c4' };
    function bg() {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const g = ctx.createRadialGradient(500, FLOOR - 420, 10, 500, FLOOR - 420, 340); g.addColorStop(0, 'rgba(255,217,160,0.22)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(150, FLOOR - 800, 700, 800);
      ctx.fillStyle = '#2d2c34'; ctx.beginPath(); ctx.roundRect(FR.x0, FR.top, 150, FLOOR - FR.top, 10); ctx.fill();
      ctx.fillStyle = '#23222a'; ctx.fillRect(FR.x0, FR.top + 100, 150, 4); ctx.fillStyle = '#4a4953'; ctx.fillRect(FR.x0 + 8, FR.top + 24, 6, 54); ctx.fillRect(FR.x0 + 8, FR.top + 122, 6, 74);
    }
    function paper(x, y, type, rot, sc) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc || 1, sc || 1); ctx.fillStyle = '#f2ead6'; ctx.fillRect(-22, -28, 44, 56); ctx.lineWidth = 3; ctx.lineCap = 'round';
      if (type === 0) { ctx.strokeStyle = '#e8a23a'; ctx.beginPath(); ctx.arc(0, -8, 8, 0, TAU); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, -8 + Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 18, -8 + Math.sin(a) * 18); ctx.stroke(); } ctx.strokeStyle = '#4a9a5a'; ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(18, 20); ctx.stroke(); }
      else if (type === 1) { ctx.strokeStyle = '#5b8fd6'; ctx.strokeRect(-12, 0, 24, 20); ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(0, -16); ctx.lineTo(16, 0); ctx.stroke(); ctx.strokeStyle = '#e8a23a'; ctx.strokeRect(-4, 8, 8, 12); }
      else { ctx.strokeStyle = '#555'; for (const i of [-13, 0, 13]) { ctx.beginPath(); ctx.arc(i, -12, 4, 0, TAU); ctx.moveTo(i, -8); ctx.lineTo(i, 8); ctx.moveTo(i - 7, 0); ctx.lineTo(i + 7, 0); ctx.moveTo(i, 8); ctx.lineTo(i - 5, 20); ctx.moveTo(i, 8); ctx.lineTo(i + 5, 20); ctx.stroke(); } }
      ctx.restore();
    }
    function magnet(x, y, red) { ctx.save(); ctx.fillStyle = red ? RED : '#8d8c97'; if (red) { ctx.shadowColor = 'rgba(224,38,43,0.8)'; ctx.shadowBlur = 14; } ctx.beginPath(); ctx.arc(x, y - 26, 6, 0, TAU); ctx.fill(); ctx.restore(); }
    const armBlend = (A, B, k) => lerpA(A, B, clamp(k));
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      bg();
      const ph = t < 6.8 ? 0 : t < 10 ? 1 : t < 13.05 ? 2 : t < 15.3 ? 3 : t < 17.4 ? 4 : t < 19.6 ? 5 : 6;
      const ks = t < 6.8 ? 0.8 : t < 10 ? lerp(0.8, 1.0, outBack(prog(t, 6.8, 7.5))) : t < 13.05 ? lerp(1.0, 1.3, outBack(prog(t, 10, 10.7))) : 1.55;
      const SHOWK = [[1.5, 1.9], [-0.1, 0.1]], RAISE = [[1.9, 2.5], [0.2, 0.3]];
      // filho
      let kf = null;
      if (ph <= 3) { let ka = A_DOWN; for (let i = 0; i < 3; i++) { const k = prog(t, TA[i], TA[i] + 0.3) * (1 - prog(t, TG1[i] + 0.3, TG1[i] + 0.6)); if (k > 0) ka = armBlend(A_DOWN, SHOWK, k); }
        kf = kid({ x: KX, y: FLOOR, dir: 1, s: ks, hr: 25, legs: STANDL, arms: ka, lean: ph === 3 ? -0.1 : 0.05, headTilt: ph === 3 ? -0.12 : 0 }); }
      else if (ph === 4) { const w = f(15.5, 17.2); if (w < 1) { const wp = walkPose(t * 8, 1); kid({ x: lerp(KX, 300, w), y: FLOOR, dir: -1, s: 1.55, hr: 25, legs: wp.legs, arms: walkArms(t * 8, 1), bob: wp.bob }); } }
      else if (ph === 6 && t > 19.9) { const w = f(19.9, 21.1), wp = walkPose(t * 8, w < 1 ? 1 : 0); kf = kid({ x: lerp(320, KX, w), y: FLOOR, dir: 1, s: 1.55, hr: 25, legs: w < 1 ? wp.legs : STANDL, arms: w < 1 ? walkArms(t * 8, 1) : A_DOWN, bob: w < 1 ? wp.bob : 0, lean: 0.04 }); }
      // mãe
      let marms = A_DOWN, mdir = t < 17.1 ? 1 : -1;
      for (let i = 0; i < 3; i++) {
        const kr = prog(t, TG1[i] - 0.2, TG1[i]) * (1 - prog(t, TG2[i], TG2[i] + 0.15)); if (kr > 0) marms = armBlend(A_DOWN, REACH, kr);
        const kp = prog(t, TG2[i], TG2[i] + 0.2) * (1 - prog(t, TE[i] + 0.1, TE[i] + 0.4)); if (kp > 0) marms = armBlend(A_DOWN, RAISE, kp);
        const kq = prog(t, TR[i] - 0.2, TR[i]) * (1 - prog(t, TR[i] + 0.4, TR[i] + 0.65)); if (kq > 0) marms = armBlend(A_DOWN, RAISE, kq);
      }
      if (t >= 17.3 && t < 19.6) marms = HOLD;
      if (t >= 19.9) marms = REACH;
      const mf = mom({ x: MX, y: FLOOR, dir: mdir, s: 1.45, hr: 25, legs: STANDL, arms: marms, lean: -0.02, headTilt: ph === 3 ? 0.1 : 0 });
      // desenhos
      const kh = kf ? kf.hands[0] : [KX + 70, FLOOR - 200], mh = mf.hands[0];
      let stack = 0;
      for (let i = 0; i < 3; i++) {
        if (t < TA[i]) continue; const sl = SLOTS[i]; let x, y, rot = 0;
        const ap = prog(t, TA[i], TA[i] + 0.25);
        if (t < TG1[i]) { x = kh[0] + 6; y = kh[1] - 10; rot = -0.15 + 0.05 * Math.sin(t * 6); }
        else if (t < TG2[i]) { const w = sm(t, TG1[i], TG2[i]); x = lerp(kh[0] + 6, mh[0], w); y = lerp(kh[1] - 10, mh[1] - 8, w); }
        else if (t < TE[i]) { const w = sm(t, TG2[i], TE[i]); x = lerp(mh[0], sl[0], w); y = lerp(mh[1] - 8, sl[1], w); rot = lerp(0, i === 1 ? 0.07 : -0.05, w); }
        else { x = sl[0]; y = sl[1]; rot = i === 1 ? 0.07 : -0.05; }
        if (t >= TR[i]) { const w = sm(t, TR[i], TR[i] + 0.45); if (w >= 1) { stack++; if (i === 0) magnet(sl[0], sl[1], true); continue; } x = lerp(sl[0], mh[0], w); y = lerp(sl[1], mh[1], w); rot = lerp(rot, 0.1, w); }
        ctx.save(); ga(ap); paper(x, y, i, rot); ctx.restore(); if (t >= TE[i] && (t < TR[i] + 0.2)) magnet(sl[0], sl[1], i === 0);
      }
      if (t >= TE[0] && t >= TR[0] + 0.45) magnet(SLOTS[0][0], SLOTS[0][1], true);
      if (stack > 0 && t < 17.3) { for (let s = 0; s < stack; s++) paper(mh[0] + 4, mh[1] - 14 - s * 3, s, 0.12 - s * 0.06, 0.8); }
      if (t >= 17.3 && t < 19.4) { ctx.save(); ctx.translate(mh[0] - 6, mh[1]); ctx.fillStyle = '#3a3942'; ctx.beginPath(); ctx.roundRect(-38, -26, 76, 52, 6); ctx.fill(); ctx.fillStyle = AMBER; ctx.fillRect(-38, -26, 26, 7); ctx.restore(); }
      if (t >= 19.9) { ctx.save(); ctx.translate(mh[0] - 6, mh[1] - 6); for (let s = 0; s < 3; s++) paper(s * 14 - 14, -18 - s * 3, s, -0.2 + s * 0.2, 0.85); ctx.fillStyle = '#3a3942'; ctx.beginPath(); ctx.roundRect(-40, -8, 80, 46, 6); ctx.fill(); ctx.fillStyle = AMBER; ctx.fillRect(-40, -8, 28, 7); ctx.restore(); }
      const bub = (s, a, b, x, y, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 28, tail: 0.2 }, o));
      const by = FLOOR - 455;
      if (ph === 0) { bub('OLHA, MÃE!', 3.8, 5.2, 510, by, Object.assign({ size: 32 }, KB)); bub('QUE LINDO!', 5.5, 6.7, 590, by, { size: 30, tail: -0.2 }); }
      if (ph === 1) { bub('FIZ A NOSSA CASA!', 7.5, 8.9, 515, by, Object.assign({ size: 24 }, KB)); bub('FICOU LINDA!', 9.0, 10.0, 595, by, { size: 28, tail: -0.2 }); }
      if (ph === 2) { bub('SOMOS NÓS!', 10.6, 11.9, 510, by, Object.assign({ size: 30 }, KB)); bub('LINDO DEMAIS!', 12.0, 12.9, 585, by, { size: 26, tail: -0.2 }); }
      if (ph === 3) bub('TIRA ISSO, MÃE.', 13.5, 15.2, 520, by, Object.assign({ size: 28 }, KB));
      if (ph === 6) { bub('VOCÊ GUARDOU TUDO?', 21.4, 23.4, 545, by, Object.assign({ size: 22 }, KB)); bub('TUDO, FILHO.', 23.7, 26.0, 590, by, { size: 30, tail: -0.2 }); }
      const dip = Math.max(prog(t, 12.85, 13.05) * (1 - prog(t, 13.05, 13.3)), prog(t, 19.4, 19.6) * (1 - prog(t, 19.6, 19.9))); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    function HEAD(t) {
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('UM DIA ELE MANDA', 540, 290, 92, { a: h1 }); txt('TIRAR O DESENHO', 540, 425, 100, { a: h1, color: RED }); txt('DA GELADEIRA.', 540, 565, 112, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, 'AOS 4 ANOS'], [7.0, 9.7, 'AOS 6 ANOS'], [10.2, 12.7, 'AOS 8 ANOS'], [13.4, 15.0, 'AOS 12 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 250, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 298, 140, 5); ga(1); } }
      spaced('A GELADEIRA FICA VAZIA.', 540, 250, 38, { a: prog(t, 15.4, 15.9) * (1 - prog(t, 17.0, 17.3)), w: 800, sp: 8, color: AMBER });
      spaced('MAS ELA NÃO JOGA FORA.', 540, 250, 40, { a: prog(t, 17.7, 18.2) * (1 - prog(t, 19.8, 20.2)), w: 900, sp: 9 });
      spaced('ELA GUARDOU TODOS.', 540, 250, 44, { a: prog(t, 20.6, 21.1) * (1 - prog(t, 23.0, 23.4)), w: 900, sp: 10, color: AMBER });
    }
    cue(0.2, 'casa'); cue(0.4, 'pop'); cue(3.4, 'toggle'); cue(3.9, 'pop'); cue(4.9, 'swipe'); cue(5.55, 'click'); cue(7.0, 'toggle'); cue(7.5, 'pop'); cue(8.7, 'swipe'); cue(9.35, 'click'); cue(10.2, 'toggle'); cue(10.7, 'pop'); cue(11.8, 'swipe'); cue(12.45, 'click');
    cue(13.4, 'toggle'); cue(13.6, 'pop'); cue(15.7, 'sigh'); cue(15.95, 'swipe'); cue(16.4, 'swipe'); cue(16.9, 'swipe'); cue(15.6, 'step'); cue(16.4, 'step'); cue(17.9, 'papel'); cue(18.6, 'papel'); cue(20.0, 'step'); cue(20.7, 'step'); cue(21.5, 'pop'); cue(23.7, 'warm'); cue(24.9, 'warm'); cue(26.7, 'final');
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
