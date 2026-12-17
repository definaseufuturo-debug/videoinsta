/*
 * PILOTO "CANETA PROGRESSIVA" (JesusIsLove): o tempo passa e o pai ainda pode chegar a tempo.
 * Desenho à caneta em papel: cada traço é desenhado na tela com uma ponta vermelha na frente.
 * Bonequinhos de palito, 30 s, 9:16, sem narração. Tom de ternura, sem culpa. (Ec 3:1; Ef 6:4)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.F1Anim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 1080, H = 1920, TAU = Math.PI * 2, END = 30;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const outC = t => 1 - Math.pow(1 - clamp(t), 3);

  const PAPER = '#f2ebdc', INK = '#1d1b22', RED = '#d6322b';
  const GROUND = 1500;

  // ---------- geometria ----------
  const circ = (cx, cy, r, n = 44) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  const phoneRect = (cx, cy) => [[cx - 9, cy - 15], [cx + 9, cy - 15], [cx + 9, cy + 15], [cx - 9, cy + 15], [cx - 9, cy - 15]];

  // poses em unidades de escala (x à direita, y para cima = negativo), origem no pé
  const LEGS = {
    stand: [[[0, -50], [-26, 0]], [[0, -50], [26, 0]]],
    kneel: [[[0, -50], [32, -14], [62, -14]], [[0, -50], [-22, 0]]],
  };
  const ARMS = {
    down: [[[0, -110], [-28, -72], [-30, -40]], [[0, -110], [28, -72], [30, -40]]],
    up: [[[0, -110], [-30, -150], [-26, -184]], [[0, -110], [30, -150], [26, -184]]],
    open: [[[0, -110], [-58, -122]], [[0, -110], [58, -122]]],
    hold: [[[0, -110], [-28, -72], [-30, -40]], [[0, -110], [30, -70], [24, -50]]],
  };

  // uma pessoa de palito: cada traço vira um item com tempo próprio
  function figure(x, y, s, o) {
    const P = p => p.map(([dx, dy]) => [x + dx * s, y + dy * s]);
    const lines = [{ pts: circ(x, y - 150 * s, 24 * s) }, { pts: [[x, y - 120 * s], [x, y - 50 * s]] }];
    for (const l of LEGS[o.legs]) lines.push({ pts: P(l) });
    for (const a of ARMS[o.arms]) lines.push({ pts: P(a) });
    if (o.phone) lines.push({ pts: P(phoneRect(24, -50)), c: RED, w: 7 });
    return lines.map((l, i) => Object.assign({ c: INK, w: 10, t0: o.t0 + i * o.dt, dur: 0.32, until: o.until }, l));
  }
  const ground = (t0, until) => [{ pts: [[60, GROUND], [1020, GROUND]], c: INK, w: 6, t0, dur: 0.6, until }];
  const text = (s, x, y, size, t0, until, o = {}) => ({ txt: s, x, y, size, c: o.c || INK, w: o.w || 800, t0, dur: o.dur || 0.6, until });

  // ---------- cenas (tempos em segundos) ----------
  const ITEMS = [];
  const add = arr => ITEMS.push(...arr);

  // 1) 0 a 7,6: o tempo passa. Pai desenha; filho de 2 anos pede colo.
  add(ground(0.1, 7.6));
  add([text('O TEMPO PASSA.', 540, 330, 98, 0.2, 7.6)]);
  add(figure(300, GROUND, 2.2, { legs: 'stand', arms: 'down', t0: 0.5, dt: 0.2, until: 7.6 }));
  add(figure(740, GROUND, 0.9, { legs: 'stand', arms: 'up', t0: 2.2, dt: 0.2, until: 7.6 }));
  add([text('2 ANOS', 740, 1600, 56, 4.4, 7.6)]);

  // 2) 7,6 a 14,6: 6 anos. Pai já com o celular na mão.
  add(ground(7.8, 14.6));
  add(figure(300, GROUND, 2.2, { legs: 'stand', arms: 'hold', phone: true, t0: 8.0, dt: 0.2, until: 14.6 }));
  add(figure(740, GROUND, 1.25, { legs: 'stand', arms: 'up', t0: 9.2, dt: 0.2, until: 14.6 }));
  add([text('6 ANOS', 740, 1620, 56, 10.8, 14.6)]);

  // 3) 14,6 a 21,4: 10 anos. O filho baixa os braços e se afasta.
  add(ground(14.8, 21.4));
  add(figure(300, GROUND, 2.2, { legs: 'stand', arms: 'hold', phone: true, t0: 15.0, dt: 0.2, until: 21.4 }));
  add(figure(760, GROUND, 1.6, { legs: 'stand', arms: 'down', t0: 16.4, dt: 0.2, until: 21.4 }));
  add([text('10 ANOS', 760, 1640, 56, 18.2, 21.4)]);

  // 4) 21,4 a 25,6: virada. O pai se ajoelha e abre os braços; o filho vem.
  add(ground(21.6, 25.6));
  add(figure(430, GROUND, 2.2, { legs: 'kneel', arms: 'open', t0: 21.8, dt: 0.16, until: 25.6 }));
  add(figure(790, GROUND, 1.6, { legs: 'stand', arms: 'up', t0: 23.0, dt: 0.2, until: 25.6 }));

  // 5) 25,6 a 30: fechamento
  add([text('AINDA DÁ TEMPO.', 540, 700, 104, 25.9, 30, { dur: 0.8 })]);
  add([{ pts: [[180, 800], [900, 800]], c: RED, w: 12, t0: 26.9, dur: 0.6, until: 30 }]);
  add([text('CARREGA HOJE. ABRAÇA HOJE.', 540, 930, 46, 27.4, 30, { dur: 0.8 })]);
  add([text('MARCA QUEM PRECISA VER ISSO', 540, 1720, 40, 28.4, 30, { c: RED, w: 900, dur: 0.6 })]);

  // ---------- desenho ----------
  function partial(pts, r) { // parte do traço até a fração r do comprimento
    const seg = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    const target = L * clamp(r), out = [pts[0]]; let acc = 0;
    for (let i = 0; i < seg.length; i++) {
      if (acc + seg[i] <= target) { out.push(pts[i + 1]); acc += seg[i]; }
      else { const u = seg[i] ? (target - acc) / seg[i] : 0; out.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); break; }
    }
    return out;
  }

  function create(TL, env) {
    const mk = env.createCanvas;
    let ctx = null;

    function drawStroke(it, t) {
      const r = clamp((t - it.t0) / it.dur);
      if (r <= 0) return;
      const pts = r >= 1 ? it.pts : partial(it.pts, r);
      ctx.strokeStyle = it.c; ctx.lineWidth = it.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke();
      if (r < 1) { // ponta da caneta na frente do traço
        const [px, py] = pts[pts.length - 1];
        ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fill();
      }
    }

    function drawText(it, t) {
      const r = clamp((t - it.t0) / it.dur); if (r <= 0) return;
      ctx.save(); ctx.font = `${it.w} ${it.size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(it.txt).width;
      // escrita da esquerda para a direita, como se a caneta escrevesse
      ctx.beginPath(); ctx.rect(it.x - tw / 2 - 6, it.y - it.size * 1.2, (tw + 12) * outC(r), it.size * 2.4); ctx.clip();
      ctx.fillStyle = it.c; ctx.fillText(it.txt, it.x, it.y); ctx.restore();
    }

    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      for (const it of ITEMS) {
        if (t < it.t0 || t >= it.until) continue;
        if (it.txt !== undefined) drawText(it, t); else drawStroke(it, t);
      }
    }

    return { draw, duration: END, cues: [], scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
