/*
 * CURRÍCULO COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Reescrever', 'Antes x depois', 'Erro comum', 'Dado', 'Adaptar', 'CTA'];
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
    const s1 = { fra: wt('c1', 'fraco'), for: wt('c1', 'forte'), faz: wt('c1', 'faz') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.fra, 'stamp'); cue(s1.for, 'tada'); cue(s1.faz, 'ding'); cue(s1.faz + 0.5, 'music', { part: 'groove' });
    function cv(x, y, w, h, strong, k) { // folha de currículo desenhada
      ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = INK; ctx.fillRect(x + 24, y + 28, w * 0.5, 22); ctx.fillStyle = GREY;
      const n = Math.floor((h - 150) / 40);
      for (let i = 0; i < n; i++) { const ww = (w - 48) * [1, 0.85, 0.6, 0.95, 0.7][i % 5]; ctx.fillStyle = strong && i % 3 === 0 ? RB : GREY; ctx.fillRect(x + 24, y + 90 + i * 40, ww * clamp(k * 1.4 - i * 0.05), 16); }
    }
    function scene1(t) {
      txt('CURRÍCULO FRACO', 540, 290, 86, { w: 900, color: RA, scale: sm(t, 0.1, 0.4, outBack) }); txt('VIRA FORTE', 540, 430, 130, { w: 900, color: RB, scale: sm(t, s1.for - 0.1, s1.for + 0.3, outBack) });
      txt('a IA reescreve com você', 540, 555, 46, { w: 800, color: MUTE });
      tag('ANTES', 290, 690, 48, RA, sm(t, 0.4, 0.7)); tag('DEPOIS', 790, 690, 48, RB, sm(t, s1.for - 0.1, s1.for + 0.2));
      cv(110, 760, 360, 640, false, sm(t, 0.4, 1.2)); cv(610, 760, 360, 640, true, sm(t, s1.for, s1.for + 0.9));
      const kx = sm(t, s1.fra, s1.fra + 0.3, outBack); if (kx > 0) txt('×', 290, 1080, 200 * kx, { w: 900, color: RA });
      const kc = sm(t, s1.for + 0.2, s1.for + 0.5, outBack); if (kc > 0) txt('✓', 790, 1080, 200 * kc, { w: 900, color: '#1f9d55' });
      stamp('FAZ ASSIM', 540, 1470, prog(t, s1.faz - 0.1, s1.faz + 0.15), { col: RB, size: 66, rot: -0.04 });
      src('IA na prática · exemplo ilustrativo');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { col: wt('c2', 'cola'), vag: wt('c2', 'anuncio'), ia: wt('c2', 'reescrever'), ver: wt('c2', 'verbo'), res: wt('c2', 'resultado') };
    cue(s2.col, 'pop'); cue(s2.vag, 'pop'); cue(s2.ver, 'ding'); cue(s2.res, 'stamp');
    function scene2(t) {
      const t0 = B[1]; num('1', 'REESCREVER', t, t0, RB, 82);
      const ka = K(t, s2.col, 0.4); if (ka > 0) { ga(ka); const y = lerp(500, 450, outC(ka)); blk(100, y, 420, 120, LIME); txt('curriculo.txt', 310, y + 62, 38, { w: 900 }); ga(1); }
      const kb = K(t, s2.vag, 0.4); if (kb > 0) { ga(kb); const y = lerp(500, 450, outC(kb)); blk(560, y, 420, 120, AMB); txt('vaga.txt', 770, y + 62, 38, { w: 900 }); ga(1); }
      chat(640, 440, 'VOCÊ', ['Reescreva cada item do meu', 'currículo com verbo de ação', 'e resultado, para esta vaga.'], t, s2.ia - 0.2, s2.res + 0.3, K(t, s2.ia - 0.5));
      tag('VERBO', 300, 1250, 52, RB, K(t, s2.ver)); tag('RESULTADO', 740, 1250, 52, RB, K(t, s2.res));
      txt('"Fiz" vira "Atendi", "Criei", "Reduzi"', 540, 1400, 40, { w: 800, color: MUTE, a: K(t, s2.res + 0.3) });
      src('Passo 1 de 3');
    }
    // ===== CENA 3: antes x depois =====
    const s3 = { ant: wt('c3', 'antes'), dep: wt('c3', 'depois'), qua: wt('c3', 'quarenta'), rec: wt('c3', 'reclamacoes') };
    cue(s3.ant, 'pop'); cue(s3.dep, 'ding'); cue(s3.qua, 'pop'); cue(s3.rec, 'tada');
    function scene3(t) {
      const t0 = B[2];
      tag('ANTES', 540, 265, 56, RA, sm(t, t0 + 0.05, t0 + 0.4));
      chat(340, 270, 'item do currículo', ['Responsável pelo atendimento.'], t, s3.ant, s3.dep - 0.2, K(t, t0 + 0.3), { size: 42, lh: 66 });
      stamp('VAGO', 780, 660, prog(t, s3.dep - 0.4, s3.dep - 0.15), { col: RA, size: 50, rot: -0.1 });
      tag('DEPOIS', 540, 800, 56, RB, prog(t, s3.dep - 0.15, s3.dep + 0.15));
      card(880, 560, K(t, s3.dep), () => {
        txt('item reescrito', 140, 950, 32, { w: 900, align: 'left', color: MUTE });
        const L = typed(['Atendi 40 clientes por dia e', 'resolvi reclamações no', 'primeiro contato.'], t, s3.dep + 0.1, s3.rec + 0.6);
        L.forEach((l, i) => txt(l, 140, 1050 + i * 80, 46, { w: 800, align: 'left' }));
        const kn = sm(t, s3.qua - 0.1, s3.qua + 0.25, outBack); if (kn > 0) { ctx.fillStyle = LIME; ctx.fillRect(150, 1320, 780 * kn, 90); txt('verbo + número + resultado', 540, 1366, 44, { w: 900, a: clamp(kn) }); }
      });
      src('Exemplo ilustrativo');
    }
    // ===== CENA 4: erro comum =====
    const s4 = { err: wt('c4', 'erro'), inv: wt('c4', 'inventar'), rea: wt('c4', 'reais'), nao: wt('c4', 'entra') };
    cue(s4.err, 'stamp'); cue(s4.inv, 'pop'); cue(s4.rea, 'ding'); cue(s4.nao, 'tada');
    function scene4(t) {
      const t0 = B[3]; num('2', 'SEUS NÚMEROS', t, t0, RA, 76);
      stamp('ERRO COMUM', 540, 520, prog(t, s4.err - 0.1, s4.err + 0.2), { col: RA, size: 80, rot: -0.04 });
      card(660, 330, K(t, s4.inv), () => { txt('IA INVENTA', 540, 730, 50, { w: 900, color: RA }); txt('"Aumentei as vendas em 300%"', 540, 840, 42, { w: 800 }); txt('(você não fez isso)', 540, 920, 36, { w: 800, color: MUTE }); const kx = sm(t, s4.inv + 0.3, s4.inv + 0.6, outBack); if (kx > 0) txt('×', 900, 760, 130 * kx, { w: 900, color: RA }); });
      card(1040, 330, K(t, s4.rea), () => { txt('VOCÊ DÁ OS DADOS', 540, 1110, 50, { w: 900, color: RB }); txt('"Atendi 40 clientes por dia"', 540, 1220, 42, { w: 800 }); txt('(verdade, você sabe provar)', 540, 1300, 36, { w: 800, color: MUTE }); const kc = sm(t, s4.rea + 0.3, s4.rea + 0.6, outBack); if (kc > 0) txt('✓', 900, 1140, 130 * kc, { w: 900, color: '#1f9d55' }); });
      stamp('NÃO FEZ? NÃO ENTRA', 540, 1470, prog(t, s4.nao - 0.2, s4.nao + 0.1), { col: INK, size: 54, rot: 0.03 });
      src('Passo 2 de 3');
    }
    // ===== CENA 5: o dado =====
    const s5 = { est: wt('c5', 'estudo'), pri: wt('c5', 'primeira'), set: wt('c5', 'sete'), mel: wt('c5', 'melhor') };
    cue(s5.est, 'impact', { gain: 0.5 }); cue(s5.set, 'pop'); cue(s5.mel, 'ding');
    function scene5(t) {
      const t0 = B[4];
      stamp('TEM ESTUDO', 540, 300, prog(t, t0 + 0.05, t0 + 0.35), { col: RB, size: 120, rot: -0.03 });
      card(470, 1000, sm(t, s5.est - 0.1, s5.est + 0.3), () => {
        txt('1ª OLHADA DO RECRUTADOR', 540, 545, 46, { w: 900 }); txt('tempo médio no currículo', 540, 610, 36, { w: 800, color: MUTE });
        const k = sm(t, s5.set - 0.3, s5.set + 0.7, outC);
        txt((7.4 * k).toFixed(1).replace('.', ',') + ' s', 540, 800, 230, { w: 900, color: RA, scale: 1 });
        ctx.fillStyle = GREY; ctx.fillRect(150, 960, 780, 60); ctx.fillStyle = RA; ctx.fillRect(150, 960, 780 * clamp(k * 7.4 / 60 * 6), 60);
        txt('vem primeiro: o que há de melhor', 540, 1130, 42, { w: 900, a: K(t, s5.mel - 0.3) });
        const kk = K(t, s5.mel); if (kk > 0) { ga(kk); ctx.fillStyle = LIME; ctx.fillRect(150, 1210, 780, 100); txt('melhor resultado no topo', 540, 1262, 50, { w: 900 }); ga(1); }
      });
      src('TheLadders, estudo de rastreamento do olhar, 2018 (amostra pequena)');
    }
    // ===== CENA 6: passo 3 =====
    const s6 = { com: wt('c6', 'comparar'), vag: wt('c6', 'vaga'), fal: wt('c6', 'falta'), ver: wt('c6', 'verdade') };
    cue(s6.com, 'pop'); cue(s6.fal, 'ding'); cue(s6.ver, 'tada');
    function scene6(t) {
      const t0 = B[5]; num('3', 'ADAPTAR', t, t0, RB, 92);
      const items = [['Palavras da vaga que você tem', s6.com, '✓', '#1f9d55'], ['O que a vaga pede e falta', s6.fal, '!', AMB], ['Só acrescente o que é verdade', s6.ver, '✓', RB]];
      items.forEach(([s, tt, mk, col], i) => { const k = K(t, tt - 0.2, 0.35); if (k <= 0) return; ga(k); const y = 460 + i * 270; blk(100, y, 880, 210, '#fff'); txt(s, 150, y + 105, 42, { w: 900, align: 'left' }); const kk = sm(t, tt, tt + 0.3, outBack); if (kk > 0) { ctx.save(); ctx.translate(900, y + 105); ctx.scale(kk, kk); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); txt(mk, 0, 4, 64, { w: 900, color: '#fff' }); ctx.restore(); } ga(1); });
      src('Passo 3 de 3');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'curriculo'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER OS PROMPTS', 540, 270, 84, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('E O CHECKLIST PRONTOS?', 540, 385, 72, { w: 900, color: RA });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('CURRICULO', 0, 6, 128, { w: 900 }); ctx.restore(); }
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
