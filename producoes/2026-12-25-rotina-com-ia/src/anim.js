/*
 * ROTINA COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const s1 = { tar: wt('c1', 'tarefas'), ban: wt('c1', 'bagunca'), pla: wt('c1', 'plano'), qua: wt('c1', 'quatro'), vej: wt('c1', 'veja') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.tar, 'stamp'); cue(s1.pla, 'ding'); cue(s1.qua, 'tada'); cue(s1.vej + 0.1, 'music', { part: 'groove' });
    const MESS = [['contas', 190, 640, -0.12], ['mercado', 560, 600, 0.09], ['relatório', 860, 680, -0.06], ['consulta', 250, 790, 0.1], ['estudar', 600, 800, -0.1], ['academia', 880, 850, 0.07]];
    const DIAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX'];
    function scene1(t) {
      txt('ORGANIZE SUA SEMANA', 540, 290, 80, { w: 900, color: RB, scale: sm(t, 0.1, 0.4, outBack) }); txt('COM A IA', 540, 410, 92, { w: 900, color: RB, scale: sm(t, 0.2, 0.5, outBack) });
      const mess = 1 - 0.75 * sm(t, s1.pla, s1.pla + 0.5);
      MESS.forEach(([s, x, y, r], i) => { const k = sm(t, s1.tar - 0.1 + i * 0.12, s1.tar + 0.2 + i * 0.12, outBack); if (k > 0) { ctx.save(); ga(mess); ctx.translate(x, y); ctx.rotate(r * (1 + Math.sin(t * 4 + i) * 0.2)); ctx.scale(k, k); const w = tw(s, 38, 900) + 50; ctx.fillStyle = INK; ctx.fillRect(-w / 2 + 6, -34 + 6, w, 68); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -34, w, 68); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2, -34, w, 68); txt(s, 0, 3, 38, { w: 900 }); ctx.restore(); } });
      txt('lista bagunçada', 540, 530, 40, { w: 800, color: MUTE, a: K(t, s1.tar) * mess });
      DIAS.forEach((d, i) => { const k = sm(t, s1.pla + i * 0.1, s1.pla + 0.3 + i * 0.1, outBack); if (k > 0) { ctx.save(); ctx.translate(140 + i * 200, 1060); ctx.scale(k, k); blk(-80, -90, 160, 180, i % 2 ? '#fff' : LIME); txt(d, 0, -45, 40, { w: 900 }); ctx.fillStyle = GREY; ctx.fillRect(-55, -5, 110, 14); ctx.fillRect(-55, 30, 80, 14); ctx.restore(); } });
      [1, 2, 3, 4].forEach((n, i) => { const k = sm(t, s1.qua + i * 0.3, s1.qua + 0.3 + i * 0.3, outBack); if (k > 0) { ctx.save(); ctx.translate(180 + i * 240, 1330); ctx.scale(k, k); blk(-70, -70, 140, 140, [RB, AMB, LIME, '#fff'][i]); txt(String(n), 0, 6, 96, { w: 900, color: i === 0 ? '#fff' : INK }); ctx.restore(); } });
      txt('4 passos simples', 540, 1470, 46, { w: 900, a: K(t, s1.qua) });
      src('IA na prática');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { tud: wt('c2', 'tudo'), tar: wt('c2', 'tarefas'), ord: wt('c2', 'ordem'), tem: wt('c2', 'tempo') };
    cue(s2.tud, 'stamp'); cue(s2.tar, 'pop'); cue(s2.ord, 'pop'); cue(s2.tem, 'tada');
    function scene2(t) {
      const t0 = B[1]; num('1', 'DESPEJE TUDO', t, t0, RB, 64);
      tag('SEM ORDEM', 300, 440, 46, RA, sm(t, s2.ord - 0.1, s2.ord + 0.2)); tag('TEMPO LIVRE', 760, 440, 46, RB, sm(t, s2.tem - 0.1, s2.tem + 0.2));
      chat(520, 380, 'prompt', ['Minhas tarefas: contas,', 'mercado, relatório, consulta,', 'estudar, academia.', 'Tenho 2 horas livres por dia.'], t, s2.tud - 0.1, s2.tem + 0.6, K(t, s2.tud - 0.3), { size: 40, lh: 68, wc: RB });
      const kr = sm(t, s2.tem + 0.7, s2.tem + 1.0, outBack); if (kr > 0) { blk(100, 980, 880 * kr, 130, LIME); txt('tudo fora da cabeça ✓', 540, 1045, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 1 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 3: passo 2 =====
    const s3 = { urg: wt('c3', 'urgente'), esp: wt('c3', 'esperar'), sem: wt('c3', 'semana'), dep: wt('c3', 'depois') };
    cue(s3.urg, 'stamp'); cue(s3.esp, 'pop'); cue(s3.sem, 'pop'); cue(s3.dep, 'tada');
    function scene3(t) {
      const t0 = B[2]; num('2', 'SEPARE O URGENTE', t, t0, RB, 56);
      const ku = sm(t, s3.urg - 0.1, s3.urg + 0.25, outBack), kw = sm(t, s3.esp - 0.1, s3.esp + 0.25, outBack);
      if (ku > 0) { ga(ku); blk(60, 440, 450, 70, RA); txt('URGENTE', 285, 478, 44, { w: 900, color: '#fff' }); blk(60, 510, 450, 330, '#fff'); ['relatório', 'consulta', 'contas'].forEach((s, i) => txt(s, 100, 575 + i * 100, 48, { w: 800, align: 'left', a: sm(t, s3.sem + i * 0.15 - 0.2, s3.sem + i * 0.15 + 0.1) })); ga(1); }
      if (kw > 0) { ga(kw); blk(570, 440, 450, 70, RB); txt('PODE ESPERAR', 795, 478, 40, { w: 900, color: '#fff' }); blk(570, 510, 450, 330, '#fff'); ['estudar', 'academia', 'mercado'].forEach((s, i) => txt(s, 610, 575 + i * 100, 48, { w: 800, align: 'left', a: sm(t, s3.dep + i * 0.15 - 0.2, s3.dep + i * 0.15 + 0.1) })); ga(1); }
      chat(920, 190, 'prompt', ['O que precisa sair essa semana?'], t, s3.urg, s3.dep, K(t, s3.urg - 0.2), { size: 38, wc: RB });
      const kr = sm(t, s3.dep + 0.6, s3.dep + 0.9, outBack); if (kr > 0) { blk(100, 1170, 880 * kr, 110, LIME); txt('prioridade clara ✓', 540, 1232, 48, { w: 900, a: clamp(kr) }); }
      src('Passo 2 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 4: passo 3 =====
    const s4 = { pla: wt('c4', 'plano'), dia: wt('c4', 'dia'), tre: wt('c4', 'tres'), dif: wt('c4', 'dificil') };
    cue(s4.pla, 'pop'); cue(s4.dia, 'pop'); cue(s4.tre, 'ding'); cue(s4.dif, 'tada');
    const PLAN = [['SEG', 'relatório', 'contas', 'folga'], ['TER', 'consulta', 'mercado', 'folga'], ['QUA', 'relatório', 'estudar', 'folga'], ['QUI', 'contas', 'academia', 'folga'], ['SEX', 'estudar', 'mercado', 'folga']];
    function scene4(t) {
      const t0 = B[3]; num('3', 'PLANO DIA A DIA', t, t0, RB, 56);
      PLAN.forEach((r, i) => { const tt = s4.pla + 0.1 + i * 0.35, k = sm(t, tt, tt + 0.25, outBack); if (k > 0) { ga(k); const y = 420 + i * 125; blk(60, y, 140, 100, [RB, RA, RB, RA, RB][i]); txt(r[0], 130, y + 52, 40, { w: 900, color: '#fff' }); [1, 2, 3].forEach((c, j) => { const x = 230 + j * 270; blk(x, y, 250, 100, j === 0 ? AMB : (c === 3 ? LIME : '#fff')); txt(r[c], x + 125, y + 52, 34, { w: 900 }); }); ga(1); } });
      const kb = sm(t, s4.tre - 0.1, s4.tre + 0.25, outBack); if (kb > 0) { blk(100, 1080, 880 * kb, 100, '#fff'); txt('MÁXIMO 3 POR DIA', 540, 1140, 48, { w: 900, a: clamp(kb) }); }
      const kd = sm(t, s4.dif - 0.1, s4.dif + 0.25, outBack); if (kd > 0) { blk(100, 1220, 880 * kd, 100, AMB); txt('A MAIS DIFÍCIL PRIMEIRO ✓', 540, 1280, 46, { w: 900, a: clamp(kd) }); }
      src('Passo 3 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 5: passo 4 =====
    const s5 = { pro: wt('c5', 'procrastinacao'), que: wt('c5', 'quebrar'), dez: wt('c5', 'dez'), pri: wt('c5', 'primeiro'), ver: wt('c5', 'vergonha') };
    cue(s5.pro, 'stamp'); cue(s5.que, 'pop'); cue(s5.dez, 'ding'); cue(s5.pri, 'pop'); cue(s5.ver, 'tada');
    function scene5(t) {
      const t0 = B[4]; num('4', 'QUEBRE A TAREFA', t, t0, RB, 56);
      card(420, 130, K(t, s5.pro), () => { txt('a tarefa que você adia', 140, 455, 30, { w: 900, align: 'left', color: RA }); txt('Fazer o relatório', 140, 515, 52, { w: 900, align: 'left' }); });
      [['1', 'Abrir o arquivo'], ['2', 'Escrever o título'], ['3', 'Listar 3 tópicos']].forEach(([n, s], i) => { const tt = [s5.que, s5.dez, s5.pri][i]; const k = sm(t, tt - 0.1, tt + 0.25, outBack); if (k > 0) { ga(k); const y = 600 + i * 140; blk(100, y, 880, 110, i === 0 ? LIME : '#fff'); txt(n, 150, y + 58, 52, { w: 900, color: RB }); txt(s, 220, y + 58, 46, { w: 800, align: 'left' }); txt('10 min', 940, y + 58, 36, { w: 900, align: 'right', color: MUTE }); ga(1); } });
      const kr = sm(t, s5.ver - 0.1, s5.ver + 0.25, outBack); if (kr > 0) { blk(100, 1060, 880 * kr, 120, AMB); txt('1º PASSO MINÚSCULO ✓', 540, 1126, 52, { w: 900, a: clamp(kr) }); }
      src('Passo 4 de 4 · exemplo ilustrativo');
    }
    // ===== CENA 6: erro comum =====
    const s6 = { err: wt('c6', 'erro'), fol: wt('c6', 'folga'), int: wt('c6', 'intervalo'), sug: wt('c6', 'sugestao'), aju: wt('c6', 'ajuste') };
    cue(s6.err, 'stamp'); cue(s6.fol, 'pop'); cue(s6.int, 'pop'); cue(s6.aju, 'tada');
    function scene6(t) {
      stamp('ERRO COMUM', 540, 300, prog(t, s6.err - 0.1, s6.err + 0.2), { col: RA, size: 92, rot: -0.04 });
      txt('agenda sem folga', 540, 460, 56, { w: 900, a: K(t, s6.err + 0.3) });
      const kb = sm(t, s6.err + 0.4, s6.err + 0.8); ctx.fillStyle = INK; ctx.fillRect(108, 548, 864, 84); ctx.fillStyle = '#fff'; ctx.fillRect(100, 540, 864, 84); for (let i = 0; i < 8; i++) { const on = i / 8 < kb; if (on) { ctx.fillStyle = (i === 5 && t > s6.int - 0.1) ? LIME : RA; ctx.fillRect(104 + i * 107, 544, 99, 76); } } ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, 540, 864, 84);
      tag('PEÇA 1 INTERVALO POR DIA', 540, 760, 46, RB, sm(t, s6.int - 0.1, s6.int + 0.2));
      const kc = sm(t, s6.sug - 0.1, s6.sug + 0.25, outBack); if (kc > 0) { blk(100, 880, 880 * kc, 230, LIME); txt('O PLANO É UMA SUGESTÃO', 540, 950, 54, { w: 900, a: clamp(kc) }); txt('AJUSTE QUANDO MUDAR', 540, 1045, 54, { w: 900, a: clamp(kc) }); }
      src('Revise o plano com frequência');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'rotina'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O PROMPT', 540, 270, 84, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('PRA ORGANIZAR A SEMANA?', 540, 385, 54, { w: 900, color: RB });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('ROTINA', 0, 6, 130, { w: 900 }); ctx.restore(); }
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
