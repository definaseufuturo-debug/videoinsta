/*
 * CARRO ELÉTRICO CHINÊS — debate A x B, estilo "jornal de dados" em papel quadriculado, 9:16.
 * Dados: Fenabrave, Gecex-Camex. Neutro: sem fotos nem rostos.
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
    function header() { spaced('DEBATE · CARRO ELÉTRICO CHINÊS', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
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
    // relógio de parede genérico; h em horas decimais
    function clock(x, y, r, h) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(10, 10, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = r * 0.07; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.lineWidth = i % 3 ? 5 : 11; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.76, -Math.cos(a) * r * 0.76); ctx.lineTo(Math.sin(a) * r * 0.87, -Math.cos(a) * r * 0.87); ctx.stroke(); }
      const hand = (a, len, w, col) => { ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * len, -Math.cos(a) * len); ctx.stroke(); };
      hand((h % 12) / 12 * TAU, r * 0.46, r * 0.085, INK); hand((h % 1) * TAU, r * 0.7, r * 0.05, RA); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, TAU); ctx.fill(); ctx.restore(); }
    function sun(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.35); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65); ctx.stroke(); } ctx.fillStyle = '#ffb21f'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
    function moon(x, y, r) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0.22 * Math.PI, 1.73 * Math.PI, false); ctx.quadraticCurveTo(-r * 0.35, -r * 0.05, Math.cos(0.22 * Math.PI) * r, Math.sin(0.22 * Math.PI) * r); ctx.closePath(); ctx.fillStyle = RB; ctx.fill(); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    const PUR = '#7a5cd6', GRN = '#1a9e72', AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    // carro genérico (sem marca) com raio
    function car(x, y, s, col, bolt = true) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-120, 20); ctx.lineTo(-120, -10); ctx.quadraticCurveTo(-110, -25, -70, -30); ctx.lineTo(-40, -65); ctx.quadraticCurveTo(-30, -72, -10, -72); ctx.lineTo(50, -72); ctx.quadraticCurveTo(70, -72, 85, -40); ctx.lineTo(110, -30); ctx.quadraticCurveTo(125, -25, 125, 0); ctx.lineTo(125, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(-20, -58); ctx.lineTo(45, -58); ctx.lineTo(70, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const wx of [-68, 72]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(wx, 24, 27, 0, TAU); ctx.fill(); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(wx, 24, 10, 0, TAU); ctx.fill(); }
      if (bolt) { ctx.fillStyle = LIME; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(-16, 6); ctx.lineTo(-2, 6); ctx.lineTo(-8, 28); ctx.lineTo(16, -4); ctx.lineTo(2, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.restore(); }
    function factory(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.fillStyle = col;
      ctx.fillRect(-100, -20, 200, 120); ctx.strokeRect(-100, -20, 200, 120); ctx.beginPath(); ctx.moveTo(-100, -20); ctx.lineTo(-100, -70); ctx.lineTo(-50, -20); ctx.lineTo(-50, -70); ctx.lineTo(0, -20); ctx.lineTo(0, -70); ctx.lineTo(50, -20); ctx.lineTo(100, -20); ctx.lineTo(100, 100); ctx.lineTo(-100, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.fillRect(60, -130, 28, 112); ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { ctx.fillRect(-80 + i * 55, 20, 36, 34); ctx.strokeRect(-80 + i * 55, 20, 36, 34); } ctx.restore(); }
    function coin(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(8, 8, 90, 0, TAU); ctx.fill(); ctx.fillStyle = AMB; ctx.beginPath(); ctx.arc(0, 0, 90, 0, TAU); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); txt('R$', 0, 6, 80, { w: 900 }); ctx.restore(); }
    function note(lines, x, y, size, o = {}) { lines.forEach((l, i) => txt(l, x, y + i * size * 1.25, size, o)); }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { car: wt('c1', 'carro'), ele: wt('c1', 'eletrico'), chi: wt('c1', 'chines'), bom: wt('c1', 'bom'), bol: wt('c1', 'bolso'), rui: wt('c1', 'ruim'), ind: wt('c1', 'industria') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.car, 'pop'); cue(s1.ele, 'pop'); cue(s1.chi, 'ding'); cue(s1.bom, 'pop'); cue(s1.rui, 'pop'); cue(s1.ind + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('CARRO', 540, 290, 130, { w: 900, scale: sm(t, s1.car - 0.1, s1.car + 0.2, outBack) });
      txt('ELÉTRICO', 540, 450, 170, { w: 900, color: GRN, scale: sm(t, s1.ele - 0.1, s1.ele + 0.2, outBack) });
      txt('CHINÊS', 540, 625, 170, { w: 900, color: RA, scale: sm(t, s1.chi - 0.1, s1.chi + 0.25, outBack) });
      const kc = outBack(prog(t, s1.car, s1.car + 0.5)); if (kc > 0) car(540, 860, 1.6 * kc, GRN);
      txt('BOM PRO BOLSO?', 540, 1085, 92, { w: 900, color: RA, scale: sm(t, s1.bom - 0.1, s1.bom + 0.25, outBack) });
      txt('OU', 540, 1175, 50, { w: 900, color: MUTE, a: prog(t, s1.rui - 0.2, s1.rui) });
      txt('RUIM PRA INDÚSTRIA?', 540, 1265, 80, { w: 900, color: RB, scale: sm(t, s1.rui - 0.05, s1.rui + 0.3, outBack) });
      const k1 = outBack(prog(t, s1.bol, s1.bol + 0.4)), k2 = outBack(prog(t, s1.ind, s1.ind + 0.4));
      if (k1 > 0) coin(250, 1440, 0.62 * k1); if (k2 > 0) factory(830, 1440, 0.62 * k2, RB);
      txt('x', 540, 1440, 70, { w: 900, color: MUTE, a: clamp(k2 * 2) });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { nov: wt('c2', 'novembro'), vin: wt('c2', 'vinte'), qua: wt('c2', 'quatorze'), byd: wt('c2', 'byd'), seis: wt('c2', 'seis'), bat: wt('c2', 'bateria') };
    cue(s2.vin, 'tada'); cue(s2.qua, 'pop'); cue(s2.byd, 'impact', { gain: 0.5 }); cue(s2.seis, 'pop'); cue(s2.bat, 'ding');
    function scene2(t) {
      spaced('BRASIL · NOVEMBRO DE 2026', 540, 250, 40, { w: 700, sp: 9 });
      txt('ELETRIFICADOS (HÍBRIDOS + ELÉTRICOS) NAS VENDAS', 540, 340, 30, { w: 800, color: MUTE, a: prog(t, s2.nov - 0.1, s2.nov + 0.3) });
      hbar('NOV/2026', 450, 0.283 / 0.4, prog(t, s2.vin - 0.1, s2.vin + 0.8), GRN, '28,3%');
      hbar('NOV/2025', 630, 0.142 / 0.4, prog(t, s2.qua - 0.1, s2.qua + 0.7), '#a9a69c', '14,2%');
      const k = prog(t, s2.byd - 0.2, s2.byd + 0.3);
      if (k > 0) { txt('BYD: 6 EM CADA 10', 540, 880, 78, { w: 900, color: GRN, scale: outBack(k) }); txt('elétricos 100% a bateria (jan a nov/2026)', 540, 955, 36, { w: 800, a: k }); }
      for (let i = 0; i < 10; i++) { const kk = prog(t, s2.seis - 0.1 + i * 0.07, s2.seis + 0.2 + i * 0.07), on = i < 6; if (kk > 0) { ga(kk); car(120 + i * 92, 1110, 0.36 * outBack(kk), on ? GRN : GREY, false); ga(1); } }
      stamp('UMA MARCA LIDERA', 540, 1330, prog(t, s2.bat - 0.1, s2.bat + 0.3), { size: 72, rot: -0.04 });
      src('Fonte: Fenabrave via Vrum (dez/2026)');
    }
    // ===== CENA 3: LADO A =====
    const s3 = { bol: wt('c3', 'bolso'), duz: wt('c3', 'duzentos'), tri: wt('c3', 'triplo'), nov: wt('c3', 'nove', 1), vin: wt('c3', 'vinte'), chi: wt('c3', 'chinesas'), con: wt('c3', 'concorrencia'), pre: wt('c3', 'preco') };
    cue(s3.bol, 'impact', { gain: 0.5 }); cue(s3.duz, 'pop'); cue(s3.tri, 'tada'); cue(s3.nov, 'pop'); cue(s3.chi, 'ding'); cue(s3.con, 'pop'); cue(s3.pre, 'minus');
    function scene3(t) {
      side(2, RA, 'LADO A · BOLSO');
      txt('ELÉTRICOS 100% A BATERIA VENDIDOS, JAN A NOV', 540, 385, 30, { w: 800, color: MUTE, a: prog(t, s3.duz - 0.4, s3.duz) });
      hbar('2026', 480, 1, prog(t, s3.duz - 0.1, s3.duz + 0.8), RA, '208,9 mil');
      hbar('2025', 640, 67875 / 208961, prog(t, s3.tri - 0.5, s3.tri + 0.3), '#a9a69c', '67,9 mil');
      const kt = prog(t, s3.tri - 0.1, s3.tri + 0.3); if (kt > 0) txt('MAIS QUE O TRIPLO', 540, 810, 54, { w: 900, color: RA, scale: outBack(kt) });
      txt('9 DE 21', 540, 920, 120, { w: 900, color: RA, scale: sm(t, s3.nov - 0.1, s3.nov + 0.3, outBack) });
      txt('das marcas mais vendidas são chinesas (nov/2026)', 540, 1010, 34, { w: 800, a: prog(t, s3.nov, s3.nov + 0.3) });
      for (let i = 0; i < 21; i++) { const kk = prog(t, s3.nov + 0.1 + i * 0.03, s3.nov + 0.3 + i * 0.03), on = i < 9, r = (i / 7) | 0, c = i % 7; if (kk > 0) { ga(kk); ctx.fillStyle = on ? RA : GREY; ctx.fillRect(190 + c * 100, 1060 + r * 70, 80, 52); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(190 + c * 100, 1060 + r * 70, 80, 52); ga(1); } }
      const ka = prog(t, s3.con - 0.1, s3.con + 0.3); if (ka > 0) { ga(ka); blk(100, 1300, 880, 150, '#fff'); txt('QUEM DEFENDE DIZ:', 540, 1340, 30, { w: 800, color: MUTE }); txt('mais concorrência pressiona o preço', 540, 1400, 42, { w: 900 }); ga(1); }
      src('Fonte: Fenabrave via Vrum (dez/2026)');
    }
    // ===== CENA 4: LADO B =====
    const s4 = { ind: wt('c4', 'industria'), zer: wt('c4', 'zerou'), kit: wt('c4', 'kits'), pro: wt('c4', 'pronto'), tri: wt('c4', 'trinta'), anf: wt('c4', 'anfavea'), tra: wt('c4', 'trabalhadores'), gov: wt('c4', 'governo', 1), emi: wt('c4', 'emissoes'), bah: wt('c4', 'bahia') };
    cue(s4.ind, 'impact', { gain: 0.5 }); cue(s4.zer, 'minus'); cue(s4.tri, 'pop'); cue(s4.anf, 'scratch'); cue(s4.gov, 'pop'); cue(s4.bah, 'ding');
    function scene4(t) {
      side(3, RB, 'LADO B · INDÚSTRIA');
      txt('IMPOSTO DE IMPORTAÇÃO, 2026', 540, 385, 32, { w: 900, color: MUTE, a: prog(t, s4.zer - 0.3, s4.zer) });
      hbar('KIT DESMONTADO (até 31/12, cota de US$ 463 mi)', 490, 0.35 * 0.0 + 0.0, prog(t, s4.zer - 0.1, s4.zer + 0.5), RB, '0%', 30);
      hbar('CARRO PRONTO IMPORTADO (desde 1º/7)', 660, 1, prog(t, s4.tri - 0.2, s4.tri + 0.6), RB, '35%', 30);
      const ka = prog(t, s4.anf - 0.1, s4.anf + 0.3), kg = prog(t, s4.gov - 0.1, s4.gov + 0.3);
      if (ka > 0) { ctx.save(); ga(ka); blk(60, 840, 450, 360, '#fff'); txt('ANFAVEA', 285, 890, 44, { w: 900, color: RB }); txt('(montadoras)', 285, 930, 28, { w: 700, color: MUTE }); note(['diz que prejudica', 'trabalhadores,', 'fábricas e', 'autopeças'], 285, 990, 36, { w: 800 }); ctx.restore(); ga(1); }
      if (kg > 0) { ctx.save(); ga(kg); blk(570, 840, 450, 360, '#fff'); txt('GOVERNO', 795, 890, 44, { w: 900, color: MUTE }); txt('(MDIC)', 795, 930, 28, { w: 700, color: MUTE }); note(['diz que ajuda a', 'reduzir emissões', 'e que a BYD já', 'monta na Bahia'], 795, 990, 36, { w: 800 }); ctx.restore(); ga(1); }
      src('Fontes: Autopapo (jul/2026) · Olhar Digital (jun/2026) · Gecex-Camex');
    }
    // ===== CENA 5: o dado que incomoda =====
    const s5 = { inc: wt('c5', 'incomoda'), jan: wt('c5', 'janeiro'), kit: wt('c5', 'kits'), tri: wt('c5', 'trinta'), ben: wt('c5', 'beneficio'), pre: wt('c5', 'preco'), mar: wt('c5', 'marca') };
    cue(s5.inc, 'scratch'); cue(s5.jan, 'pop'); cue(s5.tri, 'tada'); cue(s5.ben, 'stamp'); cue(s5.mar, 'ding');
    function scene5(t) {
      side(4, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      txt('IMPOSTO SOBRE KITS DESMONTADOS (BYD E OUTRAS)', 540, 395, 30, { w: 900, color: MUTE, a: prog(t, s5.inc, s5.inc + 0.4) });
      const kl = prog(t, s5.inc + 0.2, s5.inc + 0.7), kr = prog(t, s5.jan - 0.1, s5.jan + 0.3);
      if (kl > 0) { ctx.save(); ctx.translate(290, 640); ctx.scale(outBack(kl), outBack(kl)); blk(-210, -170, 420, 340, '#fff'); txt('ATÉ 31/12/2026', 0, -120, 30, { w: 900, color: MUTE }); txt('0%', 0, -10, 140, { w: 900, color: GRN }); txt('cota de US$ 463 mi', 0, 100, 30, { w: 800, color: MUTE }); ctx.restore(); }
      if (kr > 0) { ctx.save(); ctx.translate(790, 640); ctx.scale(outBack(kr), outBack(kr)); blk(-210, -170, 420, 340, '#fff'); txt('A PARTIR DE 1º/1/2027', 0, -120, 30, { w: 900, color: MUTE }); txt('35%', 0, -10, 140, { w: 900, color: RA }); txt('mesmo do carro pronto', 0, 100, 30, { w: 800, color: MUTE }); ctx.restore(); }
      if (kr > 0) { ga(kr); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(470, 625); ctx.lineTo(560, 625); ctx.lineTo(560, 590); ctx.lineTo(610, 640); ctx.lineTo(560, 690); ctx.lineTo(560, 655); ctx.lineTo(470, 655); ctx.closePath(); ctx.fill(); ga(1); }
      stamp('O BENEFÍCIO ACABA', 540, 1050, prog(t, s5.ben - 0.05, s5.ben + 0.3), { size: 80, rot: -0.04 });
      const kp = prog(t, s5.pre - 0.1, s5.pre + 0.3); if (kp > 0) { ga(kp); blk(100, 1200, 880, 170, '#fff'); txt('E O PREÇO PRA VOCÊ?', 540, 1250, 36, { w: 900, color: MUTE }); txt('depende de cada marca repassar ou não', 540, 1320, 42, { w: 900 }); ga(1); }
      src('Fontes: Autopapo (jul/2026) · Canaltech · Gecex-Camex');
    }
    // ===== CENA 6: CTA =====
    const s6 = { voc: wt('c6', 'voce'), a: wt('c6', 'a'), ou: wt('c6', 'ou'), com: wt('c6', 'comenta'), mar: wt('c6', 'marca'), ama: wt('c6', 'amanha'), nuc: wt('c6', 'nuclear'), seg: wt('c6', 'segue') };
    cue(B[5], 'music', { part: 'outro' }); cue(s6.a, 'pop'); cue(s6.ou + 0.25, 'pop'); cue(s6.com, 'notif'); cue(s6.seg + 0.2, 'tap'); cue(s6.seg + 0.25, 'success');
    function scene6(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, s6.voc - 0.2, s6.voc + 0.15, outBack) });
      const ka = sm(t, s6.a - 0.1, s6.a + 0.25, outBack), kb = sm(t, s6.ou + 0.1, s6.ou + 0.45, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('BOLSO', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('INDÚSTRIA', 0, 70, 46, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s6.com - 0.15, s6.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s6.mar - 0.1, s6.mar + 0.2) });
      const ak = prog(t, s6.ama - 0.1, s6.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 160); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('ENERGIA NUCLEAR', 540, 1115, 56, { w: 900, color: '#fff' });  ga(1); }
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
      ctx.t = t; paper(t); header(); ctx.save(); sceneFns[i](t); ctx.restore(); scr(); ctx.globalAlpha = 1;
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
