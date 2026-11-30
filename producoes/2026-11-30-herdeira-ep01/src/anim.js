/*
 * A HERDEIRA DESCONHECIDA — Ep. 1: "A herdeira que a família não quer". 9:16 (1080x1920), narrado.
 * Ficção: personagens, família e empresas são inventados. Cada ação presa ao instante da palavra (build/timeline.json).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.F1Anim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outC = t => 1 - Math.pow(1 - clamp(t), 3);
  const outBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const sm = (t, a, b, e = inOut) => e(prog(t, a, b));
  const normWord = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  function mulberry(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function create(TL, env) {
    const mk = env.createCanvas;
    let ctx = null;
    const clip = id => TL.clips.find(c => c.id === id);
    function wt(cid, w, occ = 0) { const n = normWord(w); let k = 0; for (const x of TL.words) if (x.clip === cid && x.norm.startsWith(n)) { if (k === occ) return x.start; k++; } throw new Error('palavra não encontrada: ' + cid + ':' + w); }
    const END = TL.duration;
    const NS = 5;
    const B = [0]; for (let k = 2; k <= NS; k++) B.push(clip('c' + k).start - 0.3); B.push(END);
    const NAMES = ['Gancho: 40% e "não apareça"', 'Ana Clara e os Vasconcelos', 'Odete no escritório de vidro', 'Mãe, acidente, enterro vazio', 'Testamento e a votação A ou B'];
    const K = { adv: wt('c1', 'advogado'), her: wt('c1', 'herdou'), qua: wt('c1', 'quarenta'), apa: wt('c1', 'apareça'),
      ana: wt('c2', 'Ana'), cur: wt('c2', 'Curitiba'), vas: wt('c2', 'Vasconcelos'),
      ode: wt('c3', 'Odete'), cum: wt('c3', 'cumprimentou'), sap: wt('c3', 'sapato'), des: wt('c3', 'desse'),
      tres: wt('c4', 'três'), aci: wt('c4', 'acidente'), enc: wt('c4', 'enterro'),
      tes: wt('c5', 'testamento'), ass: wt('c5', 'assinatura'), fal: wt('c5', 'falsificou'), com: wt('c5', 'Comenta'), hei: wt('c5', 'Heitor') };
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +Math.max(0, t).toFixed(3), type }, o));

    // ------------------------------------------------ paleta
    const BG0 = '#0b0a14', BG1 = '#1c1530', GRID = 'rgba(200,170,255,0.06)', INK = '#120e1c', PAP = '#fbf7ee';
    const OR = '#ff9f1c', TE = '#2ec4b6', WH = '#f4f6fb', MU = '#8a8aa8', Y = '#ffd166', RED = '#ff4d5e', BLU = '#4d8dff', SKIN = '#f2c9a0';

    // ------------------------------------------------ texturas
    const R0 = mulberry(7);
    const grain = (() => { const cv = mk(540, 960), g = cv.getContext('2d'); for (let i = 0; i < 20000; i++) { const x = R0() * 540, y = R0() * 960, r = 0.4 + R0() * 1.1; g.fillStyle = R0() < 0.5 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.12)'; g.fillRect(x, y, r, r); } return cv; })();
    const vig = (() => { const cv = mk(W, H), g = cv.getContext('2d'), gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); return cv; })();

    // ------------------------------------------------ primitivas
    const ga = a => { ctx.globalAlpha = clamp(a); };
    const scr = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
    function txt(s, x, y, size, o = {}) {
      if (o.scale !== undefined && o.scale <= 0.001) return;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); if (o.rot) ctx.rotate(o.rot);
      ctx.font = `${o.w || 800} ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha *= o.a ?? 1;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || INK; ctx.strokeText(s, 0, 0); }
      ctx.fillStyle = o.color || WH; ctx.fillText(s, 0, 0); ctx.restore();
    }
    function rtxt(s, x, y, size, o = {}) { // título com contorno + sombra sólida
      if (o.scale !== undefined && o.scale <= 0.001) return;
      const d = o.d ?? size * 0.07;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); if (o.rot) ctx.rotate(o.rot);
      ctx.globalAlpha *= o.a ?? 1;
      ctx.font = `${o.w || 900} ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = o.lw ?? size * 0.12; ctx.strokeStyle = INK; ctx.fillStyle = o.sh || INK;
      ctx.strokeText(s, d, d); ctx.fillText(s, d, d);
      ctx.strokeText(s, 0, 0); ctx.fillStyle = o.color || WH; ctx.fillText(s, 0, 0);
      ctx.restore();
    }
    const tw = (s, size, w = 800) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function line(pts, w, col = WH, dash) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); }
    function circ(x, y, r, fill, lw = 0, sc = WH) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = sc; ctx.stroke(); } }
    function soft(x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
    function chip(s, x, y, size, col, k, o = {}) { // etiqueta arredondada que "salta"
      if (k <= 0) return; const sc = outBack(k), w = tw(s, size, 900) + size * 1.1, h = size * 1.7;
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ga(clamp(k * 3) * (o.a ?? 1));
      rr(-w / 2 + 8, -h / 2 + 8, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
      rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = o.fill || col; ctx.fill();
      txt(s, 0, 2, size, { w: 900, color: o.tc || INK }); ctx.restore(); ga(1);
    }
    function stampMark(x, y, s, k, o = {}) { // carimbo que cai
      if (k <= 0) return; const sc = lerp(2.4, 1, outC(k)) * (o.s || 1);
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(sc, sc); ga(clamp(k * 3));
      const size = o.size || 84, w = tw(s, size, 900) + 70, h = size * 1.45, col = o.col || RED;
      rr(-w / 2, -h / 2, w, h, 16); ctx.fillStyle = 'rgba(11,16,32,0.85)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke();
      rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.lineWidth = 4; ctx.stroke();
      txt(s, 0, 4, size, { w: 900, color: col });
      ctx.restore(); ga(1);
    }
    function bg(t, tint) { // fundo de "telão": gradiente + grade que desliza
      scr(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, BG1); g.addColorStop(1, BG0); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (tint) soft(W / 2, H * 0.42, 900, tint, 0.16);
      const off = (t * 30) % 90; ctx.lineWidth = 2; ctx.strokeStyle = GRID;
      for (let x = -90 + off; x < W + 90; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = -90 + off; y < H + 90; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    function header(t) { // selo fixo no topo
      ga(0.85); rr(290, 120, 500, 64, 32); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      txt('A HERDEIRA DESCONHECIDA', 540, 153, 28, { w: 800, color: MU }); ga(1);
    }

    // ------------------------------------------------ desenho de personagens (bonecos simples)
    function fig(x, y, s, col, a = 1) { // cabeça + corpo, y = base dos pés
      if (a <= 0) return; ga(a);
      circ(x, y - 300 * s, 70 * s, SKIN, 0);
      rr(x - 95 * s, y - 220 * s, 190 * s, 220 * s, 60 * s); ctx.fillStyle = col; ctx.fill();
      ga(1);
    }
    function headline(t) { header(t); }
    function squiggle(x, y, w, k, col) { // assinatura que é desenhada aos poucos
      if (k <= 0) return; const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([x + u * w * k, y + Math.sin(u * 13) * 26 * (1 - Math.abs(u - 0.5)) + Math.sin(u * 31) * 8]); }
      line(pts, 8, col);
    }
    function docCard(x, y, k) { // folha de papel com linhas
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); rr(-250, -330, 500, 660, 18); ctx.fillStyle = PAP; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 8; i++) line([[-200, -240 + i * 56], [lerp(-120, 200, ((i * 53) % 10) / 10), -240 + i * 56]], 12, '#b8bccb');
      ctx.restore();
    }

    // ================= cenas =================
    function scene1(t) {
      bg(t, RED); header(t);
      const L = sm(t, K.adv - 0.2, K.adv + 0.5, outC);
      ctx.save(); ctx.translate(540, lerp(-520, 760, L)); ctx.rotate(-0.04);
      rr(-270, -360, 540, 720, 20); ctx.fillStyle = PAP; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      txt('CARTA DO ADVOGADO', 0, -290, 40, { w: 900, color: INK });
      for (let i = 0; i < 8; i++) line([[-200, -220 + i * 56], [lerp(120, 200, ((i * 53) % 10) / 10), -220 + i * 56]], 12, '#b8bccb');
      ctx.restore();
      const kn = prog(t, K.her - 0.1, K.her + 0.2);
      rtxt('40%', 540, 1230, 230, { scale: outBack(kn), color: Y, a: clamp(kn * 3) });
      stampMark(540, 1420, 'NÃO APAREÇA', prog(t, K.apa - 0.1, K.apa + 0.15), { size: 80, col: RED });
    }
    function scene2(t) {
      bg(t, TE); header(t);
      const ka = outBack(prog(t, K.ana - 0.2, K.ana + 0.3));
      ctx.save(); ctx.translate(430, 1000); ctx.scale(ka, ka); ctx.translate(-430, -1000); fig(430, 1000, 1.5, TE); ctx.restore();
      chip('ANA CLARA · 24 ANOS', 540, 1260, 60, Y, prog(t, K.ana - 0.1, K.ana + 0.25));
      chip('CURITIBA', 540, 1380, 56, WH, prog(t, K.cur - 0.1, K.cur + 0.2));
      const fa = sm(t, K.vas - 0.1, K.vas + 0.3);
      chip('VASCONCELOS', 540, 360, 64, RED, prog(t, K.vas - 0.1, K.vas + 0.25));
      fig(700, 800, 1.1, MU, fa); fig(850, 800, 1.1, MU, fa); fig(775, 700, 1.25, '#55557a', fa);
    }
    function scene3(t) {
      bg(t, BLU); header(t);
      rr(160, 560, 760, 560, 30); ctx.fillStyle = 'rgba(160,220,255,0.12)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(190,230,255,0.5)'; ctx.stroke();
      fig(360, 1100, 1.1, TE);
      const ko = outBack(prog(t, K.ode - 0.2, K.ode + 0.3));
      ctx.save(); ctx.translate(730, 1100); ctx.scale(ko, ko); ctx.translate(-730, -1100); fig(730, 1100, 1.35, OR); ctx.restore();
      chip('ODETE', 730, 640, 64, OR, prog(t, K.ode - 0.1, K.ode + 0.25));
      const cz = prog(t, K.cum - 0.1, K.cum + 0.2);
      chip('NÃO ME CUMPRIMENTOU', 540, 1380, 52, WH, cz);
      stampMark(540, 1490, 'MESMO JEITO', prog(t, K.des - 0.1, K.des + 0.15), { size: 74, col: Y });
    }
    function scene4(t) {
      bg(t, RED); header(t);
      const kc = outBack(prog(t, K.tres - 0.2, K.tres + 0.3));
      ctx.save(); ctx.translate(540, 720); ctx.scale(kc, kc); rr(-200, -200, 400, 400, 30); ctx.fillStyle = PAP; ctx.fill(); ctx.restore();
      rtxt('3 ANOS', 540, 720, 90, { scale: kc, color: INK, d: 0 , sh: INK});
      const kq = prog(t, K.aci - 0.1, K.aci + 0.2);
      if (kq > 0) { ga(kq); circ(540, 1000, 120, null, 14, Y); txt('?', 540, 1000, 220, { w: 900, color: Y }); ga(1); }
      chip('ACIDENTE?', 540, 1180, 56, WH, kq);
      const ce = prog(t, K.enc - 0.2, K.enc + 0.2);
      for (let i = 0; i < 3; i++) { const x = 300 + i * 240; rr(x - 70, 1290, 140, 110, 22); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); }
      stampMark(540, 1470, 'NINGUÉM FOI', ce, { size: 72, col: WH, rot: -0.08 });
    }
    function scene5(t) {
      bg(t, OR); header(t);
      const kd = sm(t, K.tes - 0.2, K.tes + 0.3, outC);
      const fade = 1 - sm(t, K.com - 0.3, K.com + 0.2);
      if (fade > 0) { ga(fade); ctx.save(); ctx.translate(540, lerp(-600, 740, kd)); docCard(0, 0, 1); ctx.restore();
        squiggle(340, 1060 - (1 - kd) * 0, 260, sm(t, K.ass - 0.1, K.ass + 0.3, outC), INK);
        stampMark(540, 520, 'FALSIFICADO?', prog(t, K.fal - 0.1, K.fal + 0.15), { size: 70, col: RED }); ga(1); }
      const ks = sm(t, K.com - 0.2, K.com + 0.3, outC);
      if (ks > 0) {
        ctx.fillStyle = RED; ctx.fillRect(0, 1100, 540 * ks, 470);
        ctx.fillStyle = BLU; ctx.fillRect(540, 1100, 540 * ks, 470);
        ga(ks); txt('A · ODETE', 270, 1320, 64, { w: 900, color: WH }); txt('B · HEITOR', 810, 1320, 64, { w: 900, color: WH }); ga(1);
      }
    }
    // ================= legendas =================
    const HL = new Set(['vinte', 'cento', 'peso', 'queima', 'gordura', 'imita', 'hormonio', 'come', 'intestino', 'glp1', 'cerebro', 'chega', 'satisfeito', 'pancreas', 'insulina', 'problema', 'dois', 'minutos', 'enzima', 'destroi', 'modificada', 'quebrar', 'semana', 'injecao', 'estomago', 'devagar', 'fome', 'menos', 'enjoo', 'recuperar', 'receita', 'retida', 'anvisa', 'apreender', 'registro', 'internet', 'remedio', 'dentro', 'comenta', 'segue']);
    const groups = []; {
      let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 4 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); }
      flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; });
    }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return;
      scr(); const size = 70, font = `900 ${size}px Inter`;
      const a = prog(t, g.t0, g.t0 + 0.1), pop = 0.85 + 0.15 * outBack(prog(t, g.t0, g.t0 + 0.15));
      const text = g.map(w => w.text.toUpperCase()).join(' '), total = tw(text, size, 900), sc = Math.min(1, 980 / total) * pop;
      ctx.save(); ctx.translate(540, 1590); ctx.scale(sc, sc); ctx.globalAlpha = a;
      let x = -total / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      for (const w of g) { const s = w.text.toUpperCase() + ' ', ww = tw(s, size, 900), said = t >= w.start - 0.02, hl = HL.has(w.norm); ctx.font = font; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText(s, x, 0); ctx.fillStyle = said ? (hl ? Y : '#ffffff') : 'rgba(255,255,255,0.6)'; ctx.fillText(s, x, 0); x += ww; }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // ================= composição =================
    const sceneFns = [scene1, scene2, scene3, scene4, scene5];
    const XT = 0.16;
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.save(); sceneFns[i](t); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      let fl = 0; for (let k = 1; k < NS; k++) fl = Math.max(fl, 1 - Math.abs(t - B[k]) / XT);
      scr(); ctx.globalAlpha = 0.22; const f = Math.floor(t * 12); ctx.drawImage(grain, -((f * 37) % 40), -((f * 53) % 40), W + 40, H + 40); ctx.globalAlpha = 1; ctx.drawImage(vig, 0, 0);
      if (fl > 0) { ctx.globalAlpha = clamp(fl) * 0.85; ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      captions(t);
      txt('ficção · personagens inventados', 540, 1840, 26, { w: 600, color: 'rgba(255,255,255,0.45)' });
    }
    for (let k = 1; k < NS; k++) cue(B[k] - 0.15, 'whoosh', { dur: 0.3, gain: 0.6 });
    cues.sort((a, b) => a.t - b.t);
    const scenes = NAMES.map((n, i) => ({ n: i + 1, name: n, t0: +B[i].toFixed(2), t1: +B[i + 1].toFixed(2) }));
    return { draw, duration: END, cues, scenes, width: W, height: H, fps: 30 };
  }
  return { create };
});
