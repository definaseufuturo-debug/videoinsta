/*
 * 10% DO GARÇOM — debate A x B, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const NAMES = ['Gancho', 'O fato', 'No mundo', 'Lado A', 'Lado B', 'Dado que incomoda', 'CTA'];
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
    function header() { spaced('DEBATE · GORJETA', 540, 120, 30, { w: 600, sp: 9, color: INK }); ctx.fillStyle = INK; ctx.fillRect(140, 150, 800, 3); }
    function blk(x, y, w, h, fill, k = 1) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w * k, h); ctx.fillStyle = fill; ctx.fillRect(x, y, w * k, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w * k, h); }
    const wrap = (s, x, y, size, o = {}) => { const ls = s.split('\n'); ls.forEach((l, i) => txt(l, x, y + i * size * 1.15, size, o)); };
    function src(s) { txt(s, 540, 1690, 24, { w: 600, color: MUTE }); }


    const AMB = '#ffb21f';
    const side = (k, col, label, tc = '#fff') => { blk(60, 210, 960, 110, col, sm(ctx.t, B[k] + 0.05, B[k] + 0.4)); txt(label, 540, 265, 48, { w: 900, color: tc, a: sm(ctx.t, B[k] + 0.2, B[k] + 0.5) }); };
    const K = (t, t0, d = 0.3) => prog(t, t0 - 0.12, t0 - 0.12 + d);
    function card(y, h, k, fn) { if (k <= 0) return; ga(k); blk(100, y, 880, h, '#fff'); fn(); ga(1); }

    // ---------------- mapa e desenhos ----------------
    const MUNDO = require('../assets/mundo.json').paises;
    const MAP = { x: 60, y: 290, w: 960, h: 550, lon0: -130, lon1: 155, latc: 14 };
    const MS = MAP.w / (MAP.lon1 - MAP.lon0);
    const MP = (lon, lat) => [MAP.x + (lon - MAP.lon0) * MS, MAP.y + MAP.h / 2 - (lat - MAP.latc) * MS];
    function mapa(cores) {
      ctx.save(); ctx.fillStyle = INK; ctx.fillRect(MAP.x + 8, MAP.y + 8, MAP.w, MAP.h); ctx.fillStyle = '#dfe8ee'; ctx.fillRect(MAP.x, MAP.y, MAP.w, MAP.h);
      ctx.beginPath(); ctx.rect(MAP.x, MAP.y, MAP.w, MAP.h); ctx.clip();
      for (const p of MUNDO) { const c = cores[p.iso]; ctx.beginPath(); for (const poly of p.poly) for (const r of (Array.isArray(poly[0][0]) ? poly : [poly])) { r.forEach(([x, y], i) => { const q = MP(x, -y); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
        ctx.fillStyle = c || '#c9c7bf'; ctx.fill('evenodd'); ctx.lineWidth = 1; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(MAP.x, MAP.y, MAP.w, MAP.h);
    }
    function pino(lon, lat, col, k) { if (k <= 0) return; const [x, y] = MP(lon, lat); ctx.beginPath(); ctx.arc(x, y, 40 + 50 * (1 - outC(k)), 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = col; ga(k); ctx.stroke(); ga(1); }
    // garçom genérico com bandeja
    function garcom(x, y, s, bob = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.arc(0, -170, 46, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -115); ctx.lineTo(0, 20); ctx.moveTo(0, 20); ctx.lineTo(-45, 145); ctx.moveTo(0, 20); ctx.lineTo(45, 145); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -85); ctx.lineTo(-60, -10); ctx.moveTo(0, -85); ctx.lineTo(70, -55); ctx.lineTo(115, -130 + bob); ctx.stroke();
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(55, -145 + bob); ctx.lineTo(195, -145 + bob); ctx.stroke();
      ctx.fillStyle = AMB; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(125, -153 + bob, 45, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = RA; ctx.beginPath(); ctx.moveTo(-28, -115); ctx.lineTo(0, -102); ctx.lineTo(28, -115); ctx.lineTo(28, -88); ctx.lineTo(0, -102); ctx.lineTo(-28, -88); ctx.closePath(); ctx.fill(); ctx.restore(); }

    // ===== CENA 1: gancho (já é a capa) =====
    const s1 = { dez: wt('c1', 'dez'), gar: wt('c1', 'garcom'), obr: wt('c1', 'obrigatorios') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.gar, 'pop'); cue(s1.obr, 'ding'); cue(s1.obr + 0.4, 'music', { part: 'groove' });
    function scene1(t) {
      txt('10%', 540, 370, 330, { w: 900, color: RA, scale: 1 + 0.06 * pulse(t, s1.dez, 0.08, 0.25) });
      txt('DO GARÇOM', 540, 600, 130, { w: 900 });
      txt('DEVIAM SER', 540, 770, 100, { w: 900 });
      txt('OBRIGATÓRIOS?', 540, 910, 112, { w: 900, color: RB, scale: 1 + 0.05 * pulse(t, s1.obr, 0.08, 0.25) });
      garcom(500, 1210, 1.05, 6 * Math.sin(t * 5));
      boxed('SIM', 200, 1430, 70, K(t, s1.gar), { fill: RA, tc: '#fff' });
      boxed('NÃO', 880, 1430, 70, K(t, s1.obr), { fill: RB, tc: '#fff' });
      src('Debate com dados · fontes na legenda');
    }
    // ===== CENA 2: o fato =====
    const s2 = { nao: wt('c2', 'nao'), tax: wt('c2', 'taxa'), lei: wt('c2', 'lei'), esp: wt('c2', 'espontanea'), tir: wt('c2', 'tirar') };
    cue(s2.nao, 'stamp'); cue(s2.tax, 'pop'); cue(s2.esp, 'ding'); cue(s2.tir, 'scratch');
    function scene2(t) {
      txt('HOJE, NO BRASIL:', 540, 270, 64, { w: 900 });
      card(350, 760, sm(t, B[1], B[1] + 0.35), () => {
        txt('A CONTA', 540, 430, 54, { w: 900 }); ctx.fillStyle = INK; ctx.fillRect(160, 475, 760, 4);
        txt('comida e bebida', 170, 560, 46, { w: 800, align: 'left' }); txt('R$ 200', 910, 560, 50, { w: 900, align: 'right' });
        const k = K(t, s2.tax); txt('serviço 10%', 170, 650, 46, { w: 800, align: 'left', color: RA, a: k }); txt('R$ 20', 910, 650, 50, { w: 900, align: 'right', color: RA, a: k });
        const x = outC(prog(t, s2.tir - 0.1, s2.tir + 0.25)); if (x > 0) { ctx.fillStyle = INK; ctx.fillRect(165, 646, 750 * x, 10); }
        ctx.fillStyle = INK; ctx.fillRect(160, 720, 760, 4);
        txt('TOTAL', 170, 800, 54, { w: 900, align: 'left' }); txt(t > s2.tir ? 'R$ 200' : 'R$ 220', 910, 800, 70, { w: 900, align: 'right' });
        txt('(exemplo)', 540, 890, 34, { w: 600, color: MUTE });
        txt('GORJETA = ESPONTÂNEA', 540, 1010, 54, { w: 900, color: RB, a: K(t, s2.esp) });
      });
      stamp('NÃO É OBRIGATÓRIA', 540, 1260, prog(t, s2.nao - 0.1, s2.nao + 0.15), { col: RA, size: 70 });
      boxed('VOCÊ PODE PEDIR PRA TIRAR', 540, 1430, 46, K(t, s2.tir), { fill: LIME });
      src('Fontes: Lei 13.419/2017 · Procon-SP · Abrasel');
    }
    // ===== CENA 3: no mundo =====
    const s3 = { fora: wt('c3', 'fora'), jp: wt('c3', 'japao'), cos: wt('c3', 'costume'), us: wt('c3', 'estados'), dois: wt('c3', 'dois'), por: wt('c3', 'hora'), com: wt('c3', 'completa') };
    cue(s3.jp, 'pop'); cue(s3.us, 'pop'); cue(s3.dois, 'tada'); cue(s3.com, 'ding');
    function scene3(t) {
      txt('LÁ FORA MUDA TUDO', 540, 230, 68, { w: 900, a: sm(t, B[2], B[2] + 0.3) });
      const cores = { BRA: AMB }; if (t > s3.jp - 0.1) cores.JPN = RB; if (t > s3.us - 0.1) cores.USA = RA;
      mapa(cores); pino(138, 37, RB, K(t, s3.jp, 0.5)); pino(-99, 39, RA, K(t, s3.us, 0.5));
      card(880, 200, K(t, s3.jp), () => { ctx.fillStyle = RB; ctx.fillRect(100, 880, 28, 200); txt('JAPÃO', 165, 940, 60, { w: 900, align: 'left' }); txt('não é costume dar gorjeta', 165, 1025, 44, { w: 800, align: 'left', color: RB, a: K(t, s3.cos) }); });
      card(1115, 370, K(t, s3.us), () => { ctx.fillStyle = RA; ctx.fillRect(100, 1115, 28, 370); txt('ESTADOS UNIDOS', 165, 1175, 56, { w: 900, align: 'left' });
        txt('US$ 2,13', 165, 1295, 120, { w: 900, color: RA, align: 'left', a: K(t, s3.dois) }); txt('por hora: piso federal do patrão', 165, 1385, 38, { w: 800, align: 'left', a: K(t, s3.dois) });
        txt('gorjetas completam até US$ 7,25', 165, 1440, 38, { w: 800, align: 'left', color: MUTE, a: K(t, s3.com) }); });
      src('Fontes: Depto. do Trabalho dos EUA (2026) · Frommer’s e Fodor’s');
    }
    // ===== CENA 4: LADO A =====
    const s4 = { obr: wt('c4', 'obrigatoria'), ren: wt('c4', 'renda'), dez: wt('c4', 'dez'), duz: wt('c4', 'duzentos', 1), nao: wt('c4', 'nao'), fav: wt('c4', 'favor') };
    cue(B[3] + 0.1, 'impact', { gain: 0.5 }); cue(s4.duz, 'tada'); cue(s4.fav, 'stamp');
    function scene4(t) {
      side(3, RA, 'LADO A · OBRIGATÓRIA');
      card(380, 190, K(t, s4.ren), () => txt('É RENDA DA EQUIPE', 540, 478, 66, { w: 900 }));
      card(610, 610, K(t, s4.dez), () => {
        txt('10 MESAS × R$ 200', 540, 680, 56, { w: 900 });
        for (let i = 0; i < 10; i++) { const k = outBack(prog(t, s4.dez + i * 0.09, s4.dez + i * 0.09 + 0.25)); if (k <= 0) continue; const x = 220 + (i % 5) * 160, y = 790 + Math.floor(i / 5) * 120; ctx.beginPath(); ctx.arc(x, y, 45 * k, 0, TAU); ctx.fillStyle = AMB; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); txt('20', x, y + 3, 40, { w: 900, a: clamp(k) }); }
        txt('+ R$ 200', 540, 1080, 130, { w: 900, color: RA, a: K(t, s4.duz) }); txt('numa noite (exemplo)', 540, 1175, 36, { w: 800, color: MUTE, a: K(t, s4.duz) });
      });
      card(1270, 220, K(t, s4.nao), () => { txt('NÃO PODE DEPENDER', 540, 1340, 56, { w: 900 }); txt('DE FAVOR', 540, 1420, 66, { w: 900, color: RA, a: K(t, s4.fav) }); });
      src('Conta de exemplo: 10% sobre R$ 2.000');
    }
    // ===== CENA 5: LADO B =====
    const s5 = { esc: wt('c5', 'escolha'), sal: wt('c5', 'salario'), pat: wt('c5', 'patrao'), cli: wt('c5', 'cliente'), pre: wt('c5', 'premio'), bem: wt('c5', 'bem') };
    cue(B[4] + 0.1, 'impact', { gain: 0.5 }); cue(s5.pat, 'stamp'); cue(s5.cli, 'pop'); cue(s5.bem, 'ding');
    function scene5(t) {
      side(4, RB, 'LADO B · ESCOLHA');
      card(380, 320, K(t, s5.sal), () => { txt('SALÁRIO É', 540, 480, 74, { w: 900 }); txt('DEVER DO PATRÃO', 540, 600, 82, { w: 900, color: RB, a: K(t, s5.pat) }); });
      card(750, 330, K(t, s5.cli), () => { txt('O CLIENTE JÁ PAGA A COMIDA', 540, 820, 42, { w: 900, color: MUTE }); txt('R$ 200 → R$ 220', 540, 940, 100, { w: 900, color: RB }); txt('obrigatória, a conta sobe 10%', 540, 1035, 34, { w: 800, color: MUTE }); });
      card(1130, 340, K(t, s5.pre), () => { txt('PRÊMIO SE DÁ A', 540, 1215, 66, { w: 900 }); txt('QUEM ATENDE BEM', 540, 1315, 70, { w: 900, color: RB, a: K(t, s5.bem) }); txt('★★★★★', 540, 1410, 60, { w: 900, color: '#e09a00', a: K(t, s5.bem) }); });
      src('Argumentos de quem defende a taxa opcional');
    }
    // ===== CENA 6: o dado que incomoda =====
    const s6 = { inc: wt('c6', 'incomoda'), tud: wt('c6', 'tudo'), aco: wt('c6', 'acordo'), ret: wt('c6', 'reter'), lei: wt('c6', 'lei'), tri: wt('c6', 'trinta') };
    cue(s6.inc, 'scratch'); cue(s6.ret, 'pop'); cue(s6.tri, 'tada');
    function scene6(t) {
      side(5, LIME, 'O DADO QUE INCOMODA OS DOIS', INK);
      txt('NEM SEMPRE VAI', 540, 430, 80, { w: 900, a: K(t, s6.tud - 0.5) });
      txt('TUDO PRO GARÇOM', 540, 535, 80, { w: 900, color: RA, a: K(t, s6.tud) });
      // barra: R$ 100 de gorjeta
      txt('DE CADA R$ 100 DE GORJETA', 540, 690, 42, { w: 900, a: K(t, s6.aco) });
      const k = outC(prog(t, s6.tri - 0.15, s6.tri + 0.5)), w = 880 * 0.33 * k;
      card(750, 210, K(t, s6.aco), () => { ctx.fillStyle = AMB; ctx.fillRect(100, 750, 880, 210); ctx.fillStyle = RA; ctx.fillRect(980 - w, 750, w, 210); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, 750, 880, 210); });
      txt('EQUIPE', 390, 855, 70, { w: 900, a: K(t, s6.aco) }); txt('CASA', 835, 855, 58, { w: 900, color: '#fff', a: k });
      txt('até R$ 33', 835, 1025, 62, { w: 900, color: RA, a: K(t, s6.tri) });
      card(1080, 380, K(t, s6.lei), () => { txt('TETO DA LEI DE 2017,', 540, 1145, 44, { w: 900 }); txt('com acordo coletivo:', 540, 1210, 40, { w: 800, color: MUTE }); txt('20% ou 33%', 540, 1315, 96, { w: 900, color: RA, a: K(t, s6.tri) }); txt('para encargos, conforme a empresa', 540, 1410, 34, { w: 800, color: MUTE }); });
      txt('Hoje o percentual é o do acordo da categoria', 540, 1492, 30, { w: 800, color: MUTE, a: K(t, s6.lei) });
      src('Fontes: Lei 13.419/2017 · Abrasel · Audicor');
    }
    // ===== CENA 7: CTA =====
    const s7 = { a: wt('c7', 'a'), ou: wt('c7', 'ou'), com: wt('c7', 'comenta'), mar: wt('c7', 'marca'), ama: wt('c7', 'amanha'), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.a, 'pop'); cue(s7.ou, 'pop'); cue(s7.com, 'notif'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('E VOCÊ?', 540, 280, 120, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) });
      const ka = sm(t, s7.a - 0.1, s7.a + 0.25, outBack), kb = sm(t, s7.ou - 0.1, s7.ou + 0.25, outBack);
      if (ka > 0) { ctx.save(); ctx.translate(290, 520); ctx.scale(ka, ka); blk(-200, -120, 400, 240, RA); txt('A', 0, -30, 130, { w: 900, color: '#fff' }); txt('OBRIGATÓRIA', 0, 70, 46, { w: 900, color: '#fff' }); ctx.restore(); }
      if (kb > 0) { ctx.save(); ctx.translate(790, 520); ctx.scale(kb, kb); blk(-200, -120, 400, 240, RB); txt('B', 0, -30, 130, { w: 900, color: '#fff' }); txt('ESCOLHA', 0, 70, 50, { w: 900, color: '#fff' }); ctx.restore(); }
      boxed('COMENTA A OU B', 540, 800, 56, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: LIME });
      txt('E MARCA QUEM DISCORDA', 540, 920, 42, { w: 900, a: prog(t, s7.mar - 0.1, s7.mar + 0.2) });
      const ak = prog(t, s7.ama - 0.1, s7.ama + 0.3);
      if (ak > 0) { ga(ak); ctx.fillStyle = INK; ctx.fillRect(80, 1010, 920, 160); txt('AMANHÃ', 540, 1060, 34, { w: 700, color: LIME }); txt('VÃO TAXAR O PIX?', 540, 1118, 58, { w: 900, color: '#fff' }); ga(1); }
      const bk = sm(t, s7.seg - 0.3, s7.seg + 0.1, outBack), press = t > s7.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1330); const pr = bk * (1 - 0.06 * pulse(t, s7.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1460, 40, { w: 800, color: MUTE, a: bk }); }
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


    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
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
