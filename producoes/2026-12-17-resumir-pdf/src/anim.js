/*
 * RESUMIR PDF COM IA, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'Objetivo', 'Formato', 'Antes x depois', 'Cuidado', 'Em partes', 'CTA'];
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
    const s1 = { vir: wt('c1', 'viram'), ler: wt('c1', 'ler'), faz: wt('c1', 'faz') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.vir, 'tada'); cue(s1.faz, 'ding'); cue(s1.faz + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('100 PÁGINAS', 540, 300, 140, { w: 900 }); txt('VIRAM 1', 540, 470, 150, { w: 900, color: RA, scale: 1 + 0.06 * pulse(t, s1.vir, 0.08, 0.25) }); txt('leitura de 2 minutos', 540, 610, 60, { w: 800, color: MUTE });
      const q = sm(t, s1.vir - 0.2, s1.vir + 0.7);
      for (let i = 9; i >= 0; i--) { const sp = (1 - q) * i; if (q > 0.97 && i > 0) continue; folha(150 + sp * 14 + q * 100, 760 + sp * 18, 380, 500, i === 0 ? (q < 0.5 ? '100 págs' : '1 pág') : null, i === 0 && q >= 0.5 ? LIME : '#fff'); }
      boneco(890, 1240, t, q > 0.6, 0.95);
      stamp('FAZ ASSIM', 420, 1440, prog(t, s1.faz - 0.1, s1.faz + 0.15), { col: RB, size: 66, rot: -0.04 });
      src('IA na prática · exemplo ilustrativo');
    }
    // ===== CENA 2: passo 1 =====
    const s2 = { ane: wt('c2', 'anexa'), diz: wt('c2', 'diz'), reu: wt('c2', 'reuniao'), pro: wt('c2', 'prova'), con: wt('c2', 'contrato') };
    cue(s2.ane, 'pop'); cue(s2.reu, 'pop'); cue(s2.pro, 'pop'); cue(s2.con, 'ding');
    function scene2(t) {
      const t0 = B[1]; num('1', 'O OBJETIVO', t, t0, RB, 88);
      const ka = K(t, s2.ane, 0.4); if (ka > 0) { ga(ka); const y = lerp(520, 450, outC(ka)); blk(100, y, 880, 130, LIME); txt('contrato-aluguel.pdf · 100 páginas', 540, y + 68, 42, { w: 900 }); ga(1); }
      chat(640, 400, 'VOCÊ', ['Resuma esse PDF.', 'Vou usar pra decidir', 'se assino o contrato.'], t, s2.diz, s2.reu - 0.2, K(t, s2.diz - 0.3));
      [['REUNIÃO', s2.reu], ['PROVA', s2.pro], ['CONTRATO', s2.con]].forEach(([s, tt], i) => tag(s, [230, 520, 830][i], 1200, 42, [RB, AMB, RA][i], prog(t, tt - 0.15, tt + 0.15)));
      txt('o objetivo muda o resumo', 540, 1350, 46, { w: 800, color: MUTE, a: K(t, s2.con + 0.2) });
      src('Passo 1 de 3');
    }
    // ===== CENA 3: passo 2, o formato =====
    const s3 = { ped: wt('c3', 'pede'), cin: wt('c3', 'cinco'), num: wt('c3', 'numeros'), pag: wt('c3', 'pagina') };
    cue(s3.cin, 'pop'); cue(s3.num, 'pop'); cue(s3.pag, 'ding');
    function scene3(t) {
      const t0 = B[2]; num('2', 'O FORMATO', t, t0, RA, 92);
      card(430, 990, sm(t, t0 + 0.1, t0 + 0.4), () => {
        txt('O PROMPT', 540, 495, 38, { w: 900, color: MUTE });
        txt('Me entregue em 1 página:', 150, 590, 48, { w: 800, align: 'left' });
        [['5 pontos principais', s3.cin], ['números e prazos', s3.num], ['a página de cada um', s3.pag]].forEach(([s, tt], i) => {
          const k = K(t, tt, 0.3); if (k <= 0) return; ga(k); const y = 750 + i * 210; blk(150, y - 65, 780, 140, i === 2 ? LIME : '#fff'); txt('✓', 220, y + 8, 76, { w: 900, color: RA }); txt(s, 290, y + 8, 48, { w: 900, align: 'left' }); ga(1); });
      });
      src('Passo 2 de 3');
    }
    // ===== CENA 4: antes x depois =====
    const s4 = { ant: wt('c4', 'antes'), vag: wt('c4', 'vago'), ago: wt('c4', 'agora'), pra: wt('c4', 'prazo'), mul: wt('c4', 'multa'), pag: wt('c4', 'pagina') };
    cue(s4.vag, 'stamp'); cue(s4.ago, 'pop'); cue(s4.pra, 'pop'); cue(s4.mul, 'pop'); cue(s4.pag, 'tada');
    function scene4(t) {
      const t0 = B[3];
      tag('ANTES', 540, 265, 56, RA, sm(t, t0 + 0.05, t0 + 0.4));
      chat(340, 370, '"resume isso"', ['O documento trata de um', 'contrato com diversas', 'cláusulas importantes.'], t, s4.ant + 0.2, s4.vag, K(t, t0 + 0.3), { size: 42, lh: 62 });
      stamp('VAGO', 830, 690, prog(t, s4.vag - 0.1, s4.vag + 0.15), { col: RA, size: 56, rot: -0.12 });
      tag('DEPOIS', 420, 830, 56, RB, prog(t, s4.ago - 0.15, s4.ago + 0.15));
      card(920, 520, K(t, s4.ago), () => {
        [['Prazo: 30 meses', 'pág. 12', s4.pra], ['Multa: 3 aluguéis', 'pág. 47', s4.mul]].forEach(([s, p, tt], i) => {
          const k = K(t, tt); if (k <= 0) return; ga(k); const y = 1030 + i * 210; txt(s, 150, y, 56, { w: 900, align: 'left' }); const kp = sm(t, s4.pag - 0.2, s4.pag + 0.15, outBack);
          if (kp > 0) { ctx.fillStyle = LIME; ctx.fillRect(150, y + 48, 240 * kp, 72); txt(p, 270, y + 86, 42, { w: 900, a: clamp(kp) }); } ga(1); });
      });
      src('Valores ilustrativos');
    }
    // ===== CENA 5: o erro comum =====
    const s5 = { cui: wt('c5', 'cuidado'), est: wt('c5', 'estudo'), pio: wt('c5', 'pior'), mei: wt('c5', 'meio') };
    cue(s5.cui, 'impact', { gain: 0.6 }); cue(s5.pio, 'pop'); cue(s5.mei, 'ding');
    function scene5(t) {
      const t0 = B[4];
      stamp('CUIDADO', 540, 300, prog(t, t0 + 0.05, t0 + 0.35), { col: RA, size: 130, rot: -0.03 });
      card(470, 960, sm(t, s5.est - 0.3, s5.est), () => {
        txt('QUANTO A IA APROVEITA', 540, 545, 46, { w: 900 }); txt('da informação, conforme onde ela está', 540, 610, 34, { w: 800, color: MUTE });
        const k = outC(prog(t, s5.est, s5.pio + 0.2)), x0 = 190, x1 = 890, y0 = 1180;
        ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x0, 700); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
        ctx.beginPath(); for (let i = 0; i <= 100 * k; i++) { const u = i / 100, v = 0.3 + 0.65 * Math.pow(2 * u - 1, 2) * (u < 0.5 ? 1 : 0.85); const x = x0 + u * (x1 - x0), y = y0 - v * 450; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.lineWidth = 14; ctx.strokeStyle = RB; ctx.lineJoin = 'round'; ctx.stroke();
        txt('começo', 265, 1240, 38, { w: 900 }); txt('meio', 540, 1240, 38, { w: 900, color: RA }); txt('fim', 830, 1240, 38, { w: 900 });
        const km = sm(t, s5.mei - 0.2, s5.mei + 0.2, outBack); if (km > 0) { ctx.beginPath(); ctx.arc(540, y0 - 0.3 * 450, 90 * km, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = RA; ctx.stroke(); }
        txt('curva simplificada', 540, 1340, 32, { w: 800, color: MUTE });
      });
      src('Liu et al., "Lost in the Middle", TACL 2024');
    }
    // ===== CENA 6: passo 3 =====
    const s6 = { man: wt('c6', 'manda'), jun: wt('c6', 'junta'), con: wt('c6', 'confere'), ori: wt('c6', 'original') };
    cue(s6.man, 'pop'); cue(s6.jun, 'tada'); cue(s6.ori, 'stamp');
    function scene6(t) {
      const t0 = B[5]; num('3', 'EM PARTES', t, t0, RB, 92);
      const q = sm(t, s6.jun - 0.1, s6.jun + 0.6);
      ['1–25', '26–50', '51–75', '76–100'].forEach((s, i) => { const k = sm(t, s6.man + i * 0.18, s6.man + i * 0.18 + 0.3, outBack); if (k <= 0 || q > 0.98) return; ga(clamp(k) * (1 - q)); const x = lerp(75 + i * 240, 390, q), y = lerp(520, 700, q); folha(x, y, 205, 330, s); ga(1); });
      if (q > 0.05) { ga(q); folha(330, 470, 420, 560, 'resumo final', LIME); ga(1); }
      const kc = K(t, s6.con); card(1110, 300, kc, () => { txt('CONFERE OS NÚMEROS', 540, 1200, 52, { w: 900 }); txt('NO ORIGINAL', 540, 1310, 62, { w: 900, color: RA }); });
      src('Passo 3 de 3');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'resumo'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER OS', 540, 270, 90, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('PROMPTS PRONTOS?', 540, 385, 86, { w: 900, color: RA });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-430, -110, 860, 220, LIME); txt('RESUMO', 0, 6, 170, { w: 900 }); ctx.restore(); }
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
