/*
 * AJUSTE FISCAL — debate A x B, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    function header() { spaced('DEBATE · AJUSTE FISCAL', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- desenhos (genéricos) ----------------
    const BR = require('../assets/br.json');
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of BR) for (const r of s.p) for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    function brasil(cx, cy, w, fill) { const s = w / (x1 - x0); ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      for (const e of BR) { ctx.beginPath(); for (const r of e.p) { r.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.5 / s; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      ctx.restore(); }
    function cadeado(x, y, s, fechar) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
      const up = (1 - fechar) * -55;
      ctx.lineWidth = 46; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-75, 0); ctx.lineTo(-75, -70 + up); ctx.arc(0, -70 + up, 75, Math.PI, 0); ctx.lineTo(75, fechar > 0.9 ? 0 : -40 + up); ctx.stroke();
      blk(-140, -10, 280, 220, AMB); txt('R$', 0, 105, 110, { w: 900 }); ctx.restore(); }

    function moeda(x, y, r, s) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = AMB; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); txt(s, x, y + 3, r * 0.85, { w: 900 }); }
    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { gov: wt('c1', 'governo'), seg: wt('c1', 'segurar'), gas: wt('c1', 'gastos') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.seg, 'lock'); cue(s1.gas, 'ding'); cue(s1.gas + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('O GOVERNO DEVE SER', 540, 300, 80, { w: 900 });
      txt('OBRIGADO A', 540, 430, 110, { w: 900 });
      txt('SEGURAR', 540, 580, 180, { w: 900, color: RA });
      txt('OS GASTOS?', 540, 750, 140, { w: 900, color: RB });
      brasil(540, 1120, 620, GREY);
      cadeado(540, 1090, 1.05, sm(t, s1.seg - 0.1, s1.seg + 0.2));
      boxed('SIM', 250, 1420, 70, K(t, s1.gov), { fill: RA, tc: '#fff' });
      boxed('NÃO', 830, 1420, 70, K(t, s1.gas), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { dia: wt('c2', 'dia'), con: wt('c2', 'congresso'), pro: wt('c2', 'promulgou'), div: wt('c2', 'divida'), sob: wt('c2', 'sobe'), um: wt('c2', 'um'), aci: wt('c2', 'acima') };
    cue(s2.pro, 'stamp'); cue(s2.sob, 'pop'); cue(s2.um, 'tada');
    function scene2(t) {
      txt('11 DE DEZEMBRO DE 2026', 540, 270, 48, { w: 900, color: MUTE, a: K(t, s2.dia) });
      stamp('AJUSTE PROMULGADO', 540, 400, prog(t, s2.pro - 0.1, s2.pro + 0.2), { size: 66, col: INK, rot: -0.03 });
      txt('Emenda Constitucional 143', 540, 510, 40, { w: 800, color: MUTE, a: K(t, s2.pro) });
      boxed('SE A DÍVIDA SOBE ▲', 540, 640, 56, K(t, s2.div), { fill: AMB });
      card(740, 640, K(t, s2.sob), () => {
        txt('teto de crescimento do gasto', 540, 795, 40, { w: 900 }); txt('por ano, acima da inflação', 540, 848, 34, { w: 800, color: MUTE });
        const h = v => v * 130;
        ctx.fillStyle = GREY; ctx.fillRect(230, 1280 - h(2.5), 240, h(2.5)); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(230, 1280 - h(2.5), 240, h(2.5));
        txt('2,5%', 350, 1280 - h(2.5) + 60, 70, { w: 900 }); txt('REGRA NORMAL', 350, 1335, 32, { w: 900, color: MUTE });
        const k = outC(prog(t, s2.um - 0.15, s2.um + 0.3));
        if (k > 0) { ctx.fillStyle = RA; ctx.fillRect(610, 1280 - h(1.8) * k, 240, h(1.8) * k); ctx.strokeRect(610, 1280 - h(1.8) * k, 240, h(1.8) * k); txt('1,8%', 730, 1280 - h(1.8) + 60, 70, { w: 900, color: '#fff', a: k }); txt('COM GATILHO', 730, 1335, 32, { w: 900, color: RA, a: k }); }
      });
      src('Fontes: Câmara dos Deputados e DGABC (11/12/2026)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { div: wt('c3', 'divida'), oit: wt('c3', 'oitenta'), pib: wt('c3', 'pib'), def: wt('c3', 'defende'), cor: wt('c3', 'cortar'), arr: wt('c3', 'arrecadar') };
    cue(B[2] + 0.1, 'impact', { gain: 0.5 }); cue(s3.oit, 'tada'); cue(s3.cor, 'stamp'); cue(s3.arr, 'pop');
    function scene3(t) {
      side(2, RA, 'LADO A · SEGURAR');
      txt('DÍVIDA BRUTA DO GOVERNO', 540, 400, 44, { w: 900, a: K(t, s3.div) });
      const k = outC(prog(t, s3.oit - 0.15, s3.oit + 0.8));
      if (K(t, s3.div) > 0) { ctx.lineCap = 'butt'; ctx.lineWidth = 70; ctx.strokeStyle = GREY; ctx.beginPath(); ctx.arc(540, 680, 200, 0, TAU); ctx.stroke(); ctx.strokeStyle = RA; ctx.beginPath(); ctx.arc(540, 680, 200, -Math.PI / 2, -Math.PI / 2 + TAU * 0.837 * k); ctx.stroke();
        txt((83.7 * k).toFixed(1).replace('.', ',') + '%', 540, 670, 100, { w: 900, a: clamp(k * 3) }); txt('do PIB', 540, 750, 42, { w: 800, color: MUTE, a: K(t, s3.pib) }); }
      boxed('MAIOR NÍVEL DESDE 2021', 540, 970, 42, K(t, s3.pib), { fill: AMB });
      txt('O QUE O GATILHO CORTA', 540, 1080, 40, { w: 900, color: RA, a: K(t, s3.def) });
      [['custeio (sem saúde e educação)', '-30%'], ['incentivos fiscais', '-20%'], ['emendas de parlamentares', '-10%']].forEach(([n, v], i) => card(1130 + i * 130, 100, K(t, (i === 0 ? s3.cor : i === 1 ? s3.cor + 0.45 : s3.arr)), () => { txt(n, 130, 1180 + i * 130, 40, { w: 900, align: 'left' }); txt(v, 950, 1180 + i * 130, 56, { w: 900, color: RA, align: 'right' }); }));
      src('Fontes: Banco Central (out/2026) · Câmara (12/2026)');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { sal: wt('c4', 'salario'), inf: wt('c4', 'inflacao'), inv: wt('c4', 'investimento'), enc: wt('c4', 'encolher'), cri: wt('c4', 'criticos'), rec: wt('c4', 'recessao') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.sal, 'pop'); cue(s4.inv, 'pop'); cue(s4.rec, 'stamp');
    function scene4(t) {
      side(3, RB, 'LADO B · NÃO TRAVAR');
      card(380, 300, K(t, s4.sal), () => { txt('SALÁRIO DO SERVIDOR', 540, 445, 46, { w: 900 }); txt('só repõe a inflação', 540, 525, 54, { w: 900, color: RB, a: K(t, s4.inf) }); txt('sem ganho real enquanto valer o gatilho', 540, 610, 34, { w: 800, color: MUTE, a: K(t, s4.inf) }); });
      card(720, 380, K(t, s4.inv), () => { txt('INVESTIMENTO PÚBLICO', 540, 780, 46, { w: 900 }); txt('pode encolher', 540, 850, 48, { w: 900, color: RB, a: K(t, s4.enc) });
        const q = sm(t, s4.enc - 0.2, s4.enc + 0.9); [1, 0.82, 0.64, 0.46].forEach((v, i) => { const hh = 160 * lerp(1, v, q); ctx.fillStyle = RB; ctx.fillRect(260 + i * 150, 1070 - hh, 100, hh); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(260 + i * 150, 1070 - hh, 100, hh); }); });
      card(1150, 290, K(t, s4.cri), () => { txt('CRÍTICOS ALERTAM:', 540, 1205, 38, { w: 900, color: MUTE }); txt('RISCO DE RECESSÃO', 540, 1290, 64, { w: 900, color: RB, a: K(t, s4.rec) }); txt('e de amarrar o governo eleito', 540, 1375, 38, { w: 800, a: K(t, s4.rec) }); });
      src('Fontes: Câmara e Brasil de Fato (11/12/2026)');
    }
    // ===== CENA 5: o dado que incomoda =====
    const s5 = { inc: wt('c5', 'incomoda'), gov: wt('c5', 'governo'), set: wt('c5', 'setenta'), jur: wt('c5', 'juros'), tri: wt('c5', 'trilhao'), mes: wt('c5', 'meses') };
    cue(s5.inc, 'scratch'); cue(s5.set, 'pop'); cue(s5.tri, 'tada');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      const ks = K(t, s5.set);
      if (ks < 1) { ga(sm(t, B[4] + 0.1, B[4] + 0.4) * (1 - ks)); moeda(540, 820, 220, 'R$'); txt('FAZ DIFERENÇA?', 540, 1180, 80, { w: 900 }); ga(1); }
      if (ks > 0) {
        txt('ECONOMIA PREVISTA EM 2027', 540, 430, 46, { w: 900, a: ks }); txt('R$ 70 bi', 540, 540, 130, { w: 900, color: RA, a: ks }); txt('estimativa do governo (aprox.)', 540, 630, 32, { w: 800, color: MUTE, a: ks });
        const kj = outC(prog(t, s5.jur - 0.15, s5.tri + 0.3));
        ga(ks); ctx.fillStyle = RA; ctx.fillRect(100, 700, Math.max(1, 880 * 70 / 1216), 90); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, 700, 880 * 70 / 1216, 90); ga(1);
        txt('JUROS PAGOS EM 12 MESES', 540, 900, 46, { w: 900, a: K(t, s5.jur) }); txt('R$ 1,2 tri', 540, 1020, 140, { w: 900, a: K(t, s5.tri) });
        if (kj > 0) blk(100, 1110, 880, 90, INK, kj);
        boxed('CERCA DE 17 VEZES MAIS', 540, 1330, 54, K(t, s5.mes), { fill: LIME });
      }
      src('Fontes: A Gazeta (12/2026) · Banco Central (out/2026)');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('SEGURAR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO TRAVAR', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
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
