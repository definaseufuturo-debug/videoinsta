/*
 * ULTRAPROCESSADOS NA ESCOLA — debate A x B, estilo "jornal de dados" em papel quadriculado, 9:16.
 * Dados: Senado, Atlas Mundial da Obesidade 2026, PeNSE 2019, Idec. Neutro: sem fotos nem rostos.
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
    const GEO = env.geo || require('../assets/br.json');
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
    function header() { spaced('DEBATE · LANCHE NA ESCOLA', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const person = (x, y, s, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -34, 28, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.roundRect(-38, 6, 76, 82, 26); ctx.fill(); ctx.restore(); };
    function hbar(label, y, frac, k, col, valTxt, labelSize = 38) {
      txt(label, 540, y - 40, labelSize, { w: 900, a: clamp(k * 3) });
      ctx.fillStyle = INK; ctx.fillRect(108, y + 8, 880, 80); ctx.fillStyle = '#fff'; ctx.fillRect(100, y, 880, 80);
      ctx.fillStyle = col; ctx.fillRect(100, y, 880 * frac * outC(k), 80); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, y, 880, 80);
      if (valTxt && k > 0.5) txt(valTxt, 100 + 880 * frac * outC(k) + (frac > 0.5 ? -20 : 20), y + 42, 44, { w: 900, color: frac > 0.5 ? '#fff' : INK, align: frac > 0.5 ? 'right' : 'left' });
    }
    // salgadinho genérico (sem marca)
    function snack(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(-110, -150); for (let i = 0; i <= 10; i++) ctx.lineTo(-110 + i * 22, -150 + (i % 2 ? 18 : 0)); ctx.quadraticCurveTo(140, 0, 110, 150); for (let i = 10; i >= 0; i--) ctx.lineTo(-110 + i * 22, 150 - (i % 2 ? 18 : 0)); ctx.quadraticCurveTo(-140, 0, -110, -150); ctx.closePath();
      ctx.fillStyle = '#ffb21f'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -10, 78, 55, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2c14e'; for (const [a, b] of [[-30, -15], [20, -25], [8, 12]]) { ctx.beginPath(); ctx.ellipse(a, b, 28, 17, a / 40, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
      ctx.restore(); }
    // lata de refrigerante genérica
    function can(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
      ctx.beginPath(); ctx.roundRect(-85, -150, 170, 300, 26); ctx.fillStyle = '#7a3fb0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#d8d6cf'; ctx.fillRect(-82, -128, 164, 30); ctx.fillRect(-82, 100, 164, 30);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-70, 30); ctx.bezierCurveTo(-25, -50, 25, 80, 70, -20); ctx.stroke();
      ctx.fillStyle = '#fff'; for (const [a, b, r] of [[-30, -55, 11], [8, -70, 7], [35, 55, 13]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, TAU); ctx.fill(); } ctx.restore(); }
    function ban(x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = lerp(2, 1, outC(k)); ctx.scale(s, s); ga(clamp(k * 3)); ctx.strokeStyle = RA; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 0.707, -r * 0.707); ctx.lineTo(r * 0.707, r * 0.707); ctx.stroke(); ctx.restore(); ga(1); }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { pro: wt('c1', 'proibir'), sal: wt('c1', 'salgadinho'), ref: wt('c1', 'refrigerante'), cer: wt('c1', 'certo'), exa: wt('c1', 'exagero') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.sal, 'pop'); cue(s1.ref, 'pop'); cue(s1.cer, 'ding'); cue(s1.exa, 'scratch'); cue(s1.exa + 0.4, 'music', { part: 'groove' });
    function scene1(t) {
      txt('PROIBIR?', 540, 330, 200, { w: 900, color: RA });
      txt('SALGADINHO E REFRI', 540, 495, 78, { w: 900 });
      txt('NA ESCOLA', 540, 595, 78, { w: 900 });
      const a = 1 + 0.08 * pulse(t, s1.sal, 0.1, 0.25), b = 1 + 0.08 * pulse(t, s1.ref, 0.1, 0.25);
      snack(345, 900, 1.05 * a, -0.12); can(735, 900, 1.05 * b, 0.1);
      ban(540, 905, 235, prog(t, s1.ref + 0.25, s1.ref + 0.55));
      boxed('CERTO OU EXAGERO?', 540, 1320, 66, prog(t, s1.cer - 0.15, s1.cer + 0.2), { fill: LIME });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { qua: wt('c2', 'quarta'), com: wt('c2', 'comissao'), apr: wt('c2', 'aprovou'), ult: wt('c2', 'ultraprocessados'), ain: wt('c2', 'ainda'), lei: wt('c2', 'lei') };
    cue(s2.qua, 'pop'); cue(s2.apr, 'tada'); cue(s2.ult, 'pop'); cue(s2.ain, 'scratch'); cue(s2.lei, 'lock');
    function scene2(t) {
      spaced('QUARTA · 02/12/2026', 540, 250, 36, { w: 700, sp: 8 });
      txt('COMISSÃO DO SENADO', 540, 360, 68, { w: 900, scale: sm(t, s2.com - 0.25, s2.com + 0.15, outBack) });
      txt('APROVA PROIBIR A VENDA DE', 540, 465, 46, { w: 800, a: prog(t, s2.apr - 0.1, s2.apr + 0.2) });
      boxed('ULTRAPROCESSADOS', 540, 580, 66, prog(t, s2.ult - 0.15, s2.ult + 0.2), { fill: LIME });
      txt('em escolas públicas e particulares', 540, 685, 36, { w: 700, color: MUTE, a: prog(t, s2.ult + 0.2, s2.ult + 0.5) });
      const steps = [['1ª votação na comissão', true], ['2ª votação na comissão', false], ['Câmara dos Deputados', false]];
      steps.forEach(([l, ok], i) => { const k = sm(t, s2.apr + 0.2 + i * 0.35, s2.apr + 0.55 + i * 0.35, outBack); if (k <= 0) return; const y = 780 + i * 140; ga(clamp(k * 2)); blk(120, y, 840, 100, '#fff'); blk(145, y + 18, 64, 64, ok ? LIME : GREY); if (ok) txt('✓', 177, y + 52, 50, { w: 900 }); txt(l, 245, y + 53, 40, { w: 800, align: 'left' }); ga(1); });
      stamp('AINDA NÃO É LEI', 540, 1330, prog(t, s2.ain - 0.05, s2.ain + 0.35), { col: RA, size: 80, rot: -0.06 });
      src('Fonte: O Povo e O Tempo (02/12/2026) · PL 4.501/2020');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { pro: wt('c3', 'proibir'), tri: wt('c3', 'trinta'), sob: wt('c3', 'sobrepeso'), dob: wt('c3', 'dobro'), mun: wt('c3', 'mundo'), cea: wt('c3', 'ceara'), lei: wt('c3', 'lei') };
    cue(s3.pro, 'impact', { gain: 0.5 }); cue(s3.tri, 'tada'); cue(s3.dob, 'pop'); cue(s3.cea, 'ding'); cue(s3.lei, 'pop');
    function brasil(k, hi, cx, cy, s) { if (k <= 0) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of GEO) for (const r of e.p) for (const [x, y] of r) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const sc = s / Math.max(x1 - x0, y1 - y0); ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2); ga(clamp(k));
      for (const e of GEO) { ctx.beginPath(); for (const r of e.p) { r.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); } ctx.fillStyle = e.uf === 'CE' && hi > 0 ? RA : GREY; ctx.fill(); ctx.lineWidth = (e.uf === 'CE' && hi > 0 ? 4 : 2) / sc; ctx.strokeStyle = e.uf === 'CE' && hi > 0 ? INK : '#fff'; ctx.stroke(); }
      ctx.restore(); ga(1); }
    function scene3(t) {
      blk(60, 210, 960, 110, RA, sm(t, B[2] + 0.05, B[2] + 0.4)); txt('LADO A · PROIBIR', 540, 265, 50, { w: 900, color: '#fff', a: sm(t, B[2] + 0.2, B[2] + 0.5) });
      txt('SOBREPESO OU OBESIDADE, 5 A 19 ANOS', 540, 375, 32, { w: 800, color: MUTE, a: prog(t, s3.tri - 0.5, s3.tri - 0.2) });
      hbar('BRASIL', 465, 0.80, prog(t, s3.tri - 0.2, s3.tri + 0.7), RA, '38,4%', 36);
      hbar('MÉDIA DO MUNDO', 625, 0.80 * 20.7 / 38.4, prog(t, s3.dob - 0.2, s3.dob + 0.6), '#6b6860', '20,7%', 36);
      boxed('CERCA DE 17 MILHÕES NO BRASIL', 540, 790, 38, prog(t, s3.mun, s3.mun + 0.35));
      const m = prog(t, s3.cea - 0.4, s3.cea - 0.05), hi = prog(t, s3.cea - 0.05, s3.cea + 0.1);
      brasil(m, hi, 360, 1140, 530);
      const k = sm(t, s3.cea, s3.cea + 0.35, outBack);
      if (k > 0) { ctx.save(); ctx.translate(830, 1130); ctx.scale(k, k); blk(-185, -150, 370, 300, '#fff'); txt('CEARÁ', 0, -90, 60, { w: 900, color: RA }); txt('já tem lei', 0, -15, 40, { w: 800 }); txt('(2025): zerar', 0, 45, 36, { w: 700 }); txt('até 2027', 0, 100, 44, { w: 900 }); ctx.restore(); }
      src('Fontes: Atlas Mundial da Obesidade 2026 · Agência Brasil (09/2025)');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { nao: wt('c4', 'nao'), fam: wt('c4', 'familia'), red: wt('c4', 'rede'), doi: wt('c4', 'dois'), can: wt('c4', 'cantina'), que: wt('c4', 'quem', 1), fis: wt('c4', 'fiscalizar') };
    cue(s4.nao, 'impact', { gain: 0.5 }); cue(s4.fam, 'pop'); cue(s4.doi, 'tada'); cue(s4.can, 'pop'); cue(s4.fis, 'ding');
    function scene4(t) {
      blk(60, 210, 960, 110, RB, sm(t, B[3] + 0.05, B[3] + 0.4)); txt('LADO B · NÃO PROIBIR', 540, 265, 50, { w: 900, color: '#fff', a: sm(t, B[3] + 0.2, B[3] + 0.5) });
      const k = sm(t, s4.nao + 0.5, s4.nao + 0.95, outBack);
      if (k > 0) { ctx.save(); ctx.translate(540, 440); ctx.scale(k, k); blk(-440, -85, 880, 170, '#fff'); person(-340, -5, 0.9, RB); person(-255, 15, 0.65, INK); txt('A FAMÍLIA DECIDE', 90, -22, 52, { w: 900 }); txt('o que o filho come', 90, 38, 36, { w: 700, color: MUTE }); ctx.restore(); }
      const n = sm(t, s4.doi - 0.2, s4.doi + 0.25, outBack);
      if (n > 0) { txt('64,6%', 540, 690, 190, { w: 900, color: RB, scale: n }); txt('dos alunos da rede pública', 540, 830, 42, { w: 900, a: clamp(n) }); txt('estudam em escola SEM cantina', 540, 890, 42, { w: 900, a: clamp(n) });
        for (let i = 0; i < 3; i++) person(390 + i * 150, 1005, n, i < 2 ? RB : GREY); }
      const f = sm(t, s4.que - 0.15, s4.que + 0.25, outBack);
      if (f > 0) { ctx.save(); ctx.translate(540, 1290); ctx.scale(f, f); blk(-440, -90, 880, 180, LIME); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(-340, -14, 44, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-308, 18); ctx.lineTo(-268, 58); ctx.stroke(); txt('QUEM VAI', 70, -32, 60, { w: 900 }); txt('FISCALIZAR?', 70, 40, 60, { w: 900 }); ctx.restore(); }
      src('Fonte: PeNSE 2019/IBGE, análise Nupens/USP');
    }
    // ===== CENA 5: o dado que incomoda =====
    const s5 = { inc: wt('c5', 'incomoda'), sim: wt('c5', 'simulacao'), vin: wt('c5', 'vinte'), beb: wt('c5', 'bebida'), oit: wt('c5', 'oito'), sal: wt('c5', 'salgadinho') };
    cue(s5.inc, 'scratch'); cue(s5.vin, 'tada'); cue(s5.oit, 'ding'); cue(s5.sal + 0.5, 'lock');
    function scene5(t) {
      blk(60, 210, 960, 110, LIME, sm(t, B[4] + 0.05, B[4] + 0.4)); txt('O DADO QUE INCOMODA OS DOIS', 540, 265, 46, { w: 900, a: sm(t, B[4] + 0.2, B[4] + 0.5) });
      txt('SE AS CANTINAS PARASSEM DE VENDER', 540, 400, 36, { w: 900, a: prog(t, s5.inc + 0.3, s5.inc + 0.6) });
      txt('simulação do Idec (2025), 10 a 19 anos', 540, 455, 32, { w: 700, color: MUTE, a: prog(t, s5.inc + 0.3, s5.inc + 0.6) });
      const k1 = sm(t, s5.vin - 0.2, s5.vin + 0.25, outBack);
      if (k1 > 0) { can(250, 700, 0.8 * k1, -0.08); txt('-25%', 690, 665, 170, { w: 900, color: INK, scale: k1 }); txt('bebida adoçada', 690, 790, 44, { w: 800, a: clamp(k1) }); }
      const k2 = sm(t, s5.oit - 0.2, s5.oit + 0.25, outBack);
      if (k2 > 0) { snack(250, 1060, 0.8 * k2, 0.08); txt('-8%', 690, 1025, 170, { w: 900, color: RA, scale: k2 }); txt('salgadinho e guloseima', 690, 1150, 44, { w: 800, a: clamp(k2) }); }
      boxed('AJUDA. MAS NÃO RESOLVE TUDO.', 540, 1340, 44, prog(t, s5.sal + 0.5, s5.sal + 0.85));
      src('Fonte: Idec, 2025 · estimativa com dados da POF/IBGE 2017-2018');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('PROIBIR', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('NÃO PROIBIR', 0, 70, 44, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 190); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('HORÁRIO DE VERÃO', 540, 1115, 52, { w: 900, color: '#fff' }); txt('DEVIA VOLTAR?', 540, 1170, 40, { w: 800, color: '#fff' }); ga(1); }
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
      paper(t); header(); ctx.save(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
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
