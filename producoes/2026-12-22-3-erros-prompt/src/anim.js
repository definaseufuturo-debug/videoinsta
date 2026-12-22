/*
 * 3 ERROS AO PEDIR PARA A IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Erro 1', 'Erro 2', 'Erro 3', 'Antes x depois', 'Aviso', 'CTA'];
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
    const s1 = { fra: wt('c1', 'fraca'), ped: wt('c1', 'pedido'), tre: wt('c1', 'tres'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.fra, 'stamp'); cue(s1.ped, 'ding'); cue(s1.tre, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    function scene1(t) {
      txt('RESPOSTA FRACA', 540, 290, 92, { w: 900, color: RA, scale: sm(t, 0.1, 0.4, outBack) }); txt('DA IA?', 540, 410, 92, { w: 900, color: RA, scale: sm(t, 0.2, 0.5, outBack) });
      txt('o problema pode ser o seu pedido', 540, 520, 44, { w: 800, color: MUTE, a: K(t, s1.ped) });
      chat(600, 190, 'seu pedido', ['faz um texto'], t, 0.5, 1.2, sm(t, 0.4, 0.7), { size: 46 });
      card(840, 260, K(t, s1.fra), () => { txt('resposta genérica', 140, 895, 32, { w: 900, align: 'left', color: RA }); [1, 0.8, 0.9].forEach((f, i) => { ctx.fillStyle = GREY; ctx.fillRect(140, 945 + i * 50, 600 * f, 20); }); const kx = sm(t, s1.fra, s1.fra + 0.3, outBack); if (kx > 0) txt('×', 880, 990, 120 * kx, { w: 900, color: RA }); });
      [1, 2, 3].forEach((n, i) => { const k = sm(t, s1.tre + i * 0.35, s1.tre + 0.3 + i * 0.35, outBack); if (k > 0) { ctx.save(); ctx.translate(240 + i * 300, 1290); ctx.scale(k, k); blk(-90, -90, 180, 180, [RB, AMB, LIME][i]); txt(String(n), 0, 6, 120, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('3 erros que todo mundo comete', 540, 1460, 46, { w: 900, a: K(t, s1.tre) });
      src('IA na prática');
    }
    // ===== CENA 2: erro 1 =====
    const s2 = { vag: wt('c2', 'vago'), pro: wt('c2', 'produto'), gen: wt('c2', 'generica'), dig: wt('c2', 'diga'), que: wt('c2', 'quem'), pra: wt('c2', 'pra'), obj: wt('c2', 'objetivo') };
    cue(s2.vag, 'stamp'); cue(s2.gen, 'impact', { gain: 0.4 }); cue(s2.que, 'pop'); cue(s2.pra, 'pop'); cue(s2.obj, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'PEDIDO VAGO', t, t0, RA, 64);
      chat(430, 270, 'pedido vago', ['Faça um texto sobre', 'meu produto.'], t, s2.vag, s2.pro + 0.3, K(t, s2.vag - 0.2), { size: 46, lh: 70, wc: RA });
      stamp('GENÉRICO', 780, 760, prog(t, s2.gen - 0.1, s2.gen + 0.15), { col: RA, size: 56, rot: -0.08 });
      card(830, 600, K(t, s2.dig - 0.1), () => {
        txt('DIGA:', 540, 890, 46, { w: 900, color: RB });
        tag('QUEM VOCÊ É', 540, 1000, 52, RB, sm(t, s2.que - 0.1, s2.que + 0.2)); tag('PARA QUEM É O TEXTO', 540, 1130, 52, RA, sm(t, s2.pra - 0.1, s2.pra + 0.2)); tag('O OBJETIVO', 540, 1260, 52, '#1f9d55', sm(t, s2.obj - 0.1, s2.obj + 0.2));
        txt('resposta sob medida', 540, 1375, 36, { w: 800, color: MUTE, a: K(t, s2.obj + 0.4) });
      });
      src('Erro 1 de 3');
    }
    // ===== CENA 3: erro 2 =====
    const s3 = { for: wt('c3', 'formato'), tam: wt('c3', 'tamanho'), cin: wt('c3', 'cinco'), tab: wt('c3', 'tabela'), cem: wt('c3', 'cem'), pro: wt('c3', 'pronta') };
    cue(s3.for, 'stamp'); cue(s3.tam, 'pop'); cue(s3.cin, 'pop'); cue(s3.tab, 'pop'); cue(s3.cem, 'ding'); cue(s3.pro, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'SEM FORMATO', t, t0, RA, 64);
      card(430, 300, K(t, t0 + 0.4), () => { txt('paredão de texto, difícil de usar', 140, 480, 32, { w: 900, align: 'left', color: RA }); for (let i = 0; i < 6; i++) { ctx.fillStyle = GREY; ctx.fillRect(140, 520 + i * 30, 700 * [1, 0.97, 1, 0.9, 0.98, 0.6][i], 16); } });
      card(790, 640, K(t, s3.tam - 0.2), () => {
        txt('DIGA O FORMATO:', 540, 850, 44, { w: 900, color: RB });
        tag('5 TÓPICOS', 540, 960, 52, RB, sm(t, s3.cin - 0.1, s3.cin + 0.2)); tag('UMA TABELA', 540, 1080, 52, RA, sm(t, s3.tab - 0.1, s3.tab + 0.2)); tag('ATÉ 100 PALAVRAS', 540, 1200, 52, '#1f9d55', sm(t, s3.cem - 0.1, s3.cem + 0.2));
        const kp = sm(t, s3.pro - 0.1, s3.pro + 0.25, outBack); if (kp > 0) { ctx.fillStyle = LIME; ctx.fillRect(150, 1305, 780 * kp, 80); txt('pronta pra usar ✓', 540, 1345, 42, { w: 900, a: clamp(kp) }); }
      });
      src('Erro 2 de 3');
    }
    // ===== CENA 4: erro 3 =====
    const s4 = { ace: wt('c4', 'aceitar'), gos: wt('c4', 'gostou'), aju: wt('c4', 'ajustar'), cur: wt('c4', 'curto'), sim: wt('c4', 'simples'), tom: wt('c4', 'tom'), ref: wt('c4', 'refinar') };
    cue(s4.ace, 'stamp'); cue(s4.gos, 'pop'); cue(s4.cur, 'pop'); cue(s4.sim, 'pop'); cue(s4.tom, 'ding'); cue(s4.ref, 'tada');
    function scene4(t) {
      const t0 = B[3]; num('3', 'ACEITAR A 1ª RESPOSTA', t, t0, RA, 44);
      card(430, 250, K(t, t0 + 0.4), () => { txt('resposta 1', 140, 480, 32, { w: 900, align: 'left', color: MUTE }); [1, 0.85, 0.95].forEach((f, i) => { ctx.fillStyle = GREY; ctx.fillRect(140, 530 + i * 42, 700 * f, 18); }); const kx = sm(t, s4.gos - 0.1, s4.gos + 0.3, outBack); if (kx > 0) txt('?', 900, 570, 130 * kx, { w: 900, color: AMB }); });
      txt('peça pra ajustar:', 540, 760, 46, { w: 900, color: RB, a: K(t, s4.aju - 0.3) });
      [['MAIS CURTO', s4.cur, RB], ['MAIS SIMPLES', s4.sim, RA], ['OUTRO TOM', s4.tom, '#1f9d55']].forEach(([s, tt, col], i) => tag(s, 540, 880 + i * 130, 56, col, sm(t, tt - 0.1, tt + 0.2)));
      const kr = sm(t, s4.ref - 0.1, s4.ref + 0.25, outBack); if (kr > 0) { blk(120, 1300, 840 * kr, 120, LIME); txt('conversar com a IA é refinar', 540, 1362, 46, { w: 900, a: clamp(kr) }); }
      src('Erro 3 de 3');
    }
    // ===== CENA 5: antes x depois =====
    const s5 = { ctx: wt('c5', 'contexto'), tar: wt('c5', 'tarefa'), for: wt('c5', 'formato'), ant: wt('c5', 'antes'), dep: wt('c5', 'depois'), sou: wt('c5', 'sou'), tom: wt('c5', 'tom') };
    cue(s5.ctx, 'pop'); cue(s5.tar, 'pop'); cue(s5.for, 'ding'); cue(s5.ant, 'pop'); cue(s5.dep, 'ding'); cue(s5.tom + 0.5, 'tada');
    function scene5(t) {
      [['CONTEXTO', s5.ctx, RB, 190], ['TAREFA', s5.tar, RA, 540], ['FORMATO', s5.for, '#1f9d55', 890]].forEach(([s, tt, col, x]) => tag(s, x, 280, 40, col, sm(t, tt - 0.1, tt + 0.2)));
      tag('ANTES', 300, 400, 48, RA, sm(t, s5.ant - 0.1, s5.ant + 0.2));
      card(470, 200, K(t, s5.ant), () => { txt('Faça um texto sobre', 140, 540, 44, { w: 800, align: 'left' }); txt('meu produto.', 140, 600, 44, { w: 800, align: 'left' }); const kx = sm(t, s5.dep - 0.3, s5.dep, outBack); if (kx > 0) txt('×', 880, 570, 110 * kx, { w: 900, color: RA }); });
      tag('DEPOIS', 300, 760, 48, RB, sm(t, s5.dep - 0.1, s5.dep + 0.2));
      const L = typed(['Sou dono de uma loja de roupas.', 'Escreva um anúncio de 3 linhas,', 'para mães, em tom simpático.'], t, s5.sou, s5.tom + 0.7);
      card(830, 330, K(t, s5.dep), () => L.forEach((l, i) => txt(l, 140, 910 + i * 80, 40, { w: 800, align: 'left' })));
      const kr = sm(t, s5.tom + 0.8, s5.tom + 1.1, outBack); if (kr > 0) { blk(120, 1230, 840 * kr, 120, LIME); txt('resposta sob medida ✓', 540, 1292, 50, { w: 900, a: clamp(kr) }); }
      src('Exemplo ilustrativo');
    }
    // ===== CENA 6: aviso =====
    const s6 = { avi: wt('c6', 'aviso'), err: wt('c6', 'errar'), num: wt('c6', 'numeros'), nom: wt('c6', 'nomes'), dat: wt('c6', 'datas'), con: wt('c6', 'confira') };
    cue(s6.avi, 'stamp'); cue(s6.num, 'pop'); cue(s6.nom, 'pop'); cue(s6.dat, 'ding'); cue(s6.con, 'tada');
    function scene6(t) {
      stamp('AVISO', 540, 300, prog(t, s6.avi - 0.1, s6.avi + 0.2), { col: RA, size: 96, rot: -0.04 });
      txt('a IA pode errar', 540, 470, 66, { w: 900, a: K(t, s6.err - 0.2) });
      [['NÚMEROS', s6.num, RB], ['NOMES', s6.nom, RA], ['DATAS', s6.dat, '#1f9d55']].forEach(([s, tt, col], i) => { tag(s, 540, 640 + i * 150, 62, col, sm(t, tt - 0.1, tt + 0.2)); });
      const kc = sm(t, s6.con - 0.1, s6.con + 0.25, outBack); if (kc > 0) { blk(100, 1150, 880 * kc, 200, LIME); txt('CONFIRA ANTES', 540, 1210, 64, { w: 900, a: clamp(kc) }); txt('de usar o que for importante', 540, 1295, 40, { w: 800, a: clamp(kc) }); }
      src('Boa prática ao usar IA');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'erros'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O MODELO', 540, 270, 84, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('DE PROMPT PRONTO?', 540, 385, 72, { w: 900, color: RA });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('ERROS', 0, 6, 130, { w: 900 }); ctx.restore(); }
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
