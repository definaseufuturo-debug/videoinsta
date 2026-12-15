/*
 * COMO A IA FAZ VÍDEO, estilo "jornal de dados". Neutro: sem rostos nem marcas.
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
    const cursor = (t, x, y, h, col) => { if (Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = col; ctx.fillRect(x, y - h / 2, 8, h); } };
    function stage(x, y, w, h) { ctx.fillStyle = INK; ctx.fillRect(x + 8, y + 8, w, h); ctx.fillStyle = '#e9f1f6'; ctx.fillRect(x, y, w, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h); ctx.fillStyle = '#b9b6ac'; ctx.fillRect(x, y + h - 36, w, 36); }
    function bola(x, y, r, col) { ctx.beginPath(); ctx.ellipse(x, y + r + 6, r * 0.9, r * 0.25, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.22, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); }
    const pos = (tt, x0, w) => { const q = (tt * 0.45) % 2; return [x0 + (q < 1 ? q : 2 - q) * w, Math.abs(Math.sin(tt * 3.2))]; }; // x vai e volta, pulo 0..1
    function codeCard(y, h, lines, t, t0, t1, k) {
      if (k <= 0) return; ga(k); ctx.fillStyle = INK; ctx.fillRect(108, y + 8, 880, h); ctx.fillStyle = '#16181d'; ctx.fillRect(100, y, 880, h); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(100, y, 880, h);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(135 + i * 38, y + 32, 11, 0, TAU); ctx.fillStyle = c; ctx.fill(); });
      const ls = typed(lines, t, t0, t1); let last = 0; ls.forEach((l, i) => { txt(l, 135, y + 100 + i * 80, 40, { w: 700, align: 'left', color: i === 0 ? '#c8f53a' : '#e8e8e8' }); if (l.length) last = i; });
      const lw = ls.length ? tw(ls[last] || '', 40, 700) : 0; if (t < t1 + 0.5) cursor(t, 140 + lw, y + 100 + last * 80, 46, '#c8f53a'); ga(1);
    }

    // ===== CENA 1: gancho =====
    const s1 = { est: wt('c1', 'este'), cod: wt('c1', 'codigo'), sem: wt('c1', 'sem'), eu: wt('c1', 'eu') };
    cue(0, 'music', { part: 'intro' }); cue(0.05, 'impact', { gain: 0.7 }); cue(s1.cod, 'pop'); cue(s1.sem, 'stamp'); cue(s1.eu, 'ding'); cue(s1.eu + 0.5, 'music', { part: 'groove' });
    function scene1(t) {
      txt('ESTE VÍDEO', 540, 290, 130, { w: 900, scale: 1 + 0.05 * pulse(t, s1.est, 0.08, 0.25) }); txt('FOI DESENHADO', 540, 430, 105, { w: 900 }); txt('POR CÓDIGO', 540, 580, 140, { w: 900, color: RA, scale: 1 + 0.06 * pulse(t, s1.cod, 0.08, 0.25) });
      codeCard(690, 250, ['desenha(video)', 'narra(texto)', 'posta()'], t, 0.6, 3.2, sm(t, 0.2, 0.5));
      stage(100, 1000, 880, 420); const [bx, jp] = pos(t, 220, 640); bola(bx, 1290 - jp * 190, 55, RA);
      stamp('SEM EDITOR DE VÍDEO', 540, 1480, prog(t, s1.sem - 0.1, s1.sem + 0.15), { col: RB, size: 56, rot: -0.04 });
      src('IA na prática · como esse vídeo foi feito');
    }
    // ===== CENA 2: ideia -> roteiro =====
    const s2 = { ide: wt('c2', 'ideia'), por: wt('c2', 'portugues'), rot: wt('c2', 'roteiro') };
    cue(s2.ide, 'pop'); cue(s2.rot, 'ding');
    function scene2(t) {
      const t0 = B[1]; txt('1', 150, 300, 220, { w: 900, color: RB, scale: sm(t, t0, t0 + 0.35, outBack) }); txt('A IDEIA', 640, 300, 110, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) });
      card(450, 300, sm(t, t0 + 0.1, t0 + 0.4), () => { txt('VOCÊ ESCREVE', 540, 505, 34, { w: 900, color: MUTE }); const l = typed(['Faz um vídeo curto', 'explicando como a IA', 'cria vídeo com código'], t, clip('c2').start + 0.3, s2.por + 0.3); l.forEach((s, i) => txt(s, 150, 580 + i * 62, 46, { w: 800, align: 'left' })); });
      const ar = outC(prog(t, s2.por + 0.2, s2.rot)); if (ar > 0) { ctx.fillStyle = INK; ctx.fillRect(522, 770, 36, 100 * ar); if (ar >= 1) { ctx.beginPath(); ctx.moveTo(490, 870); ctx.lineTo(590, 870); ctx.lineTo(540, 925); ctx.fill(); } }
      card(950, 500, K(t, s2.rot - 0.6), () => { txt('ROTEIRO DA IA', 540, 1005, 38, { w: 900, color: RB }); for (let i = 0; i < 5; i++) { const w = [700, 620, 680, 540, 660][i] * outC(prog(t, s2.rot - 0.4 + i * 0.28, s2.rot + 0.2 + i * 0.28)); ctx.fillStyle = i % 2 ? GREY : '#bdbab1'; ctx.fillRect(150, 1060 + i * 70, w, 34); } });
      src('Etapa 1 de 5');
    }
    // ===== CENA 3: voz =====
    const s3 = { voz: wt('c3', 'voz'), tex: wt('c3', 'texto'), nar: wt('c3', 'narracao'), pal: wt('c3', 'palavra'), hor: wt('c3', 'hora') };
    cue(s3.tex, 'pop'); cue(s3.nar, 'tada'); cue(s3.hor, 'ding');
    function scene3(t) {
      const t0 = B[2]; txt('2', 150, 300, 220, { w: 900, color: RA, scale: sm(t, t0, t0 + 0.35, outBack) }); txt('A VOZ', 640, 300, 110, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) });
      card(430, 170, sm(t, t0 + 0.1, t0 + 0.4), () => txt('"Passo dois: a voz..."', 540, 515, 50, { w: 800 }));
      const run = prog(t, s3.nar - 0.1, s3.nar + 0.3); card(650, 320, K(t, s3.nar - 0.2), () => { txt('NARRAÇÃO', 540, 700, 34, { w: 900, color: MUTE }); for (let i = 0; i < 26; i++) { const h = 14 + (run > 0 ? 100 * Math.abs(Math.sin(t * 7 + i * 0.8)) * (0.5 + 0.5 * Math.sin(i * 0.9 + 1)) : 0); ctx.fillStyle = i % 2 ? RA : RB; ctx.fillRect(150 + i * 30, 850 - h / 2, 20, h); } });
      const ch = [['Passo', '0,3 s'], ['dois', '0,7 s'], ['a voz', '1,0 s']];
      card(1010, 330, K(t, s3.pal - 0.3), () => { txt('CADA PALAVRA, UMA HORA MARCADA', 540, 1065, 36, { w: 900 }); ch.forEach(([w, h], i) => { const k = K(t, s3.pal + 0.15 * i, 0.25); if (k <= 0) return; ga(k); const x = 250 + i * 290; ctx.fillStyle = LIME; ctx.fillRect(x - 120, 1140, 240, 90); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(x - 120, 1140, 240, 90); txt(w, x, 1185, 46, { w: 900 }); txt(h, x, 1270, 38, { w: 800, color: MUTE }); ga(1); }); });
      src('Etapa 2 de 5');
    }
    // ===== CENA 4: o código desenha =====
    const s4 = { cod: wt('c4', 'codigo'), bol: wt('c4', 'bola') };
    cue(s4.cod, 'pop'); cue(s4.bol, 'tada');
    function scene4(t) {
      const t0 = B[3]; txt('3', 150, 300, 220, { w: 900, color: RB, scale: sm(t, t0, t0 + 0.35, outBack) }); txt('O DESENHO', 640, 300, 100, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) });
      codeCard(430, 330, ['x = tempo * 200', 'y = chão - pulo(tempo)', 'desenha(bola, x, y)'], t, clip('c4').start + 0.3, s4.bol + 0.4, sm(t, t0 + 0.1, t0 + 0.4));
      const k = sm(t, s4.bol - 0.2, s4.bol + 0.2); if (k > 0) { ga(k); stage(100, 880, 880, 520); const [bx, jp] = pos(t - s4.bol, 220, 640); bola(bx, 1290 - jp * 250, 60, RA); txt('RESULTADO', 540, 925, 30, { w: 900, color: MUTE }); ga(1); }
      src('Etapa 3 de 5 · o código manda em cada quadro');
    }
    // ===== CENA 5: 30 imagens por segundo =====
    const s5 = { rod: wt('c5', 'roda'), tri: wt('c5', 'trinta'), seg: wt('c5', 'segundo') };
    cue(s5.rod, 'pop'); cue(s5.tri, 'tada'); cue(s5.seg, 'ding');
    function scene5(t) {
      const t0 = B[4]; txt('4', 150, 300, 220, { w: 900, color: RA, scale: sm(t, t0, t0 + 0.35, outBack) }); txt('AS IMAGENS', 640, 300, 100, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) });
      for (let i = 0; i < 10; i++) { const k = sm(t, s5.rod + i * 0.12, s5.rod + i * 0.12 + 0.2, outBack); if (k <= 0) continue; const x = 190 + (i % 5) * 175, y = 480 + Math.floor(i / 5) * 200; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = INK; ctx.fillRect(-72, -72, 150, 150); ctx.fillStyle = '#e9f1f6'; ctx.fillRect(-80, -80, 160, 160); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-80, -80, 160, 160); const q = i / 9; const bx = -50 + 100 * q, by = 40 - 70 * Math.abs(Math.sin(i * 0.7)); ctx.beginPath(); ctx.arc(bx, by, 16, 0, TAU); ctx.fillStyle = RA; ctx.fill(); ctx.stroke(); txt(String(i + 1), -62, -60, 22, { w: 900, color: MUTE, align: 'left' }); ctx.restore(); }
      const n = Math.min(30, Math.floor(30 * outC(prog(t, s5.tri - 0.2, s5.tri + 0.9)))); const kk = K(t, s5.tri - 0.2);
      card(940, 430, kk, () => { txt('QUADRO', 540, 995, 36, { w: 900, color: MUTE }); txt(String(n), 540, 1130, 200, { w: 900, color: RA }); txt('de 30 em 1 segundo', 540, 1270, 50, { w: 900, a: K(t, s5.seg) }); txt('cada um é uma imagem salva', 540, 1330, 36, { w: 800, color: MUTE, a: K(t, s5.seg + 0.3) }); });
      src('Etapa 4 de 5 · 30 imagens por segundo');
    }
    // ===== CENA 6: vira vídeo =====
    const s6 = { ima: wt('c6', 'imagens'), voz: wt('c6', 'voz'), arq: wt('c6', 'arquivo'), pos: wt('c6', 'postar') };
    cue(s6.ima, 'pop'); cue(s6.voz, 'pop'); cue(s6.arq, 'tada'); cue(s6.pos, 'stamp');
    function scene6(t) {
      const t0 = B[5]; txt('5', 150, 300, 220, { w: 900, color: RB, scale: sm(t, t0, t0 + 0.35, outBack) }); txt('O VÍDEO', 640, 300, 110, { w: 900, a: sm(t, t0 + 0.05, t0 + 0.35) });
      const ki = K(t, s6.ima); card(450, 220, ki, () => { for (let i = 0; i < 5; i++) { ctx.fillStyle = '#e9f1f6'; ctx.fillRect(140 + i * 80, 520, 66, 66); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(140 + i * 80, 520, 66, 66); } txt('IMAGENS', 540, 625, 36, { w: 900 }); });
      txt('+', 540, 715, 90, { w: 900, color: MUTE, a: K(t, s6.voz)}); const kv = K(t, s6.voz); card(760, 170, kv, () => { for (let i = 0; i < 22; i++) { const h = 12 + 50 * Math.abs(Math.sin(t * 6 + i)); ctx.fillStyle = i % 2 ? RA : RB; ctx.fillRect(160 + i * 34, 845 - h / 2, 22, h); } txt('VOZ', 540, 810, 28, { w: 900, color: MUTE }); });
      const ka = sm(t, s6.arq - 0.2, s6.arq + 0.25, outBack); if (ka > 0) { ctx.save(); ctx.translate(540, 1170); ctx.scale(ka, ka); blk(-300, -140, 600, 280, LIME); ctx.beginPath(); ctx.moveTo(-50, -70); ctx.lineTo(70, 0); ctx.lineTo(-50, 70); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); txt('video.mp4', 0, 105, 44, { w: 900 }); ctx.restore(); }
      stamp('PRONTO PRA POSTAR', 540, 1440, prog(t, s6.pos - 0.1, s6.pos + 0.15), { col: RA, size: 60, rot: -0.05 });
      src('Etapa 5 de 5');
    }
    // ===== CENA 7: CTA =====
    const s7 = { q: wt('c7', 'quer'), com: wt('c7', 'comenta'), pr: wt('c7', 'video', 1), seg: wt('c7', 'segue') };
    cue(B[6], 'music', { part: 'outro' }); cue(s7.com, 'notif'); cue(s7.pr, 'tada'); cue(s7.seg + 0.2, 'tap'); cue(s7.seg + 0.25, 'success');
    function scene7(t) {
      txt('QUER O PROMPT PRA', 540, 270, 70, { w: 900, scale: sm(t, B[6], B[6] + 0.3, outBack) }); txt('SEU 1º VÍDEO ASSIM?', 540, 370, 78, { w: 900, color: RA, a: K(t, s7.q + 0.8) });
      boxed('COMENTA A PALAVRA', 540, 590, 60, prog(t, s7.com - 0.15, s7.com + 0.1), { fill: '#fff' });
      const kp = sm(t, s7.pr - 0.2, s7.pr + 0.15, outBack); if (kp > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(kp, kp); blk(-380, -110, 760, 220, LIME); txt('VÍDEO', 0, 6, 170, { w: 900 }); ctx.restore(); }
      txt('e eu te mando de graça', 540, 1040, 46, { w: 800, color: MUTE, a: K(t, s7.pr + 0.3) });
      const bk = sm(t, s7.seg - 0.3, s7.seg + 0.1, outBack), press = t > s7.seg + 0.2;
      if (bk > 0) { ctx.save(); ctx.translate(540, 1270); const pr = bk * (1 - 0.06 * pulse(t, s7.seg + 0.2, 0.03, 0.15)); ctx.scale(pr, pr); blk(-250, -70, 500, 140, press ? '#fff' : LIME); txt(press ? 'SEGUINDO ✓' : '+ SEGUIR', 0, 4, 60, { w: 900 }); ctx.restore(); txt('@mindloop_u', 540, 1390, 40, { w: 800, color: MUTE, a: bk }); }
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
