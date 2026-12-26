/*
 * EXPLICA COMO CRIANCA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Passo 1', 'Passo 2', 'Passo 3', 'Passo 4', 'Erro', 'CTA'];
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
    const s1 = { ass: wt('c1', 'assunto'), dez: wt('c1', 'dez'), qua: wt('c1', 'quatro'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.ass, 'stamp'); cue(s1.dez, 'ding'); cue(s1.qua, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    const HARD = [['juros', 200, 880, -0.12], ['inflação', 540, 840, 0.08], ['imposto', 860, 900, -0.07], ['dólar', 330, 1010, 0.1], ['PIB', 760, 1030, -0.09]];
    function scene1(t) {
      txt('ENTENDA QUALQUER', 540, 290, 80, { w: 900, color: RB, scale: sm(t, 0.1, 0.4, outBack) }); txt('ASSUNTO COM A IA', 540, 400, 84, { w: 900, color: RB, scale: sm(t, 0.2, 0.5, outBack) });
      const bad = 1 - sm(t, s1.dez, s1.dez + 0.5);
      boneco(540, 660, t, t > s1.dez + 0.3, 0.7);
      HARD.forEach(([s, x, y, r], i) => { const k = sm(t, s1.ass - 0.1 + i * 0.12, s1.ass + 0.2 + i * 0.12, outBack); if (k > 0) { ctx.save(); ga(0.25 + 0.75 * bad); ctx.translate(x, y); ctx.rotate(r * (1 + Math.sin(t * 4 + i) * 0.2)); ctx.scale(k, k); const w = tw(s, 38, 900) + 50; ctx.fillStyle = INK; ctx.fillRect(-w / 2 + 6, -34 + 6, w, 68); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -34, w, 68); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -34, w, 68); txt(s, 0, 3, 38, { w: 900 }); ctx.restore(); } });
      txt('?', 440, 600, 90, { w: 900, color: RA, a: K(t, s1.ass) * bad }); txt('?', 650, 570, 70, { w: 900, color: RA, a: K(t, s1.ass + 0.2) * bad });
      stamp('COMO SE EU TIVESSE 10 ANOS', 540, 1170, prog(t, s1.dez - 0.1, s1.dez + 0.25), { col: RB, size: 52, rot: -0.03 });
      [1, 2, 3, 4].forEach((n, i) => { const k = sm(t, s1.qua + i * 0.3, s1.qua + 0.3 + i * 0.3, outBack); if (k > 0) { ctx.save(); ctx.translate(180 + i * 240, 1350); ctx.scale(k, k); blk(-70, -70, 140, 140, [RB, AMB, LIME, '#fff'][i]); txt(String(n), 0, 6, 96, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('4 passos simples', 540, 1490, 46, { w: 900, a: K(t, s1.qua) });
      src('IA na prática');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { ass: wt('c2', 'assunto'), ida: wt('c2', 'idade'), inf: wt('c2', 'inflacao'), dez: wt('c2', 'dez') };
    cue(s2.ass, 'stamp'); cue(s2.ida, 'pop'); cue(s2.inf, 'pop'); cue(s2.dez + 0.3, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'ASSUNTO + IDADE', t, t0, RB, 60);
      tag('ASSUNTO', 300, 440, 46, RA, sm(t, s2.ass - 0.1, s2.ass + 0.2)); tag('IDADE', 760, 440, 46, RB, sm(t, s2.ida - 0.1, s2.ida + 0.2));
      chat(520, 330, 'prompt', ['Explique o que é inflação', 'como se eu tivesse 10 anos.'], t, s2.inf - 0.6, s2.dez + 0.4, K(t, s2.ass - 0.3), { size: 42, lh: 72, wc: RB });
      const kr = sm(t, s2.dez + 0.7, s2.dez + 1.0, outBack); if (kr > 0) { blk(100, 940, 880 * kr, 130, LIME); txt('linguagem simples ✓', 540, 1005, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 1 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 3: passo 2 =====
    const s3 = { ana: wt('c3', 'analogia'), dia: wt('c3', 'dia'), pad: wt('c3', 'padaria') };
    cue(s3.ana, 'stamp'); cue(s3.dia, 'pop'); cue(s3.pad, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'PEÇA UMA ANALOGIA', t, t0, RB, 56);
      chat(420, 200, 'prompt', ['Compare com algo do dia a dia.'], t, s3.ana, s3.dia + 0.3, K(t, s3.ana - 0.2), { size: 40, wc: RB });
      const kp = sm(t, s3.pad - 0.1, s3.pad + 0.3, outBack);
      if (kp > 0) { ga(kp); blk(100, 700, 880, 330, '#fff'); txt('resposta da IA', 140, 750, 30, { w: 900, align: 'left', color: MUTE });
        txt('Pense numa padaria:', 140, 830, 48, { w: 900, align: 'left' }); txt('o mesmo pão, com o tempo,', 140, 900, 44, { w: 800, align: 'left' }); txt('passa a custar mais caro.', 140, 960, 44, { w: 800, align: 'left' }); ga(1); }
      const kr = sm(t, s3.pad + 0.7, s3.pad + 1.0, outBack); if (kr > 0) { blk(100, 1110, 880 * kr, 120, LIME); txt('imagem na cabeça ✓', 540, 1175, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 2 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 4: passo 3 =====
    const s4 = { exe: wt('c4', 'exemplo'), num: wt('c4', 'numeros'), dois: wt('c4', 'dois'), tres: wt('c4', 'tres'), men: wt('c4', 'menos') };
    cue(s4.exe, 'pop'); cue(s4.dois, 'pop'); cue(s4.tres, 'ding'); cue(s4.men, 'tada');
    function scene4(t) {
      const t0 = B[3]; num('3', 'NÚMEROS PEQUENOS', t, t0, RB, 56);
      const k1 = sm(t, s4.dois - 0.1, s4.dois + 0.25, outBack), k2 = sm(t, s4.tres - 0.1, s4.tres + 0.25, outBack);
      if (k1 > 0) { ctx.save(); ctx.translate(290, 640); ctx.scale(k1, k1); blk(-190, -130, 380, 260, '#fff'); txt('ANTES', 0, -85, 34, { w: 900, color: MUTE }); txt('R$ 2', 0, 15, 120, { w: 900, color: RB }); txt('um pão', 0, 90, 34, { w: 800, color: MUTE }); ctx.restore(); }
      if (k1 > 0.5) txt('→', 540, 640, 100, { w: 900, a: clamp(k2 * 3) });
      if (k2 > 0) { ctx.save(); ctx.translate(790, 640); ctx.scale(k2, k2); blk(-190, -130, 380, 260, '#fff'); txt('DEPOIS', 0, -85, 34, { w: 900, color: MUTE }); txt('R$ 3', 0, 15, 120, { w: 900, color: RA }); txt('o mesmo pão', 0, 90, 34, { w: 800, color: MUTE }); ctx.restore(); }
      const kr = sm(t, s4.men - 0.1, s4.men + 0.25, outBack); if (kr > 0) { blk(100, 900, 880 * kr, 130, AMB); txt('seu dinheiro compra MENOS', 540, 965, 48, { w: 900, a: clamp(kr) }); }
      const kb = sm(t, s4.men + 0.8, s4.men + 1.1, outBack); if (kb > 0) { blk(100, 1070, 880 * kb, 110, LIME); txt('isso é inflação ✓', 540, 1130, 50, { w: 900, a: clamp(kb) }); }
      src('Passo 3 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 5: passo 4 =====
    const s5 = { tes: wt('c5', 'teste'), pal: wt('c5', 'palavras'), cor: wt('c5', 'corrigir'), err: wt('c5', 'errado') };
    cue(s5.tes, 'stamp'); cue(s5.pal, 'pop'); cue(s5.cor, 'ding'); cue(s5.err + 0.2, 'tada');
    function scene5(t) {
      const t0 = B[4]; num('4', 'TESTE SE ENTENDEU', t, t0, RB, 56);
      chat(420, 270, 'você escreve', ['Inflação é quando os preços', 'sobem e o dinheiro rende menos.'], t, s5.pal - 0.2, s5.cor - 0.2, K(t, s5.tes - 0.2), { size: 40, lh: 66, wc: RB });
      const kc = sm(t, s5.cor - 0.1, s5.cor + 0.25, outBack); if (kc > 0) { ga(kc); blk(100, 760, 880, 220, '#fff'); txt('a IA corrige', 140, 810, 30, { w: 900, align: 'left', color: RA }); txt('Quase! Faltou dizer que isso', 140, 880, 42, { w: 800, align: 'left' }); txt('acontece de forma geral.', 140, 940, 42, { w: 800, align: 'left' }); ga(1); }
      const kr = sm(t, s5.err + 0.3, s5.err + 0.6, outBack); if (kr > 0) { blk(100, 1040, 880 * kr, 120, LIME); txt('aprendeu de verdade ✓', 540, 1105, 50, { w: 900, a: clamp(kr) }); }
      src('Passo 4 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 6: erro comum =====
    const s6 = { err: wt('c6', 'erro'), ace: wt('c6', 'aceitar'), ia: wt('c6', 'errar'), con: wt('c6', 'confira'), fon: wt('c6', 'fonte') };
    cue(s6.err, 'stamp'); cue(s6.ace, 'pop'); cue(s6.ia, 'pop'); cue(s6.fon, 'tada');
    function scene6(t) {
      stamp('ERRO COMUM', 540, 300, prog(t, s6.err - 0.1, s6.err + 0.2), { col: RA, size: 92, rot: -0.04 });
      txt('aceitar tudo sem conferir', 540, 460, 52, { w: 900, a: K(t, s6.ace) });
      const ka = sm(t, s6.ia - 0.1, s6.ia + 0.25, outBack); if (ka > 0) { blk(100, 580, 880 * ka, 150, '#fff'); txt('a IA pode errar', 540, 660, 66, { w: 900, color: RA, a: clamp(ka) }); }
      tag('CONFIRA EM FONTE CONFIÁVEL', 540, 860, 44, RB, sm(t, s6.con - 0.1, s6.con + 0.2));
      const kc = sm(t, s6.fon - 0.1, s6.fon + 0.25, outBack); if (kc > 0) { blk(100, 980, 880 * kc, 230, LIME); txt('ASSUNTO IMPORTANTE?', 540, 1050, 54, { w: 900, a: clamp(kc) }); txt('CONFIRA ANTES DE USAR', 540, 1140, 54, { w: 900, a: clamp(kc) }); }
      src('Use a IA para entender, não para decidir sozinho');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'explica'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER OS PROMPTS PRONTOS', 540, 270, 64, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('PRA ENTENDER QUALQUER ASSUNTO?', 540, 385, 44, { w: 900, color: RB });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('EXPLICA', 0, 6, 130, { w: 900 }); ctx.restore(); }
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
