/* A MESA CHEIA (Sl 128:3): bonequinhos de palito (busto à mesa), 30 s. Vermelho = a cadeira vazia. */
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
    function bubble(s, x, y, k, o = {}) { if (k <= 0) return; const size = o.size || 38, w = tw(s, size) + 56, h = size * 1.75; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k)); ga(clamp(k * 3) * (o.alpha ?? 1));
      ctx.fillStyle = o.bg || '#f4f4f4'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill(); const tx = (o.tail || 0) * w * 0.3; ctx.beginPath(); ctx.moveTo(tx - 14, h / 2 - 2); ctx.lineTo(tx + (o.tailDir || 1) * 26, h / 2 + 30); ctx.lineTo(tx + 16, h / 2 - 2); ctx.fill();
      txt(s, 0, 3, size, { color: o.color || '#222' }); ctx.restore(); ga(1); }
    function ageChip(s, k) { if (k <= 0) return; ctx.save(); ga(k); spaced(s, 540, 640, 50, { w: 900, sp: 12 }); ctx.fillStyle = RED; ctx.fillRect(470, 686, 140, 5); ctx.restore(); ga(1); }
    const XS = Array.from({ length: 6 }, (_, i) => 540 + (i - 2.5) * 160), HY = 900, TB = 1160;
    const LEAVE = [[3, 3, 7.2], [2, 2, 9.4], [4, 4, 11.6], [1, 1, 13.8]], BACK = [[1, 1, 21.0], [4, 4, 21.7], [2, 2, 22.4], [3, 3, 23.1]];
    const FIN = 26.8;
    // 1 = sentado, 0 = fora
    function seat(i, t) {
      const L = LEAVE.find(([p, q]) => i === p || i === q), B = BACK.find(([p, q]) => i === p || i === q);
      if (B && t >= B[2]) return outBack(prog(t, B[2], B[2] + 0.7));
      if (L && t >= L[2]) return 1 - sm(t, L[2], L[2] + 0.7);
      return 1;
    }
    function scene(t) {
      const cnt = XS.reduce((s, _, i) => s + clamp(seat(i, t)), 0);
      // luz da mesa
      const g = ctx.createRadialGradient(540, 1100, 40, 540, 1100, 760); const la = 0.06 + 0.2 * (cnt / 6); g.addColorStop(0, `rgba(255,217,160,${la})`); g.addColorStop(1, 'rgba(255,217,160,0)'); ctx.fillStyle = g; ctx.fillRect(0, 500, W, 1100);
      XS.forEach((x, i) => {
        const k = clamp(seat(i, t)), empty = k < 0.5, red = i === 3 && empty;
        ctx.fillStyle = red ? RED : '#25252c'; ctx.beginPath(); ctx.roundRect(x - 62, HY - 70, 124, 330, 24); ctx.fill();
        if (!red) { ctx.strokeStyle = '#34343c'; ctx.lineWidth = 3; ctx.stroke(); }
      });
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, TB + 4); ctx.clip();
      XS.forEach((x, i) => {
        const raw = seat(i, t), k = clamp(raw); if (k <= 0.01) return;
        const parent = i === 0 || i === 5, kid = i === 2 || i === 3, r = parent ? 50 : kid ? 40 : 46, dy = (1 - raw) * 150;
        ctx.save(); ga(k); ctx.fillStyle = WHITE; ctx.shadowColor = 'rgba(255,255,255,0.25)'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.roundRect(x - 56, HY + 64 + dy, 112, 300, 40); ctx.fill();
        ctx.beginPath(); ctx.arc(x, HY + dy + (kid ? 18 : 0), r, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = BG;
        const ey = HY + dy + (kid ? 18 : 0) - 4; ctx.beginPath(); ctx.arc(x - 15, ey, 4.4, 0, TAU); ctx.arc(x + 15, ey, 4.4, 0, TAU); ctx.fill(); ctx.restore(); ga(1);
      });
      ctx.restore();
      // mesa
      ctx.fillStyle = '#4a3b2c'; ctx.fillRect(100, TB, 880, 48); ctx.fillStyle = '#35291e'; ctx.fillRect(124, TB + 48, 832, 76); ctx.fillStyle = '#2a2018'; ctx.fillRect(170, TB + 124, 36, 260); ctx.fillRect(874, TB + 124, 36, 260);
      ctx.fillStyle = '#6a5640'; ctx.fillRect(100, TB, 880, 6);
      XS.forEach((x, i) => { const full = clamp(seat(i, t)) > 0.5; ctx.fillStyle = full ? '#f0ece4' : '#5a5148'; ctx.beginPath(); ctx.ellipse(x, TB + 20, 56, 11, 0, 0, TAU); ctx.fill(); });
    }
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +t.toFixed(3), type }, o));
    cue(3.5, 'pop'); for (const [, , ts] of LEAVE) { cue(ts, 'toggle'); cue(ts + 0.25, 'toggle', { gain: 0.6 }); } cue(15.6, 'sigh'); cue(19.4, 'pop');
    for (const [, , ts] of BACK) { cue(ts, 'pop'); cue(ts + 0.2, 'pop', { gain: 0.7 }); } cue(23.4, 'warm'); cue(FIN, 'final');
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ga(1); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(540, 1300); ctx.scale(1.15, 1.15); ctx.translate(-540, -1300); scene(t); ctx.restore();
      const mom = [540 - 3.5 * 124 + 0, 0];
      bubble('O ALMOÇO TÁ PRONTO!', 340, 735, prog(t, 3.5, 3.75) * (1 - prog(t, 5.6, 5.9)), { size: 40, tail: -0.5 });
      bubble('VEM DOMINGO?', 300, 735, prog(t, 19.4, 19.65) * (1 - prog(t, 21.0, 21.3)), { size: 42, tail: -0.5 });
      for (const [a, b, s] of [[3.3, 6.8, 'ANO 1'], [7.0, 9.2, 'ANO 5'], [9.4, 11.4, 'ANO 8'], [11.6, 13.6, 'ANO 12'], [13.8, 17.0, 'ANO 15'], [19.2, 20.9, 'UMA LIGAÇÃO']]) ageChip(s, prog(t, a, a + 0.35) * (1 - prog(t, b, b + 0.25)));
      spaced('SÓ SOBRARAM DOIS PRATOS.', 540, 1760, 40, { a: prog(t, 15.6, 16.4) * (1 - prog(t, 18.8, 19.2)), w: 800, sp: 9 });
      const h1 = prog(t, 0.0, 0.25) * (1 - prog(t, 3.0, 3.3)); if (h1 > 0) { txt('A MESA CHEIA', 540, 300, 112, { a: h1 }); txt('QUE VOCÊ VAI', 540, 430, 108, { a: h1 * prog(t, 0.1, 0.4) }); txt('QUERER DE VOLTA', 540, 560, 100, { a: h1 * prog(t, 0.2, 0.55) }); }
      const f = prog(t, FIN, FIN + 0.6); if (f > 0) { ga(0.9 * f); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ga(1);
        ['A MESA CHEIA', 'É O QUE VOCÊ', 'VAI QUERER', 'DE VOLTA.'].forEach((s, i) => { const a0 = FIN + i * 0.45; txt(s, 540, 470 + i * 150, 100, { a: prog(t, a0, a0 + 0.3), scale: lerp(1.25, 1, outC(prog(t, a0, a0 + 0.5))), color: i === 3 ? RED : WHITE, glow: i === 3 ? 'rgba(224,38,43,0.55)' : undefined }); });
        spaced('MARCA QUEM PRECISA VER ISSO', 540, 1740, 38, { a: prog(t, 28.6, 29.2), w: 900, sp: 8, color: RED }); }
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
