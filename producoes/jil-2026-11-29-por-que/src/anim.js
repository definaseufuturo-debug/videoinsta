/* O POR QUÊ? (Pv 20:5): bonequinhos de palito, 30 s. Vermelho = o balão POR QUÊ?. */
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
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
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
    const PH = [{ in: 0.3, end: 7.0, ks: 0.5 }, { in: 7.4, end: 12.6, ks: 0.72 }, { in: 13.0, end: 17.6, ks: 0.9 }];
    const SIL = { in: 18.0, end: 21.0 }, P5 = { in: 21.2, ask: 22.4, ans: 24.4, end: 26.6 }, FIN = 26.8;
    const KX = 360, DX = 660;
    const UPW = (u, f = 6) => [[1.7 + 0.35 * Math.sin(u * f), 2.1], [1.5 + 0.3 * Math.sin(u * f + 1), 2.0]];
    function room() { ctx.fillStyle = '#16151b'; ctx.fillRect(-300, -800, 1800, FLOOR + 800); ctx.fillStyle = '#1b1a1f'; ctx.fillRect(-300, FLOOR, 1800, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-300, FLOOR, 1800, 3); }
    const dad = o => figure(Object.assign({ x: DX, y: FLOOR, s: FS, dir: -1, hr: 25, legs: STANDL, arms: DOWN_A }, o));
    const headY = ks => FLOOR - 215 * FS * ks - 80;
    function scenePh(i, t) {
      const P = PH[i], u = t - P.in, fade = 1 - sm(t, P.end - 0.4, P.end); room();
      const kidBub = (a, b, s) => bubble('POR QUÊ?', KX + 90, headY(P.ks), prog(u, a, a + 0.25) * (1 - prog(u, b - 0.2, b)), { size: s || 46, bg: RED, color: '#fff', tail: -0.5 });
      const dadBub = (a, b, s) => bubble(s, DX - 60, headY(1) + 0, prog(u, a, a + 0.25) * (1 - prog(u, b - 0.2, b)), { size: 40, tail: 0.5, tailDir: -1 });
      let kx = KX, kd = 1, kArms, kLegs = STANDL, kBob = 0, kA = fade;
      if (i < 2) {
        const asking = (u > 0.7 && u < 2.4) || (u > 4.0 && u < 5.5);
        kArms = asking ? UPW(u) : [[0.15, 0.2], [-0.1, 0.1]]; kBob = asking ? -Math.abs(Math.sin(u * 6)) * 8 : 0;
        kidBub(0.7, 2.4); dadBub(2.5, 3.9, 'PORQUE SIM.'); kidBub(4.0, 5.4);
        if (i === 1) dadBub(5.4, 6.4 > P.end - P.in ? 5.0 : 6.4, 'AGORA NÃO.');
      } else {
        const asking = u > 0.7 && u < 2.0; kArms = asking ? UPW(u, 5) : [[0.12, 0.2], [-0.05, 0.15]];
        kidBub(0.7, 2.0, 40); dadBub(2.2, 3.4, 'PORQUE SIM.');
        const g = sm(u, 3.5, 4.4, x => x); kx = lerp(KX, -120, g); kd = -1; if (g > 0 && g < 1) { const w = walkPose(u * 6, 0.7); kLegs = w.legs; kBob = w.bob * 0.5; kArms = [[0.1, 0.3], [0.05, 0.25]]; }
      }
      figure({ x: kx, y: FLOOR, s: FS * P.ks, dir: kd, hr: 30 - i * 2, lean: i === 2 ? 0.1 : 0.04, headTilt: i === 2 ? 0.2 : 0, arms: kArms, legs: kLegs, bob: kBob, a: kA });
      const slump = sm(u, 2.5, 3.2);
      dad({ lean: 0.05 + 0.06 * slump, headTilt: -0.12 * slump, a: fade });
    }
    function sceneSil(t) {
      room(); const lk = prog(t, SIL.in, SIL.in + 0.6) * (1 - prog(t, SIL.end - 0.4, SIL.end)), u = t - SIL.in;
      dad({ x: 620, headTilt: -0.15, lean: 0.06, a: lk });
      bubble('POR QUÊ?', KX + 40, FLOOR - 330, 1, { size: 46, bg: RED, color: '#fff', tail: -0.5, alpha: 0.45 * lk * (1 - 0.7 * prog(u, 1.2, 2.8)) });
      spaced('SILÊNCIO.', 400, 1300, 44, { a: lk * 0.9, w: 800, sp: 10 });
    }
    function sceneEnd(t) {
      room(); const u = t - P5.in, wk = sm(t, P5.in, P5.in + 1.1), dx = lerp(900, 640, wk), w = walkPose(t * 8, 1), walking = wk > 0 && wk < 1;
      const lean = 0.08 * sm(t, P5.ans - 0.5, P5.ans);
      dad({ x: dx, legs: walking ? w.legs : STANDL, bob: walking ? w.bob : 0, arms: walking ? walkArms(t * 8) : [[0.15, 0.2], [-0.1, 0.1]], lean, headTilt: -0.05, a: 1 });
      const talking = t > P5.ans && t < P5.end;
      figure({ x: KX, y: FLOOR, s: FS * 0.9, dir: 1, hr: 26, lean: 0.04, headTilt: talking ? -0.05 : 0.1, arms: talking ? [[1.0 + 0.4 * Math.sin(t * 6), 1.3], [0.7 + 0.3 * Math.sin(t * 6 + 2), 1.0]] : [[0.12, 0.2], [-0.05, 0.15]], legs: STANDL });
      bubble('O QUE VOCÊ ACHA?', dx - 80, headY(1), prog(t, P5.ask, P5.ask + 0.25) * (1 - prog(t, P5.ans - 0.1, P5.ans + 0.1)), { size: 38, tail: 0.5, tailDir: -1 });
      bubble('EU ACHO QUE...', KX + 120, headY(0.9) - 20, prog(t, P5.ans, P5.ans + 0.25), { size: 44, bg: RED, color: '#fff', tail: -0.5 });
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    PH.forEach((P, i) => { cue(P.in + 0.7, 'pop'); cue(P.in + 2.5, 'pop', { gain: 0.8 }); if (i < 2) cue(P.in + 4.0, 'pop'); cue(P.end - 0.3, 'toggle'); });
    cue(PH[2].in + 3.6, 'step', { gain: 0.3 }); cue(PH[2].in + 4.0, 'step', { gain: 0.3 });
    cue(SIL.in, 'sigh'); for (let k = 0; k < 5; k++) cue(P5.in + 0.1 + k * 0.22, 'step', { gain: 0.3 }); cue(P5.ask, 'pop'); cue(P5.ans, 'warm'); cue(FIN, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1560); ctx.scale(1.65, 1.65); ctx.translate(-500, -FLOOR); if (t >= P5.in - 0.3) sceneEnd(t); else if (t >= SIL.in - 0.3) sceneSil(t); else { const i = PH.filter(a => t >= a.in - 0.3).length - 1; scenePh(Math.max(0, i), t); } ctx.restore(); ga(1);
      for (const a of [...PH, SIL]) { const k = Math.max(prog(t, a.end - 0.2, a.end + 0.1) * (1 - prog(t, a.end + 0.15, a.end + 0.45)), 0); if (k > 0) { ga(k); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1); } }
      const ag = [[3.5, 6.8, '3 ANOS'], [7.9, 12.4, '6 ANOS'], [13.4, 17.4, '12 ANOS'], [21.5, 26.5, '12 ANOS']];
      for (const [a, b, s] of ag) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('ELE PERGUNTA', 540, 300, 108, { a: h1 }); txt('POR QUÊ?', 540, 430, 128, { a: h1 * prog(t, 0.1, 0.4) }); txt('MIL VEZES', 540, 560, 108, { a: h1 * prog(t, 0.2, 0.55) }); }
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.88 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['QUEM PERGUNTA', 'POR QUÊ? TE', 'CONVIDA PRO', 'MUNDO DELE.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 96, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
