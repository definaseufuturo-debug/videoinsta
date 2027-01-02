/*
 * CARDÁPIO COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const s1 = { duv: wt('c1', 'duvida'), card: wt('c1', 'cardapio'), comp: wt('c1', 'compras'), tre: wt('c1', 'tres'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.duv, 'stamp'); cue(s1.card, 'pop'); cue(s1.comp, 'ding'); cue(s1.tre, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    function prato(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.lineWidth = 4; ctx.stroke(); }
    function scene1(t) {
      txt('CARDÁPIO + LISTA', 540, 290, 82, { w: 900, color: RB, scale: sm(t, 0.1, 0.4, outBack) }); txt('DA SEMANA COM IA', 540, 400, 70, { w: 900, color: RB, scale: sm(t, 0.2, 0.5, outBack) });
      const bad = sm(t, s1.duv, s1.duv + 0.3) * (1 - sm(t, s1.card - 0.2, s1.card + 0.05));
      prato(540, 720, 170); txt('?', 540, 715, 190, { w: 900, color: RA, a: bad });
      txt('O QUE TEM PRA COMER?', 540, 980, 54, { w: 900, color: RA, a: bad });
      const kc = sm(t, s1.card - 0.1, s1.card + 0.3, outBack);
      if (kc > 0) { ga(kc); ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach((d, i) => { blk(60 + i * 135, 880, 120, 140, i % 2 ? '#fff' : LIME); txt(d, 120 + i * 135, 950, 60, { w: 900 }); }); ga(1); }
      stamp('LISTA PRONTA', 540, 1130, prog(t, s1.comp - 0.1, s1.comp + 0.25), { col: RB, size: 76, rot: -0.03 });
      [1, 2, 3].forEach((n, i) => { const k = sm(t, s1.tre + i * 0.3, s1.tre + 0.3 + i * 0.3, outBack); if (k > 0) { ctx.save(); ctx.translate(300 + i * 240, 1330); ctx.scale(k, k); blk(-70, -70, 140, 140, [RB, AMB, LIME][i]); txt(String(n), 0, 6, 96, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('3 passos simples', 540, 1460, 46, { w: 900, a: K(t, s1.tre) });
      src('IA na prática');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { con: wt('c2', 'conte'), pes: wt('c2', 'pessoas'), orc: wt('c2', 'orcamento'), fal: wt('c2', 'faltar'), nin: wt('c2', 'ninguem') };
    cue(s2.con, 'stamp'); cue(s2.pes, 'pop'); cue(s2.orc, 'ding'); cue(s2.fal, 'pop'); cue(s2.nin, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'CONTE A SUA REALIDADE', t, t0, RB, 40);
      chat(420, 400, 'prompt', ['Monte o cardápio da semana.', 'Somos 4 pessoas.', 'Orçamento: R$ 400 (exemplo).', 'Não pode faltar: arroz e feijão.'], t, s2.con - 0.3, s2.nin + 0.3, K(t, s2.con - 0.5), { size: 36, lh: 70, wc: RB });
      [['PESSOAS', s2.pes, RB], ['ORÇAMENTO', s2.orc, AMB], ['NÃO PODE FALTAR', s2.fal, RB], ['NINGUÉM COME', s2.nin, RA]].forEach(([s, ts, c], i) => tag(s, 290 + (i % 2) * 500, 930 + Math.floor(i / 2) * 110, 38, c, sm(t, ts - 0.1, ts + 0.2)));
      const kr = sm(t, s2.nin + 0.8, s2.nin + 1.1, outBack); if (kr > 0) { blk(100, 1200, 880 * kr, 130, LIME); txt('quanto mais detalhe, melhor ✓', 540, 1265, 44, { w: 900, a: clamp(kr) }); }
      src('Passo 1 de 3 · exemplo ilustrativo');
    }
    // ===== CENA 3: passo 2 =====
    const s3 = { pec: wt('c3', 'peca'), seg: wt('c3', 'segunda'), dom: wt('c3', 'domingo'), mes: wt('c3', 'mesmos'), des: wt('c3', 'desperd') };
    cue(s3.pec, 'stamp'); cue(s3.seg, 'pop'); cue(s3.dom, 'ding'); cue(s3.mes, 'pop'); cue(s3.des, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'PEÇA O CARDÁPIO', t, t0, RB, 56);
      const dias = [['SEG', 'frango com arroz'], ['TER', 'macarrão de legumes'], ['QUA', 'frango desfiado'], ['QUI', 'omelete e salada'], ['SEX', 'feijoada leve'], ['SÁB', 'pizza caseira'], ['DOM', 'sopa de legumes']];
      const span = Math.max(0.2, s3.dom - s3.seg);
      dias.forEach(([d, p], i) => { const k = sm(t, s3.seg + (i / 6) * span - 0.1, s3.seg + (i / 6) * span + 0.2, outBack); if (k > 0) { ga(k); const y = 410 + i * 120; blk(100, y, 880, 100, (i === 0 || i === 2) ? '#fff' : '#fff'); txt(d, 170, y + 52, 40, { w: 900, color: RB }); txt(p, 260, y + 52, 40, { w: 800, align: 'left' }); ga(1); } });
      const kr = sm(t, s3.mes - 0.1, s3.mes + 0.3, outBack);
      if (kr > 0) { ctx.save(); ga(kr); ctx.lineWidth = 9; ctx.strokeStyle = RA; [410, 410 + 240].forEach(y => { ctx.strokeRect(92, y - 8, 896, 116); }); ctx.beginPath(); ctx.moveTo(960, 512); ctx.lineTo(1010, 512); ctx.lineTo(1010, 762); ctx.lineTo(960, 762); ctx.stroke(); ctx.restore(); ga(1); tag('MESMO INGREDIENTE', 540, 1310, 44, RA, kr); }
      const kd = sm(t, s3.des - 0.2, s3.des + 0.15, outBack); if (kd > 0) { blk(100, 1400, 880 * kd, 120, LIME); txt('menos desperdício ✓', 540, 1460, 46, { w: 900, a: clamp(kd) }); }
      src('Passo 2 de 3 · exemplo ilustrativo');
    }
    // ===== CENA 4: passo 3 =====
    const s4 = { lis: wt('c4', 'lista'), hor: wt('c4', 'hortifruti'), aco: wt('c4', 'acougue'), mer: wt('c4', 'mercearia'), cas: wt('c4', 'casa'), ris: wt('c4', 'riscar') };
    cue(s4.lis, 'stamp'); cue(s4.hor, 'pop'); cue(s4.aco, 'pop'); cue(s4.mer, 'ding'); cue(s4.ris, 'tada');
    function scene4(t) {
      const t0 = B[3]; num('3', 'PEÇA A LISTA', t, t0, RB, 60);
      const blocos = [['HORTIFRÚTI', s4.hor, LIME, ['cenoura · 1 kg', 'cebola · 1 kg', 'tomate · 1 kg']], ['AÇOUGUE', s4.aco, '#ffd9d6', ['frango · 1,5 kg']], ['MERCEARIA', s4.mer, '#dfe8ff', ['macarrão · 1 pacote', 'arroz · 2 kg', 'feijão · 1 kg']]];
      let y = 410; blocos.forEach(([n, ts, col, its]) => { const k = sm(t, ts - 0.15, ts + 0.25, outBack); const h = 70 + its.length * 62; if (k > 0) { ga(k); blk(100, y, 880, h, col); txt(n, 140, y + 42, 32, { w: 900, align: 'left', color: RB }); its.forEach((it, j) => { const riscado = it.startsWith('arroz') && t > s4.ris; txt(it, 160, y + 100 + j * 62 - 10, 38, { w: 800, align: 'left', color: riscado ? MUTE : INK }); if (riscado) { ctx.fillStyle = RA; ctx.fillRect(160, y + 100 + j * 62 - 10, tw(it, 38, 800), 5); txt('já tenho', 960, y + 100 + j * 62 - 10, 30, { w: 900, align: 'right', color: RA }); } }); ga(1); } y += h + 35; });
      const kc = sm(t, s4.cas - 0.2, s4.cas + 0.2, outBack); if (kc > 0) tag('O QUE JÁ TEM EM CASA, RISCA', 540, 1420, 40, RB, kc);
      src('Passo 3 de 3 · exemplo ilustrativo');
    }
    // ===== CENA 5: antes x depois =====
    const s5 = { dif: wt('c5', 'diferenca'), ant: wt('c5', 'antes'), dep: wt('c5', 'depois'), sec: wt('c5', 'secao'), usar: wt('c5', 'usar') };
    cue(s5.dif, 'stamp'); cue(s5.ant, 'pop'); cue(s5.dep, 'ding'); cue(s5.usar, 'tada');
    function scene5(t) {
      tag('ANTES', 300, 250, 50, RA, sm(t, s5.ant - 0.15, s5.ant + 0.15)); tag('DEPOIS', 780, 250, 50, RB, sm(t, s5.dep - 0.15, s5.dep + 0.15));
      const ka = sm(t, s5.ant - 0.1, s5.ant + 0.3, outBack); if (ka > 0) { ga(ka); blk(60, 330, 440, 620, '#fff'); wrap('sem plano\nleite? ovo?\nacho que tem\ncompra à toa\nsobra estraga\nvolta ao mercado', 280, 430, 34, { w: 800, color: MUTE }); txt('sai mais caro e sobra', 280, 880, 28, { w: 900, color: RA }); ga(1); }
      const kb = sm(t, s5.dep - 0.1, s5.dep + 0.3, outBack); if (kb > 0) { ga(kb); blk(580, 330, 440, 620, LIME); txt('HORTIFRÚTI', 800, 385, 30, { w: 900, color: RB }); txt('cenoura, cebola', 800, 430, 30, { w: 800 }); txt('AÇOUGUE', 800, 520, 30, { w: 900, color: RB }); txt('frango', 800, 565, 30, { w: 800 }); txt('MERCEARIA', 800, 655, 30, { w: 900, color: RB }); txt('macarrão, feijão', 800, 700, 30, { w: 800 }); txt('sem repetir o que tem', 800, 880, 28, { w: 900, color: RB }); ga(1); }
      const ko = sm(t, s5.usar - 0.4, s5.usar - 0.05, outBack); if (ko > 0) { blk(100, 1030, 880 * ko, 130, '#fff'); txt('compra só o que vai usar ✓', 540, 1095, 42, { w: 900, a: clamp(ko) }); }
      src('Exemplo ilustrativo');
    }
    // ===== CENA 6: erro comum =====
    const s6 = { err: wt('c6', 'erro'), ace: wt('c6', 'aceitar'), ale: wt('c6', 'alergia'), qua: wt('c6', 'quantidade'), pre: wt('c6', 'preco'), nut: wt('c6', 'nutricionista') };
    cue(s6.err, 'stamp'); cue(s6.ace, 'pop'); cue(s6.ale, 'ding'); cue(s6.qua, 'pop'); cue(s6.nut, 'tada');
    function scene6(t) {
      stamp('ERRO COMUM', 540, 300, prog(t, s6.err - 0.1, s6.err + 0.2), { col: RA, size: 92, rot: -0.04 });
      const k1 = sm(t, s6.ace - 0.1, s6.ace + 0.25, outBack); if (k1 > 0) { blk(100, 440, 880 * k1, 130, '#fff'); txt('aceitar tudo sem conferir', 540, 505, 48, { w: 900, color: RA, a: clamp(k1) }); }
      tag('ALERGIA ESQUECIDA', 540, 650, 44, RA, sm(t, s6.ale - 0.1, s6.ale + 0.2));
      tag('QUANTIDADE ERRADA', 540, 760, 44, RA, sm(t, s6.qua - 0.1, s6.qua + 0.2));
      tag('PREÇO É ESTIMATIVA', 540, 870, 44, AMB, sm(t, s6.pre - 0.1, s6.pre + 0.2));
      const kc = sm(t, s6.nut - 0.3, s6.nut, outBack); if (kc > 0) { blk(100, 980, 880 * kc, 240, LIME); txt('DIGA AS RESTRIÇÕES E CONFIRA', 540, 1045, 42, { w: 900, a: clamp(kc) }); txt('dieta de saúde: nutricionista', 540, 1145, 42, { w: 800, a: clamp(kc) }); }
      src('A IA sugere, quem decide é você');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'cardapio', 1), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O PROMPT PRONTO', 540, 270, 54, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('DO CARDÁPIO?', 540, 385, 50, { w: 900, color: RB });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('CARDÁPIO', 0, 6, 120, { w: 900 }); ctx.restore(); }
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
