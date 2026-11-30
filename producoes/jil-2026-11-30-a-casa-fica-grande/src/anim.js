/* A CASA FICA GRANDE (Sl 127:4): bonequinhos de palito, 30 s. Vermelho = a mochila. */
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
    const DOWN_A = [[0.1, 0.15], [-0.08, 0.1]];
    const SIT = [[1.45, 0.05], [1.35, 0.12]];
    const MS = FS, SS = FS * 1.1;
    const P1 = { in: 0.3, end: 7.6 }, P2 = { in: 8.0, end: 17.2 }, P3 = { in: 17.6, end: 26.4 }, FIN = 26.8;
    const BED = { x0: 120, x1: 400 };
    const sitY = s => FLOOR + 46 * s - 6;
    const pack = () => { ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-44, -168, 34, 72, 8); ctx.fill(); };
    function room() {
      ctx.fillStyle = '#16151b'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1b1a1f'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-300, FLOOR, 1800, 3);
      ctx.fillStyle = '#0d0d10'; ctx.fillRect(748, FLOOR - 330, 90, 330); ctx.strokeStyle = '#3a3a42'; ctx.lineWidth = 6; ctx.strokeRect(748, FLOOR - 330, 90, 330);
    }
    function bed() {
      ctx.fillStyle = '#2a2a33'; ctx.fillRect(BED.x0, FLOOR - 46 * MS, BED.x1 - BED.x0, 46 * MS - 3); ctx.fillStyle = '#3a3a46'; ctx.fillRect(BED.x0, FLOOR - 46 * MS - 14, BED.x1 - BED.x0, 16);
      ctx.fillStyle = '#d9d9de'; ctx.beginPath(); ctx.roundRect(BED.x0 + 10, FLOOR - 46 * MS - 40, 90, 30, 12); ctx.fill();
    }
    function bubble(s, x, y, k, o = {}) { if (k <= 0) return; const size = o.size || 38, w = tw(s, size) + 56, h = size * 1.75; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k)); ga(clamp(k * 3) * (o.alpha ?? 1));
      ctx.fillStyle = o.bg || '#f4f4f4'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill(); const tx = (o.tail || 0) * w * 0.3; ctx.beginPath(); ctx.moveTo(tx - 14, h / 2 - 2); ctx.lineTo(tx + (o.tailDir || 1) * 26, h / 2 + 30); ctx.lineTo(tx + 16, h / 2 - 2); ctx.fill();
      txt(s, 0, 3, size, { color: o.color || '#222' }); ctx.restore(); ga(1); }
    const fadeB = (u, a, b) => prog(u, a, a + 0.3) * (1 - prog(u, b - 0.3, b));
    const mom = o => { const sit = o.sit || 0; const legs = o.sit ? lerpA(STANDL, SIT, sit) : (o.legs || STANDL); return figure(Object.assign({ s: MS, hr: 25, dir: 1, arms: DOWN_A }, o, { y: lerp(FLOOR, sitY(MS), sit), legs })); };
    const son = o => figure(Object.assign({ y: FLOOR, s: SS, hr: 27, dir: -1, legs: STANDL, arms: DOWN_A, extra: pack }, o));
    const HUGA = [[1.35, 1.9], [1.2, 1.75]];
    function sceneA(t) {
      room(); const u = t - P1.in, fade = 1 - prog(t, P1.end - 0.4, P1.end);
      const hug = sm(t, 3.4, 4.1) * (1 - sm(t, 4.9, 5.3));
      const come = sm(t, 3.0, 3.8, x => x), sx0 = lerp(720, 612, come);
      const go = sm(t, 5.1, 6.9, x => x), sx = go > 0 ? lerp(612, 790, go) : sx0;
      const sw = (come > 0 && come < 1) || (go > 0 && go < 1), w = walkPose(t * 7, 0.9);
      const wave = t > 5.4 && t < 7.2;
      mom({ x: 520, lean: 0.05 + 0.05 * hug, headTilt: -0.05, arms: hug > 0.1 ? lerpA(DOWN_A, HUGA, hug) : wave ? [[0.15, 0.2], [2.4 + 0.35 * Math.sin(t * 7), 0.3]] : DOWN_A, a: 1 });
      const sd = go > 0 ? 1 : -1, sa = go > 0 ? 1 - prog(t, 6.3, 6.9) : 1;
      son({ x: sx, dir: sd, a: sa * fade, lean: 0.05 - 0.03 * hug, arms: hug > 0.1 ? lerpA(DOWN_A, HUGA, hug) : sw ? walkArms(t * 7, 0.7) : DOWN_A, legs: sw ? w.legs : STANDL, bob: sw ? w.bob : 0 });
      bubble('TEM MARMITA NA MOCHILA.', 500, FLOOR - 215 * MS - 70, fadeB(u, 0.2, 2.9), { size: 40, tail: 0.4, tailDir: -1 });
      bubble('TÔ INDO, MÃE.', 700, FLOOR - 215 * SS - 70, fadeB(u, 4.6, 6.4), { size: 40, tail: -0.4, tailDir: 1 });
    }
    function sceneB(t) {
      room(); bed(); const u = t - P2.in, fade = 1 - prog(t, P2.end - 0.4, P2.end);
      const walk = sm(t, 8.1, 10.8, x => x), x0 = lerp(660, 440, walk), moving = walk > 0 && walk < 1;
      const sit = sm(t, 11.0, 11.9), x = t < 10.9 ? x0 : lerp(440, 345, sm(t, 11.0, 11.9));
      const w = walkPose(t * 6, 0.8), down = sm(t, 12.0, 13.0);
      mom({ x, dir: t < 10.9 ? -1 : 1, sit, a: fade, legs: moving ? w.legs : STANDL, bob: moving ? w.bob : 0, arms: moving ? walkArms(t * 6, 0.6) : lerpA(DOWN_A, [[0.9, 0.6], [0.8, 0.5]], sit * 0.5), lean: 0.05 + 0.1 * down, headTilt: 0.35 * down, hr: 25 });
      spaced('A CASA FICA EM SILÊNCIO.', 540, 1720, 40, { a: fade * prog(t, 12.8, 13.6) * (1 - prog(t, 16.6, 17.0)), w: 800, sp: 9 });
    }
    function sceneC(t) {
      room(); bed(); const u = t - P3.in, fade = 1 - prog(t, P3.end - 0.4, P3.end);
      const enter = sm(t, 17.9, 20.4, x => x), sx = lerp(900, 565, enter), walking = enter > 0 && enter < 1, ea = prog(t, 17.9, 18.4);
      const rise = sm(t, 18.9, 19.7), mx = t < 19.7 ? lerp(345, 345, 0) : lerp(345, 470, sm(t, 19.7, 20.6, x => x));
      const sit = 1 - rise, w = walkPose(t * 7, 0.9), walkM = t > 19.7 && t < 20.6;
      const hug = sm(t, 20.6, 21.3), lean = 0.11 * hug;
      mom({ x: mx, sit, a: 1, headTilt: t < 18.9 ? 0.35 * (1 - sm(t, 18.3, 18.8)) : 0, lean: 0.05 + lean, legs: walkM ? w.legs : STANDL, bob: walkM ? w.bob : 0, arms: hug > 0.05 ? lerpA(DOWN_A, HUGA, hug) : DOWN_A });
      son({ x: sx, a: ea * fade, lean: 0.04 + lean, arms: hug > 0.05 ? lerpA(DOWN_A, HUGA, hug) : walking ? walkArms(t * 7, 0.7) : DOWN_A, legs: walking ? w.legs : STANDL, bob: walking ? w.bob : 0 });
      bubble('VOCÊ VOLTOU.', 470, FLOOR - 215 * MS - 70, fadeB(u, 3.6, 6.0), { size: 40, tail: 0.4, tailDir: -1 });
      bubble('SENTI SAUDADE, MÃE.', 590, FLOOR - 215 * SS - 70, fadeB(u, 6.2, 8.6), { size: 40, tail: -0.4, tailDir: 1, bg: RED, color: '#fff' });
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.5, 'pop'); cue(4.9, 'pop'); for (let k = 0; k < 4; k++) cue(5.2 + k * 0.45, 'step', { gain: 0.3 }); cue(6.4, 'creak'); cue(7.0, 'knock'); cue(P1.end - 0.3, 'toggle');
    for (let k = 0; k < 5; k++) cue(8.2 + k * 0.45, 'step', { gain: 0.3 }); cue(12.2, 'sigh'); cue(P2.end - 0.3, 'toggle');
    cue(17.9, 'creak'); for (let k = 0; k < 5; k++) cue(18.1 + k * 0.45, 'step', { gain: 0.3 }); cue(20.8, 'warm'); cue(21.2, 'pop'); cue(23.8, 'pop'); cue(FIN, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1560); ctx.scale(1.65, 1.65); ctx.translate(-500, -FLOOR); if (t >= P3.in - 0.3) sceneC(t); else if (t >= P2.in - 0.3) sceneB(t); else sceneA(t); ctx.restore(); ga(1);
      for (const a of [P1, P2, P3]) { const k = Math.max(prog(t, a.end - 0.2, a.end + 0.1) * (1 - prog(t, a.end + 0.15, a.end + 0.45)), 0); if (k > 0) { ga(k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1); } }
      for (const [a, b, s] of [[3.4, 7.0, 'HOJE'], [8.4, 16.8, 'MAIS TARDE'], [18.2, 26.2, 'DOMINGO']]) { const k = prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)); ageChip(s, k); }
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('ELE SAI DE CASA.', 540, 300, 100, { a: h1 }); txt('A CASA', 540, 430, 128, { a: h1 * prog(t, 0.1, 0.4) }); txt('FICA GRANDE.', 540, 560, 118, { a: h1 * prog(t, 0.2, 0.55) }); }
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.88 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['A CASA FICA', 'GRANDE DEMAIS', 'QUANDO ELES', 'CRESCEM.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 100, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
