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
    const FINAL = ['ELE NÃO CABE', 'MAIS NO COLO.', 'CABE NO', 'ABRAÇO.'];
    const MX = 450, MS = 1.45, MHIP = FLOOR - 84, MY = MHIP + 92 * MS;
    const SIT_M = [[1.5, 0.05], [1.55, 0.1]], SIT_K = [[-1.45, -0.1], [-1.5, -0.15]];
    function bg(t) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      // abajur e janela
      const g = ctx.createRadialGradient(700, FLOOR - 330, 10, 700, FLOOR - 330, 330); g.addColorStop(0, 'rgba(255,217,160,0.28)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(300, FLOOR - 700, 800, 800);
      ctx.fillStyle = '#2a2830'; ctx.fillRect(696, FLOOR - 300, 8, 300); ctx.fillStyle = AMBER; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(668, FLOOR - 292); ctx.lineTo(732, FLOOR - 292); ctx.lineTo(718, FLOOR - 345); ctx.lineTo(682, FLOOR - 345); ctx.fill(); ctx.globalAlpha = 1;
      // poltrona
      ctx.fillStyle = '#2b2a32'; ctx.beginPath(); ctx.roundRect(MX - 92, FLOOR - 330, 40, 275, 14); ctx.fill();
      ctx.beginPath(); ctx.roundRect(MX - 92, FLOOR - 78, 230, 30, 10); ctx.fill(); ctx.fillStyle = '#23222a'; ctx.fillRect(MX - 80, FLOOR - 50, 14, 50); ctx.fillRect(MX + 112, FLOOR - 50, 14, 50);
    }
    function blanket(t, spread) { // o ÚNICO elemento vermelho: o cobertor
      const x0 = MX + 8, y0 = MHIP - 16; ctx.save(); ctx.fillStyle = RED; ctx.shadowColor = 'rgba(224,38,43,0.5)'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + 60 * spread, y0 - 10, x0 + 125 * spread, y0 + 6); ctx.lineTo(x0 + 133 * spread, y0 + 78); ctx.quadraticCurveTo(x0 + 80 * spread, y0 + 66, x0 + 40, y0 + 96); ctx.lineTo(x0 + 8, y0 + 100); ctx.quadraticCurveTo(x0 - 6, y0 + 40, x0, y0); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + 28 * i * spread, y0 + 4); ctx.lineTo(x0 + 24 * i * spread, y0 + 80); ctx.stroke(); }
      ctx.restore();
    }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      bg(t);
      const sitting = t < 13.05 || t >= 19.6; // bebê no colo
      const ph = t < 6.8 ? 0 : t < 10 ? 1 : t < 13.05 ? 2 : t < 15.35 ? 3 : t < 17.4 ? 4 : t < 19.6 ? 5 : 6;
      let ks = t < 6.8 ? 0.55 : t < 10 ? lerp(0.55, 0.8, outBack(prog(t, 6.8, 7.5))) : t < 13.05 ? lerp(0.8, 1.05, outBack(prog(t, 10, 10.7))) : 1.55;
      const breathe = Math.sin(t * 3) * 3;
      // filho
      if (ph <= 2 || ph === 6) {
        const kHip = MHIP - 9.5 - 6.5 * ks; const hugK = ph === 6 ? f(19.8, 20.8) : 0;
        const talk = (t > 3.8 && t < 6 || t > 7.2 && t < 9.3) ? Math.sin(t * 9) : 0;
        const sx = ph === 6 ? 1 : 0; const laugh = ph === 6 && t > 21 ? Math.sin(t * 11) * 3 : 0;
        kid({ x: MX + 82, y: kHip + 92 * ks + laugh, dir: -1, s: ks, hr: 25, legs: SIT_K, arms: ph === 6 ? lerpA(A_GRAB, K_HUG, hugK) : A_GRAB, lean: 0.22 + 0.04 * talk, headTilt: 0.06 });
      }
      if (ph >= 3 && ph <= 5) { // em pé
        let kx = MX + 215, wph = 0, wk = 0, legs = STANDL, arms = A_DOWN, bob = 0;
        if (ph === 5) { const w = f(17.4, 19.2, inOut); kx = lerp(MX + 215, MX + 70, w); wph = t * 8; wk = w < 1 ? 1 : 0; }
        const wp = walkPose(wph, wk), wa = walkArms(wph, wk);
        if (wk) { legs = wp.legs; bob = wp.bob; arms = wa; }
        if (ph === 4) { bob = 0; arms = [[0.12, 0.3], [-0.05, 0.1]]; }
        kid({ x: kx, y: FLOOR, dir: -1, s: 1.55, hr: 25, legs, arms, bob, lean: ph === 4 ? -0.12 : 0.03, headTilt: ph === 4 ? -0.1 : 0 });
      }
      // mãe (por cima, os braços abraçam)
      let marms = [[0.5, 1.0], [0.45, 0.9]];
      if (ph === 3) marms = [[0.55 + 0.18 * Math.sin(t * 9), 1.35], [0.45, 1.3]]; // bate no colo
      if (ph === 4) marms = [[0.35, 1.2], [0.3, 1.1]];
      if (ph === 5) marms = [[0.45, 1.15 + 0.1 * f(18.4, 19.2)], [0.4, 1.1]];
      if (ph === 6) marms = [[0.5 + 0.05 * Math.sin(t * 11), 1.0], [0.45, 0.9]];
      mom({ x: MX, y: MY, dir: 1, s: MS, hr: 25, legs: SIT_M, arms: marms, bob: 0, lean: ph === 6 ? 0.06 : -0.02, headTilt: ph === 4 ? 0.08 : 0 });
      const spread = ph <= 2 ? 1 : ph === 6 ? 1 : 0.8; blanket(t, spread);
      const bub = (s, a, b, x, y, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 30, tail: 0.2 }, o));
      const KB = { tail: -0.4, bg: '#ffe9c4' };
      const bx = MX + 60, by = FLOOR - 460;
      if (ph === 0) bub('COLO, MÃE!', 3.8, 6.3, 545, by, Object.assign({ size: 36 }, KB));
      if (ph === 1) bub('ME ABRAÇA, MÃE!', 7.3, 9.6, 545, by - 10, Object.assign({ size: 26 }, KB));
      if (ph === 2) bub('COMO VOCÊ CRESCEU!', 10.5, 12.7, 545, by - 10, { size: 24, tail: -0.3 });
      if (ph === 3) bub('VEM CÁ?', 13.5, 15.2, 480, FLOOR - 460, { size: 38, tail: 0.3 });
      if (ph === 4) bub('...', 15.55, 17.2, MX + 215, FLOOR - 430, { size: 38, tail: -0.3, bg: '#9a99a3' });
      if (ph === 6) { bub('AINDA CABE?', 20.6, 22.6, 545, by - 20, Object.assign({ size: 30 }, KB)); bub('CABE SIM, FILHO.', 23.6, 26.0, 545, by - 10, { size: 26, tail: -0.3 }); }
      const dip = Math.max(prog(t, 12.85, 13.05) * (1 - prog(t, 13.05, 13.3)), prog(t, 19.4, 19.6) * (1 - prog(t, 19.6, 19.9))); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    function HEAD(t) {
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('UM DIA ELE', 540, 290, 112, { a: h1 }); txt('NÃO CABE MAIS', 540, 425, 100, { a: h1, color: RED }); txt('NO SEU COLO.', 540, 565, 112, { a: h1 }); }
      for (const [a, b, s] of [[3.4, 6.5, 'AOS 2 ANOS'], [7.0, 9.7, 'AOS 5 ANOS'], [10.2, 12.7, 'AOS 8 ANOS'], [13.4, 15.0, 'AOS 12 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 250, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 298, 140, 5); ga(1); } }
      spaced('O COLO CONTINUA AQUI.', 540, 250, 38, { a: prog(t, 15.4, 15.9) * (1 - prog(t, 17.0, 17.3)), w: 800, sp: 8, color: AMBER });
      spaced('MAS ELE VEM.', 540, 250, 44, { a: prog(t, 18.0, 18.5) * (1 - prog(t, 20.0, 20.4)), w: 900, sp: 10 });
      spaced('E ELA O ABRAÇA.', 540, 250, 44, { a: prog(t, 21.6, 22.1) * (1 - prog(t, 23.4, 23.8)), w: 900, sp: 10, color: AMBER });
    }
    cue(0.2, 'casa'); cue(0.4, 'pop'); cue(3.4, 'bebe'); cue(3.9, 'pop'); cue(5.6, 'toggle'); cue(7.0, 'toggle'); cue(7.4, 'pop'); cue(8.9, 'crianca'); cue(10.2, 'toggle'); cue(10.6, 'pop'); cue(12.2, 'sigh');
    cue(13.4, 'toggle'); cue(13.6, 'pop'); cue(15.0, 'click'); cue(15.7, 'sigh'); cue(17.4, 'step'); cue(18.4, 'step'); cue(19.9, 'toggle'); cue(20.7, 'pop'); cue(21.6, 'warm'); cue(23.7, 'pop'); cue(24.8, 'warm'); cue(26.7, "final");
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
