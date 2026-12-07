/*
 * "ELE COPIA TUDO O QUE VOCÊ FAZ" (1Co 11:1), desenho animado com narração, 9:16 (perfil JesusIsLove).
 * Estilo da série: fundo de raios coloridos, personagens de desenho com contorno preto, palavras grandes com contorno.
 * Cenas = clips c1..c7 (narração Fish voz 4). Eventos presos às palavras com wt(clip, palavra).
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
  const sm = (t, a, b, e = outC) => e(prog(t, a, b));
  const normWord = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

  const INK = '#1b1630', WHT = '#ffffff', YEL = '#ffe14d', RED = '#ff4d5a', GRN = '#5cff8a', CYAN = '#7fe9ff';
  const SKIN = '#ffd6a8', HAIR = '#3a2418', PANT = '#2b2d55', CARD = '#fff4d6';
  const PAPA = '#2f6fd6', MAMAE = '#ff5a8a', FILHO = '#38d17a';
  const SUN = [['#ff7eb6', '#ffb86b'], ['#37c8ff', '#8ff0c8'], ['#ffd23f', '#ff9a3c'], ['#9b7bff', '#ff8fc7'], ['#38d17a', '#f5e663'], ['#ff8a5b', '#ffd36b'], ['#5bb8ff', '#4d6fff']];
  const GROUND = 1330;

  function create(TL, env) {
    let ctx = null;
    const clip = id => TL.clips.find(c => c.id === id);
    function wt(cid, w, occ = 0) { const n = normWord(w); let k = 0; for (const x of TL.words) if (x.clip === cid && x.norm.startsWith(n)) { if (k === occ) return x.start; k++; } console.error('palavra não encontrada', cid, w); return clip(cid).start + 0.6; }
    const END = TL.duration, NS = TL.clips.length;
    const B = [0]; for (let k = 2; k <= NS; k++) B.push(clip('c' + k).start - 0.3); B.push(END);
    const cues = []; const cue = (t, type, o = {}) => cues.push(Object.assign({ t: +Math.max(0, t).toFixed(3), type }, o));
    const scr = () => ctx.setTransform(1, 0, 0, 1, 0, 0);

    // ---------------- primitivas ----------------
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function txt(s, x, y, size, o = {}) {
      if (o.a !== undefined && o.a <= 0.001) return; if (o.scale !== undefined && o.scale <= 0.001) return;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); if (o.rot) ctx.rotate(o.rot);
      ctx.globalAlpha *= (o.a ?? 1);
      ctx.font = `${o.w || 900} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke ?? 16; ctx.strokeStyle = INK; ctx.strokeText(s, 0, 0);
      ctx.fillStyle = o.color || WHT; ctx.fillText(s, 0, 0); ctx.restore();
    }
    const tw = (s, size, w = 900) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    // etiqueta colorida (chip) com texto escuro
    function tag(s, x, y, size, k, col = YEL) {
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k));
      const w = tw(s, size) + 60, h = size * 1.5; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10;
      rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(s, 0, 3); ctx.restore();
    }
    // linha que risca uma palavra (k de 0 a 1)
    function strike(x, y, w, k, col = RED) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2 + w * k, y); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2 + w * k, y); ctx.stroke(); ctx.restore(); }
    // membro com contorno
    function seg(x1, y1, x2, y2, w, col) {
      ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 12; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    function blob(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); }

    // ---------------- personagem de desenho ----------------
    // o pé fica em (x, y); s = escala; dir = 1 olha para a direita, -1 para a esquerda
    // arms = [[a1, a2], [a1, a2]] ângulos a partir de "para baixo" (0 = baixo, PI = cima)
    // devolve a posição das mãos no mundo, para segurar objetos
    function person(x, y, o = {}) {
      const s = o.s || 1, d = o.dir || 1, shirt = o.shirt || PAPA, look = o.look ?? 1, mouth = o.mouth || 'smile', bob = o.bob || 0;
      const arms = o.arms || [[0.25, 0.1], [-0.25, -0.1]], walk = o.walk || 0, hairCol = o.hair || HAIR;
      ctx.save(); ctx.translate(x, y + bob); ctx.scale(s * d, s); ctx.lineJoin = 'round';
      // pernas
      seg(-40, -170, -40 + walk * 70, 0, 42, PANT);
      seg(40, -170, 40 - walk * 70, 0, 42, PANT);
      // corpo
      ctx.fillStyle = shirt; ctx.strokeStyle = INK; ctx.lineWidth = 10; rr(-100, -350, 200, 200, 60); ctx.fill(); ctx.stroke();
      // braços (mangas + mão)
      const hands = [];
      for (const [i, sx] of [[0, -92], [1, 92]]) {
        const [a1, a2] = arms[i]; const ex = sx + Math.sin(a1) * 110, ey = -320 + Math.cos(a1) * 110;
        const hx = ex + Math.sin(a2) * 100, hy = ey + Math.cos(a2) * 100;
        seg(sx, -320, ex, ey, 40, shirt); seg(ex, ey, hx, hy, 34, shirt);
        ctx.beginPath(); ctx.arc(hx, hy, 24, 0, TAU); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
        hands.push([x + hx * s * d, y + bob + hy * s]);
      }
      // cabeça
      ctx.beginPath(); ctx.arc(0, -440, 96, 0, TAU); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      // cabelo
      if (o.bun) { blob(-6, -552, 34, hairCol); }
      ctx.beginPath(); ctx.arc(0, -446, 98, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(90, -420); ctx.quadraticCurveTo(0, -470, -90, -420); ctx.closePath(); ctx.fillStyle = hairCol; ctx.fill(); ctx.stroke();
      // olhos (pupilas seguem o olhar)
      for (const ex of [-36, 36]) {
        ctx.beginPath(); ctx.ellipse(ex, -440, 22, 26, 0, 0, TAU); ctx.fillStyle = WHT; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + 9 * look, -438, 11, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      }
      // bochechas
      ctx.globalAlpha *= 0.55; for (const cx of [-62, 62]) { ctx.beginPath(); ctx.arc(cx, -410, 16, 0, TAU); ctx.fillStyle = '#ff7a9a'; ctx.fill(); } ctx.globalAlpha /= 0.55;
      // boca
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.fillStyle = INK;
      if (mouth === 'open') { ctx.beginPath(); ctx.ellipse(0, -386, 24, 22, 0, 0, TAU); ctx.fill(); }
      else if (mouth === 'flat') { ctx.beginPath(); ctx.moveTo(-22, -386); ctx.lineTo(22, -386); ctx.stroke(); }
      else if (mouth === 'sad') { ctx.beginPath(); ctx.arc(0, -372, 26, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(0, -396, 28, 0.25, Math.PI - 0.25); ctx.stroke(); }
      ctx.restore();
      return { hands };
    }
    // objetos que as mãos seguram
    function cupAt(p, k) { if (k <= 0) return; const [x, y] = p; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = WHT; ctx.strokeStyle = INK; ctx.lineWidth = 8; rr(-34, -40, 68, 74, 14); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(40, -4, 16, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.fillStyle = '#8a5a30'; ctx.fillRect(-26, -30, 52, 10); ctx.restore(); }
    function phoneAt(p, k) { if (k <= 0) return; const [x, y] = p; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#222'; ctx.strokeStyle = INK; ctx.lineWidth = 8; rr(-30, -56, 60, 110, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = CYAN; rr(-23, -48, 46, 94, 6); ctx.fill(); ctx.restore(); }
    // balão de fala (desenhado em torno do centro e apontando para tx, ty)
    function bubble(x, y, w, h, lines, size, k, tx, ty, col = WHT, tc = INK) {
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k));
      ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-30, h / 2 - 6); ctx.lineTo(tx - x, ty - y); ctx.lineTo(30, h / 2 - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      rr(-w / 2, -h / 2, w, h, 40); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.fillRect(-26, h / 2 - 12, 52, 14);
      const ls = lines.split('\n'); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tc;
      ls.forEach((l, i) => ctx.fillText(l, 0, (i - (ls.length - 1) / 2) * size * 1.15));
      ctx.restore();
    }
    // fundo de raios girando (muda de cor a cada cena)
    function bg(i, t) {
      const [c1, c2] = SUN[i % SUN.length];
      ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = c2; ctx.beginPath(); const cx = W / 2, cy = H * 0.42;
      for (let k = 0; k < 14; k++) { const a = t * 0.2 + k * TAU / 14, b = a + TAU / 28; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 2600, cy + Math.sin(a) * 2600); ctx.lineTo(cx + Math.cos(b) * 2600, cy + Math.sin(b) * 2600); ctx.closePath(); }
      ctx.fill();
      // chão
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, GROUND + 6, W, H - GROUND);
    }
    // corações que sobem (virada)
    function hearts(k, col = '#ff7a9a', n = 9) { if (k <= 0) return; for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.5, dx = Math.cos(a) * 260 * outC(k), dy = -Math.abs(Math.sin(a)) * 420 * outC(k); ctx.globalAlpha = clamp(1.2 - k); blob(540 + dx, 700 + dy, 18 + (i % 3) * 6, col); } ctx.globalAlpha = 1; }

    // ---------------- âncoras das palavras ----------------
    const s1 = { ele: wt('c1', 'ele'), esc: wt('c1', 'escola'), olh: wt('c1', 'olhando'), voc: wt('c1', 'voce') };
    const s2 = { tres: wt('c2', 'tres'), igu: wt('c2', 'igualzinho'), copo: wt('c2', 'copo') };
    const s3 = { oit: wt('c3', 'oito'), cel: wt('c3', 'celular'), nin: wt('c3', 'ninguem') };
    const s4 = { tre: wt('c4', 'treze'), bom: wt('c4', 'bom'), can: wt('c4', 'cansada') };
    const s5 = { per: wt('c5', 'perfeito'), des: wt('c5', 'desculpa'), tam: wt('c5', 'tambem') };
    const s6 = { imi: wt('c6', 'imitadores'), cri: wt('c6', 'cristo'), cor: wt('c6', 'corintios') };
    const s7 = { per: wt('c7', 'percebe'), com: wt('c7', 'comenta'), mar: wt('c7', 'marca') };

    // ---------------- cenas ----------------
    function scene1(t) {
      bg(0, t);
      const bob = Math.sin(t * 3) * 5;
      txt('ELE APRENDE', 540, 250, 124, { scale: outBack(prog(t, s1.ele, s1.ele + 0.4)) });
      const pa = person(760, GROUND, { s: 1.25, dir: -1, shirt: MAMAE, look: 1, bob, mouth: t > s1.voc ? 'open' : 'smile', arms: [[0.4, 0.2], [-0.2, -0.1]] });
      person(300, GROUND, { s: 0.85, dir: 1, shirt: FILHO, look: 1, bob: Math.sin(t * 4) * 4, mouth: 'open', arms: [[0.3, 0.1], [-0.3, -0.2]] });
      if (t > s1.esc - 0.1) { txt('NA ESCOLA', 540, 540, 78, { color: WHT, a: sm(t, s1.esc - 0.1, s1.esc + 0.3) }); strike(540, 540, tw('NA ESCOLA', 78) + 20, sm(t, s1.esc + 0.1, s1.esc + 0.5, x => x)); }
      if (t > s1.olh - 0.1) tag('OLHANDO VOCÊ', 540, 690, 70, sm(t, s1.olh - 0.1, s1.olh + 0.3, outBack), YEL);
      // olhares: o filho olha para os pais
      if (t > s1.voc) blob(760, 1010, 30 * outBack(prog(t, s1.voc, s1.voc + 0.3)), RED);
    }
    function scene2(t) {
      bg(1, t);
      const k = sm(t, s2.igu - 0.2, s2.igu + 0.5, x => x), cp = [0.7, Math.PI - 0.6];
      txt('3 ANOS', 540, 250, 130, { scale: outBack(prog(t, s2.tres - 0.1, s2.tres + 0.35)) });
      const armsKid = [[lerp(0.2, cp[0], k), lerp(0.1, cp[1], k)], [-0.25, -0.1]];
      const pa = person(760, GROUND, { s: 1.2, dir: -1, shirt: MAMAE, look: 1, arms: [cp, [-0.25, -0.1]], mouth: 'smile' });
      const pk = person(300, GROUND, { s: 0.82, dir: 1, shirt: FILHO, look: 1, arms: armsKid, mouth: k > 0.5 ? 'open' : 'smile' });
      const ck = sm(t, s2.copo - 0.4, s2.copo + 0.2, x => x);
      cupAt(pa.hands[0], ck); cupAt(pk.hands[0], sm(t, s2.igu + 0.3, s2.igu + 0.6));
      if (t > s2.igu) tag('IGUALZINHO', 540, 700, 84, sm(t, s2.igu, s2.igu + 0.3, outBack), YEL);
    }
    function scene3(t) {
      bg(2, t);
      const k = sm(t, s3.cel - 0.2, s3.cel + 0.5, x => x), ph = [0.5, Math.PI - 0.8];
      txt('8 ANOS', 540, 250, 130, { scale: outBack(prog(t, s3.oit - 0.1, s3.oit + 0.35)) });
      const pa = person(760, GROUND, { s: 1.2, dir: -1, shirt: MAMAE, look: 1, arms: [[lerp(0.25, ph[0], k), lerp(0.1, ph[1], k)], [-0.25, -0.1]], mouth: 'smile' });
      const pk = person(300, GROUND, { s: 0.85, dir: 1, shirt: FILHO, look: 1, arms: [[lerp(0.2, ph[0], k), lerp(0.1, ph[1], k)], [-0.25, -0.1]], mouth: 'smile' });
      phoneAt(pa.hands[0], sm(t, s3.cel, s3.cel + 0.3, outBack));
      phoneAt(pk.hands[0], sm(t, s3.cel + 0.2, s3.cel + 0.5, outBack));
      if (t > s3.nin - 0.1) tag('NINGUÉM ENSINOU', 540, 700, 74, sm(t, s3.nin - 0.1, s3.nin + 0.3, outBack), YEL);
    }
    function scene4(t) {
      bg(3, t);
      txt('13 ANOS', 540, 250, 130, { scale: outBack(prog(t, s4.tre - 0.1, s4.tre + 0.35)) });
      const pa = person(760, GROUND, { s: 1.22, dir: -1, shirt: MAMAE, look: 1, arms: [[0.25, 0.1], [-0.25, -0.1]], bob: Math.sin(t * 2.5) * 3, mouth: 'flat' });
      person(300, GROUND, { s: 1.0, dir: 1, shirt: FILHO, look: 1, arms: [[0.3, 0.1], [-0.3, -0.1]], mouth: t > s4.can ? 'flat' : 'smile', bob: 0 });
      if (t > s4.bom - 0.2) bubble(330, 640, 420, 140, 'TÁ BOM', 74, sm(t, s4.bom - 0.2, s4.bom + 0.2, x => x), 330, 860, WHT, INK);
      if (t > s4.can) tag('CANSADA', 760, 760, 66, sm(t, s4.can, s4.can + 0.35, outBack), RED);
    }
    function scene5(t) {
      bg(4, t);
      txt('NÃO PRECISA', 540, 230, 96, { scale: outBack(prog(t, s5.per - 0.6, s5.per - 0.2)) });
      txt('SER PERFEITO', 540, 360, 96, { color: YEL, a: sm(t, s5.per - 0.2, s5.per + 0.2), scale: outBack(prog(t, s5.per - 0.2, s5.per + 0.2)) });
      strike(540, 360, tw('SER PERFEITO', 96) + 30, sm(t, s5.per + 0.3, s5.per + 0.7, x => x));
      const hug = sm(t, s5.des - 0.3, s5.des + 0.4, x => x);
      const arms = [[lerp(0.3, 1.1, hug), lerp(0.1, 1.6, hug)], [lerp(-0.3, -1.1, hug), lerp(-0.1, -1.6, hug)]];
      const pa = person(720, GROUND, { s: 1.2, dir: -1, shirt: MAMAE, look: 1, arms: [[0.3, 0.1], [-0.3, -0.1]], mouth: t > s5.des ? 'sad' : 'smile', bob: Math.sin(t * 2) * 3 });
      person(300, GROUND, { s: 0.9, dir: 1, shirt: FILHO, look: 1, arms, mouth: 'open' });
      if (t > s5.des - 0.1) bubble(560, 580, 430, 150, 'DESCULPA!', 80, sm(t, s5.des - 0.1, s5.des + 0.2, x => x), 700, 740, WHT, INK);
      hearts(prog(t, s5.tam, s5.tam + 1.2), '#ff7a9a', 9);
    }
    function scene6(t) {
      bg(5, t);
      const k = sm(t, B[5] + 0.1, B[5] + 0.7, outBack);
      ctx.save(); ctx.translate(540, 880); ctx.scale(k, k); ctx.fillStyle = CARD; ctx.strokeStyle = INK; ctx.lineWidth = 14; rr(-420, -320, 840, 640, 40); ctx.fill(); ctx.stroke(); ctx.restore();
      txt('SEDE MEUS', 540, 720, 80, { color: INK, stroke: 0, a: k });
      txt('IMITADORES,', 540, 830, 92, { color: RED, stroke: 0, a: sm(t, s6.imi - 0.2, s6.imi + 0.2), scale: outBack(prog(t, s6.imi - 0.2, s6.imi + 0.3)) });
      txt('COMO TAMBÉM', 540, 940, 62, { color: INK, stroke: 0, a: k });
      txt('EU SOU DE CRISTO.', 540, 1030, 62, { color: INK, stroke: 0, a: k });
      tag('1 CORÍNTIOS 11:1', 540, 1210, 60, sm(t, s6.cor - 0.1, s6.cor + 0.3, outBack), YEL);
      if (t > s6.cri) blob(540, 1380, 40 * outBack(prog(t, s6.cri, s6.cri + 0.3)), RED);
    }
    function scene7(t) {
      bg(6, t);
      const w = Math.sin(t * 7);
      const pa = person(400, GROUND, { s: 1.15, dir: 1, shirt: MAMAE, look: -1, arms: [[2.4 + 0.3 * w, 2.5], [-0.25, -0.1]], mouth: 'open' });
      person(720, GROUND, { s: 0.85, dir: -1, shirt: FILHO, look: -1, arms: [[2.4 - 0.3 * w, 2.5], [0.25, 0.1]], mouth: 'smile', bob: Math.sin(t * 5) * 4 });
      bubble(540, 520, 820, 150, 'VOCÊ PERCEBE?', 80, sm(t, s7.per - 0.2, s7.per + 0.1, outBack), 560, 800, WHT, INK);
      tag('COMENTA', 250, 1110, 62, sm(t, s7.com - 0.1, s7.com + 0.3, outBack), YEL);
      tag('MARCA QUEM', 800, 1110, 62, sm(t, s7.mar - 0.1, s7.mar + 0.3, outBack), RED);
      if (t > s7.mar + 0.2) txt('PRECISA VER ISSO', 540, 1230, 60, { color: WHT, a: sm(t, s7.mar + 0.2, s7.mar + 0.5) });
    }

    // ---------------- cues (sons de cena reais) ----------------
    cue(0.2, 'wind', { dur: 3 });
    cue(s1.ele, 'pop'); cue(s1.esc, 'minus'); cue(s1.olh, 'reveal'); cue(s1.voc, 'sms');
    cue(B[1], 'swoosh'); cue(s2.tres, 'pop'); cue(s2.igu, 'tap'); cue(s2.copo, 'tap');
    cue(B[2], 'swoosh'); cue(s3.oit, 'pop'); cue(s3.cel, 'tap'); cue(s3.nin, 'error', { gain: 0.5 });
    cue(B[3], 'swoosh'); cue(s4.tre, 'pop'); cue(s4.bom, 'sms'); cue(s4.can, 'plop');
    cue(B[4], 'swoosh'); cue(s5.per, 'impact', { gain: 0.5 }); cue(s5.des, 'ding', { gain: 0.7 }); cue(s5.tam, 'heart');
    cue(B[5], 'swoosh'); cue(s6.imi, 'reveal'); cue(s6.cor, 'ding', { gain: 0.5 });
    cue(B[6], 'swoosh'); cue(s7.per, 'sms'); cue(s7.com, 'pop'); cue(s7.mar, 'pop'); cue(s7.mar + 0.6, 'success');

    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr();
      const size = 66, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18;
      const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2;
      g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? YEL : WHT, stroke: 16 }); x += ws[i] + sp; });
      ctx.restore();
    }

    const sceneFns = [scene1, scene2, scene3, scene4, scene5, scene6, scene7];
    function draw(c, t) {
      t = clamp(t, 0, END); ctx = c; scr(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      let i = 0; for (let k = 1; k < NS; k++) if (t >= B[k]) i = k;
      sceneFns[i](t);
      scr(); ctx.globalAlpha = 1;
      captions(t);
    }
    cues.sort((a, b) => a.t - b.t);
    return { draw, duration: END, cues, scenes: [], width: W, height: H, fps: 30 };
  }
  return { create };
});
