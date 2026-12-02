/*
 * FACULDADE — debate A x B, estilo "jornal de dados" em papel quadriculado, 9:16.
 * Dados: IBGE, OCDE. Neutro: sem fotos nem rostos.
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
    function header() { spaced('DEBATE · FACULDADE', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }

    const brl = v => 'R$ ' + milhar(v);
    const person = (x, y, s, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -34, 28, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(-38, 6, 76, 82, 26); ctx.fill(); ctx.restore(); };
    function hbar(label, y, frac, k, col, valTxt, labelSize = 38) {
      txt(label, 540, y - 50, labelSize, { w: 900, a: clamp(k * 3) });
      ctx.fillStyle = INK; ctx.fillRect(108, y + 8, 880, 80); ctx.fillStyle = '#fff'; ctx.fillRect(100, y, 880, 80);
      ctx.fillStyle = col; ctx.fillRect(100, y, 880 * frac * outC(k), 80); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, y, 880, 80);
      if (valTxt && k > 0.5) txt(valTxt, 100 + 880 * frac * outC(k) + (frac > 0.5 ? -20 : 20), y + 42, 44, { w: 900, color: (frac > 0.5 && col !== GREY) ? '#fff' : INK, align: frac > 0.5 ? 'right' : 'left' });
    }
    const persons = (n, filled, cx, y, gap, s, col) => { const x0 = cx - gap * (n - 1) / 2; for (let i = 0; i < n; i++) person(x0 + i * gap, y, s, i < filled ? col : GREY); };
    // ===== CENA 1: gancho =====
    const s1 = { cen: wt('c1', 'cento'), mai: wt('c1', 'mais'), ent: wt('c1', 'entao'), fac: wt('c1', 'faculdade'), pen: wt('c1', 'pena') };
    cue(0, 'music', { part: 'intro' }); cue(s1.cen, 'impact', { gain: 0.6 }); cue(s1.mai, 'pop'); cue(s1.fac, 'scratch'); cue(s1.pen, 'ding'); cue(s1.pen + 0.3, 'tada'); cue(s1.pen + 0.3, 'music', { part: 'groove' });
    function scene1(t) {
      const k = sm(t, s1.cen - 0.25, s1.cen + 0.1, outBack);
      txt('+163%', 540, 400, 250, { w: 900, color: INK, scale: k });
      txt('É QUANTO GANHA A MAIS QUEM TEM DIPLOMA', 540, 550, 34, { w: 800, a: prog(t, s1.mai - 0.1, s1.mai + 0.25) });
      persons(2, 1, 540, 760, 260, 1.8, INK);
      const fk = sm(t, s1.fac - 0.2, s1.fac + 0.25, outBack);
      if (fk > 0) { blk(140, 940, 800, 170, '#fff'); txt('A FACULDADE', 540, 1025, 80, { w: 900, scale: fk }); }
      boxed('AINDA VALE A PENA?', 540, 1280, 70, prog(t, s1.pen - 0.15, s1.pen + 0.2), { fill: LIME });
      txt('diploma x ensino médio completo, 2025', 540, 1440, 36, { w: 700, color: MUTE, a: prog(t, s1.mai, s1.mai + 0.3) });
      src('Fonte: IBGE, PNAD Contínua (divulgada em 08/05/2026)');
    }
    // ===== CENA 2: o fato =====
    const s2 = { ibg: wt('c2', 'ibge'), seis: wt('c2', 'seis'), par: wt('c2', 'parou'), dois: wt('c2', 'dois', 1) };
    cue(s2.ibg, 'pop'); cue(s2.seis, 'ding'); cue(s2.par, 'pop'); cue(s2.dois, 'ding');
    function scene2(t) {
      spaced('O QUE O IBGE MEDIU', 540, 250, 34, { w: 700, sp: 8 });
      txt('2025', 540, 360, 110, { w: 900, scale: sm(t, s2.ibg - 0.2, s2.ibg + 0.25, outBack) });
      txt('RENDA MÉDIA POR MÊS', 540, 470, 30, { w: 800, color: MUTE, a: prog(t, s2.ibg, s2.ibg + 0.3) });
      hbar('COM DIPLOMA (SUPERIOR COMPLETO)', 600, 1, prog(t, s2.seis - 0.1, s2.seis + 0.9), RB, 'R$ 6.947', 34);
      hbar('ENSINO MÉDIO COMPLETO', 800, 2640 / 6947, prog(t, s2.par + 0.1, s2.par + 0.9), GREY, 'R$ 2.640', 34);
      const k = sm(t, s2.dois, s2.dois + 0.35, outBack);
      if (k > 0) { txt('2,6 x', 540, 1130, 200, { w: 900, scale: k }); txt('mais renda para quem se formou', 540, 1250, 34, { w: 800, a: clamp(k) }); }
      src('Fonte: IBGE, PNAD Contínua · rendimento de todos os trabalhos, 2025');
    }
    // ===== CENA 3: LADO A (vale) =====
    const s3 = { vale: wt('c3', 'vale'), ocd: wt('c3', 'ocde'), cen: wt('c3', 'cento'), cin: wt('c3', 'cinquenta') };
    cue(s3.vale, 'impact', { gain: 0.5 }); cue(s3.ocd, 'pop'); cue(s3.cen, 'pop'); cue(s3.cin, 'tada');
    function scene3(t) {
      blk(60, 230, 960, 120, RA, sm(t, B[2] + 0.05, B[2] + 0.4)); txt('LADO A · VALE A PENA', 540, 290, 50, { w: 900, color: '#fff', a: sm(t, B[2] + 0.2, B[2] + 0.5) });
      txt('QUANTO O DIPLOMA RENDE A MAIS (25 A 64 ANOS)', 540, 410, 28, { w: 800, color: MUTE, a: prog(t, s3.ocd - 0.2, s3.ocd + 0.2) });
      hbar('BRASIL', 520, 1, prog(t, s3.cen - 0.1, s3.cen + 0.9), RA, '+148%', 34);
      hbar('MÉDIA DA OCDE (PAÍSES RICOS)', 700, 54 / 148, prog(t, s3.cin - 0.1, s3.cin + 0.9), GREY, '+54%', 34);
      const k = sm(t, s3.cin + 0.6, s3.cin + 0.95, outBack);
      if (k > 0) { txt('QUASE 3 x', 540, 1020, 150, { w: 900, color: RA, scale: k }); txt('o prêmio do diploma dos países ricos', 540, 1130, 34, { w: 800, a: clamp(k) }); }
      src('Fonte: OCDE, Education at a Glance 2025 (via Agência Brasil, 09/09/2025)');
    }
    // ===== CENA 4: LADO B (não vale) =====
    const s4 = { nao: wt('c4', 'nao'), tre: wt('c4', 'treze'), um: wt('c4', 'um'), qua: wt('c4', 'quatro'), lar: wt('c4', 'larga') };
    cue(s4.nao, 'impact', { gain: 0.5 }); cue(s4.tre, 'pop'); cue(s4.qua, 'pop'); cue(s4.lar, 'tada');
    function scene4(t) {
      blk(60, 230, 960, 120, RB, sm(t, B[3] + 0.05, B[3] + 0.4)); txt('LADO B · NÃO VALE', 540, 290, 50, { w: 900, color: '#fff', a: sm(t, B[3] + 0.2, B[3] + 0.5) });
      const k = sm(t, s4.tre - 0.2, s4.tre + 0.25, outBack);
      if (k > 0) { txt('-13,4%', 540, 500, 190, { w: 900, color: RB, scale: k }); txt('renda de quem tem diploma vs recorde de 2014', 540, 625, 32, { w: 800, a: clamp(k) }); txt('R$ 8.023 em 2014 → R$ 6.947 em 2025 · IBGE', 540, 672, 26, { w: 600, color: MUTE, a: clamp(k) }); }
      const q = sm(t, s4.qua - 0.2, s4.qua + 0.25, outBack);
      if (q > 0) { txt('1 EM 4', 540, 930, 190, { w: 900, color: RB, scale: q }); txt('abandona o curso no 1º ano', 540, 1055, 34, { w: 800, a: clamp(q) }); txt('OCDE 2025 · média dos países ricos: 13%', 540, 1100, 26, { w: 600, color: MUTE, a: clamp(q) }); persons(4, 1, 540, 1230, 150, 1.0, RB); }
      src('Fonte: IBGE (08/05/2026) · OCDE, Education at a Glance 2025');
    }
    // ===== CENA 5: o dado que incomoda os dois =====
    const s5 = { inc: wt('c5', 'incomoda'), duas: wt('c5', 'duas'), enc: wt('c5', 'encolheu'), cen: wt('c5', 'cento') };
    cue(s5.inc, 'scratch'); cue(s5.duas, 'pop'); cue(s5.enc, 'lock'); cue(s5.cen, 'ding');
    function scene5(t) {
      blk(60, 230, 960, 120, LIME, sm(t, B[4] + 0.05, B[4] + 0.4)); txt('O DADO QUE INCOMODA OS DOIS', 540, 290, 46, { w: 900, a: sm(t, B[4] + 0.2, B[4] + 0.5) });
      txt('QUANTO O DIPLOMA RENDE A MAIS NO BRASIL', 540, 420, 28, { w: 800, color: MUTE, a: prog(t, s5.inc, s5.inc + 0.3) });
      const k = sm(t, s5.duas - 0.2, s5.duas + 0.25, outBack);
      hbar('2014', 560, 1, prog(t, s5.cen - 0.1, s5.cen + 0.8), INK, '+189,8%', 34);
      hbar('2025', 740, 163.1 / 189.8, prog(t, s5.enc, s5.enc + 0.8), RB, '+163,1%', 34);
      if (k > 0) { txt('MAIS DE 2,5 x', 540, 1000, 120, { w: 900, scale: k }); txt('o diploma ainda paga bem...', 540, 1100, 34, { w: 800, a: clamp(k) }); }
      const e = sm(t, s5.enc, s5.enc + 0.3, outBack);
      if (e > 0) { ctx.save(); ctx.translate(540, 1300); ctx.scale(e, e); blk(-440, -90, 880, 180, '#fff'); txt('...MAS O BÔNUS ESTÁ ENCOLHENDO', 0, -25, 42, { w: 900 }); txt('quem defende A e quem defende B têm razão', 0, 40, 30, { w: 700, color: MUTE }); ctx.restore(); }
      src('Fonte: IBGE, PNAD Contínua (08/05/2026) · via Folhapress');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('VALE', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO VALE', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 190); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('ALUGAR OU COMPRAR', 540, 1115, 52, { w: 900, color: '#fff' }); txt('CASA?', 540, 1170, 40, { w: 800, color: '#fff' }); ga(1); }
      const bk = sm(t, s6.seg - 0.3, s6.seg + 0.1, outBack), press = t > s6.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1370); const pr = bk * (1 - 0.06 * pulse(t, s6.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1490, 40, { w: 800, color: MUTE, a: bk }); }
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
      paper(t); header(); ctx.save(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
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
