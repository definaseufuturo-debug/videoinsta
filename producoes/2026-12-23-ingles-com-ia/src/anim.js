/*
 * INGLES COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Passo 1', 'Passo 2', 'Passo 3', 'Passo 4', 'Aviso', 'CTA'];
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
    const s1 = { ing: wt('c1', 'ingles'), pro: wt('c1', 'professora'), qua: wt('c1', 'quatro'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.ing, 'stamp'); cue(s1.pro, 'ding'); cue(s1.qua, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    function scene1(t) {
      txt('INGLÊS DE GRAÇA', 540, 290, 92, { w: 900, color: RB, scale: sm(t, 0.1, 0.4, outBack) }); txt('COM A IA', 540, 410, 92, { w: 900, color: RB, scale: sm(t, 0.2, 0.5, outBack) });
      txt('sua professora particular, sempre disponível', 540, 520, 38, { w: 800, color: MUTE, a: K(t, s1.pro) });
      chat(600, 190, 'você escreve', ['Seja minha professora de inglês.'], t, 0.5, 1.4, sm(t, 0.4, 0.7), { size: 40 });
      card(840, 230, K(t, s1.pro), () => { txt('professora de inglês', 140, 895, 32, { w: 900, align: 'left', color: RB }); txt('Hello! Let\u2019s start.', 140, 975, 52, { w: 800, align: 'left' }); const kx = sm(t, s1.pro, s1.pro + 0.3, outBack); if (kx > 0) txt('✓', 880, 975, 110 * kx, { w: 900, color: '#1f9d55' }); });
      [1, 2, 3, 4].forEach((n, i) => { const k = sm(t, s1.qua + i * 0.3, s1.qua + 0.3 + i * 0.3, outBack); if (k > 0) { ctx.save(); ctx.translate(180 + i * 240, 1290); ctx.scale(k, k); blk(-80, -80, 160, 160, [RB, AMB, LIME, '#fff'][i]); txt(String(n), 0, 6, 110, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('4 passos simples', 540, 1460, 46, { w: 900, a: K(t, s1.qua) });
      src('IA na prática');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { niv: wt('c2', 'nivel'), obj: wt('c2', 'objetivo'), sou: wt('c2', 'sou'), sim: wt('c2', 'simples') };
    cue(s2.niv, 'pop'); cue(s2.obj, 'pop'); cue(s2.sou, 'stamp'); cue(s2.sim, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'NÍVEL E OBJETIVO', t, t0, RB, 56);
      tag('SEU NÍVEL', 300, 440, 46, RB, sm(t, s2.niv - 0.1, s2.niv + 0.2)); tag('SEU OBJETIVO', 760, 440, 46, RA, sm(t, s2.obj - 0.1, s2.obj + 0.2));
      chat(540, 380, 'prompt', ['Sou iniciante e quero', 'me virar numa viagem.', 'Seja minha professora', 'e fale simples.'], t, s2.sou - 0.2, s2.sim + 0.2, K(t, s2.sou - 0.3), { size: 42, lh: 70, wc: RB });
      const kr = sm(t, s2.sim + 0.2, s2.sim + 0.5, outBack); if (kr > 0) { blk(100, 980, 880 * kr, 130, LIME); txt('professora configurada ✓', 540, 1045, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 1 de 4');
    }
    // ===== CENA 3: passo 2 =====
    const s3 = { cor: wt('c3', 'correcao'), goe: wt('c3', 'goed'), wen: wt('c3', 'went'), por: wt('c3', 'porque') };
    cue(s3.cor, 'pop'); cue(s3.goe, 'stamp'); cue(s3.wen, 'ding'); cue(s3.por, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'CONVERSE E CORRIJA', t, t0, RB, 56);
      chat(430, 190, 'você escreve', ['I goed to the market.'], t, s3.goe - 0.5, s3.goe + 0.4, K(t, s3.goe - 0.6), { size: 50, wc: RA, tc: RA });
      card(660, 250, K(t, s3.wen - 0.3), () => { txt('a IA corrige', 140, 715, 32, { w: 900, align: 'left', color: '#1f9d55' }); txt('I went to the market.', 140, 810, 50, { w: 800, align: 'left', color: '#1f9d55', a: sm(t, s3.wen - 0.1, s3.wen + 0.2) }); });
      card(950, 230, K(t, s3.por - 0.5), () => { txt('e explica o porquê', 140, 1005, 32, { w: 900, align: 'left', color: RB }); txt('go  →  went', 140, 1080, 56, { w: 900, align: 'left' }); txt('passado irregular', 140, 1145, 34, { w: 800, align: 'left', color: MUTE, a: K(t, s3.por) }); });
      const kr = sm(t, s3.por + 0.2, s3.por + 0.5, outBack); if (kr > 0) { blk(100, 1260, 880 * kr, 110, LIME); txt('erro virou aula ✓', 540, 1322, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 2 de 4');
    }
    // ===== CENA 4: passo 3 =====
    const s4 = { cin: wt('c4', 'cinco'), fra: wt('c4', 'frase'), tes: wt('c4', 'teste') };
    cue(s4.cin, 'pop'); cue(s4.cin + 0.9, 'pop'); cue(s4.fra, 'ding'); cue(s4.tes, 'tada');
    const WORDS = [['luggage', 'bagagem'], ['ticket', 'passagem'], ['delay', 'atraso'], ['gate', 'portão'], ['receipt', 'recibo']];
    function scene4(t) {
      const t0 = B[3]; num('3', '5 PALAVRAS POR DIA', t, t0, RB, 52);
      WORDS.forEach(([en, pt], i) => { const k = sm(t, s4.cin + i * 0.3 - 0.1, s4.cin + i * 0.3 + 0.2, outBack); if (k > 0) { ga(k); blk(100, 430 + i * 100, 880, 86, '#fff'); txt(en, 140, 474 + i * 100, 46, { w: 900, align: 'left', color: RB }); txt(pt, 940, 474 + i * 100, 40, { w: 700, align: 'right', color: MUTE }); ga(1); } });
      card(960, 170, K(t, s4.fra), () => { txt('frase de exemplo', 140, 1005, 30, { w: 900, align: 'left', color: RA }); txt('Where is my luggage?', 140, 1075, 50, { w: 800, align: 'left' }); });
      const kt = sm(t, s4.tes - 0.1, s4.tes + 0.25, outBack); if (kt > 0) { blk(100, 1200, 880 * kt, 140, LIME); txt('MINI TESTE ✓', 540, 1270, 60, { w: 900, a: clamp(kt) }); }
      src('Passo 3 de 4');
    }
    // ===== CENA 5: passo 4 =====
    const s5 = { sim: wt('c5', 'simule'), fin: wt('c5', 'finja'), per: wt('c5', 'pergunta'), vez: wt('c5', 'vez') };
    cue(s5.sim, 'stamp'); cue(s5.fin, 'pop'); cue(s5.per, 'ding'); cue(s5.vez, 'tada');
    function scene5(t) {
      const t0 = B[4]; num('4', 'SIMULE SITUAÇÕES', t, t0, RB, 56);
      chat(430, 290, 'prompt', ['Finja ser atendente de hotel.', 'Faça uma pergunta em', 'inglês por vez.'], t, s5.fin - 0.2, s5.vez + 0.1, K(t, s5.fin - 0.3), { size: 40, lh: 66, wc: RB });
      card(760, 250, K(t, s5.per + 0.5), () => { txt('atendente (IA)', 140, 815, 32, { w: 900, align: 'left', color: '#1f9d55' }); txt('Good evening!', 140, 890, 46, { w: 800, align: 'left' }); txt('Do you have a reservation?', 140, 950, 46, { w: 800, align: 'left' }); });
      const ky = sm(t, s5.vez + 0.4, s5.vez + 0.7); if (ky > 0) { ga(ky); chat(1050, 150, 'você responde em inglês', ['Yes, my name is…'], t, s5.vez + 0.5, s5.vez + 1.4, 1, { size: 44, wc: RA }); ga(1); }
      const kr = sm(t, s5.vez + 1.2, s5.vez + 1.5, outBack); if (kr > 0) { blk(100, 1260, 880 * kr, 110, LIME); txt('treino de conversa ✓', 540, 1322, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 4 de 4');
    }
    // ===== CENA 6: aviso =====
    const s6 = { avi: wt('c6', 'aviso'), err: wt('c6', 'errar'), con: wt('c6', 'confira'), voz: wt('c6', 'voz'), qui: wt('c6', 'quinze') };
    cue(s6.avi, 'stamp'); cue(s6.con, 'pop'); cue(s6.voz, 'pop'); cue(s6.qui, 'tada');
    function scene6(t) {
      stamp('AVISO', 540, 300, prog(t, s6.avi - 0.1, s6.avi + 0.2), { col: RA, size: 96, rot: -0.04 });
      txt('a IA pode errar', 540, 470, 66, { w: 900, a: K(t, s6.err - 0.2) });
      tag('CONFIRA NO DICIONÁRIO', 540, 640, 50, RB, sm(t, s6.con - 0.1, s6.con + 0.2)); tag('FALE EM VOZ ALTA', 540, 790, 50, RA, sm(t, s6.voz - 0.1, s6.voz + 0.2));
      const kc = sm(t, s6.qui - 0.1, s6.qui + 0.25, outBack); if (kc > 0) { blk(100, 960, 880 * kc, 230, LIME); txt('15 MIN POR DIA', 540, 1030, 74, { w: 900, a: clamp(kc) }); txt('já é um bom começo', 540, 1130, 42, { w: 800, a: clamp(kc) }); }
      src('Constância vale mais que pressa');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'ingles', 1), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O PROMPT', 540, 270, 84, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('DA PROFESSORA DE INGLÊS?', 540, 385, 56, { w: 900, color: RB });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('INGLES', 0, 6, 130, { w: 900 }); ctx.restore(); }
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
