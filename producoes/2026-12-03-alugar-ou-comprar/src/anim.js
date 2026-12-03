/*
 * ALUGAR OU COMPRAR — debate A x B, estilo "jornal de dados" em papel quadriculado, 9:16.
 * Dados: FipeZap, IBGE, Copom. Neutro: sem fotos nem rostos.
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
    function header() { spaced('DEBATE · ALUGAR OU COMPRAR', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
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
    const house = (x, y, sc, col, key) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-100, -10); ctx.lineTo(0, -100); ctx.lineTo(100, -10); ctx.closePath(); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(-72, -10, 144, 100); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-72, -10, 144, 100); ctx.fillStyle = INK; ctx.fillRect(-18, 34, 36, 56); if (key) { ctx.fillStyle = LIME; ctx.beginPath(); ctx.arc(10, 62, 5, 0, TAU); ctx.fill(); } ctx.restore(); };
    // ===== CENA 1: gancho =====
    const s1 = { alu: wt('c1', 'aluguel'), dob: wt('c1', 'dobro'), ent: wt('c1', 'entao'), alr: wt('c1', 'alugar'), com: wt('c1', 'comprar') };
    cue(0, 'music', { part: 'intro' }); cue(s1.alu, 'impact', { gain: 0.6 }); cue(s1.dob, 'pop'); cue(s1.alr, 'scratch'); cue(s1.com, 'ding'); cue(s1.com + 0.3, 'tada'); cue(s1.com + 0.3, 'music', { part: 'groove' });
    function scene1(t) {
      const k = sm(t, s1.alu - 0.25, s1.alu + 0.1, outBack);
      txt('+9,28%', 540, 400, 215, { w: 900, color: INK, scale: k });
      txt('É QUANTO O ALUGUEL SUBIU EM 12 MESES', 540, 550, 34, { w: 800, a: prog(t, s1.dob - 0.1, s1.dob + 0.25) });
      const hk = sm(t, s1.dob, s1.dob + 0.3, outBack);
      if (hk > 0) { house(300, 790, 1.7 * hk, '#fff', false); house(780, 790, 1.7 * hk, RB, true); txt('ALUGAR', 300, 1000, 44, { w: 900, a: hk }); txt('COMPRAR', 780, 1000, 44, { w: 900, a: hk }); }
      boxed('ALUGAR OU COMPRAR?', 540, 1200, 70, prog(t, s1.com - 0.15, s1.com + 0.2), { fill: LIME });
      txt('aluguel residencial, 12 meses até julho de 2026', 540, 1380, 34, { w: 700, color: MUTE, a: prog(t, s1.dob, s1.dob + 0.3) });
      src('Fonte: Índice FipeZap via Suno Notícias (02/09/2026)');
    }
    // ===== CENA 2: o fato =====
    const s2 = { med: wt('c2', 'mediu'), nov: wt('c2', 'nove'), inf: wt('c2', 'inflacao'), qua: wt('c2', 'quatro') };
    cue(s2.med, 'pop'); cue(s2.nov, 'ding'); cue(s2.inf, 'pop'); cue(s2.qua, 'ding');
    function scene2(t) {
      spaced('O QUE O FIPEZAP MEDIU', 540, 250, 34, { w: 700, sp: 8 });
      txt('12 MESES', 540, 360, 110, { w: 900, scale: sm(t, s2.med - 0.2, s2.med + 0.25, outBack) });
      txt('ATÉ JULHO DE 2026', 540, 470, 30, { w: 800, color: MUTE, a: prog(t, s2.med, s2.med + 0.3) });
      hbar('ALUGUEL (FIPEZAP)', 600, 1, prog(t, s2.nov - 0.1, s2.nov + 0.9), RB, '+9,28%', 34);
      hbar('INFLAÇÃO (IPCA)', 800, 4.44 / 9.28, prog(t, s2.qua - 0.4, s2.qua + 0.5), GREY, '+4,44%', 34);
      const k = sm(t, s2.qua + 0.5, s2.qua + 0.85, outBack);
      if (k > 0) { txt('2,1 x', 540, 1130, 200, { w: 900, scale: k }); txt('a inflação do período', 540, 1250, 34, { w: 800, a: clamp(k) }); }
      src('Fonte: FipeZap e IPCA/IBGE, via Suno Notícias (02/09/2026)');
    }
    // ===== CENA 3: LADO A (comprar) =====
    const s3 = { com: wt('c3', 'comprar'), din: wt('c3', 'dinheiro'), sei: wt('c3', 'seis'), dez: wt('c3', 'dezessete'), cas: wt('c3', 'casa') };
    cue(s3.com, 'impact', { gain: 0.5 }); cue(s3.din, 'pop'); cue(s3.sei, 'pop'); cue(s3.dez, 'tada'); cue(s3.cas, 'ding');
    function scene3(t) {
      blk(60, 230, 960, 120, RA, sm(t, B[2] + 0.05, B[2] + 0.4)); txt('LADO A · COMPRAR', 540, 290, 50, { w: 900, color: '#fff', a: sm(t, B[2] + 0.2, B[2] + 0.5) });
      txt('ALUGUEL POR ANO, EM % DO VALOR DO IMÓVEL', 540, 410, 28, { w: 800, color: MUTE, a: prog(t, s3.din, s3.din + 0.2) });
      const k = sm(t, s3.sei - 0.2, s3.sei + 0.25, outBack);
      if (k > 0) { txt('~6%', 540, 560, 200, { w: 900, color: RA, scale: k }); txt('5,96% ao ano (dezembro de 2025)', 540, 690, 32, { w: 700, color: MUTE, a: clamp(k) }); }
      const n = Math.floor(17 * prog(t, s3.dez - 0.1, s3.dez + 1.1));
      if (t > s3.dez - 0.15) { txt('17 ANOS DE ALUGUEL', 540, 800, 52, { w: 900, a: prog(t, s3.dez - 0.15, s3.dez + 0.15) });
        for (let i = 0; i < 17; i++) { const r = Math.floor(i / 9), c = i % 9, cnt = r === 0 ? 9 : 8, x = 540 + (c - (cnt - 1) / 2) * 100, y = 900 + r * 100; house(x, y, i < n ? 0.4 : 0.3, i < n ? RA : GREY, false); } }
      const c = sm(t, s3.cas, s3.cas + 0.3, outBack);
      if (c > 0) { ctx.save(); ctx.translate(540, 1210); ctx.scale(c, c); blk(-440, -85, 880, 170, '#fff'); txt('= O VALOR DE UM IMÓVEL INTEIRO', 0, -22, 38, { w: 900 }); txt('e você não leva nada (conta simples: 100 ÷ 5,96)', 0, 38, 28, { w: 700, color: MUTE }); ctx.restore(); }
      src('Fonte: FipeZap via Exame (15/01/2026) · cálculo simples, sem reajuste');
    }
    // ===== CENA 4: LADO B (alugar) =====
    const s4 = { alu: wt('c4', 'alugar'), sel: wt('c4', 'selic'), tre: wt('c4', 'treze'), dob: wt('c4', 'dobro'), con: wt('c4', 'condominio') };
    cue(s4.alu, 'impact', { gain: 0.5 }); cue(s4.tre, 'pop'); cue(s4.dob, 'tada'); cue(s4.con, 'pop');
    function scene4(t) {
      blk(60, 230, 960, 120, RB, sm(t, B[3] + 0.05, B[3] + 0.4)); txt('LADO B · ALUGAR', 540, 290, 50, { w: 900, color: '#fff', a: sm(t, B[3] + 0.2, B[3] + 0.5) });
      txt('QUANTO RENDE POR ANO (BRUTO)', 540, 410, 28, { w: 800, color: MUTE, a: prog(t, s4.sel, s4.sel + 0.2) });
      hbar('ENTRADA NA SELIC', 520, 1, prog(t, s4.tre - 0.1, s4.tre + 0.9), RB, '13,75%', 34);
      hbar('ALUGUEL (% DO VALOR DO IMÓVEL)', 700, 5.96 / 13.75, prog(t, s4.dob - 0.3, s4.dob + 0.6), GREY, '5,96%', 34);
      const k = sm(t, s4.dob + 0.4, s4.dob + 0.75, outBack);
      if (k > 0) { txt('2,3 x', 540, 960, 170, { w: 900, color: RB, scale: k }); txt('o juro rende mais que o aluguel custa', 540, 1070, 32, { w: 800, a: clamp(k) }); }
      const c = sm(t, s4.con - 0.1, s4.con + 0.3, outBack);
      if (c > 0) { ctx.save(); ctx.translate(540, 1270); ctx.scale(c, c); blk(-440, -85, 880, 170, '#fff'); txt('COMPRAR TEM CUSTO EXTRA', 0, -25, 40, { w: 900 }); txt('condomínio · IPTU · seguro · manutenção', 0, 38, 30, { w: 700, color: MUTE }); ctx.restore(); }
      src('Fonte: Copom, Selic em 13,75% (04/11/2026) · FipeZap via Exame · Suno');
    }
    // ===== CENA 5: o dado que incomoda os dois =====
    const s5 = { inc: wt('c5', 'incomoda'), dob: wt('c5', 'dobro'), met: wt('c5', 'metade'), cai: wt('c5', 'cair') };
    cue(s5.inc, 'scratch'); cue(s5.dob, 'pop'); cue(s5.met, 'ding'); cue(s5.cai, 'lock');
    function scene5(t) {
      blk(60, 230, 960, 120, LIME, sm(t, B[4] + 0.05, B[4] + 0.4)); txt('O DADO QUE INCOMODA OS DOIS', 540, 290, 46, { w: 900, a: sm(t, B[4] + 0.2, B[4] + 0.5) });
      const k1 = sm(t, s5.dob - 0.2, s5.dob + 0.25, outBack);
      if (k1 > 0) { txt('2,1 x', 540, 520, 200, { w: 900, color: RA, scale: k1 }); txt('o aluguel sobe vs a inflação (incomoda quem aluga)', 540, 650, 30, { w: 800, a: clamp(k1) }); }
      const k2 = sm(t, s5.met - 0.3, s5.met + 0.2, outBack);
      if (k2 > 0) { txt('43%', 540, 880, 200, { w: 900, color: RB, scale: k2 }); txt('é quanto o aluguel custa do que o juro paga', 540, 1010, 30, { w: 800, a: clamp(k2) }); txt('(incomoda quem compra)', 540, 1052, 28, { w: 700, color: MUTE, a: clamp(k2) }); }
      const e = sm(t, s5.cai - 0.1, s5.cai + 0.3, outBack);
      if (e > 0) { ctx.save(); ctx.translate(540, 1290); ctx.scale(e, e); blk(-440, -90, 880, 180, '#fff'); txt('A CONTA MUDA QUANDO O JURO CAIR', 0, -25, 40, { w: 900 }); txt('nenhum dos dois lados ganha de graça', 0, 40, 30, { w: 700, color: MUTE }); ctx.restore(); }
      src('Fonte: FipeZap (Exame e Suno) · Copom 04/11/2026 · cálculo: 5,96 ÷ 13,75');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('COMPRAR', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('ALUGAR', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 190); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('HORÁRIO DE VERÃO', 540, 1115, 52, { w: 900, color: '#fff' }); txt('DEVIA VOLTAR?', 540, 1170, 40, { w: 800, color: '#fff' }); ga(1); }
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
