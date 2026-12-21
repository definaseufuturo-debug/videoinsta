/*
 * PLANILHA COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Estrutura', 'Formula', 'Antes x depois', 'Erro comum', 'Corrigir', 'CTA'];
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
    function header() { spaced('IA NA PRÁTICA', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- helpers de cena ----------------
    const typed = (lines, t, t0, t1) => { const tot = lines.join('\n').length, rev = Math.floor(tot * prog(t, t0, t1)); let used = 0; return lines.map(l => { const p = l.slice(0, Math.max(0, Math.min(l.length, rev - used))); used += l.length + 1; return p; }); };
    function folha(x, y, w, h, label, col = '#fff') {
      ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = GREY; const n = Math.floor((h - 90) / 42); for (let i = 0; i < n; i++) ctx.fillRect(x + 28, y + 36 + i * 42, (w - 56) * [1, 0.8, 0.93, 0.7][i % 4], 16);
      if (label) txt(label, x + w / 2, y + h - 38, 34, { w: 900, color: RA });
    }
    function boneco(x, y, t, feliz, s = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; const b = Math.sin(t * 3) * 6;
      ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 70); ctx.moveTo(0, 70); ctx.lineTo(-55, 190); ctx.moveTo(0, 70); ctx.lineTo(55, 190);
      if (feliz) { ctx.moveTo(0, -20); ctx.lineTo(-95, -120 + b); ctx.moveTo(0, -20); ctx.lineTo(95, -120 - b); } else { ctx.moveTo(0, -20); ctx.lineTo(-75, 40 + b); ctx.moveTo(0, -20); ctx.lineTo(75, 40 - b); }
      ctx.stroke(); ctx.beginPath(); ctx.arc(0, -135, 75, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; [-26, 26].forEach(e => { ctx.beginPath(); ctx.arc(e, -155, 10, 0, TAU); ctx.fill(); });
      ctx.beginPath(); if (feliz) ctx.arc(0, -120, 34, 0.25, Math.PI - 0.25); else ctx.arc(0, -75, 34, Math.PI + 0.4, TAU - 0.4); ctx.stroke(); ctx.restore();
    }
    function chat(y, h, who, lines, t, t0, t1, k, o = {}) {
      if (k <= 0) return; ga(k); blk(100, y, 880, h, o.fill || '#fff'); txt(who, 140, y + 55, 32, { w: 900, align: 'left', color: o.wc || MUTE });
      const ls = typed(lines, t, t0, t1); ls.forEach((l, i) => txt(l, 140, y + 130 + i * (o.lh || 68), o.size || 44, { w: 800, align: 'left', color: o.tc || INK })); ga(1);
    }
    const num = (n, label, t, t0, col, size = 100) => { txt(n, 150, 300, 220, { w: 900, color: col, scale: sm(t, t0, t0 + 0.35, outBack) }); txt(label, 640, 300, size, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) }); };

    // ===== helpers da planilha =====
    function tabela(x, y, w, heads, nrows, rh, k, o = {}) { // tabela com cabeçalho; k = quantas linhas aparecem (0..nrows)
      const cw = w / heads.length, h = rh * (nrows + 1);
      ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h);
      heads.forEach((s, i) => { const hk = clamp((o.hk ?? 1) * 1 - i * 0.0); ctx.fillStyle = o.hc || RB; ctx.fillRect(x + i * cw, y, cw, rh); });
      ctx.lineWidth = 3; ctx.strokeStyle = INK;
      for (let r = 0; r <= nrows + 1; r++) { ctx.beginPath(); ctx.moveTo(x, y + r * rh); ctx.lineTo(x + w, y + r * rh); ctx.stroke(); }
      for (let c = 0; c <= heads.length; c++) { ctx.beginPath(); ctx.moveTo(x + c * cw, y); ctx.lineTo(x + c * cw, y + h); ctx.stroke(); }
      ctx.lineWidth = 5; ctx.strokeRect(x, y, w, h);
      heads.forEach((s, i) => txt(s, x + i * cw + cw / 2, y + rh / 2 + 2, o.hs || 28, { w: 900, color: '#fff', a: o.ha ? o.ha[i] : 1 }));
      return { cw, rh };
    }
    function nota(x, y, rot, k, label) { // notinha de papel
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
      ctx.fillStyle = INK; ctx.fillRect(-70 + 6, -90 + 6, 140, 180); ctx.fillStyle = '#fffdf0'; ctx.fillRect(-70, -90, 140, 180); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-70, -90, 140, 180);
      ctx.fillStyle = GREY; [0, 1, 2, 3].forEach(i => ctx.fillRect(-48, -60 + i * 28, 96 * [1, 0.7, 0.9, 0.5][i], 10)); if (label) txt(label, 0, 62, 40, { w: 900, color: RA }); ctx.restore();
    }
    // ===== CENA 1: gancho =====
    const s1 = { pla: wt('c1', 'planilha'), pro: wt('c1', 'pronta'), min: wt('c1', 'minutos'), mon: wt('c1', 'monta'), faz: wt('c1', 'faz') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.pro, 'stamp'); cue(s1.mon, 'tada'); cue(s1.faz, 'ding'); cue(s1.faz + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('PLANILHA DE GASTOS', 540, 290, 82, { w: 900, color: RA, scale: sm(t, 0.1, 0.4, outBack) }); txt('PRONTA EM MINUTOS', 540, 430, 82, { w: 900, color: RB, scale: sm(t, s1.min - 0.1, s1.min + 0.3, outBack) });
      txt('a IA monta, você revisa', 540, 555, 46, { w: 800, color: MUTE });
      tag('BAGUNÇA', 290, 690, 48, RA, sm(t, 0.4, 0.7)); tag('ORGANIZADO', 790, 690, 48, RB, sm(t, s1.pro - 0.1, s1.pro + 0.2));
      [[170, 900, -0.2, 'R$'], [300, 1000, 0.15, '?'], [210, 1130, 0.3, 'R$'], [370, 1230, -0.1, '?'], [150, 1290, -0.35, '']].forEach((n, i) => nota(n[0], n[1], n[2], sm(t, 0.5 + i * 0.12, 0.8 + i * 0.12, outBack), n[3]));
      const T = tabela(560, 790, 420, ['ITEM', 'R$'], 7, 70, 1, { hs: 30 });
      ['Moradia', 'Mercado', 'Transp.', 'Lazer', 'Saúde', 'Outros', 'TOTAL'].forEach((s, i) => { const k = sm(t, s1.pro + i * 0.12, s1.pro + 0.3 + i * 0.12); if (k <= 0) return; ga(k); txt(s, 575, 790 + 70 * (i + 1) + 35, 28, { w: i === 6 ? 900 : 700, align: 'left', color: i === 6 ? RB : INK }); ctx.fillStyle = GREY; ctx.fillRect(850, 790 + 70 * (i + 1) + 26, 100 * [0.8, 0.5, 0.35, 0.25, 0.3, 0.2, 1][i], 16); ga(1); });
      const kc = sm(t, s1.mon, s1.mon + 0.3, outBack); if (kc > 0) txt('✓', 770, 1420, 150 * kc, { w: 900, color: '#1f9d55' });
      const kx = sm(t, 0.9, 1.2, outBack); if (kx > 0 && t < s1.pro) txt('?', 290, 1470, 150 * kx, { w: 900, color: RA });
      stamp('FAZ ASSIM', 540, 1500, prog(t, s1.faz - 0.1, s1.faz + 0.15), { col: RB, size: 66, rot: -0.04 });
      src('IA na prática · exemplo ilustrativo');
    }
    // ===== CENA 2: passo 1, estrutura =====
    const s2 = { col: wt('c2', 'colunas'), dat: wt('c2', 'data'), des: wt('c2', 'descricao'), cat: wt('c2', 'categoria'), val: wt('c2', 'valor'), aba: wt('c2', 'aba'), tot: wt('c2', 'total') };
    cue(s2.dat, 'pop'); cue(s2.des, 'pop'); cue(s2.cat, 'pop'); cue(s2.val, 'ding'); cue(s2.aba, 'pop'); cue(s2.tot, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'PEDIR A ESTRUTURA', t, t0, RB, 50);
      txt('as colunas:', 540, 450, 44, { w: 800, color: MUTE, a: K(t, s2.col) });
      const ha = [K(t, s2.dat, 0.25), K(t, s2.des, 0.25), K(t, s2.cat, 0.25), K(t, s2.val, 0.25)];
      tabela(100, 520, 880, ['DATA', 'DESCRIÇÃO', 'CATEGORIA', 'VALOR'], 5, 80, 1, { hs: 28, ha });
      const ex = [['02/12', 'Feira', 'Mercado', '50'], ['03/12', 'Ônibus', 'Transporte', '12'], ['05/12', 'Cinema', 'Lazer', '30']];
      ex.forEach((r, ri) => r.forEach((s, ci) => { const kk = ha[ci] * K(t, s2.val + ri * 0.15, 0.3); if (kk > 0) txt(s, 100 + ci * 220 + 110, 520 + 80 * (ri + 1) + 42, 28, { w: 700, a: kk }); }));
      const ka = K(t, s2.aba, 0.35); if (ka > 0) { ga(ka); blk(100, 1010, 300, 80, '#fff'); txt('Lançamentos', 250, 1052, 34, { w: 800 }); blk(430, 1010, 300, 80, LIME); txt('Resumo', 580, 1052, 40, { w: 900 }); ga(1); }
      const kr = K(t, s2.tot, 0.4); if (kr > 0) { ga(kr); blk(100, 1150, 880, 330, '#fff'); txt('ABA RESUMO', 540, 1210, 40, { w: 900, color: RB }); ['Total por categoria', 'Total geral'].forEach((s, i) => txt(s, 540, 1300 + i * 90, 50, { w: 800 })); ga(1); }
      src('Passo 1 de 3');
    }
    // ===== CENA 3: passo 2, fórmula =====
    const s3 = { frm: wt('c3', 'formula'), por: wt('c3', 'portugues'), som: wt('c3', 'some'), mer: wt('c3', 'mercado'), dev: wt('c3', 'devolve'), col: wt('c3', 'colar'), cel: wt('c3', 'celula') };
    cue(s3.frm, 'pop'); cue(s3.som, 'pop'); cue(s3.mer, 'ding'); cue(s3.dev, 'tada'); cue(s3.col, 'pop'); cue(s3.cel, 'ding');
    function scene3(t) {
      const t0 = B[2]; num('2', 'PEDIR A FÓRMULA', t, t0, RB, 56);
      chat(440, 280, 'você pergunta, em português', ['Some os valores da', 'categoria Mercado.'], t, s3.som, s3.mer + 0.2, K(t, s3.por - 0.1), { size: 46, lh: 70 });
      const kd = K(t, s3.dev, 0.35); if (kd > 0) { ga(kd); blk(100, 800, 880, 250, '#fff', 1); txt('a IA devolve', 140, 850, 32, { w: 900, align: 'left', color: RB }); ctx.fillStyle = INK; ctx.fillRect(130, 890, 820, 100); txt('=SOMASE(C:C;"Mercado";D:D)', 540, 942, 46, { w: 800, color: LIME }); ga(1); }
      const kc = K(t, s3.col, 0.35); if (kc > 0) { ga(kc); blk(100, 1130, 880, 230, '#fff'); txt('cole na célula', 140, 1180, 32, { w: 900, align: 'left', color: MUTE }); ctx.fillStyle = LIME; ctx.fillRect(130, 1210, 420, 110); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(130, 1210, 420, 110); txt('Mercado', 340, 1265, 40, { w: 900 });
        const kr = sm(t, s3.cel, s3.cel + 0.3, outBack); if (kr > 0) txt('→  R$ 80', 760, 1265, 56 * kr, { w: 900, color: '#1f9d55' }); ga(1); }
      txt('planilha em português usa ponto e vírgula (;)', 540, 1460, 34, { w: 800, color: MUTE, a: K(t, s3.col + 0.2) });
      src('Exemplo ilustrativo (valores fictícios)');
    }
    // ===== CENA 4: antes x depois =====
    const s4 = { ant: wt('c4', 'antes'), sol: wt('c4', 'soltos'), dep: wt('c4', 'depois'), tab: wt('c4', 'tabela'), tot: wt('c4', 'total'), din: wt('c4', 'dinheiro') };
    cue(s4.ant, 'pop'); cue(s4.dep, 'ding'); cue(s4.tab, 'pop'); cue(s4.tot, 'ding'); cue(s4.din, 'tada');
    function scene4(t) {
      const t0 = B[3];
      tag('ANTES', 540, 265, 56, RA, sm(t, t0 + 0.05, t0 + 0.4));
      card(340, 360, K(t, t0 + 0.3), () => { [[230, 500, -0.15], [400, 530, 0.1], [560, 500, -0.05], [720, 535, 0.2]].forEach((n, i) => nota(n[0], n[1], n[2], sm(t, s4.ant + i * 0.15, s4.ant + 0.3 + i * 0.15, outBack), i % 2 ? '?' : 'R$')); txt('soltos, sem soma', 540, 678, 32, { w: 800, color: MUTE, a: K(t, s4.sol) }); });
      stamp('BAGUNÇA', 800, 400, prog(t, s4.dep - 0.4, s4.dep - 0.15), { col: RA, size: 44, rot: -0.1 });
      tag('DEPOIS', 540, 800, 56, RB, prog(t, s4.dep - 0.15, s4.dep + 0.15));
      card(880, 560, K(t, s4.tab), () => {
        txt('total por categoria (exemplo)', 140, 940, 32, { w: 900, align: 'left', color: MUTE });
        [['Moradia', 0.9], ['Mercado', 0.6], ['Transporte', 0.35], ['Lazer', 0.25]].forEach(([n, v], i) => { const y = 1010 + i * 100; txt(n, 140, y + 35, 36, { w: 800, align: 'left' }); const kb = sm(t, s4.tot + i * 0.12, s4.tot + 0.5 + i * 0.12); ctx.fillStyle = [RB, RA, AMB, '#1f9d55'][i]; ctx.fillRect(400, y, 520 * v * kb, 70); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(400, y, 520 * v * kb, 70); });
        const kn = sm(t, s4.din - 0.1, s4.din + 0.25, outBack); if (kn > 0) { ctx.fillStyle = LIME; ctx.fillRect(150, 1400, 780 * kn, 80); txt('você vê pra onde o dinheiro vai', 540, 1440, 38, { w: 900, a: clamp(kn) }); }
      });
      src('Exemplo ilustrativo, sem valores reais');
    }
    // ===== CENA 5: erro comum =====
    const s5 = { err: wt('c5', 'erro'), col: wt('c5', 'colar'), con: wt('c5', 'confiar'), tes: wt('c5', 'teste'), res: wt('c5', 'resposta'), nun: wt('c5', 'nunca'), ext: wt('c5', 'extrato'), car: wt('c5', 'cartao') };
    cue(s5.err, 'stamp'); cue(s5.col, 'pop'); cue(s5.con, 'impact', { gain: 0.4 }); cue(s5.tes, 'ding'); cue(s5.res, 'tada'); cue(s5.nun, 'ding'); cue(s5.car, 'tada');
    function scene5(t) {
      const t0 = B[4];
      stamp('ERRO COMUM', 540, 300, prog(t, s5.err - 0.1, s5.err + 0.2), { col: RA, size: 88, rot: -0.04 });
      card(400, 190, K(t, s5.col), () => { txt('COLAR E CONFIAR DE OLHO FECHADO', 500, 480, 34, { w: 900, color: RA }); txt('sem conferir o resultado', 540, 545, 34, { w: 800, color: MUTE }); const kx = sm(t, s5.con, s5.con + 0.3, outBack); if (kx > 0) txt('×', 925, 480, 100 * kx, { w: 900, color: RA }); });
      card(640, 470, K(t, s5.tes), () => { txt('TESTE COM 3 LINHAS', 540, 705, 44, { w: 900, color: RB });
        [['Mercado 50'], ['Mercado 30'], ['Lazer 20']].forEach((r, i) => txt(r[0], 180, 790 + i * 62, 40, { w: 800, align: 'left', a: K(t, s5.tes + 0.2 + i * 0.15) }));
        const kr = sm(t, s5.res - 0.1, s5.res + 0.25, outBack); if (kr > 0) { ctx.fillStyle = LIME; ctx.fillRect(560, 770, 380, 110); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(560, 770, 380, 110); txt('Mercado = 80 ✓', 750, 826, 38 * kr, { w: 900 }); }
        txt('você já sabe: 50 + 30', 540, 1060, 34, { w: 800, color: MUTE, a: K(t, s5.res) }); });
      card(1150, 330, K(t, s5.nun), () => { txt('NUNCA COLE', 540, 1215, 50, { w: 900 }); ['extrato com número de conta', 'dados de cartão'].forEach((l, i) => txt(l, 540, 1310 + i * 80, 42, { w: 800, a: K(t, s5.ext - 0.1 + i * 0.5) })); });
      src('Boa prática de segurança');
    }
    // ===== CENA 6: passo 3 =====
    const s6 = { err: wt('c6', 'erro'), cel: wt('c6', 'celula'), cop: wt('c6', 'copia'), men: wt('c6', 'mensagem'), hou: wt('c6', 'houve'), exp: wt('c6', 'explicar'), apr: wt('c6', 'aprende') };
    cue(s6.err, 'stamp'); cue(s6.cop, 'pop'); cue(s6.hou, 'ding'); cue(s6.exp, 'pop'); cue(s6.apr, 'tada');
    function scene6(t) {
      const t0 = B[5]; num('3', 'CORRIGIR E ENTENDER', t, t0, RB, 46);
      const ke = K(t, s6.err - 0.1, 0.3); if (ke > 0) { ga(ke); blk(100, 440, 880, 160, '#fff'); ctx.fillStyle = '#fde3e0'; ctx.fillRect(130, 470, 360, 100); ctx.lineWidth = 6; ctx.strokeStyle = RA; ctx.strokeRect(130, 470, 360, 100); txt('#NOME?', 310, 522, 56, { w: 900, color: RA }); txt('erro na célula', 740, 522, 40, { w: 800, color: MUTE }); ga(1); }
      chat(680, 330, 'você copia e pergunta', ['Apareceu #NOME? nesta', 'célula. O que houve?'], t, s6.cop, s6.hou + 0.2, K(t, s6.cop - 0.1), { size: 46, lh: 70 });
      const kx = K(t, s6.exp, 0.35); if (kx > 0) { ga(kx); blk(100, 1090, 880, 300, '#fff'); txt('PEÇA TAMBÉM', 540, 1155, 44, { w: 900, color: RB }); txt('"explique a fórmula"', 540, 1250, 52, { w: 800 }); const ka = sm(t, s6.apr - 0.1, s6.apr + 0.25, outBack); if (ka > 0) { ctx.fillStyle = LIME; ctx.fillRect(250, 1305, 580 * ka, 64); txt('assim você aprende', 540, 1337, 40, { w: 900, a: clamp(ka) }); } ga(1); }
      src('Passo 3 de 3');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'planilha', 1), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O PROMPT', 540, 270, 84, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('E O MODELO PRONTOS?', 540, 385, 72, { w: 900, color: RA });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('PLANILHA', 0, 6, 120, { w: 900 }); ctx.restore(); }
      txt('e eu te mando de graça', 540, 1040, 46, { w: 800, color: MUTE, a: K(t, s7.pr + 0.3) });
      const bk = sm(t, s7.seg - 0.3, s7.seg + 0.1, outBack), press = t > s7.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1270); const pr = bk * (1 - 0.06 * pulse(t, s7.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1420, 40, { w: 800, color: MUTE, a: bk }); }
    }
    const sceneFns0 = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];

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


    const sceneFns = sceneFns0;
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      ctx.t = t; paper(t); header(); ctx.save(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
      captions(t);
      ctx.fillStyle = '#fff'; ctx.fillRect(40, 1730, 330, 50); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(40, 1730, 330, 50); spaced('VOZ GERADA POR IA', 205, 1757, 22, { w: 600, sp: 6 });
      txt('conteúdo educativo · feito com IA', 1040, 1757, 22, { w: 600, color: MUTE, align: 'right' });
    }
    for (let k = 1; k < NS; k++) cue(B[k] - 0.15, 'whoosh', { dur: 0.3, gain: 0.5 });
    cues.sort((a, b) => a.t - b.t);
    const scenes = NAMES.map((n, i) => ({ n: i + 1, name: n, t0: +B[i].toFixed(2), t1: +B[i + 1].toFixed(2) }));
    return { draw, duration: END, cues, scenes, width: W, height: H, fps: 30 };
  }
  return { create };
});
