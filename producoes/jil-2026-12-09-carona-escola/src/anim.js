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
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    const FINAL = ['O CAMINHO', 'DA ESCOLA É', 'ONDE ELA', 'AINDA FALA.'];
    const moving = t => (t < 13.05 || t >= 15.35);
    let scroll = 0;
    const scrollAt = t => { const stop = Math.max(0, Math.min(t, 13.05)) + Math.max(0, t - 15.35); return stop * 170; };
    function bg(t) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const sc = scrollAt(t);
      for (let i = 0; i < 8; i++) { const x = ((i * 230 - sc * 0.5) % 1840 + 1840) % 1840 - 340; ctx.fillStyle = '#25242b'; ctx.fillRect(x, FLOOR - 330, 9, 330); ctx.fillRect(x - 30, FLOOR - 334, 70, 9); ctx.fillStyle = 'rgba(255,217,160,0.5)'; ctx.beginPath(); ctx.arc(x - 28, FLOOR - 322, 7, 0, TAU); ctx.fill(); }
      for (let i = 0; i < 9; i++) { const x = ((i * 210 - sc) % 1890 + 1890) % 1890 - 340; ctx.fillStyle = '#3a3942'; ctx.fillRect(x, FLOOR + 38, 90, 7); }
    }
    function car(t, figs) {
      const bounce = moving(t) ? Math.sin(t * 15) * 1.6 : 0;
      ctx.save(); ctx.translate(0, bounce);
      ctx.save(); ctx.beginPath(); ctx.rect(250, FLOOR - 300, 600, 178); ctx.clip(); figs(); ctx.restore();
      ctx.fillStyle = '#2e2d36'; ctx.beginPath(); ctx.roundRect(300, FLOOR - 125, 440, 85, 24); ctx.fill(); ctx.strokeStyle = '#4a4955'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#4a4955'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(385, FLOOR - 125); ctx.lineTo(430, FLOOR - 200); ctx.lineTo(630, FLOOR - 200); ctx.lineTo(690, FLOOR - 125); ctx.stroke(); ctx.beginPath(); ctx.moveTo(540, FLOOR - 200); ctx.lineTo(540, FLOOR - 125); ctx.stroke();
      ctx.fillStyle = 'rgba(130,160,190,0.10)'; ctx.beginPath(); ctx.moveTo(385, FLOOR - 125); ctx.lineTo(430, FLOOR - 200); ctx.lineTo(630, FLOOR - 200); ctx.lineTo(690, FLOOR - 125); ctx.fill();
      ctx.fillStyle = AMBER; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.roundRect(722, FLOOR - 100, 18, 14, 5); ctx.fill(); ctx.globalAlpha = 1;
      for (const wx of [400, 650]) { ctx.fillStyle = '#0d0d10'; ctx.beginPath(); ctx.arc(wx, FLOOR - 33, 34, 0, TAU); ctx.fill(); ctx.strokeStyle = '#55545d'; ctx.lineWidth = 5; ctx.stroke(); ctx.save(); ctx.translate(wx, FLOOR - 33); ctx.rotate(scrollAt(t) * 0.03); ctx.fillStyle = '#55545d'; for (let k = 0; k < 4; k++) { ctx.rotate(TAU / 4); ctx.fillRect(-3, -22, 6, 20); } ctx.restore(); }
      ctx.restore();
    }
    function phones(h, s, drop) { const [x, y] = h; const dy = drop * 120, r = 26 * s; ctx.save(); ctx.translate(0, dy); ga(1 - drop * 0.0); ctx.shadowColor = 'rgba(224,38,43,0.8)'; ctx.shadowBlur = 16; ctx.strokeStyle = RED; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y + 2, 10 * s, 0, TAU); ctx.fill(); ctx.restore(); }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      bg(t);
      const ph = t < 6.8 ? 0 : t < 10 ? 1 : t < 13.05 ? 2 : t < 15.35 ? 3 : 4;
      const ks = [0.85, 1.0, 1.15, 1.15, 1.15][ph];
      let H1 = null, kidAlpha = 1;
      if (ph === 3) kidAlpha = 1 - f(13.7, 14.6);
      const talk = (ph === 0 || ph === 1) ? Math.sin(t * 7) : 0;
      let drop = 0, hasPh = ph === 2 || ph === 3 || (ph === 4 && t < 19.6) ;
      if (ph === 4) drop = f(19.6, 20.4, outC);
      car(t, () => {
        // pai
        const dadHead = figure({ x: 610, y: FLOOR, dir: 1, s: 1.05, hr: 25, legs: STANDL, bob: 40, arms: DOWN, headTilt: (ph === 4 && t > 17.4) ? -0.25 * f(17.4, 18) : 0 });
        // filha
        if (kidAlpha > 0.01) { const m = mom({ x: 470, y: FLOOR, dir: 1, s: ks, a: kidAlpha, legs: STANDL, bob: [6, 22, 40, 40, 40][ph] + talk * 3, arms: DOWN, lean: ph === 4 && t > 21 ? 0.1 + 0.1 * Math.sin(t * 6) : 0.05 * talk, headTilt: ph === 4 && t > 20.4 ? 0.12 : 0 });
          H1 = m.head; if (hasPh && kidAlpha > 0.01) phones(H1, ks * 1.45 / 1.45 * 0.9, drop);
          if (ph === 2 && t > 10.3) { /* phones aparecem */ }
        }
      });
      const bub = (s, a, b, x, y, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 30, tail: 0.2 }, o));
      const KB = { tail: -0.5, bg: '#ffe9c4' };
      if (ph === 0) { bub('PAI, ADIVINHA!', 0.3, 2.9, 470, FLOOR - 285, Object.assign({ size: 42 }, KB)); bub('HOJE EU FIZ UM AMIGO!', 3.8, 6.2, 500, FLOOR - 285, Object.assign({ size: 28 }, KB)); }
      if (ph === 1) { bub('PAI, ESCUTA ESSA!', 7.2, 9.5, 500, FLOOR - 290, Object.assign({ size: 30 }, KB)); }
      if (ph === 2) { bub('...', 10.8, 12.6, 480, FLOOR - 285, { size: 40, tail: -0.5, bg: '#9a99a3' }); bub('E AÍ, COMO FOI?', 11.2, 12.8, 640, FLOOR - 335, { size: 26, tail: 0.5 }); }
      if (ph === 4) {
        const noteA = prog(t, 15.6, 15.9) * (1 - prog(t, 17.3, 17.5)); if (noteA > 0) { txt('♪ ♫ ♪', 600, FLOOR - 270 - Math.sin(t * 5) * 6, 46, { a: noteA, color: AMBER }); }
        bub('COMO FOI SEU DIA?', 17.6, 19.4, 600, FLOOR - 300, { size: 30, tail: 0.5 });
        bub('QUER SABER MESMO?', 21.6, 23.5, 480, FLOOR - 290, Object.assign({ size: 28 }, KB));
        bub('QUERO. TODO DIA.', 24.5, 26.7, 610, FLOOR - 300, { size: 28, tail: 0.5 });
      }
      const dip = Math.max(prog(t, 12.85, 13.05) * (1 - prog(t, 13.05, 13.3)), prog(t, 15.15, 15.35) * (1 - prog(t, 15.35, 15.65))); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    function HEAD(t) {
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('ELA AINDA', 540, 290, 112, { a: h1 }); txt('CONTA TUDO', 540, 425, 105, { a: h1, color: RED }); txt('NO CARRO.', 540, 565, 120, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, 'AOS 6 ANOS'], [7.0, 9.7, 'AOS 10 ANOS'], [10.2, 12.7, 'AOS 14 ANOS'], [13.4, 15.0, 'NA ESCOLA'], [15.6, 18.0, 'HOJE']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 400, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 448, 140, 5); ga(1); } }
      spaced('ELA DESCE EM SILÊNCIO.', 540, 480, 40, { a: prog(t, 13.5, 13.9) * (1 - prog(t, 14.8, 15.1)), w: 800, sp: 8 });
      spaced('O RÁDIO SE CALOU.', 540, 320, 40, { a: prog(t, 18.0, 18.6) * (1 - prog(t, 21.0, 21.4)), w: 800, sp: 8, color: AMBER });
    }
    cue(0.2, 'carro', { gain: 0.6 }); cue(0.4, 'pop'); cue(2.3, 'toggle'); cue(3.9, 'pop'); cue(5.6, 'toggle'); cue(7.2, 'pop'); cue(8.9, 'toggle'); cue(10.4, 'click'); cue(10.8, 'pop'); cue(11.2, 'pop'); cue(12.2, 'sigh');
    cue(13.3, 'toggle'); cue(14.0, 'porta'); cue(15.5, 'carro', { gain: 0.5 }); cue(17.4, 'click'); cue(17.6, 'pop'); cue(19.8, 'click'); cue(20.2, 'toggle'); cue(21.6, 'pop'); cue(23.7, 'warm'); cue(24.5, 'pop'); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); drawAll(t); ctx.restore(); ga(1);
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
