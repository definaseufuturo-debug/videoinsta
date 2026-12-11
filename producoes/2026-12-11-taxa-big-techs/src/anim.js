/*
 * TAXA DAS BIG TECHS — debate A x B, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    function header() { spaced('DEBATE · TAXA DAS BIG TECHS', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- desenhos (genéricos) ----------------
    function celular(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; ctx.strokeStyle = INK;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-130, -230, 260, 460, 40); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-112, -200, 224, 400, 18); ctx.fill();
      const cols = [RA, RB, AMB, '#1a9e72'];
      for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.roundRect(-90, -175 + i * 92, 180, 74, 14); ctx.fill(); }
      txt('ANÚNCIO', 0, -138, 34, { w: 900, color: '#fff' }); txt('ENTREGA', 0, -46, 34, { w: 900, color: '#fff' }); txt('LOJA', 0, 46, 34, { w: 900 }); txt('BUSCA', 0, 138, 34, { w: 900, color: '#fff' });
      ctx.restore(); }
    function moeda(x, y, r, s = 'R$') { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = AMB; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); txt(s, x, y + 3, r * 0.85, { w: 900 }); }
    // ---------------- mapa ----------------
    const G = require('../assets/paises.json'), GEO = G.paises, KX = Math.cos(G.lat_ref * Math.PI / 180);
    for (const i of ['FRA', 'ESP', 'ITA', 'GBR']) if (!GEO.some(p => p.iso === i)) throw new Error('país não achado ' + i);
    function geo(x, y, w, h, fills, flags) {
      const s = 29, lon = 4, lat = 48.2;
      const P = (lo, la) => [x + w / 2 + (lo - lon) * KX * s, y + h / 2 - (la - lat) * s];
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = '#dfe9f5'; ctx.fill(); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-lon * KX, lat);
      for (const p of GEO) { ctx.beginPath(); for (const r of p.poly) { r.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); }
        ctx.fillStyle = fills[p.iso] || '#d8d6cf'; ctx.fill(); ctx.lineWidth = (fills[p.iso] ? 3 : 2) / s; ctx.strokeStyle = fills[p.iso] ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
      for (const f of flags) { const [px, py] = P(f.lon, f.lat); boxed(f.s, px + (f.dx || 0), py + (f.dy || 0), 30, f.k); }
    }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { gig: wt('c1', 'gigantes'), pag: wt('c1', 'paga'), emp: wt('c1', 'empresa'), voc: wt('c1', 'voce') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.emp, 'pop'); cue(s1.voc, 'ding'); cue(s1.voc + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('TAXAR AS BIG TECHS:', 540, 320, 86, { w: 900 });
      txt('QUEM PAGA', 540, 480, 150, { w: 900, color: RA });
      txt('É VOCÊ?', 540, 660, 180, { w: 900, color: RB });
      celular(540, 1040, 1.1, t);
      for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1; moeda(i % 2 ? 840 - i * 8 : 240 + i * 8, 1240 - k * 400, 46); }
      boxed('A EMPRESA', 290, 1390, 56, K(t, s1.emp), { fill: RA, tc: '#fff' });
      boxed('VOCÊ', 800, 1390, 56, K(t, s1.voc), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { dia: wt('c2', 'dia'), con: wt('c2', 'congresso'), cin: wt('c2', 'cinco'), fat: wt('c2', 'faturam'), bra: wt('c2', 'brasil') };
    cue(s2.cin, 'tada'); cue(s2.con, 'stamp'); cue(s2.fat, 'pop'); cue(s2.bra, 'pop');
    function scene2(t) {
      txt('10 DE DEZEMBRO DE 2026', 540, 270, 48, { w: 900, color: MUTE, a: K(t, s2.dia) });
      stamp('APROVADO NO CONGRESSO', 540, 400, prog(t, s2.con - 0.1, s2.con + 0.2), { size: 54, col: INK, rot: -0.03 });
      const k = prog(t, s2.cin - 0.15, s2.cin + 0.3);
      if (k > 0) txt('5%', 540, 650, 300, { w: 900, color: RA, scale: outBack(k) });
      txt('sobre o faturamento com', 540, 840, 48, { w: 900, a: K(t, s2.fat) });
      txt('serviços digitais no Brasil', 540, 905, 48, { w: 900, a: K(t, s2.fat) });
      card(990, 250, K(t, s2.fat), () => { txt('SÓ PAGA QUEM FATURA', 540, 1040, 34, { w: 900, color: MUTE }); txt('€ 750 milhões no mundo', 540, 1112, 50, { w: 900 }); txt('e R$ 100 milhões no Brasil', 540, 1182, 50, { w: 900 }); });
      card(1280, 170, K(t, s2.bra), () => { txt('Previsto para abril de 2027', 540, 1330, 42, { w: 900 }); txt('desconto de até 75% pra quem emprega muito aqui', 540, 1398, 32, { w: 800, color: MUTE }); });
      src('Fontes: Senado, Exame e CNN Brasil (12/2026)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { gru: wt('c3', 'grupos'), pou: wt('c3', 'pouco'), eur: wt('c3', 'europa'), fra: wt('c3', 'franca'), ita: wt('c3', 'italia'), esp: wt('c3', 'espanha'), rei: wt('c3', 'reino'), par: wt('c3', 'parecidas') };
    cue(B[2] + 0.1, 'impact', { gain: 0.5 }); cue(s3.gru, 'pop'); cue(s3.pou, 'stamp'); cue(s3.fra, 'pop'); cue(s3.ita, 'pop'); cue(s3.esp, 'pop'); cue(s3.rei, 'ding');
    function scene3(t) {
      side(2, RA, 'LADO A · TAXAR');
      card(370, 120, K(t, s3.gru), () => txt('✓ só atinge grupos gigantes', 540, 432, 46, { w: 900 }));
      card(520, 160, K(t, s3.pou), () => { txt('✓ pagam pouco imposto aqui,', 540, 572, 44, { w: 900 }); txt('dizem os defensores', 540, 632, 40, { w: 800, color: RA }); });
      txt('JÁ COBRAM TAXA PARECIDA', 540, 750, 42, { w: 900, color: RA, a: K(t, s3.eur) });
      const on = at => (t > at - 0.1 ? RA : null);
      if (K(t, s3.gru) > 0) geo(100, 800, 880, 660, { FRA: on(s3.fra), ITA: on(s3.ita), ESP: on(s3.esp), GBR: on(s3.rei) }, [
        { s: 'FRANÇA 3%', lon: 2.5, lat: 47, k: K(t, s3.fra) }, { s: 'ITÁLIA 3%', lon: 13, lat: 43, dx: 70, k: K(t, s3.ita) }, { s: 'ESPANHA 3%', lon: -3.7, lat: 40, k: K(t, s3.esp) }, { s: 'REINO UNIDO 2%', lon: -2, lat: 54, dx: -60, k: K(t, s3.rei) }]);
      src('Fontes: Senado (12/2026) · Tax Foundation (2026)');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { cus: wt('c4', 'custo'), anu: wt('c4', 'anuncio'), ent: wt('c4', 'entrega'), ven: wt('c4', 'venda'), cob: wt('c4', 'cobranca'), luc: wt('c4', 'lucro'), cin: wt('c4', 'cinco'), fra: wt('c4', 'franca') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.anu, 'pop'); cue(s4.ent, 'pop'); cue(s4.ven, 'pop'); cue(s4.luc, 'stamp'); cue(s4.fra, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · NÃO TAXAR');
      card(370, 250, K(t, s4.cus), () => { txt('O CUSTO PODE IR PRO PREÇO', 540, 425, 44, { w: 900 });
        boxed('ANÚNCIO', 260, 540, 38, K(t, s4.anu), { fill: RB, tc: '#fff' }); boxed('ENTREGA', 560, 540, 38, K(t, s4.ent), { fill: RB, tc: '#fff' }); boxed('VENDA', 830, 540, 38, K(t, s4.ven), { fill: RB, tc: '#fff' }); });
      card(660, 170, K(t, s4.cob), () => { txt('Cobra sobre o que ENTRA,', 540, 712, 46, { w: 900 }); txt('não sobre o LUCRO', 540, 780, 46, { w: 900, color: RB, a: K(t, s4.luc) }); });
      const kc = K(t, s4.cin);
      if (kc > 0) { ga(kc); blk(100, 880, 880, 580, '#fff'); txt('TAXA DIGITAL', 540, 930, 36, { w: 900, color: MUTE }); ga(1);
        [['BRASIL', 5, RB, s4.cin], ['ÁUSTRIA (anúncios)', 5, '#8b887f', s4.cin], ['FRANÇA', 3, '#8b887f', s4.cin], ['ITÁLIA / ESPANHA', 3, '#8b887f', s4.cin], ['REINO UNIDO', 2, '#8b887f', s4.cin]].forEach(([n, v, c, at], i) => {
          const y = 985 + i * 92, k = outC(prog(t, at - 0.1 + i * 0.12, at + 0.35 + i * 0.12)); if (k <= 0) return;
          txt(n, 470, y + 30, 30, { w: 900, align: 'right' }); ctx.fillStyle = c; ctx.fillRect(495, y, 360 * v / 5 * k, 62); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(495, y, 360 * v / 5 * k, 62);
          txt(v + '%', 495 + 360 * v / 5 * k + 18, y + 32, 40, { w: 900, align: 'left' }); }); }
      src('Fontes: Metrópoles (12/2026) · Tax Foundation (2026)');
    }
    // ===== CENA 5: o dado que incomoda =====
    const s5 = { inc: wt('c5', 'incomoda'), rei: wt('c5', 'reino'), ano: wt('c5', 'dois', 1), rep: wt('c5', 'repassaram'), anu: wt('c5', 'anuncios'), tar: wt('c5', 'tarifas'), sub: wt('c5', 'subiram'), exa: wt('c5', 'exatamente') };
    cue(s5.inc, 'scratch'); cue(s5.rep, 'stamp'); cue(s5.sub, 'pop'); cue(s5.exa, 'tada');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      const kr = K(t, s5.rei);
      if (kr < 1) { ga(sm(t, B[4] + 0.1, B[4] + 0.4) * (1 - kr)); moeda(540, 800, 200, '5%'); txt('QUEM PAGA NO FIM?', 540, 1120, 64, { w: 900 }); ga(1); }
      txt('REINO UNIDO, 2020', 540, 420, 76, { w: 900, a: K(t, s5.rei) });
      stamp('REPASSARAM A TAXA', 540, 560, prog(t, s5.rep - 0.1, s5.rep + 0.2), { size: 66, col: RA, rot: -0.03 });
      card(680, 130, K(t, s5.anu), () => txt('preço dos anúncios ▲ 2%', 540, 748, 50, { w: 900 }));
      card(840, 130, K(t, s5.tar), () => txt('tarifa dos vendedores ▲ 2%', 540, 908, 50, { w: 900 }));
      card(1010, 270, K(t, s5.sub), () => { txt('o que custava', 330, 1065, 32, { w: 800, color: MUTE }); txt('passou a', 760, 1065, 32, { w: 800, color: MUTE }); txt('£100', 330, 1170, 100, { w: 900 }); txt('£102', 760, 1170, 100, { w: 900, color: RA }); txt('▶', 545, 1170, 60, { w: 900 }); });
      boxed('O MESMO TAMANHO DO IMPOSTO', 540, 1390, 46, K(t, s5.exa), { fill: LIME });
      src('Fontes: The Register (09/2020) · Tax Foundation');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('TAXAR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO TAXAR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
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
