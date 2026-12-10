/*
 * SERVIÇO MILITAR OBRIGATÓRIO — debate A x B, estilo "jornal de dados". Neutro: sem rostos, sem violência.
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
    function header() { spaced('DEBATE · SERVIÇO MILITAR', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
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

    const PUR = '#7a5cd6', GRN = '#1a9e72', AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- desenhos ----------------
    const OLIVE = '#5f6f3a';
    function boina(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      ctx.fillStyle = OLIVE; ctx.beginPath(); ctx.moveTo(-190, 50); ctx.bezierCurveTo(-240, -90, 20, -160, 190, -90); ctx.bezierCurveTo(260, -55, 230, 30, 150, 45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-200, 40, 360, 46, 20); ctx.fill();
      ctx.fillStyle = AMB; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 40; ctx[i ? 'lineTo' : 'moveTo'](-90 + r * Math.cos(a), -25 + r * Math.sin(a)); } ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore(); }
    // fila de bonecos genéricos (com mochila) andando
    function fila(t, y) { for (let i = 0; i < 6; i++) { const x = 190 + i * 140, b = Math.abs(Math.sin(t * 4 + i)) * 12; person(x, y - b, 1.05, i % 2 ? INK : OLIVE); } }
    // ---------------- mapa ----------------
    const G = require('../assets/paises.json'), GEO = G.paises, KX = Math.cos(G.lat_ref * Math.PI / 180);
    for (const i of ['FRA', 'ESP', 'ITA', 'LTU', 'SWE', 'LVA', 'HRV']) if (!GEO.some(p => p.iso === i)) throw new Error('país não achado ' + i);
    function geo(x, y, w, h, fills, flags) {
      const s = 28, lon = 11, lat = 50.5;
      const P = (lo, la) => [x + w / 2 + (lo - lon) * KX * s, y + h / 2 - (la - lat) * s];
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = '#dfe9f5'; ctx.fill(); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-lon * KX, lat);
      for (const p of GEO) { ctx.beginPath(); for (const r of p.poly) { r.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); }
        ctx.fillStyle = fills[p.iso] || '#d8d6cf'; ctx.fill(); ctx.lineWidth = (fills[p.iso] ? 3 : 2) / s; ctx.strokeStyle = fills[p.iso] ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
      for (const f of flags) { const [px, py] = P(f.lon, f.lat); boxed(f.s, px + (f.dx || 0), py + (f.dy || 0), 30, f.k); }
    }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { mil: wt('c1', 'militar'), obr: wt('c1', 'obrigatorio'), aca: wt('c1', 'acabar') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.obr, 'pop'); cue(s1.aca, 'ding'); cue(s1.aca + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('SERVIÇO MILITAR', 540, 330, 104, { w: 900 });
      txt('OBRIGATÓRIO:', 540, 480, 132, { w: 900, color: RA });
      txt('ACABAR?', 540, 660, 190, { w: 900, color: RB });
      boina(540, 920, 1.15); fila(t, 1180);
      boxed('SIM', 270, 1390, 76, K(t, s1.obr), { fill: RA, tc: '#fff' });
      boxed('NÃO', 810, 1390, 76, K(t, s1.aca), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { ano: wt('c2', 'dois'), mi: wt('c2', 'milhao'), ali: wt('c2', 'alistaram'), men: wt('c2', 'menos'), dez: wt('c2', 'dez'), qua: wt('c2', 'quartel') };
    cue(s2.mi, 'tada'); cue(s2.men, 'scratch'); cue(s2.qua, 'stamp');
    function scene2(t) {
      txt('ALISTAMENTO DE 2025', 540, 260, 42, { w: 900, color: MUTE, a: K(t, s2.ano) });
      const k = prog(t, s2.mi - 0.4, s2.mi + 0.7);
      if (k > 0) txt(milhar(1029323 * outC(k)), 540, 390, 150, { w: 900 });
      txt('rapazes alistados no Brasil', 540, 505, 46, { w: 900, a: K(t, s2.ali) });
      const kg = K(t, s2.ali);
      if (kg > 0) { ga(kg); blk(100, 580, 880, 700, '#fff'); ga(1);
        for (let i = 0; i < 100; i++) { const on = i >= 90 && i < 99 && t > s2.men + (i - 90) * 0.08; person(160 + (i % 10) * 84.5, 635 + Math.floor(i / 10) * 66, 0.4, on ? RA : GREY); } }
      boxed('MENOS DE 1 EM CADA 10', 540, 1360, 56, K(t, s2.dez), { fill: LIME });
      txt('entra no quartel', 540, 1460, 48, { w: 900, a: K(t, s2.qua) });
      src('Fontes: Ministério da Defesa (2025) · DW (2024)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { nin: wt('c3', 'ninguem'), pas: wt('c3', 'passaporte'), fra: wt('c3', 'franca'), esp: wt('c3', 'espanha'), ita: wt('c3', 'italia'), sus: wt('c3', 'suspenderam') };
    cue(B[2] + 0.1, 'impact', { gain: 0.5 }); cue(s3.nin, 'pop'); cue(s3.pas, 'stamp'); cue(s3.fra, 'pop'); cue(s3.esp, 'pop'); cue(s3.ita, 'ding');
    function scene3(t) {
      side(2, RA, 'LADO A · ACABAR');
      card(370, 120, K(t, s3.nin), () => txt('✓ ninguém devia ser obrigado', 540, 432, 46, { w: 900 }));
      card(520, 160, K(t, s3.pas), () => { txt('Não se alistou? Sem passaporte', 540, 572, 44, { w: 900 }); txt('até regularizar', 540, 632, 40, { w: 800, color: RA }); });
      txt('SUSPENDERAM A OBRIGAÇÃO', 540, 750, 42, { w: 900, color: RA, a: K(t, s3.fra) });
      const ka = K(t, s3.nin);
      if (ka > 0) geo(100, 800, 880, 660, { FRA: t > s3.fra - 0.1 ? RA : null, ESP: t > s3.esp - 0.1 ? RA : null, ITA: t > s3.ita - 0.1 ? RA : null }, [
        { s: 'FRANÇA 1997', lon: 2.5, lat: 47, k: K(t, s3.fra) }, { s: 'ESPANHA 2001', lon: -3.7, lat: 40, dx: 30, k: K(t, s3.esp) }, { s: 'ITÁLIA 2005', lon: 13, lat: 42.5, dx: 90, k: K(t, s3.ita) }]);
      src('Fontes: Ministério da Defesa (2025) · Mappr (2026)');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { res: wt('c4', 'reservistas'), por: wt('c4', 'porta'), eur: wt('c4', 'europa'), lit: wt('c4', 'lituania'), sue: wt('c4', 'suecia'), let: wt('c4', 'letonia'), cro: wt('c4', 'croacia'), vol: wt('c4', 'voltaram') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.res, 'pop'); cue(s4.por, 'pop'); cue(s4.lit, 'pop'); cue(s4.sue, 'pop'); cue(s4.let, 'pop'); cue(s4.cro, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · MANTER');
      card(370, 120, K(t, s4.res), () => txt('✓ forma reservistas pra emergência', 540, 432, 42, { w: 900 }));
      card(520, 160, K(t, s4.por), () => { txt('✓ abre porta pra muito jovem', 540, 572, 44, { w: 900 }); txt('salário, treino e profissão', 540, 632, 38, { w: 800, color: RB }); });
      txt('VOLTARAM A CONVOCAR', 540, 750, 42, { w: 900, color: RB, a: K(t, s4.eur) });
      const on = at => (t > at - 0.1 ? RB : null);
      if (K(t, s4.res) > 0) geo(100, 800, 880, 660, { LTU: on(s4.lit), SWE: on(s4.sue), LVA: on(s4.let), HRV: on(s4.cro) }, [
        { s: 'LITUÂNIA 2015', lon: 24, lat: 55.2, dx: 70, dy: 35, k: K(t, s4.lit) }, { s: 'SUÉCIA 2017', lon: 15.5, lat: 61, dx: -50, k: K(t, s4.sue) }, { s: 'LETÔNIA 2024', lon: 25, lat: 57, dx: 55, dy: -35, k: K(t, s4.let) }, { s: 'CROÁCIA 2025', lon: 16, lat: 45.3, dy: 25, k: K(t, s4.cro) }]);
      src('Fontes: Mappr (2026) · Euronews (04/2026)');
    }
    // ===== CENA 5: o dado que complica =====
    const s5 = { com: wt('c5', 'complica'), mai: wt('c5', 'maioria'), que: wt('c5', 'queria'), obr: wt('c5', 'obrigacao'), ser: wt('c5', 'servir'), mas: wt('c5', 'mas'), mi: wt('c5', 'milhao'), ali: wt('c5', 'alistar') };
    cue(s5.com, 'scratch'); cue(s5.que, 'tada'); cue(s5.ser, 'pop'); cue(s5.mi, 'stamp');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE COMPLICA OS DOIS', INK);
      const k = K(t, s5.mai);
      if (k < 1 && t > B[4] + 0.1) { ga(sm(t, B[4] + 0.1, B[4] + 0.5) * (1 - k)); boina(540, 680, 1.4); txt('QUEM SERVE QUERIA SERVIR?', 540, 920, 52, { w: 900 }); ga(1); }
      if (k > 0) { ga(k); blk(100, 380, 880, 500, '#fff'); txt('QUEM ENTRA NO QUARTEL', 540, 435, 36, { w: 900, color: MUTE }); ga(1);
        for (let i = 0; i < 10; i++) { const x = 220 + (i % 5) * 160, y = 530 + Math.floor(i / 5) * 140; person(x, y, 0.85, i < 9 && t > s5.mai + i * 0.07 ? OLIVE : GREY); }
        txt('a grande maioria já queria', 540, 815, 46, { w: 900, a: K(t, s5.que) }); }
      card(940, 200, K(t, s5.obr), () => { txt('OBRIGA A SERVIR?', 540, 995, 36, { w: 900, color: MUTE }); txt('QUASE NINGUÉM', 540, 1075, 80, { w: 900, color: RA, a: K(t, s5.ser) }); });
      card(1190, 250, K(t, s5.mas), () => { txt('OBRIGA A SE ALISTAR?', 540, 1245, 36, { w: 900, color: MUTE }); txt('1 MILHÃO', 540, 1340, 100, { w: 900, color: RB, a: K(t, s5.mi) }); txt('por ano', 540, 1408, 34, { w: 800, a: K(t, s5.mi) }); });
      src('Fontes: Rev. do Ministério Público Militar (2024) · Senado (2023)');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('ACABAR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('MANTER', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 160); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('APOSENTADORIA AOS 65', 540, 1115, 56, { w: 900, color: '#fff' }); ga(1); }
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
