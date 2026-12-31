/*
 * REVISAR TEXTO COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Passo 1', 'Passo 2', 'Passo 3', 'Antes x depois', 'Erro', 'CTA'];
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

    // ===== CENA 1: gancho =====
    const s1 = { rev: wt('c1', 'revisar'), mud: wt('c1', 'muda'), jei: wt('c1', 'jeito'), tre: wt('c1', 'tres'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.rev, 'stamp'); cue(s1.mud, 'pop'); cue(s1.jei, 'ding'); cue(s1.tre, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    function scene1(t) {
      txt('REVISAR SEU TEXTO', 540, 290, 82, { w: 900, color: RB, scale: sm(t, 0.1, 0.4, outBack) }); txt('SEM PERDER SUA VOZ', 540, 400, 70, { w: 900, color: RB, scale: sm(t, 0.2, 0.5, outBack) });
      const bad = sm(t, s1.mud, s1.mud + 0.3) * (1 - sm(t, s1.jei, s1.jei + 0.4));
      folha(300, 520, 480, 520, '', bad > 0.5 ? '#ffd9d6' : '#fff');
      if (bad > 0.05) { ctx.save(); ga(bad); ctx.lineWidth = 9; ctx.strokeStyle = RA; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(340, 580 + i * 84); ctx.lineTo(740, 560 + i * 84 + (i % 2) * 24); ctx.stroke(); } ctx.restore(); ga(1); }
      txt('?', 840, 600, 110, { w: 900, color: RA, a: bad }); txt('TUDO MUDOU?', 540, 1110, 62, { w: 900, color: RA, a: bad });
      stamp('COM O SEU JEITO', 540, 1110, prog(t, s1.jei - 0.1, s1.jei + 0.25), { col: RB, size: 64, rot: -0.03 });
      [1, 2, 3].forEach((n, i) => { const k = sm(t, s1.tre + i * 0.3, s1.tre + 0.3 + i * 0.3, outBack); if (k > 0) { ctx.save(); ctx.translate(300 + i * 240, 1330); ctx.scale(k, k); blk(-70, -70, 140, 140, [RB, AMB, LIME][i]); txt(String(n), 0, 6, 96, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('3 passos simples', 540, 1460, 46, { w: 900, a: K(t, s1.tre) });
      src('IA na prática');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { nao: wt('c2', 'nao'), voc: wt('c2', 'vocabulario'), tom: wt('c2', 'tom'), sen: wt('c2', 'sentido') };
    cue(s2.nao, 'stamp'); cue(s2.voc, 'pop'); cue(s2.tom, 'ding'); cue(s2.sen, 'pop'); cue(s2.sen + 0.8, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'O QUE NÃO MUDA', t, t0, RB, 56);
      chat(420, 400, 'prompt', ['Revise meu texto.', 'Não mude meu vocabulário,', 'meu tom nem o sentido.', 'Só aponte o que corrigir.'], t, s2.nao - 0.3, s2.sen + 0.6, K(t, s2.nao - 0.5), { size: 38, lh: 70, wc: RB });
      [['VOCABULÁRIO', s2.voc, RA], ['TOM', s2.tom, RB], ['SENTIDO', s2.sen, AMB]].forEach(([s, ts, c], i) => tag(s, 230 + i * 310, 940, 40, c, sm(t, ts - 0.1, ts + 0.2)));
      const kr = sm(t, s2.sen + 1.0, s2.sen + 1.3, outBack); if (kr > 0) { blk(100, 1070, 880 * kr, 130, LIME); txt('regras dadas antes de revisar ✓', 540, 1135, 44, { w: 900, a: clamp(kr) }); }
      src('Passo 1 de 3 · exemplo ilustrativo');
    }
    // ===== CENA 3: passo 2 =====
    const s3 = { pec: wt('c3', 'peca'), apo: wt('c3', 'apontamentos'), err: wt('c3', 'erro'), fra: wt('c3', 'frase'), rep: wt('c3', 'repeticao'), lis: wt('c3', 'lista'), ree: wt('c3', 'reescrever') };
    cue(s3.pec, 'stamp'); cue(s3.err, 'pop'); cue(s3.fra, 'pop'); cue(s3.rep, 'pop'); cue(s3.lis, 'ding'); cue(s3.ree, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'SÓ OS APONTAMENTOS', t, t0, RB, 50);
      tag('PEÇA UMA LISTA', 540, 440, 46, RB, sm(t, s3.apo - 0.1, s3.apo + 0.2));
      [['erro de português', s3.err, 540], ['frase confusa', s3.fra, 670], ['repetição', s3.rep, 800]].forEach(([s, ts, y]) => {
        const k = sm(t, ts - 0.15, ts + 0.15, outBack); if (k <= 0) return; ga(k); blk(100, y, 880, 100, '#fff'); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(130, y + 28, 44, 44); txt('✓', 152, y + 54, 44, { w: 900, color: RB }); txt(s, 220, y + 54, 46, { w: 800, align: 'left' }); ga(1);
      });
      stamp('SEM REESCREVER', 540, 1030, prog(t, s3.ree - 0.15, s3.ree + 0.2), { col: RA, size: 74, rot: -0.04 });
      src('Passo 2 de 3 · exemplos ilustrativos');
    }
    // ===== CENA 4: passo 3 =====
    const s4 = { dec: wt('c4', 'decide'), ace: wt('c4', 'aceite'), ign: wt('c4', 'ignore'), che: wt('c4', 'checagem'), mud: wt('c4', 'mudou') };
    cue(s4.dec, 'stamp'); cue(s4.ace, 'ding'); cue(s4.ign, 'pop'); cue(s4.che, 'ding'); cue(s4.mud, 'tada');
    function scene4(t) {
      const t0 = B[3]; num('3', 'VOCÊ DECIDE', t, t0, RB, 60);
      [['"as coisa" → "as coisas"', s4.ace, true, 420], ['"mas porém" → só "mas"', s4.ace + 0.5, true, 570], ['trocar por jeito formal', s4.ign, false, 720]].forEach(([s, ts, ok, y]) => {
        const k0 = sm(t, s4.dec - 0.1 + (y - 420) / 1500, s4.dec + 0.25 + (y - 420) / 1500, outBack); if (k0 <= 0) return;
        ga(k0); blk(100, y, 880, 120, ok && t >= ts ? LIME : '#fff'); txt(s, 540, y + 62, 40, { w: 800, color: !ok && t >= ts ? MUTE : INK });
        if (t >= ts) { if (ok) txt('✓', 920, y + 60, 64, { w: 900, color: RB }); else { txt('✗', 920, y + 60, 64, { w: 900, color: RA }); ctx.fillStyle = RA; ctx.fillRect(540 - tw(s, 40, 800) / 2, y + 60, tw(s, 40, 800) * sm(t, ts, ts + 0.25), 7); } } ga(1);
      });
      const kc = sm(t, s4.che - 0.2, s4.che + 0.15, outBack); if (kc > 0) { ga(kc); blk(100, 920, 880, 140, '#fff'); txt('nova checagem', 540, 975, 50, { w: 900, color: RB }); txt('só do que mudou', 540, 1030, 36, { w: 700, color: MUTE }); ga(1); }
      src('Passo 3 de 3 · exemplos ilustrativos');
    }
    // ===== CENA 5: antes x depois =====
    const s5 = { dif: wt('c5', 'diferenca'), ant: wt('c5', 'antes'), ree: wt('c5', 'reescreve'), dep: wt('c5', 'depois'), nec: wt('c5', 'necessario'), sua: wt('c5', 'sua') };
    cue(s5.dif, 'stamp'); cue(s5.ant, 'pop'); cue(s5.dep, 'ding'); cue(s5.nec, 'tada');
    function scene5(t) {
      tag('ANTES', 300, 250, 50, RA, sm(t, s5.ant - 0.15, s5.ant + 0.15)); tag('DEPOIS', 780, 250, 50, RB, sm(t, s5.dep - 0.15, s5.dep + 0.15));
      const ka = sm(t, s5.ant - 0.1, s5.ant + 0.3, outBack); if (ka > 0) { ga(ka); blk(60, 330, 440, 520, '#fff'); wrap('Na data de\nontem, dirigi-me\nao mercado para\nadquirir os itens\nnecessários.', 280, 440, 34, { w: 800, color: MUTE }); txt('soa como outra pessoa', 280, 780, 30, { w: 900, color: RA }); ga(1); }
      const kb = sm(t, s5.dep - 0.1, s5.dep + 0.3, outBack); if (kb > 0) { ga(kb); blk(580, 330, 440, 520, LIME); wrap('Ontem eu fui no\nmercado e comprei\nas coisas que\nfaltavam.', 800, 440, 34, { w: 900 }); ga(1); const kn = sm(t, s5.nec - 0.1, s5.nec + 0.3); txt('só 2 ajustes. ainda é você', 800, 780, 28, { w: 900, color: RB, a: kn }); }
      const ko = sm(t, s5.ant - 0.1, s5.ant + 0.4); if (ko > 0) { ga(ko); blk(60, 930, 960, 150, '#fff'); txt('texto original:', 540, 972, 30, { w: 900, color: MUTE }); txt('"Ontem eu fui no mercado e comprei as coisa que faltava."', 540, 1030, 33, { w: 700 }); ga(1); }
      const kc = sm(t, s5.sua - 0.3, s5.sua + 0.1, outBack); if (kc > 0) { blk(100, 1150, 880 * kc, 120, '#fff'); txt('mesma IA, outro pedido ✓', 540, 1212, 46, { w: 900, a: clamp(kc) }); }
      src('Exemplo ilustrativo');
    }
    // ===== CENA 6: erro comum =====
    const s6 = { err: wt('c6', 'erro'), mel: wt('c6', 'melhore'), car: wt('c6', 'carta'), esp: wt('c6', 'especifico') };
    cue(s6.err, 'stamp'); cue(s6.mel, 'pop'); cue(s6.car, 'ding'); cue(s6.esp, 'tada');
    function scene6(t) {
      stamp('ERRO COMUM', 540, 300, prog(t, s6.err - 0.1, s6.err + 0.2), { col: RA, size: 92, rot: -0.04 });
      const k1 = sm(t, s6.mel - 0.1, s6.mel + 0.25, outBack); if (k1 > 0) { blk(100, 440, 880 * k1, 130, '#fff'); txt('"Melhore meu texto."', 540, 505, 50, { w: 900, color: RA, a: clamp(k1) }); }
      tag('CARTA BRANCA', 540, 690, 50, RA, sm(t, s6.car - 0.1, s6.car + 0.2));
      const k2 = sm(t, s6.car + 0.3, s6.car + 0.6, outBack); if (k2 > 0) { ga(k2); blk(100, 790, 880, 100, GREY); txt('a IA reescreve do jeito dela', 540, 842, 42, { w: 800, color: MUTE }); ga(1); }
      const kc = sm(t, s6.esp - 0.2, s6.esp + 0.1, outBack); if (kc > 0) { blk(100, 980, 880 * kc, 250, LIME); txt('SEJA ESPECÍFICO:', 540, 1050, 52, { w: 900, a: clamp(kc) }); txt('gramática, clareza, repetição', 540, 1145, 46, { w: 800, a: clamp(kc) }); }
      src('A IA ajuda a revisar, quem decide o texto é você');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'revisar'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER OS PROMPTS PRONTOS', 540, 270, 54, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('PRA REVISAR SEU TEXTO?', 540, 385, 50, { w: 900, color: RB });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('REVISAR', 0, 6, 120, { w: 900 }); ctx.restore(); }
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
