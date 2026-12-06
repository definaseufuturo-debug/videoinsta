/*
 * HOME OFFICE x PRESENCIAL — debate A x B, estilo "jornal de dados" em papel quadriculado, 9:16.
 * Dados: MME, ONS, Datafolha, AASM. Neutro: sem fotos nem rostos.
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
  const pulse = (t, t0, rise = 0.08, decay = 0.5) => (t < t0 ? 0 : t < t0 + rise ? (t - t0) / rise : Math.exp(-(t - t0 - rise) / decay));
  const normWord = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const milhar = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pct = v => v.toFixed(1).replace('.', ',') + '%';

  function create(TL, env) {
    const GEO = env.geo || require('../assets/br.json');
    let ctx = null;
    const clip = id => TL.clips.find(c => c.id === id);
    function wt(cid, w, occ = 0) { const n = normWord(w); let k = 0; for (const x of TL.words) if (x.clip === cid && x.norm.startsWith(n)) { if (k === occ) return x.start; k++; } throw new Error('palavra não encontrada: ' + cid + ':' + w); }
    const END = TL.duration, NS = 6;
    const B = [0]; for (let k = 2; k <= NS; k++) B.push(clip('c' + k).start - 0.35); B.push(END);
    const NAMES = ['Gancho', 'O fato', 'Lado A', 'Lado B', 'Dado que incomoda', 'CTA'];
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +Math.max(0, t).toFixed(3), type }, o));
    const PAPER = '#f2f1ec', GRIDC = 'rgba(0,0,0,0.06)', INK = '#111111', GREY = '#d8d6cf', MUTE = '#6b6860';
    const RA = '#e5342b', RB = '#1f5fd6', LIME = '#c8f53a';
    // ---------------- primitivas ----------------
    const ga = a => { ctx.globalAlpha = clamp(a); };
    const scr = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
    function txt(s, x, y, size, o = {}) {
      if (o.scale !== undefined && o.scale <= 0.001) return;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale);
      ctx.font = `${o.w || 800} ${size}px Inter`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha *= o.a ?? 1;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || PAPER; ctx.strokeText(s, 0, 0); }
      ctx.fillStyle = o.color || INK; ctx.fillText(s, 0, 0); ctx.restore();
    }
    const tw = (s, size, w = 800) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    function spaced(s, x, y, size, o = {}) { // texto espaçado (estilo jornal)
      const sp = o.sp ?? size * 0.35, w = o.w || 600; let tot = 0; const ws = [...s].map(c => { const v = tw(c, size, w); tot += v + sp; return v; }); tot -= sp;
      let cx = o.align === 'left' ? x : x - tot / 2; ga((o.a ?? 1));
      [...s].forEach((c, i) => { txt(c, cx + ws[i] / 2, y, size, { w, color: o.color || INK }); cx += ws[i] + sp; }); ga(1);
      return tot;
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    function boxed(s, x, y, size, k, o = {}) { // caixa branca com borda preta e sombra sólida
      if (k <= 0) return; const w = tw(s, size, 900) + size * 0.9, h = size * 1.55, sc = outBack(k);
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ga(clamp(k * 3));
      ctx.fillStyle = INK; ctx.fillRect(-w / 2 + 8, -h / 2 + 8, w, h); ctx.fillStyle = o.fill || '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
      txt(s, 0, 3, size, { w: 900, color: o.tc || INK }); ctx.restore(); ga(1);
    }
    function tag(s, x, y, size, col, k) { // etiqueta colorida (nome do candidato)
      if (k <= 0) return; const w = tw(s, size, 900) + size * 0.8, h = size * 1.45, sc = outBack(k);
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ga(clamp(k * 3));
      ctx.fillStyle = INK; ctx.fillRect(-w / 2 + 6, -h / 2 + 6, w, h); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
      txt(s, 0, 3, size, { w: 900, color: '#fff' }); ctx.restore(); ga(1);
    }
    function stamp(s, x, y, k, o = {}) {
      if (k <= 0) return; const sc = lerp(2.2, 1, outC(k)), size = o.size || 90, w = tw(s, size, 900) + 60, h = size * 1.4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.08); ctx.scale(sc, sc); ga(clamp(k * 3));
      ctx.fillStyle = 'rgba(242,241,236,0.92)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 9; ctx.strokeStyle = o.col || INK; ctx.strokeRect(-w / 2, -h / 2, w, h);
      txt(s, 0, 4, size, { w: 900, color: o.col || INK }); ctx.restore(); ga(1);
    }
    function paper(t) {
      scr(); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 2; ctx.strokeStyle = GRIDC;
      for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    function header() { spaced('DEBATE · HOME OFFICE x PRESENCIAL', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const person = (x, y, s, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -34, 28, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(-38, 6, 76, 82, 26); ctx.fill(); ctx.restore(); };
    function hbar(label, y, frac, k, col, valTxt, labelSize = 38) {
      txt(label, 540, y - 40, labelSize, { w: 900, a: clamp(k * 3) });
      ctx.fillStyle = INK; ctx.fillRect(108, y + 8, 880, 80); ctx.fillStyle = '#fff'; ctx.fillRect(100, y, 880, 80);
      ctx.fillStyle = col; ctx.fillRect(100, y, 880 * frac * outC(k), 80); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, y, 880, 80);
      if (valTxt && k > 0.5) txt(valTxt, 100 + 880 * frac * outC(k) + (frac > 0.5 ? -20 : 20), y + 42, 44, { w: 900, color: frac > 0.5 ? '#fff' : INK, align: frac > 0.5 ? 'right' : 'left' });
    }
    // relógio de parede genérico; h em horas decimais
    function clock(x, y, r, h) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(10, 10, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = r * 0.07; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.lineWidth = i % 3 ? 5 : 11; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.76, -Math.cos(a) * r * 0.76); ctx.lineTo(Math.sin(a) * r * 0.87, -Math.cos(a) * r * 0.87); ctx.stroke(); }
      const hand = (a, len, w, col) => { ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * len, -Math.cos(a) * len); ctx.stroke(); };
      hand((h % 12) / 12 * TAU, r * 0.46, r * 0.085, INK); hand((h % 1) * TAU, r * 0.7, r * 0.05, RA); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, TAU); ctx.fill(); ctx.restore(); }
    function sun(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.35); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65); ctx.stroke(); } ctx.fillStyle = '#ffb21f'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
    function moon(x, y, r) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0.22 * Math.PI, 1.73 * Math.PI, false); ctx.quadraticCurveTo(-r * 0.35, -r * 0.05, Math.cos(0.22 * Math.PI) * r, Math.sin(0.22 * Math.PI) * r); ctx.closePath(); ctx.fillStyle = RB; ctx.fill(); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    const DST = new Set(['RS', 'SC', 'PR', 'SP', 'RJ', 'ES', 'MG', 'GO', 'MT', 'MS', 'DF']);
    function brasil(k, hi, cx, cy, s) { if (k <= 0) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of GEO) for (const r of e.p) for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const sc = s / Math.max(x1 - x0, y1 - y0); ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); ga(clamp(k));
      for (const e of GEO) { ctx.beginPath(); for (const r of e.p) { r.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } const on = DST.has(e.uf) && hi > 0; ctx.fillStyle = GREY; ctx.fill(); if (on) { ga(clamp(k) * clamp(hi)); ctx.fillStyle = '#ffb21f'; ctx.fill(); ga(clamp(k)); } ctx.lineWidth = (on ? 3 : 2) / sc; ctx.strokeStyle = on ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ga(1); }
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { hom: wt('c1', 'home'), off: wt('c1', 'office'), ou: wt('c1', 'ou'), pre: wt('c1', 'presencial'), pro: wt('c1', 'produz'), mai: wt('c1', 'mais') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.hom, 'pop'); cue(s1.pre, 'pop'); cue(s1.pro, 'tick', { dur: 0.5 }); cue(s1.mai, 'ding'); cue(s1.mai + 0.45, 'music', { part: 'groove' });
    function house(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK;
      ctx.fillStyle = col; ctx.fillRect(-110, -60, 220, 160); ctx.strokeRect(-110, -60, 220, 160); ctx.beginPath(); ctx.moveTo(-140, -60); ctx.lineTo(0, -170); ctx.lineTo(140, -60); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-25, 20, 50, 80); ctx.strokeRect(-25, 20, 50, 80); ctx.fillRect(-85, -30, 40, 40); ctx.strokeRect(-85, -30, 40, 40); ctx.restore(); }
    function office(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.fillStyle = col; ctx.fillRect(-90, -190, 180, 290); ctx.strokeRect(-90, -190, 180, 290);
      ctx.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { ctx.fillRect(-65 + c * 48, -165 + r * 46, 30, 28); ctx.strokeRect(-65 + c * 48, -165 + r * 46, 30, 28); } ctx.restore(); }
    function scene1(t) {
      txt('HOME', 540, 300, 190, { w: 900, color: RA, scale: sm(t, s1.hom - 0.1, s1.hom + 0.2, outBack) });
      txt('OFFICE', 540, 470, 190, { w: 900, color: RA, scale: sm(t, s1.off - 0.1, s1.off + 0.2, outBack) });
      txt('OU', 540, 610, 70, { w: 900, color: MUTE, a: prog(t, s1.ou - 0.05, s1.ou + 0.1) });
      txt('PRESENCIAL?', 540, 740, 150, { w: 900, color: RB, scale: sm(t, s1.pre - 0.1, s1.pre + 0.25, outBack) });
      const k = outBack(prog(t, s1.hom, s1.hom + 0.4)), k2 = outBack(prog(t, s1.pre, s1.pre + 0.4));
      if (k > 0) house(250, 1110, 1.15 * k, RA); if (k2 > 0) office(820, 1100, 1.15 * k2, RB);
      txt('x', 540, 1100, 90, { w: 900, color: MUTE, a: clamp(k2 * 2) });
      boxed('QUEM PRODUZ MAIS?', 540, 1430, 70, prog(t, s1.pro - 0.15, s1.pro + 0.15), { fill: LIME });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { ses: wt('c2', 'sessenta'), esc: wt('c2', 'escritorio'), set: wt('c2', 'setenta'), imp: wt('c2', 'imposicao') };
    cue(s2.ses, 'pop'); cue(s2.esc, 'pop'); cue(s2.set, 'tada'); cue(s2.imp, 'stamp');
    function scene2(t) {
      spaced('BRASIL · 2026', 540, 250, 44, { w: 700, sp: 10 });
      const a = sm(t, s2.ses - 0.2, s2.ses + 0.3, outBack);
      txt('60%', 540, 420, 220, { w: 900, color: RB, scale: a }); txt('trabalham no escritório', 540, 560, 50, { w: 800, a: clamp(a) });
      for (let i = 0; i < 10; i++) { const kk = prog(t, s2.ses + 0.1 + i * 0.07, s2.ses + 0.35 + i * 0.07), on = i < 6; const x = 140 + i * 88, y = 760; if (kk > 0) { ga(kk); person(x + 30, y, 1.05, on ? RB : GREY); ga(1); } }
      const f = prog(t, s2.set - 0.15, s2.set + 0.3);
      if (f > 0) { txt('79%', 540, 1030, 190, { w: 900, color: RA, scale: outBack(f) }); txt('DESSES 60% foram obrigados pela empresa', 540, 1150, 40, { w: 800, a: f }); }
      stamp('IMPOSIÇÃO', 540, 1330, prog(t, s2.imp - 0.05, s2.imp + 0.3), { col: RA, size: 100, rot: -0.05 });
      src('Fonte: WeWork/Offerwise, 2.500 profissionais urbanos (2026) · InfoMoney');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { hom: wt('c3', 'home'), qua: wt('c3', 'quarenta'), mai: wt('c3', 'mais'), onz: wt('c3', 'onze'), men: wt('c3', 'menos'), mil: wt('c3', 'mil'), hib: wt('c3', 'hibrido'), dem: wt('c3', 'demissoes'), ter: wt('c3', 'terco') };
    cue(s3.hom, 'impact', { gain: 0.5 }); cue(s3.qua, 'pop'); cue(s3.onz, 'minus'); cue(s3.mil, 'coin'); cue(s3.hib, 'pop'); cue(s3.ter, 'ding');
    function scene3(t) {
      side(2, RA, 'LADO A · HOME OFFICE');
      txt('O QUE OS PROFISSIONAIS DIZEM (Michael Page, 2025)', 540, 395, 30, { w: 800, color: MUTE, a: prog(t, s3.qua - 0.3, s3.qua) });
      hbar('rendem MAIS em casa', 500, 0.486 / 0.6, prog(t, s3.qua - 0.1, s3.qua + 0.7), RA, '48,6%');
      hbar('rendem MENOS em casa', 680, 0.108 / 0.6, prog(t, s3.onz - 0.1, s3.onz + 0.6), '#a9a69c', '10,8%');
      const k = prog(t, s3.mil - 0.2, s3.mil + 0.2);
      if (k > 0) { ctx.save(); ctx.translate(540, 1130); ctx.scale(outBack(k), outBack(k)); blk(-460, -150, 920, 300, '#fff'); txt('EXPERIMENTO · 1.600+ FUNCIONÁRIOS', 0, -100, 34, { w: 900, color: MUTE }); txt('HÍBRIDO:', 0, -35, 54, { w: 900, color: RA, a: prog(t, s3.hib - 0.1, s3.hib + 0.2) }); txt('produtividade igual', 0, 25, 46, { w: 800, a: prog(t, s3.hib - 0.1, s3.hib + 0.2) }); txt('demissões -33%', 0, 95, 62, { w: 900, color: RA, a: prog(t, s3.dem - 0.1, s3.dem + 0.2) }); ctx.restore(); }
      src('Fontes: Michael Page/Forbes (2025) · Bloom, Nature (2024), Trip.com');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { pre: wt('c4', 'presencial'), cin: wt('c4', 'cinquenta', 0), int: wt('c4', 'integracao'), qua: wt('c4', 'quarenta'), rel: wt('c4', 'relacionamento') };
    cue(s4.pre, 'impact', { gain: 0.5 }); cue(s4.cin, 'pop'); cue(s4.qua, 'pop'); cue(s4.rel, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · PRESENCIAL');
      txt('POR QUE VALORIZAM O ESCRITÓRIO', 540, 395, 34, { w: 900, color: MUTE, a: prog(t, s4.cin - 0.3, s4.cin) });
      hbar('integração da equipe', 600, 0.55 / 0.6, prog(t, s4.cin - 0.1, s4.cin + 0.7), RB, '55%');
      hbar('relacionamento', 800, 0.49 / 0.6, prog(t, s4.qua - 0.1, s4.qua + 0.7), RB, '49%');
      txt('(WeWork, 2026: entre quem valoriza o escritório)', 540, 930, 26, { w: 700, color: MUTE, a: prog(t, s4.qua, s4.qua + 0.3) });
      src('Fonte: WeWork/Offerwise (2026) · InfoMoney');
    }
    // ===== CENA 5: o dado que incomoda =====
    const s5 = { inc: wt('c5', 'incomoda'), hib: wt('c5', 'hibrido'), oit: wt('c5', 'oito'), vin: wt('c5', 'vinte'), rem: wt('c5', 'remoto') };
    cue(s5.inc, 'scratch'); cue(s5.hib, 'ding'); cue(s5.oit, 'minus'); cue(s5.vin, 'pop'); cue(s5.vin + 0.8, 'lock');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      txt('MODELO IDEAL, SEGUNDO OS PROFISSIONAIS', 540, 395, 34, { w: 900, color: MUTE, a: prog(t, s5.inc, s5.inc + 0.4) });
      hbar('HÍBRIDO: 2 dias em casa', 520, 0.27 / 0.3, prog(t, s5.hib - 0.1, s5.hib + 0.7), '#7a5cd6', '27%');
      hbar('100% remoto', 700, 0.243 / 0.3, prog(t, s5.vin - 0.1, s5.vin + 0.7), RA, '24,3%');
      hbar('3 dias fora do escritório', 880, 0.216 / 0.3, prog(t, s5.vin + 0.5, s5.vin + 1.2), '#7a5cd6', '21,6%');
      hbar('presencial todo dia', 1060, 0.081 / 0.3, prog(t, s5.oit - 0.1, s5.oit + 0.7), RB, '8,1%');
      stamp('MEIO-TERMO VENCE', 540, 1330, prog(t, s5.vin + 1.0, s5.vin + 1.4), { size: 72, rot: -0.04 });
      src('Fonte: Michael Page, ~6,8 mil profissionais no Brasil (2025) · Forbes');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('HOME OFFICE', 0, 70, 40, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('PRESENCIAL', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 160); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('CARRO ELÉTRICO CHINÊS', 540, 1115, 52, { w: 900, color: '#fff' });  ga(1); }
      const bk = sm(t, s6.seg - 0.3, s6.seg + 0.1, outBack), press = t > s6.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1330); const pr = bk * (1 - 0.06 * pulse(t, s6.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1460, 40, { w: 800, color: MUTE, a: bk }); }
    }

    // ================= legendas (caixa branca, palavra falada em verde-limão) =================
    const groups = []; {
      let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 20)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); }
      flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; });
    }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return;
      scr(); const size = 62, pad = 26;
      const words = g.map(w => w.text.replace(/[.,!?:]$/, '')), ws = words.map(s => tw(s, size, 900)), sp = 18, total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
      const pop = 0.9 + 0.1 * outBack(prog(t, g.t0, g.t0 + 0.15)), bw = total + pad * 2, bh = size * 1.6;
      ctx.save(); ctx.translate(540, 1600); ctx.scale(pop, pop);
      ctx.fillStyle = INK; ctx.fillRect(-bw / 2 + 8, -bh / 2 + 8, bw, bh); ctx.fillStyle = '#fff'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      let x = -total / 2;
      g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < (w.end + 0.02); if (cur) { ctx.fillStyle = LIME; ctx.fillRect(x - 8, -size * 0.62, ws[i] + 16, size * 1.24); } txt(words[i], x + ws[i] / 2, 3, size, { w: 900 }); x += ws[i] + sp; });
      ctx.restore();
    }


    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6];
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.t = t; paper(t); header(); ctx.save(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
      captions(t);
      ctx.fillStyle = '#fff'; ctx.fillRect(40, 1730, 330, 50); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(40, 1730, 330, 50); spaced('VOZ GERADA POR IA', 205, 1757, 22, { w: 600, sp: 6 });
      txt('conteúdo informativo · debate de ideias', 1040, 1757, 22, { w: 600, color: MUTE, align: 'right' });
    }
    for (let k = 1; k < NS; k++) cue(B[k] - 0.15, 'whoosh', { dur: 0.3, gain: 0.5 });
    cues.sort((a, b) => a.t - b.t);
    const scenes = NAMES.map((n, i) => ({ n: i + 1, name: n, t0: +B[i].toFixed(2), t1: +B[i + 1].toFixed(2) }));
    return { draw, duration: END, cues, scenes, width: W, height: H, fps: 30 };
  }
  return { create };
});
