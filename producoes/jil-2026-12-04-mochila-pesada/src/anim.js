/* BONEQUINHOS 30 s: jil-2026-12-04-mochila-pesada */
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
    const DOWN = [[0.15, 0.2], [-0.1, 0.1]], HOLDH = [[0.9, 0.9], [-0.1, 0.1]], POINT = [[1.4, 1.8], [-0.1, 0.1]], STRAP = [[0.5, 2.6], [-0.1, 0.1]], DRAG = [[-0.75, -0.6], [-0.55, -0.45]], REACH = [[1.3, 1.35], [0.2, 0.3]], SHOULDER = [[1.75, 1.7], [-0.1, 0.1]], BHOLD = [[0.5, 2.6], [1.65, 1.75]];
    function street(t, scroll) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#19181d'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34333a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      const off = ((scroll % 160) + 160) % 160;
      ctx.fillStyle = '#26242b'; for (let x = 100 - off; x < 1000; x += 160) { for (let i = 0; i < 4; i++) ctx.fillRect(x + i * 40, FLOOR - 95, 9, 95); } ctx.fillRect(100, FLOOR - 78, 900, 7); ctx.fillRect(100, FLOOR - 38, 900, 7);
      const lx = 900 - ((scroll * 0.6) % 800); ctx.fillStyle = '#3a3740'; ctx.fillRect(lx, FLOOR - 420, 10, 420); ctx.fillRect(lx - 40, FLOOR - 424, 52, 10); const g = ctx.createRadialGradient(lx - 35, FLOOR - 400, 4, lx - 35, FLOOR - 400, 150); g.addColorStop(0, 'rgba(255,217,160,0.4)'); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 190, FLOOR - 550, 310, 310); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(lx - 35, FLOOR - 408, 11, 0, TAU); ctx.fill();
    }
    function bag(cx, cy, w, h, rot = 0) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.shadowColor = 'rgba(224,38,43,0.6)'; ctx.shadowBlur = 18; ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.32); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#8f1419'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w * 0.34, h * 0.04, w * 0.68, h * 0.36, 8); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -h / 2, w * 0.2, Math.PI, 0); ctx.stroke(); ctx.restore();
    }
    const backBag = (x, s, dir, w, h, lean = 0, bob = 0) => bag(x - dir * (w * 0.5 + 2) + dir * Math.sin(lean) * 60 * s, FLOOR - (128 - bob) * s, w, h, dir * lean);
    const mover = (t, moving, k = 0.55) => { const w = walkPose(t * 7, k); return moving ? { legs: w.legs, bob: w.bob } : { legs: STANDL, bob: 0 }; };
    function dad(o) { return figure(Object.assign({ y: FLOOR, s: 1.5, hr: 24, dir: 1 }, o)); }
    function kid(o) { return figure(Object.assign({ y: FLOOR, hr: 25, dir: 1 }, o)); }
    function drawAll(t) {
      const f = (a, b, e) => sm(t, a, b, e), win = (a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b, b + 0.25));
      const lin = x => x;
      // quanto a rua andou
      const sc = 85 * (Math.min(t, 12.9) + clamp(t - 13.1, 0, 2.2) + clamp(t - 22.6, 0, 4.4));
      street(t, sc);
      const bub = (s, x, y, a, b, o = {}) => bubble(s, x, y, win(a, b), Object.assign({ size: 28 }, o));
      if (t < 13.05) {
        const teen = t >= 8.1;
        const m = mover(t, true);
        if (!teen) {
          // 6 anos: o pai carrega a mochila
          const k = kid({ x: 590, s: 0.9, legs: walkPose(t * 9, 0.55).legs, bob: walkPose(t * 9).bob, arms: [[-0.2, -0.2], [-1.35, -1.5]] });
          dad({ x: 440, legs: m.legs, bob: m.bob, arms: [[0.75, 0.85], [-0.5, 2.2]] });
          bag(440 - 62, FLOOR - 150, 48, 62, -0.12 + 0.04 * Math.sin(t * 7));
          bub('PAI, CARREGA?', 625, FLOOR - 275, 3.9, 5.5, { bg: '#ffe9c4', tail: -0.3, size: 26 }); bub('DEIXA COMIGO!', 425, FLOOR - 385, 5.5, 7.6);
        } else {
          // 10 anos: ele carrega a própria
          dad({ x: 410, legs: m.legs, bob: m.bob, arms: (t > 8.8 && t < 10.4) ? REACH : walkArms(t * 7, 0.6) });
          backBag(610, 1.1, 1, 52, 68, 0.06, m.bob);
          kid({ x: 610, s: 1.1, legs: walkPose(t * 8, 0.6).legs, bob: walkPose(t * 8).bob, arms: STRAP, lean: 0.06 });
          bub('QUER AJUDA?', 425, FLOOR - 385, 8.9, 10.4); bub('EU CONSIGO!', 600, FLOOR - 290, 10.4, 12.5, { bg: '#ffe9c4' });
        }
      } else {
        // 15 anos: a mochila pesa
        const walk1 = f(13.1, 15.3, lin), stop = t > 15.3;
        const turn = t >= 17.2, back = f(17.5, 19.6, lin), take = f(20.2, 21.2), go = f(22.6, 23.0);
        const together = t >= 22.4;
        const dadX = t < 17.2 ? lerp(610, 672, walk1) : together ? 465 : lerp(672, 540, back);
                const kxx = together ? 600 : lerp(365, 385, walk1);
        const kdir = 1;
        const heavy = 1 - take;
        const lean = 0.42 * heavy * f(13.1, 13.8) + 0.1 * f(15.6, 16.4) * heavy;
        const kmove = (t < 15.3) || together;
        const km = mover(t * (take < 0.5 ? 0.6 : 1), kmove, take < 0.5 ? 0.35 : 0.55);
        const dm = mover(t, (t < 15.3) || (back > 0 && back < 1) || together);
        const ddir = (turn && !together) ? -1 : 1;
        let darms = walkArms(t * 7, 0.5);
        if (t >= 15.3 && t < 17.2) darms = DOWN;
        else if (t >= 17.2 && t < 19.6) darms = walkArms(t * 7, back < 1 ? 0.4 : 0);
        else if (t >= 19.6 && !together) darms = lerpA(DOWN, REACH, f(19.7, 20.3));
        if (together) darms = [[1.45, 1.55], [-0.5, 2.2]];
        dad({ x: dadX, dir: ddir, legs: dm.legs, bob: dm.bob, arms: darms, headTilt: t > 15.8 && t < 17.2 ? -0.18 : 0, lean: t > 19.7 && t < 21.2 ? 0.2 * Math.sin(Math.PI * prog(t, 19.7, 21.2)) : 0 });
        const karms = take < 0.5 ? DRAG : together ? walkArms(t * 7, 0.5) : DOWN;
        const kf = kid({ x: kxx, s: 1.38, dir: kdir, legs: km.legs, bob: km.bob + 7 * heavy, arms: karms, lean, headTilt: take < 0.5 ? 0.35 * f(14.0, 15.6) : 0 });
        if (!together) {
          // mochila arrastada no chão, depois sobe pro ombro do pai
          const h0 = kf.hands[0]; const gx = Math.min(h0[0] - 45, kxx - 80);
          const px = lerp(gx, dadX + 50, take), py = lerp(FLOOR - 40, FLOOR - 170, take) - 55 * Math.sin(Math.PI * take);
          if (take < 0.4) { ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.quadraticCurveTo((h0[0] + px) / 2, h0[1] + 25, px + 15, py - 38); ctx.stroke(); }
          bag(px, py, 82, 84, -0.35 * heavy);
          if (t < 15.3) for (let i = 0; i < 4; i++) { ga(0.5 - i * 0.11); ctx.fillStyle = '#77727e'; ctx.beginPath(); ctx.arc(gx - 45 - i * 20, FLOOR - 7 - (i % 2) * 8, 7, 0, TAU); ctx.fill(); ga(1); }
        } else bag(dadX - 62, FLOOR - 150, 68, 80, -0.12 + 0.04 * Math.sin(t * 7));
        bub('...', 430, FLOOR - 330, 15.7, 17.1, { bg: '#ffe9c4', size: 34 });
        bub('VALEU, PAI.', 590, FLOOR - 355, 23.0, 24.8, { bg: '#ffe9c4' }); bub('TÔ AQUI, FILHO.', 440, FLOOR - 385, 24.8, 26.7, { size: 27 });
      }
      const dip = prog(t, 22.05, 22.4) * (1 - prog(t, 22.4, 22.8)); if (dip > 0) { ga(dip); ctx.fillStyle = BG; ctx.fillRect(-300, -800, 1800, 2600); ga(1); }
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'step', { gain: 0.5 }); cue(1.5, 'step', { gain: 0.4 }); cue(3.9, 'pop'); cue(5.5, 'pop'); cue(6.6, 'step', { gain: 0.4 }); cue(8.1, 'page', { gain: 0.5 }); cue(8.9, 'pop'); cue(10.4, 'pop'); cue(11.4, 'step', { gain: 0.35 });
    cue(13.1, 'knock', { gain: 0.5 }); cue(13.8, 'step', { gain: 0.3 }); cue(14.6, 'step', { gain: 0.25 }); cue(15.7, 'sigh'); cue(17.6, 'step', { gain: 0.35 }); cue(18.3, 'step', { gain: 0.35 }); cue(19.0, 'step', { gain: 0.35 }); cue(20.7, 'page', { gain: 0.7 }); cue(21.4, 'warm'); cue(23.0, 'pop'); cue(23.6, 'step', { gain: 0.25 }); cue(24.8, 'pop'); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1500); ctx.scale(2.05, 2.05); ctx.translate(-520, -FLOOR); drawAll(t); ctx.restore(); ga(1);
      const h1 = 1 - prog(t, 3.0, 3.3); if (h1 > 0) { txt('ELE NÃO PEDE', 540, 290, 108, { a: h1 }); txt('AJUDA. MAS A', 540, 420, 108, { a: h1 }); txt('MOCHILA PESA.', 540, 560, 112, { a: h1, color: RED }); }
      for (const [a, b, s] of [[3.4, 7.8, '6 ANOS'], [8.2, 12.7, '10 ANOS'], [13.2, 15.4, '15 ANOS']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); if (k > 0) { ga(k); spaced(s, 540, 420, 56, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 468, 140, 5); ga(1); } }
      spaced('E ELE NÃO DIZ NADA.', 540, 480, 40, { a: prog(t, 15.7, 16.2) * (1 - prog(t, 17.1, 17.4)), w: 800, sp: 8 });
      spaced('NEM PRECISA PEDIR.', 540, 480, 40, { a: prog(t, 20.8, 21.4) * (1 - prog(t, 24.4, 24.8)), w: 800, sp: 8, color: AMBER });
      const f = prog(t, FIN, FIN + 0.4); if (f > 0) { ga(0.92 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['ELE JÁ CARREGA', 'SOZINHO. MAS AINDA', 'PRECISA DE QUEM', 'CARREGUE COM ELE.'].forEach((s, i) => { const a0 = FIN + i * 0.35; txt(s, 540, 620 + i * 140, i === 1 ? 84 : 92, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.18, 1, outC(prog(t, a0, a0 + 0.45))), color: i > 1 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1500, 36, { a: prog(t, 28.5, 29.1), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
