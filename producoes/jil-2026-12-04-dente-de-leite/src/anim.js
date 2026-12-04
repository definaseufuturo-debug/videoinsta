/* BONEQUINHOS 30 s: jil-2026-12-04-dente-de-leite */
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
    const FIN = 26.8;
    const DOWN = [[0.15, 0.2], [-0.1, 0.1]], SHOW = [[2.1, 2.7], [-0.1, 0.1]], GIVE = [[1.35, 1.65], [0.6, 1.2]], HOLD = [[0.8, 1.75], [0.65, 1.65]], REACH = [[1.2, 1.35], [0.2, 0.3]], HUGM = [[1.65, 2.1], [1.45, 1.95]], HEART = [[0.5, 2.3], [-0.1, 0.1]];
    const KNEEL = [[1.35, 0.0], [-0.1, -1.5]];
    function mom(o) { const f = figure(Object.assign({ y: FLOOR, s: 1.45, hr: 25, dir: 1, legs: STANDL }, o)); const [x, y] = f.head, d = o.dir || 1, r = 25 * (o.s || 1.45); ga(o.a ?? 1); ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(x - d * r * 0.85, y - r * 0.65, r * 0.46, 0, TAU); ctx.fill(); ga(1); return f; }
    function kid(o) { return figure(Object.assign({ y: FLOOR, hr: 25, dir: -1, legs: STANDL }, o)); }
    function tooth(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fffaf0'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.quadraticCurveTo(-4, -13, 0, -8); ctx.quadraticCurveTo(4, -13, 9, -8); ctx.quadraticCurveTo(11, 2, 7, 12); ctx.quadraticCurveTo(4, 14, 2, 3); ctx.quadraticCurveTo(0, 0, -2, 3); ctx.quadraticCurveTo(-4, 14, -7, 12); ctx.quadraticCurveTo(-11, 2, -9, -8); ctx.fill(); ctx.restore(); }
    function box(x, y, k, o, n = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.shadowColor = 'rgba(224,38,43,0.7)'; ctx.shadowBlur = 20; ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-30, -12, 60, 34, 6); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#4d0c0f'; if (o > 0) ctx.fillRect(-25, -12, 50, 8);
      ctx.save(); ctx.translate(-30, -12); ctx.rotate(-1.9 * o); ctx.fillStyle = '#f0454a'; ctx.beginPath(); ctx.roundRect(0, -10, 60, 10, 4); ctx.fill(); ctx.restore(); for (let i = 0; i < n; i++) tooth(-12 + i * 13, -15, 0.6 * clamp(o * 2)); ctx.restore(); }
    function zoom(k, n, labels) { if (k <= 0) return; ctx.save(); ctx.translate(520, FLOOR - 470); ctx.scale(outBack(k), outBack(k)); ga(clamp(k * 2)); ctx.fillStyle = '#1c1b21'; ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-130, -75, 260, 150, 26); ctx.fill(); ctx.stroke();
      for (let i = 0; i < n; i++) { const x = -72 + i * 72; tooth(x, -16, 2.1); if (labels) txt(['6', '7', '8'][i], x, 42, 30, { color: AMBER }); } ctx.restore(); ga(1); }
    function room(t, drawer) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      ctx.strokeStyle = '#3a3740'; ctx.lineWidth = 7; ctx.strokeRect(290, FLOOR - 450, 110, 120); ctx.beginPath(); ctx.moveTo(345, FLOOR - 450); ctx.lineTo(345, FLOOR - 330); ctx.stroke(); ctx.fillStyle = AMBER; ga(0.35); ctx.beginPath(); ctx.arc(372, FLOOR - 418, 12, 0, TAU); ctx.fill(); ga(1);
      const g = ctx.createRadialGradient(715, FLOOR - 230, 5, 715, FLOOR - 230, 170); g.addColorStop(0, 'rgba(255,217,160,0.35)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(540, FLOOR - 400, 340, 340);
      ctx.fillStyle = '#4a382a'; ctx.fillRect(660, FLOOR - 150, 112, 135); ctx.fillRect(668, FLOOR - 15, 12, 15); ctx.fillRect(752, FLOOR - 15, 12, 15); ctx.strokeStyle = '#6d5440'; ctx.lineWidth = 4; ctx.strokeRect(668, FLOOR - 82, 96, 56);
      const dx = 52 * drawer; ctx.fillStyle = '#2a1f17'; if (drawer > 0) ctx.fillRect(668 - dx, FLOOR - 142, 96, 20); ctx.fillStyle = '#5b4533'; ctx.fillRect(668 - dx, FLOOR - 130, 96, 42); ctx.strokeRect(668 - dx, FLOOR - 130, 96, 42); ctx.fillStyle = '#d8d8dc'; ctx.fillRect(700 - dx, FLOOR - 112, 30, 6);
      ctx.fillStyle = AMBER; ctx.beginPath(); ctx.moveTo(698, FLOOR - 215); ctx.lineTo(734, FLOOR - 215); ctx.lineTo(748, FLOOR - 180); ctx.lineTo(684, FLOOR - 180); ctx.fill(); ctx.fillStyle = '#8a8490'; ctx.fillRect(713, FLOOR - 180, 6, 30);
    }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      const drawer = t < 13.6 ? 0 : t < 15.5 ? f(13.6, 14.0) * (1 - f(14.5, 14.9)) : f(15.9, 16.4);
      room(t, drawer);
      const mb = (s, a, b, x = 410, y = FLOOR - 330, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 28, tail: 0.2 }, o));
      const kb = (s, a, b, x = 575, y = FLOOR - 290, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 28, tail: -0.3, bg: '#ffe9c4' }, o));
      if (t < 13.05) {
        // 6, 7 e 8 anos
        const e = t < 6.8 ? 0 : t < 10 ? 1 : 2, t0 = [0, 6.8, 10][e];
        const ks = [0.88, 1.0, 1.12][e];
        const give = t < 3 ? 0 : sm(t, t0 + 2.0, t0 + 2.6);
        const arrive = t < 3 ? 1 : sm(t, t0, t0 + 0.9, x => x);
        const kx = lerp(660, 600, arrive), w = walkPose(t * 9, 0.55), moving = arrive < 1 && t > 3;
        const m = mom({ x: 410, legs: KNEEL, bob: 38, arms: GIVE, lean: 0.08, headTilt: 0.08 });
        const k = kid({ x: kx, s: ks, legs: moving ? w.legs : STANDL, bob: moving ? w.bob : -Math.abs(Math.sin(t * 6)) * (give < 0.1 ? 4 : 0), arms: lerpA(SHOW, REACH, give) });
        const hm = m.hands[0], hk = k.hands[0];
        box(hm[0] + 6, hm[1] + 8, 1, 1, e + (give >= 1 ? 1 : 0));
        if (give < 1) tooth(lerp(hk[0], hm[0] + 6 - 12 + e * 13, give), lerp(hk[1] - 16, hm[1] - 7, give) - 30 * Math.sin(Math.PI * give), lerp(1.5, 0.65, give));
        if (t > 3) { kb(['MÃE, CAIU!', 'OUTRO, MÃE!', 'GUARDA ESSE?'][e], t0 + 0.5, t0 + 1.9, 610, FLOOR - 300, { size: 26 }); mb(['VOU GUARDAR.', 'MAIS UM TESOURO.', 'GUARDO TODOS.'][e], t0 + 1.9, t0 + 3.0, 405, FLOOR - 365, { size: 25 }); }
      } else if (t < 15.35) {
        // guarda na gaveta
        const walk = f(13.05, 13.7, x => x), leave = f(14.8, 15.3, x => x), w = walkPose(t * 7, 0.5);
        const x = lerp(470, 575, walk) - 90 * leave, d = leave > 0 ? -1 : 1, mv = (walk < 1) || leave > 0;
        const put = f(13.9, 14.45);
        const m = mom({ x, dir: d, legs: mv ? w.legs : STANDL, bob: mv ? w.bob : 0, arms: put >= 1 ? DOWN : lerpA(HOLD, [[1.25, 1.2], [1.15, 1.1]], put), lean: 0.18 * Math.sin(Math.PI * put) });
        if (put < 1) { const h = m.hands[0]; box(lerp(h[0] + 8, 640, put), lerp(h[1] + 6, FLOOR - 132, put), 1, 1 - put, 3); }
      } else {
        // 17 anos
        const walk = f(15.35, 15.9, x => x), w = walkPose(t * 7, 0.5);
        const got = f(16.5, 17.1), open = f(17.4, 18.0);
        const turn = t >= 20.8, hug = f(23.6, 24.4);
        const sx = lerp(470, 578, walk) - 28 * hug;
        const kidArms = hug > 0 ? lerpA(HOLD, HUGM, hug) : got <= 0 ? DOWN : got < 1 ? lerpA(REACH, HOLD, got) : HOLD;
        const son = kid({ x: sx, s: 1.4, dir: turn ? -1 : 1, legs: walk < 1 ? w.legs : STANDL, bob: walk < 1 ? w.bob : 0, arms: kidArms, headTilt: t > 17.4 && t < 20.8 ? 0.3 * f(17.4, 18) : 0.1 * hug, lean: t > 16.2 && t < 16.8 ? 0.2 * Math.sin(Math.PI * prog(t, 16.2, 16.8)) : 0.1 * hug });
        // mãe entra
        const inn = f(19.5, 21.3, x => x), mx = lerp(250, 405, inn) + 30 * hug, mw = walkPose(t * 7, 0.45), mm = inn > 0 && inn < 1;
        if (t > 19.4) mom({ x: mx, a: f(19.4, 19.9), legs: mm ? mw.legs : STANDL, bob: mm ? mw.bob : 0, arms: hug > 0 ? lerpA(HEART, HUGM, hug) : t > 21.5 ? HEART : DOWN, lean: 0.12 * hug, headTilt: 0.1 * hug });
        if (got > 0) { const h = son.hands[0], d = turn ? -1 : 1; const bx = lerp(625, h[0] + d * 6, got), by = lerp(FLOOR - 132, h[1] + 6, got); if (hug < 0.4) box(bx, by, 1, open, 3); else box(660 + 14, FLOOR - 162, 1, 1, 3); }
        else if (t > 16.1) box(642, FLOOR - 132, f(16.1, 16.4), 0);
        zoom(win(18.1, 20.5), 3, true);
        kb('VOCÊ GUARDOU?', 21.6, 23.5, 590, FLOOR - 375, { size: 27, tail: -0.3 });
        mb('CADA UM, FILHO.', 24.5, 26.7, 440, FLOOR - 385, { size: 28 });
      }
      const dip = Math.max(prog(t, 12.85, 13.05) * (1 - prog(t, 13.05, 13.3)), prog(t, 15.15, 15.35) * (1 - prog(t, 15.35, 15.65))); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); cue(2.3, 'toggle'); cue(3.2, 'step', { gain: 0.3 }); cue(3.5, 'pop'); cue(4.9, 'pop'); cue(5.6, 'toggle'); cue(6.9, 'step', { gain: 0.3 }); cue(7.3, 'pop'); cue(8.7, 'pop'); cue(9.4, 'toggle'); cue(10.1, 'step', { gain: 0.3 }); cue(10.5, 'pop'); cue(11.9, 'pop'); cue(12.6, 'toggle');
    cue(13.3, 'step', { gain: 0.25 }); cue(14.0, 'creak', { gain: 0.5 }); cue(14.9, 'knock', { gain: 0.3 }); cue(15.5, 'step', { gain: 0.35 }); cue(16.0, 'creak', { gain: 0.8 }); cue(17.5, 'toggle'); cue(18.2, 'warm'); cue(19.7, 'step', { gain: 0.25 }); cue(20.3, 'step', { gain: 0.25 }); cue(20.9, 'step', { gain: 0.25 }); cue(21.6, 'pop'); cue(23.7, 'sigh'); cue(24.5, 'pop'); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); drawAll(t); ctx.restore(); ga(1);
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('ELA GUARDOU', 540, 290, 112, { a: h1 }); txt('CADA DENTINHO', 540, 425, 100, { a: h1, color: RED }); txt('SEU.', 540, 565, 120, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, '6 ANOS'], [7.0, 9.7, '7 ANOS'], [10.2, 12.7, '8 ANOS'], [15.6, 18.0, '17 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 400, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 448, 140, 5); ga(1); } }
      spaced('NO FUNDO DA GAVETA.', 540, 480, 40, { a: prog(t, 13.5, 13.9) * (1 - prog(t, 14.8, 15.1)), w: 800, sp: 8 });
      spaced('ELA NUNCA JOGOU FORA.', 540, 320, 40, { a: prog(t, 18.4, 19.0) * (1 - prog(t, 21.0, 21.4)), w: 800, sp: 8, color: AMBER });
      const f = prog(t, FIN, FIN + 0.4); if (f > 0) { ga(0.92 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['EU GUARDEI', 'CADA UM.', 'VOCÊ ERA', 'PEQUENO ASSIM.'].forEach((s, i) => { const a0 = FIN + i * 0.35; txt(s, 540, 620 + i * 150, 108, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.18, 1, outC(prog(t, a0, a0 + 0.45))), color: i > 1 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1500, 36, { a: prog(t, 28.5, 29.1), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
