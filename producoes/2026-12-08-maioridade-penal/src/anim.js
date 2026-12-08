/*
 * MAIORIDADE PENAL AOS 16 — debate A x B, estilo "jornal de dados". Neutro: sem rostos, sem violência.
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
    function header() { spaced('DEBATE · MAIORIDADE PENAL', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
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
    function note(lines, x, y, size, o = {}) { lines.forEach((l, i) => txt(l, x, y + i * size * 1.25, size, o)); }
    // balança genérica; tilt em radianos
    function scales(x, y, s, tilt) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.fillRect(-10, -120, 20, 250); ctx.fillRect(-100, 125, 200, 24); ctx.save(); ctx.translate(0, -120); ctx.rotate(tilt); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(200, 0); ctx.stroke(); ctx.restore();
      for (const d of [-1, 1]) { const px = d * 200 * Math.cos(tilt), py = -120 + d * 200 * Math.sin(tilt); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px - 70, py + 120); ctx.lineTo(px, py); ctx.lineTo(px + 70, py + 120); ctx.stroke(); ctx.fillStyle = d < 0 ? RA : RB; ctx.beginPath(); ctx.arc(px, py + 120, 76, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -120, 22, 0, TAU); ctx.fill(); ctx.restore(); }
    // ---------------- mapa-múndi ----------------
    const GEO = require('../assets/paises.json').paises;
    const G20 = new Set(['ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'FRA', 'DEU', 'IND', 'IDN', 'ITA', 'JPN', 'MEX', 'RUS', 'SAU', 'ZAF', 'KOR', 'TUR', 'GBR', 'USA']);
    for (const i of G20) if (!GEO.some(p => p.iso === i)) throw new Error('país não achado ' + i);
    function world(x, y, w, kOn) { // x,y = canto; lon -170..190, lat 84..-58
      const s = w / 360, h = 142 * s; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip(); ctx.translate(x + 180 * s, y + 84 * s); ctx.scale(s, s);
      let n = 0; for (const p of GEO) { const on = G20.has(p.iso); ctx.beginPath(); for (const r of p.poly) { r.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); }
        let col = '#d8d6cf'; if (on && kOn > 0.05) col = RB; ga(1); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.2 / s; ctx.strokeStyle = on ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h); }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { aos: wt('c1', 'aos'), dez: wt('c1', 'dezesseis'), res: wt('c1', 'responder'), adu: wt('c1', 'adulto') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.res, 'pop'); cue(s1.adu, 'ding'); cue(s1.adu + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('AOS 16,', 540, 330, 190, { w: 900, color: RA });
      txt('JULGADO COMO', 540, 500, 108, { w: 900 });
      txt('ADULTO?', 540, 660, 200, { w: 900, color: RB });
      scales(540, 990, 1.35, 0.13 * Math.sin(t * 2.4));
      boxed('SIM', 270, 1350, 76, prog(t, s1.res - 0.1, s1.res + 0.25), { fill: RA, tc: '#fff' });
      boxed('NÃO', 810, 1350, 76, prog(t, s1.adu - 0.1, s1.adu + 0.25), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { com: wt('c2', 'comissao'), oit: wt('c2', 'oito'), bai: wt('c2', 'baixa'), d18: wt('c2', 'dezoito'), d16: wt('c2', 'dezesseis'), pen: wt('c2', 'pena'), sep: wt('c2', 'separada') };
    cue(s2.oit, 'pop'); cue(s2.d18, 'pop'); cue(s2.d16, 'tada'); cue(s2.sep, 'ding');
    function scene2(t) {
      spaced('CÂMARA DOS DEPUTADOS', 540, 270, 40, { w: 700, sp: 9 });
      const k = prog(t, s2.oit - 0.2, s2.oit + 0.2);
      boxed('VOTAÇÃO MARCADA: 8/12', 540, 390, 56, k, { fill: LIME });
      txt('na comissão especial · PEC 32/2015', 540, 485, 36, { w: 800, color: MUTE, a: k });
      txt('MAIORIDADE PENAL', 540, 610, 62, { w: 900, a: prog(t, s2.bai - 0.1, s2.bai + 0.3) });
      const kl = prog(t, s2.d18 - 0.15, s2.d18 + 0.25), kr = prog(t, s2.d16 - 0.15, s2.d16 + 0.25);
      if (kl > 0) { ctx.save(); ctx.translate(270, 840); ctx.scale(outBack(kl), outBack(kl)); blk(-180, -150, 360, 300, '#fff'); txt('HOJE', 0, -100, 34, { w: 900, color: MUTE }); txt('18', 0, 30, 180, { w: 900 }); ctx.restore(); }
      if (kr > 0) { ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(485, 825); ctx.lineTo(550, 825); ctx.lineTo(550, 790); ctx.lineTo(600, 840); ctx.lineTo(550, 890); ctx.lineTo(550, 855); ctx.lineTo(485, 855); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.translate(810, 840); ctx.scale(outBack(kr), outBack(kr)); blk(-180, -150, 360, 300, '#fff'); txt('PROPOSTA', 0, -100, 34, { w: 900, color: MUTE }); txt('16', 0, 30, 180, { w: 900, color: RA }); ctx.restore(); }
      const kp = prog(t, s2.pen - 0.1, s2.pen + 0.3);
      if (kp > 0) { ga(kp); blk(100, 1090, 880, 220, '#fff'); txt('PELO TEXTO, 16 E 17 ANOS', 540, 1150, 36, { w: 900, color: MUTE }); txt('cumpririam pena em locais', 540, 1210, 44, { w: 900 }); txt('separados dos adultos', 540, 1268, 44, { w: 900 }); ga(1); }
      txt('Para virar regra: Câmara e Senado', 540, 1400, 36, { w: 800, color: MUTE, a: prog(t, s2.sep, s2.sep + 0.4) });
      src('Fontes: NC News e Transmissão Política (07/12/2026)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { oit: wt('c3', 'oitenta'), dat: wt('c3', 'datafolha'), hoj: wt('c3', 'hoje'), tre: wt('c3', 'tres'), que: wt('c3', 'quem'), vot: wt('c3', 'votar'), res: wt('c3', 'responder') };
    cue(B[2] + 0.1, 'impact', { gain: 0.5 }); cue(s3.oit, 'tada'); cue(s3.tre, 'pop'); cue(s3.que, 'pop'); cue(s3.res, 'ding');
    function scene3(t) {
      side(2, RA, 'LADO A · REDUZIR');
      txt('80%', 540, 450, 190, { w: 900, color: RA, scale: sm(t, s3.oit - 0.15, s3.oit + 0.25, outBack) });
      txt('dos brasileiros são a favor (18% contra)', 540, 575, 38, { w: 800, a: prog(t, s3.oit, s3.oit + 0.4) });
      for (let i = 0; i < 10; i++) { const kk = prog(t, s3.oit + i * 0.07, s3.oit + 0.3 + i * 0.07); if (kk > 0) person(135 + i * 90, 690, 0.85 * outBack(kk), i < 8 ? RA : GREY); }
      const kh = prog(t, s3.hoj - 0.1, s3.hoj + 0.3);
      if (kh > 0) { ga(kh); blk(100, 850, 880, 300, '#fff'); txt('HOJE, A INTERNAÇÃO DURA NO MÁXIMO', 540, 905, 34, { w: 900, color: MUTE }); ga(1); }
      txt('3 ANOS', 540, 1030, 150, { w: 900, color: RA, scale: sm(t, s3.tre - 0.15, s3.tre + 0.25, outBack) });
      txt('regra do ECA', 540, 1120, 28, { w: 700, color: MUTE, a: prog(t, s3.tre, s3.tre + 0.4) });
      const kq = prog(t, s3.que - 0.1, s3.que + 0.3);
      if (kq > 0) { ga(kq); blk(100, 1220, 880, 220, '#fff'); txt('QUEM DEFENDE DIZ:', 540, 1270, 30, { w: 800, color: MUTE }); txt('se já pode votar aos 16,', 540, 1335, 48, { w: 900 }); txt('pode responder', 540, 1398, 48, { w: 900, color: RA, a: prog(t, s3.res - 0.3, s3.res) }); ga(1); }
      src('Fontes: Datafolha, 13-14/10/2026 (margem 2 p.p.) · ECA');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { nen: wt('c4', 'nenhum'), g: wt('c4', 'g20'), uni: wt('c4', 'unicef'), set: wt('c4', 'sete'), bra: wt('c4', 'brasil'), doz: wt('c4', 'doze'), que: wt('c4', 'quem'), pri: wt('c4', 'prisao'), cri: wt('c4', 'crime') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.g, 'scan', { dur: 0.9, gain: 0.5 }); cue(s4.set, 'pop'); cue(s4.doz, 'pop'); cue(s4.que, 'pop'); cue(s4.cri, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · MANTER');
      world(60, 360, 960, prog(t, s4.g - 0.2, s4.g + 0.2));
      const kg = prog(t, s4.g - 0.1, s4.g + 0.3);
      if (kg > 0) { ga(kg); txt('Nenhum país do G20 tem', 540, 790, 52, { w: 900 }); txt('MAIORIDADE ABAIXO DE 18', 540, 862, 62, { w: 900, color: RB }); ga(1); }
      txt('(azul = G20) · mas 7 abrem exceções', 540, 940, 36, { w: 800, color: MUTE, a: prog(t, s4.set - 0.2, s4.set + 0.2) });
      const kd = prog(t, s4.bra - 0.1, s4.bra + 0.3);
      if (kd > 0) { ga(kd); blk(100, 1010, 880, 180, '#fff'); txt('O BRASIL JÁ RESPONSABILIZA', 540, 1062, 36, { w: 900, color: MUTE }); txt('a partir dos 12 anos', 540, 1132, 58, { w: 900, color: RB, a: prog(t, s4.doz - 0.3, s4.doz) }); ga(1); }
      const kq = prog(t, s4.que - 0.1, s4.que + 0.3);
      if (kq > 0) { ga(kq); blk(100, 1240, 880, 220, '#fff'); txt('QUEM É CONTRA DIZ:', 540, 1290, 30, { w: 800, color: MUTE }); txt('prisão aproxima o jovem', 540, 1355, 48, { w: 900 }); txt('do crime', 540, 1418, 48, { w: 900, color: RB }); ga(1); }
      src('Fontes: UNICEF Brasil · Exame (2026)');
    }
    // ===== CENA 5: o dado que complica =====
    const s5 = { com: wt('c5', 'complica'), ado: wt('c5', 'adolescentes'), vin: wt('c5', 'vinte'), doz: wt('c5', 'doze'), dez: wt('c5', 'dez', 0), mas: wt('c5', 'mas'), pro: wt('c5', 'prova') };
    cue(s5.com, 'scratch'); cue(s5.vin, 'pop'); cue(s5.doz, 'tada'); cue(s5.pro, 'stamp');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE COMPLICA OS DOIS', INK);
      txt('ADOLESCENTES INTERNADOS NO BRASIL', 540, 400, 40, { w: 900, color: MUTE, a: prog(t, s5.ado - 0.1, s5.ado + 0.3) });
      hbar('2015', 540, 1 * 0.85, prog(t, s5.vin - 0.15, s5.vin + 0.7), '#a9a69c', '26,8 mil');
      hbar('2025', 720, 12.2 / 26.8 * 0.85, prog(t, s5.doz - 0.15, s5.doz + 0.7), GRN, '12,2 mil');
      txt('-54,5% em dez anos', 540, 900, 70, { w: 900, color: GRN, scale: sm(t, s5.dez - 0.1, s5.dez + 0.3, outBack) });
      const kc = prog(t, s5.dez + 0.3, s5.dez + 0.8);
      if (kc > 0) { ga(kc); txt('atos mais comuns: roubo 29,1% · tráfico 27,9%', 540, 990, 32, { w: 800, color: MUTE }); ga(1); }
      const km = prog(t, s5.mas - 0.1, s5.mas + 0.3);
      if (km > 0) { ga(km); blk(100, 1120, 880, 280, '#fff'); txt('ATENÇÃO:', 540, 1175, 36, { w: 900, color: RA }); note(['menos internados, sozinho,', 'não prova que o', 'crime caiu'], 540, 1240, 48, { w: 900 }); ga(1); }
      src('Fonte: Fórum Brasileiro de Segurança Pública, Anuário 2026');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('REDUZIR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('MANTER', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 160); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('ENERGIA NUCLEAR', 540, 1115, 56, { w: 900, color: '#fff' }); ga(1); }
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
