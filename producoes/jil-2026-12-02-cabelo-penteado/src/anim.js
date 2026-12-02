/* O CABELO PENTEADO (Sl 139:13): bonequinhos de palito, 30 s. Vermelho = a escova. */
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
    function ageChip(s, k) { if (k <= 0) return; ctx.save(); ga(k); spaced(s, 540, 640, 50, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 686, 140, 5); ctx.restore(); ga(1); }
    const FIN = 26.8;

    const MX = 300, GAP = 105, GX = MX + GAP, DX = MX + 62, MS = 1.55, ZOOM = 2.0;
    const GS = [0.95, 1.12, 1.28, 1.45], HAIR = [40, 58, 78, 98];
    const STAND = [[0.1, 0.06], [-0.1, -0.06]], REST = [[0.12, 0.2], [-0.1, 0.1]];
    // braço de 2 segmentos até um alvo; devolve cotovelo e mão
    function ik(sx, sy, tx, ty, l1, l2, bend) { let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const mx = l1 + l2 - 0.5; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = Math.acos(c) * bend; return { ex: sx + Math.cos(a + b) * l1, ey: sy + Math.sin(a + b) * l1, hx: sx + dx, hy: sy + dy }; }
    function arm(sx, sy, tx, ty, s, bend = 1) { const r = ik(sx, sy, tx, ty, 40 * s, 38 * s, bend); ctx.save(); ctx.strokeStyle = WHITE; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 13 * s; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(r.ex, r.ey); ctx.lineTo(r.hx, r.hy); ctx.stroke(); ctx.restore(); return r; }
    function brush(x, y, ang, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = RED; ctx.shadowColor = 'rgba(224,38,43,0.6)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.roundRect(-8 * s, -4 * s, 16 * s, 46 * s, 7 * s); ctx.fill(); ctx.beginPath(); ctx.roundRect(-20 * s, 34 * s, 40 * s, 20 * s, 8 * s); ctx.fill(); ctx.restore(); }
    const hairTail = len => () => { ctx.strokeStyle = WHITE; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-18, -200); ctx.quadraticCurveTo(-52, -190, -44 - len * 0.12, -196 + len); ctx.stroke(); };
    const pos = (t) => { const f = (a, b) => sm(t, a, b); const g = 0.8 + 0.1 * f(6.4, 7.0) + 0.1 * f(9.6, 10.2) + 0.1 * f(12.7, 13.4), st = 60 - 20 * f(6.4, 7.0) - 22 * f(9.6, 10.2) - 18 * f(12.7, 13.4); const h = 40 + 18 * f(6.4, 7.0) + 20 * f(9.6, 10.2) + 20 * f(12.7, 13.4); return { g, h, st }; };
    function room(t) {
      ctx.fillStyle = '#121216'; ctx.fillRect(-400, -900, 2000, FLOOR + 900); ctx.fillStyle = '#1a1a1f'; ctx.fillRect(-400, FLOOR, 2000, 900); ctx.fillStyle = '#34343a'; ctx.fillRect(-400, FLOOR, 2000, 3);
      const gr = ctx.createRadialGradient(360, FLOOR - 330, 20, 360, FLOOR - 330, 420); gr.addColorStop(0, 'rgba(255,217,160,0.16)'); gr.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = gr; ctx.fillRect(-100, FLOOR - 800, 900, 800);
      ctx.strokeStyle = '#2a2a31'; ctx.lineWidth = 5; ctx.strokeRect(420, FLOOR - 470, 120, 150); ctx.strokeRect(120, FLOOR - 450, 90, 120);
    }
    function scene(t) {
      const { g, h, st } = pos(t); const f = (a, b) => sm(t, a, b);
      const doorA = f(12.6, 13.3) * (1 - f(18.6, 19.4)); const knock = t > 17.3 && t < 18.5;
      const ownG = t > 12.9 && t < 20.9;
      // espaço: mãe
      const mShY = FLOOR - 154 * MS;
      const mot = figure({ x: MX, y: FLOOR, s: MS, hr: 25, dir: 1, legs: STAND, arms: [t > 21.3 || t < 12.9 || knock ? REST[0] : REST[0]], lean: 0.03, bob: 0 });
      if (st > 0.5) { ctx.fillStyle = '#2c2c33'; ctx.fillRect(GX - 46, FLOOR - st, 92, st); ctx.fillStyle = '#3c3c44'; ctx.fillRect(GX - 46, FLOOR - st, 92, 7); }
      const gl = figure({ x: GX, y: FLOOR - st, s: g, hr: 24, dir: 1, legs: STAND, arms: ownG && t < 20.0 ? [REST[1]] : (t < 20.0 ? [REST[0], REST[1]] : [REST[0], REST[1]]), extra: hairTail(h), lean: 0.02 });
      const gsc = g, gShY = FLOOR - st - 154 * gsc;
      const hairPt = u => [GX - (30 + h * 0.1) * gsc, FLOOR - st + (-190 + h * u) * gsc];
      const stroke = k => 0.5 - 0.5 * Math.cos(k);
      const doorHidden = t >= 19.4;
      // pente da mãe (0–12.9 e 21.6–26.8)
      let brushed = null;
      if (t < 12.9 || t >= 21.0) {
        const comb = t < 12.9 ? 1 : f(21.0, 21.8); const u = stroke(t * 4.6) * 0.95; const [hx, hy] = hairPt(u); const lift = (1 - comb);
        const tx = lerp(MX + 40, hx, comb), ty = lerp(mShY + 70, hy, comb);
        const a = arm(MX, mShY, tx, ty, MS); brush(a.hx, a.hy, Math.atan2(a.hy - a.ey, a.hx - a.ex) - Math.PI / 2 + 0.3 + (1 - comb) * 0.3, MS * 0.6); brushed = 'M';
      }
      // porta
      if (doorA > 0) { ga(doorA); ctx.fillStyle = '#35353d'; ctx.fillRect(DX - 9, FLOOR - 440, 18, 440); ctx.fillStyle = '#4a4a52'; ctx.fillRect(DX - 9, FLOOR - 440, 18, 6); ctx.fillStyle = AMBER; ctx.globalAlpha = doorA * 0.5; ctx.fillRect(DX - 9, FLOOR - 8, 18, 8); ctx.beginPath(); ctx.arc(DX - 22, FLOOR - 200, 7, 0, TAU); ctx.fillStyle = AMBER; ctx.fill(); ga(1); }
      // luz que escapa quando abre
      const spill = f(18.6, 19.4) * (1 - f(21.5, 22.5)); if (spill > 0) { ga(0.22 * spill); ctx.fillStyle = AMBER; ctx.beginPath(); ctx.moveTo(DX - 4, FLOOR); ctx.lineTo(DX - 160, FLOOR + 90); ctx.lineTo(DX + 160, FLOOR + 90); ctx.closePath(); ctx.fill(); ga(1); }
      // menina penteia sozinha (12.9–17.3) e entrega (19.4–21.0)
      if (ownG) {
        let tx, ty;
        if (t < 17.3) { const u = stroke(t * 4.6) * 0.95; [tx, ty] = hairPt(u); }
        else if (t < 19.4) { [tx, ty] = hairPt(0.3); }
        else { const k = f(19.4, 20.2); const [hx, hy] = hairPt(0.3); tx = lerp(hx, GX - 150, k); ty = lerp(hy, gShY + 10, k); }
        const a = arm(GX, gShY, tx, ty, gsc); const ang = Math.atan2(a.hy - a.ey, a.hx - a.ex) - Math.PI / 2 + 0.3; brush(a.hx, a.hy, ang, gsc * 0.9);
      }
      // mãe pega a escova (20.2–21.0)
      if (t >= 20.2 && t < 21.0) { const k = f(20.2, 20.9); const a = arm(MX, mShY, lerp(MX + 50, GX - 150, k), lerp(mShY + 40, gShY + 10, k), MS); }
      // mãe bate na porta
      if (knock || (t >= 18.5 && t < 19.4 && false)) { const kk = Math.abs(Math.sin((t - 17.3) * 12)); arm(MX, mShY, DX - 24 - kk * 10, mShY + 10, MS); }
      return { gl, mot };
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(0.4, 'pop'); for (let t0 = 0.9; t0 < 12.9; t0 += 1.36) cue(t0, 'brush', { gain: 0.4 }); cue(3.3, 'pop'); cue(6.9, 'pop'); cue(10.1, 'pop'); cue(13.2, 'pop');
    for (let t0 = 13.5; t0 < 17.0; t0 += 1.36) cue(t0, 'brush', { gain: 0.25 }); cue(15.9, 'sigh');
    cue(17.4, 'knock'); cue(17.8, 'knock'); cue(18.2, 'knock'); cue(18.7, 'creak'); cue(20.9, 'warm'); for (let t0 = 21.8; t0 < 26.6; t0 += 1.36) cue(t0, 'brush', { gain: 0.4 }); cue(26.8, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1560); ctx.scale(ZOOM, ZOOM); ctx.translate(-360, -FLOOR);
      room(t); scene(t); ctx.restore(); ga(1);
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('A ÚLTIMA VEZ', 540, 270, 118, { a: h1 }); txt('QUE VOCÊ PENTEOU', 540, 395, 92, { a: h1 * prog(t, 0.1, 0.4) }); txt('O CABELO DELA?', 540, 510, 104, { a: h1 * prog(t, 0.2, 0.55) }); }
      for (const [a, b, s] of [[3.4, 6.6, '4 ANOS'], [7.0, 9.8, '7 ANOS'], [10.2, 12.9, '10 ANOS'], [13.3, 15.4, '13 ANOS']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('A PORTA FECHA.', 540, 700, 40, { a: prog(t, 15.5, 16.1) * (1 - prog(t, 17.0, 17.4)), w: 800, sp: 9 });
      spaced('ELA BATE. A PORTA ABRE.', 540, 700, 34, { a: prog(t, 18.0, 18.6) * (1 - prog(t, 21.0, 21.5)), w: 800, sp: 7, color: AMBER });
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.88 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['ELA PEDE', 'A ESCOVA PRA', 'VOCÊ SÓ UMA', 'VEZ MAIS.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 104, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
