/*
 * ENERGIA NUCLEAR NO BRASIL — debate A x B, estilo "jornal de dados". Neutro: sem rostos, sem violência.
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
    function header() { spaced('DEBATE · ENERGIA NUCLEAR', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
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
    // usina genérica: torre de resfriamento, cúpula do reator e vapor
    function plant(x, y, s, t, paused = false) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      if (!paused) for (let i = 0; i < 7; i++) { const u = (t * 0.35 + i / 7) % 1; ctx.globalAlpha = 0.9 * (1 - u); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-120 + u * 70 + 14 * Math.sin(i * 2 + t), -170 - u * 60, 26 + u * 24, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = GREY; ctx.beginPath(); ctx.moveTo(-210, 130); ctx.quadraticCurveTo(-140, 20, -180, -150); ctx.lineTo(-60, -150); ctx.quadraticCurveTo(-100, 20, -30, 130); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(30, 130); ctx.lineTo(30, -10); ctx.arc(125, -10, 95, Math.PI, 0); ctx.lineTo(220, 130); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = AMB; ctx.beginPath(); ctx.arc(125, 20, 48, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK;
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; ctx.beginPath(); ctx.moveTo(125, 20); ctx.arc(125, 20, 38, a - 0.5, a + 0.5); ctx.closePath(); ctx.fill(); }
      ctx.fillRect(-250, 130, 500, 14); ctx.restore();
    }
    // ---------------- mapa ----------------
    const GEO = require('../assets/paises.json').paises;
    for (const i of ['BRA', 'FRA']) if (!GEO.some(p => p.iso === i)) throw new Error('país não achado ' + i);
    function geo(x, y, w, h, lon, lat, s, fills) { // janela centrada em (lon, lat), s = px por grau
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = '#dfe9f5'; ctx.fill(); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-lon, lat);
      for (const p of GEO) { ctx.beginPath(); for (const r of p.poly) { r.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); }
        ctx.fillStyle = fills[p.iso] || '#d8d6cf'; ctx.fill(); ctx.lineWidth = 2 / s; ctx.strokeStyle = fills[p.iso] ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
    }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { con: wt('c1', 'construir'), usi: wt('c1', 'usinas'), nuc: wt('c1', 'nucleares') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.usi, 'pop'); cue(s1.nuc, 'ding'); cue(s1.nuc + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('MAIS USINA', 540, 330, 150, { w: 900 });
      txt('NUCLEAR', 540, 500, 200, { w: 900, color: RA });
      txt('NO BRASIL?', 540, 665, 150, { w: 900, color: RB });
      plant(540, 1100, 1.35, t);
      boxed('SIM', 270, 1390, 76, K(t, s1.usi), { fill: RA, tc: '#fff' });
      boxed('NÃO', 810, 1390, 76, K(t, s1.nuc), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { ang: wt('c2', 'angra'), par: wt('c2', 'parada'), doi: wt('c2', 'dois'), nov: wt('c2', 'novembro'), gov: wt('c2', 'governo'), pro: wt('c2', 'projeto') };
    cue(s2.par, 'stamp'); cue(s2.doi, 'pop'); cue(s2.nov, 'pop'); cue(s2.pro, 'ding');
    function scene2(t) {
      spaced('ANGRA 3 · RIO DE JANEIRO', 540, 250, 38, { w: 700, sp: 8 });
      geo(100, 320, 880, 520, -48, -19, 21, { BRA: '#ffffff' });
      const px = 540 + (-44.46 + 48) * 21, py = 580 + (23.0 - 19) * 21, pk = outBack(K(t, s2.ang, 0.4));
      if (pk > 0) { const r = (t * 1.2) % 1; ctx.lineWidth = 6; ctx.strokeStyle = RA; ga(1 - r); ctx.beginPath(); ctx.arc(px, py, 20 + r * 60, 0, TAU); ctx.stroke(); ga(1); ctx.fillStyle = RA; ctx.beginPath(); ctx.arc(px, py, 18 * pk, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); boxed('ANGRA DOS REIS', px - 70, py + 80, 30, K(t, s2.ang, 0.4)); }
      stamp('PARADA', 290, 420, K(t, s2.par), { col: RA, size: 70 });
      const kd = prog(t, s2.doi - 0.3, s2.doi + 0.6);
      txt('OBRA PRONTA: CERCA DE 2/3', 540, 915, 46, { w: 900, a: K(t, s2.doi) });
      if (kd > 0) { ctx.fillStyle = INK; ctx.fillRect(108, 968, 880, 80); ctx.fillStyle = '#fff'; ctx.fillRect(100, 960, 880, 80); ctx.fillStyle = AMB; ctx.fillRect(100, 960, 880 * 0.66 * outC(kd), 80); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, 960, 880, 80); txt(Math.round(66 * outC(kd)) + '%', 100 + 880 * 0.66 * outC(kd) - 20, 1003, 48, { w: 900, align: 'right' }); }
      card(1120, 280, K(t, s2.nov), () => { txt('NOVEMBRO DE 2026 · GOVERNO:', 540, 1175, 34, { w: 900, color: MUTE }); txt('decisão só depois de um', 540, 1260, 52, { w: 900, a: K(t, s2.gov) }); txt('novo projeto de lei', 540, 1332, 52, { w: 900, color: RA, a: K(t, s2.pro) }); });
      src('Fontes: Eixos (11/2025) · Cenário Energia (06/11/2026)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { chu: wt('c3', 'chuva'), ven: wt('c3', 'vento'), car: wt('c3', 'carbono'), fra: wt('c3', 'franca'), ses: wt('c3', 'sessenta'), bra: wt('c3', 'brasil'), doi: wt('c3', 'dois') };
    cue(B[2] + 0.1, 'impact', { gain: 0.5 }); cue(s3.chu, 'pop'); cue(s3.car, 'pop'); cue(s3.ses, 'tada'); cue(s3.doi, 'ding');
    function scene3(t) {
      side(2, RA, 'LADO A · CONSTRUIR');
      card(370, 120, K(t, s3.chu), () => txt('✓ não depende de chuva nem vento', 540, 432, 44, { w: 900 }));
      card(520, 120, K(t, s3.car), () => txt('✓ não solta carbono ao gerar', 540, 582, 44, { w: 900 }));
      const kf = K(t, s3.fra);
      if (kf > 0) { ga(kf); geo(100, 690, 420, 330, 2.5, -(-46.5), 26, { FRA: RA }); txt('NUCLEAR NA ELETRICIDADE', 755, 725, 28, { w: 900, color: MUTE }); ga(1);
        txt('68%', 755, 840, 130, { w: 900, color: RA, scale: sm(t, s3.ses - 0.15, s3.ses + 0.25, outBack) }); txt('na França (2025)', 755, 940, 36, { w: 900, a: K(t, s3.ses) }); }
      const kb = K(t, s3.bra);
      if (kb > 0) { hbar('FRANÇA', 1110, 0.682, prog(t, s3.bra - 0.2, s3.bra + 0.4), RA, '68%', 34); hbar('BRASIL', 1260, 0.02, kb, RA, '2%', 34); }
      txt('BNDES: tarifa de Angra 3 abaixo da média', 540, 1400, 32, { w: 800, color: MUTE, a: K(t, s3.bra) });
      txt('de outras usinas térmicas', 540, 1442, 32, { w: 800, color: MUTE, a: K(t, s3.bra) });
      src('Fontes: World Nuclear Association · EPE (BEN 2026) · BNDES');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { ene: wt('c4', 'energia'), oit: wt('c4', 'oitocentos'), dob: wt('c4', 'dobro'), ven: wt('c4', 'vento'), vin: wt('c4', 'vinte'), lix: wt('c4', 'lixo') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.oit, 'tada'); cue(s4.dob, 'pop'); cue(s4.vin, 'pop'); cue(s4.lix, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · NÃO CONSTRUIR');
      txt('ENERGIA DE ANGRA 3, ESTIMATIVA', 540, 390, 36, { w: 900, color: MUTE, a: K(t, s4.ene) });
      txt('~R$ 800', 540, 520, 180, { w: 900, color: RB, scale: sm(t, s4.oit - 0.15, s4.oit + 0.25, outBack) });
      txt('por megawatt-hora', 540, 640, 44, { w: 900, a: K(t, s4.oit) });
      boxed('MAIS QUE O DOBRO DE LEILÕES RECENTES', 540, 745, 34, K(t, s4.dob), { fill: LIME });
      const kv = K(t, s4.ven);
      if (kv > 0) { ga(kv); blk(100, 850, 880, 330, '#fff'); txt('VENTO + SOL NA ELETRICIDADE (2025)', 540, 900, 34, { w: 900, color: MUTE }); ga(1);
        for (let i = 0; i < 50; i++) { const x = 140 + (i % 25) * 33, y = 945 + Math.floor(i / 25) * 55; ctx.fillStyle = i < 13 && t > s4.vin - 0.4 + i * 0.05 ? RB : GREY; ctx.fillRect(x, y, 26, 44); }
        txt('26%', 540, 1115, 90, { w: 900, color: RB, scale: sm(t, s4.vin - 0.15, s4.vin + 0.25, outBack) }); }
      card(1240, 220, K(t, s4.lix), () => { txt('QUEM É CONTRA APONTA:', 540, 1292, 30, { w: 800, color: MUTE }); txt('o lixo radioativo precisa', 540, 1355, 48, { w: 900 }); txt('de guarda por muito tempo', 540, 1418, 48, { w: 900, color: RB }); });
      src('Fontes: Gazeta do Povo (02/2026) · EPE (BEN 2026)');
    }
    // ===== CENA 5: o dado que complica =====
    const s5 = { com: wt('c5', 'complica'), ter: wt('c5', 'terminar'), vin: wt('c5', 'vinte'), des: wt('c5', 'desistir'), ate: wt('c5', 'ate'), par: wt('c5', 'parada'), um: wt('c5', 'bilhao') };
    cue(s5.com, 'scratch'); cue(s5.vin, 'pop'); cue(s5.ate, 'tada'); cue(s5.um, 'stamp');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE COMPLICA OS DOIS', INK);
      txt('ANGRA 3: A CONTA CHEGA DOS DOIS JEITOS', 540, 410, 38, { w: 900, color: MUTE, a: K(t, s5.com) });
      hbar('TERMINAR', 560, 24 / 26 * 0.92, prog(t, s5.vin - 0.3, s5.vin + 0.5), AMB, 'R$ 24 bi', 44);
      hbar('DESISTIR (R$ 22 a 26 bi)', 770, 0.92, prog(t, s5.ate - 0.3, s5.ate + 0.5), PUR, 'até R$ 26 bi', 44);
      card(950, 340, K(t, s5.par), () => { txt('E ENQUANTO NINGUÉM DECIDE:', 540, 1005, 34, { w: 900, color: MUTE }); txt('~R$ 1 BI', 540, 1130, 130, { w: 900, color: RA, a: K(t, s5.um) }); txt('por ano, parada', 540, 1235, 44, { w: 900, a: K(t, s5.um) }); });
      txt('Já foram gastos cerca de R$ 12 bilhões', 540, 1380, 38, { w: 800, color: MUTE, a: K(t, s5.um + 0.4) });
      src('Fontes: estudo do BNDES (11/2025) via InfoMoney e Eixos');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('CONSTRUIR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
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
