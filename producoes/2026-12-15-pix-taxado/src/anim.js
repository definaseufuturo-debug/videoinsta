/*
 * VÃO TAXAR O PIX? — debate A x B, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const END = TL.duration, NS = 7;
    const B = [0]; for (let k = 2; k <= NS; k++) B.push(clip('c' + k).start - 0.35); B.push(END);
    const NAMES = ['Gancho', 'O fato', 'No mundo', 'Lado A', 'Lado B', 'Dado que incomoda', 'CTA'];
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
    function header() { spaced('DEBATE · PIX', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- mapa e desenhos ----------------
    const GEO = require('../assets/brasil.json');
    const BRA = GEO.paises.find(p => p.iso === 'BRA');
    const rings = []; for (const poly of BRA.poly) for (const r of (Array.isArray(poly[0][0]) ? poly : [poly])) rings.push(r);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const big = rings.reduce((a, b) => (b.length > a.length ? b : a));
    for (const [x, y] of big) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    function brasil(cx, cy, w, fill, k = 1) {
      if (k <= 0) return; const s = w / (x1 - x0) * (0.85 + 0.15 * outC(k));
      const path = (dx, dy) => { ctx.beginPath(); for (const r of rings) { r.forEach(([x, y], i) => { const qx = cx + dx + (x - (x0 + x1) / 2) * s, qy = cy + dy + (y - (y0 + y1) / 2) * s; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }); ctx.closePath(); } };
      ga(k); path(10, 10); ctx.fillStyle = INK; ctx.fill(); path(0, 0); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ga(1);
    }
    function pulsos(cx, cy, t, t0) { // pontos de pagamento piscando dentro do mapa
      if (t < t0) return; const P = [[0, -40], [130, -110], [220, -60], [150, 60], [90, 150], [30, 220], [-90, 30], [-200, -60], [-60, -140], [200, 20], [60, -20], [10, 100]];
      P.forEach(([dx, dy], i) => { const u = ((t - t0) * 0.9 + i * 0.137) % 1; ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 8 + 34 * u, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ga(1 - u); ctx.stroke(); ga(1); ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 9, 0, TAU); ctx.fillStyle = INK; ctx.fill(); });
    }
    function celular(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.03 * Math.sin(t * 3));
      rr(-130, -220, 260, 440, 36); ctx.fillStyle = INK; ctx.fill(); rr(-108, -180, 216, 340, 14); ctx.fillStyle = '#fff'; ctx.fill();
      txt('PIX', 0, -100, 76, { w: 900, color: '#0f9d8a' }); txt('R$ 100', 0, 0, 56, { w: 900 }); rr(-80, 60, 160, 64, 14); ctx.fillStyle = LIME; ctx.fill(); txt('ENVIAR', 0, 94, 34, { w: 900 });
      ctx.beginPath(); ctx.arc(0, 192, 16, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { tax: wt('c1', 'taxar'), pix: wt('c1', 'pix') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.tax, 'pop'); cue(s1.pix, 'ding'); cue(s1.pix + 0.4, 'music', { part: 'groove' });
    function scene1(t) {
      txt('VÃO TAXAR', 540, 360, 150, { w: 900 });
      txt('O SEU', 540, 540, 150, { w: 900 });
      txt('PIX?', 540, 790, 340, { w: 900, color: RA, scale: 1 + 0.06 * pulse(t, s1.pix, 0.08, 0.25) });
      celular(540, 1210, 1.0, t);
      boxed('MITO?', 190, 1180, 62, K(t, s1.tax), { fill: RB, tc: '#fff' });
      boxed('FATO?', 890, 1280, 62, K(t, s1.pix), { fill: RA, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { nao: wt('c2', 'nao'), imp: wt('c2', 'imposto'), qua: wt('c2', 'quatro'), rec: wt('c2', 'recorde'), tri: wt('c2', 'trezentos'), dia: wt('c2', 'dia') };
    cue(s2.nao, 'stamp'); cue(s2.rec, 'pop'); cue(s2.tri, 'tada');
    function scene2(t) {
      txt('HOJE, NO BRASIL:', 540, 250, 60, { w: 900 });
      stamp('SEM IMPOSTO SOBRE PIX', 540, 370, prog(t, s2.nao - 0.1, s2.nao + 0.15), { col: RB, size: 62, rot: -0.04 });
      brasil(540, 790, 640, AMB, sm(t, B[1], B[1] + 0.5)); pulsos(540, 790, t, s2.rec);
      card(1160, 330, K(t, s2.qua), () => {
        txt('RECORDE EM 04/12/2026', 540, 1220, 42, { w: 900, color: MUTE });
        const k = outC(prog(t, s2.tri - 0.1, s2.tri + 0.8)); txt((330.5 * k).toFixed(1).replace('.', ',') + ' milhões', 540, 1315, 104, { w: 900, color: RA, a: K(t, s2.tri) });
        txt('de transações em um dia', 540, 1400, 44, { w: 800, a: K(t, s2.tri) }); txt('R$ 188,2 bilhões', 540, 1460, 36, { w: 800, color: MUTE, a: K(t, s2.tri + 0.6) });
      });
      src('Fonte: Banco Central (dez/2026)');
    }
    // ===== CENA 3: o que a Receita recebe =====
    const s3 = { mov: wt('c3', 'movimenta'), cin: wt('c3', 'cinco'), mes: wt('c3', 'mes'), ban: wt('c3', 'banco'), tot: wt('c3', 'total'), rec: wt('c3', 'receita') };
    cue(s3.cin, 'tada'); cue(s3.ban, 'pop'); cue(s3.rec, 'ding');
    function scene3(t) {
      txt('MAS TEM ISSO:', 540, 260, 68, { w: 900, color: RA });
      card(350, 360, K(t, s3.mov), () => { txt('MOVIMENTOU MAIS DE', 540, 420, 48, { w: 900 }); txt('R$ 5.000', 540, 545, 160, { w: 900, color: RA, a: K(t, s3.cin) }); txt('no mês, somando entradas e saídas', 540, 660, 36, { w: 800, color: MUTE, a: K(t, s3.mes) }); });
      card(790, 140, K(t, s3.ban), () => txt('BANCO OU FINTECH', 540, 860, 58, { w: 900 }));
      const a = outC(prog(t, s3.ban + 0.1, s3.tot + 0.1)); if (a > 0) { ctx.fillStyle = INK; ctx.fillRect(522, 945, 36, 120 * a); if (a >= 1) { ctx.beginPath(); ctx.moveTo(490, 1060); ctx.lineTo(590, 1060); ctx.lineTo(540, 1125); ctx.fill(); } }
      boxed('SÓ O TOTAL', 800, 1010, 40, K(t, s3.tot), { fill: LIME });
      card(1145, 140, K(t, s3.rec), () => txt('RECEITA FEDERAL', 540, 1215, 62, { w: 900, color: RB }));
      card(1330, 190, K(t, s3.rec), () => { txt('Não vai cada Pix, nem pra quem foi.', 540, 1390, 38, { w: 800 }); txt('Informar não é cobrar imposto.', 540, 1460, 38, { w: 900, color: RB }); });
      src('e-Financeira · pessoa física · IN RFB 2.278/2025');
    }
    // ===== CENA 4: LADO A =====
    const s4 = { cer: wt('c4', 'certo'), ban: wt('c4', 'banco'), qui: wt('c4', 'dois'), fin: wt('c4', 'fintech'), son: wt('c4', 'sonegacao'), lav: wt('c4', 'lavagem') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.qui, 'pop'); cue(s4.fin, 'stamp'); cue(s4.lav, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO A · A RECEITA DEVE VER');
      card(380, 380, K(t, s4.ban), () => { txt('BANCOS JÁ INFORMAM', 540, 460, 58, { w: 900 }); txt('desde', 540, 545, 46, { w: 800, color: MUTE, a: K(t, s4.qui) }); txt('2015', 540, 665, 160, { w: 900, color: RB, a: K(t, s4.qui) }); });
      card(810, 300, K(t, s4.fin), () => { txt('2025: FINTECHS', 540, 890, 74, { w: 900 }); txt('passam a seguir a mesma regra', 540, 985, 40, { w: 800, color: MUTE }); txt('IN 2.278, de agosto', 540, 1055, 36, { w: 800, color: MUTE }); });
      card(1160, 320, K(t, s4.son - 0.3), () => { txt('PORTA FECHADA PRA', 540, 1225, 46, { w: 900 }); txt('SONEGAÇÃO', 540, 1320, 84, { w: 900, color: RB, a: K(t, s4.son) }); txt('E LAVAGEM', 540, 1420, 84, { w: 900, color: RB, a: K(t, s4.lav) }); });
      src('Argumentos de quem defende · Receita Federal');
    }
    // ===== CENA 5: LADO B =====
    const s5 = { exa: wt('c5', 'exagero'), cin: wt('c5', 'cinco'), for: wt('c5', 'fortuna'), inf: wt('c5', 'informal'), mal: wt('c5', 'malha'), dev: wt('c5', 'deve'), vig: wt('c5', 'vigiado') };
    cue(B[4] + 0.1, 'impact', { gain: 0.5 }); cue(s5.for, 'stamp'); cue(s5.mal, 'pop'); cue(s5.vig, 'ding');
    function scene5(t) {
      side(4, RA, 'LADO B · É EXAGERO');
      card(380, 320, K(t, s5.cin), () => { txt('R$ 5.000 NO MÊS', 540, 480, 84, { w: 900 }); txt('NÃO É FORTUNA', 540, 605, 84, { w: 900, color: RA, a: K(t, s5.for) }); });
      card(750, 330, K(t, s5.inf), () => { txt('QUEM É INFORMAL', 540, 825, 58, { w: 900 }); txt('teme cair na', 540, 910, 46, { w: 800, color: MUTE, a: K(t, s5.mal) }); txt('MALHA FINA', 540, 1005, 94, { w: 900, color: RA, a: K(t, s5.mal) }); });
      card(1130, 350, K(t, s5.dev), () => { txt('QUEM NÃO DEVE NADA', 540, 1220, 56, { w: 900 }); txt('TAMBÉM É VIGIADO', 540, 1330, 70, { w: 900, color: RA, a: K(t, s5.vig) }); txt('privacidade', 540, 1425, 40, { w: 800, color: MUTE, a: K(t, s5.vig) }); });
      src('Argumentos de quem critica a regra');
    }
    // ===== CENA 6: o dado que incomoda =====
    const s6 = { inc: wt('c6', 'incomoda'), med: wt('c6', 'medida'), pro: wt('c6', 'proibia'), per: wt('c6', 'perdeu'), ano: wt('c6', 'dois', 1) };
    cue(s6.inc, 'scratch'); cue(s6.per, 'stamp'); cue(s6.ano, 'ding');
    function scene6(t) {
      side(5, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      card(390, 440, K(t, s6.med), () => { txt('MEDIDA PROVISÓRIA', 540, 465, 54, { w: 900 }); txt('1.288/2025', 540, 545, 72, { w: 900, color: MUTE }); txt('previa: Pix sem imposto', 540, 660, 54, { w: 800, a: K(t, s6.pro) }); txt('e com sigilo', 540, 735, 54, { w: 800, a: K(t, s6.pro) }); });
      stamp('PERDEU A VALIDADE', 540, 905, prog(t, s6.per - 0.1, s6.per + 0.15), { col: RA, size: 76 });
      txt('em 2 de junho de 2025, sem votação', 540, 1010, 42, { w: 900, a: K(t, s6.ano) });
      card(1060, 420, K(t, s6.ano + 0.2), () => { txt('E AGORA?', 540, 1125, 52, { w: 900, color: RB }); txt('PEC 65/2023: Pix grátis para', 540, 1215, 42, { w: 800 }); txt('pessoa física na Constituição', 540, 1275, 42, { w: 800 }); txt('passou na comissão do Senado', 540, 1360, 40, { w: 900 }); txt('(06/2026) e espera o plenário', 540, 1420, 40, { w: 900 }); });
      src('Fontes: Congresso Nacional · Senado Federal');
    }
    // ===== CENA 7: CTA =====
    const s7 = { rec: wt('c7', 'receita'), sim: wt('c7', 'sim'), nao: wt('c7', 'nao'), com: wt('c7', 'comenta'), ama: wt('c7', 'amanha'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.sim, 'pop'); cue(s7.nao, 'pop'); cue(s7.com, 'notif'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('A RECEITA DEVE', 540, 260, 86, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) });
      txt('VER O TOTAL?', 540, 370, 96, { w: 900, color: RA, a: K(t, s7.rec) });
      const ka = sm(t, s7.sim - 0.3, s7.sim + 0.05, outBack), kb = sm(t, s7.nao - 0.3, s7.nao + 0.05, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 590); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RB); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('SIM', 0, 70, 60, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 590); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RA); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO', 0, 70, 60, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 850, 56, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 960, 42, { w: 900, a: prog(t, s7.com + 0.2, s7.com + 0.5) });
      const ak = prog(t, s7.ama - 0.1, s7.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1040, 920, 160); txt('AMANHÃ', 540, 1090, 34, { w: 700, color: LIME }); txt('DIRIGIR AOS 16 ANOS?', 540, 1148, 58, { w: 900, color: '#fff' }); ga(1); }
      const bk = sm(t, s7.seg - 0.3, s7.seg + 0.1, outBack), press = t > s7.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1350); const pr = bk * (1 - 0.06 * pulse(t, s7.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1470, 40, { w: 800, color: MUTE, a: bk }); }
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


    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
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
