/*
 * "O PERDÃO DE DEUS" (Salmos 103:12), ilustração noturna animada com narração, 9:16 (perfil JesusIsLove).
 * Estilo: vetor chapado com degradê leve, paleta azul-noite e um acento quente (janela, lua, cachecol). Sem contorno preto.
 * Personagem original (garoto de jaqueta marrom e cachecol mostarda), não é o da referência.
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
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const normWord = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

  const WHT = '#ffffff', GOLD = '#ffd27a', INK = '#1a2238', CARD = '#f4e6c8', RED = '#ff6b6b';
  const SKIN = '#e9b48f', SKIN_D = '#d69a72', HAIR = '#1d1f2b', JACKET = '#7b4b32', SCARF = '#e2a03a', PANTS = '#1f2636', SHOE = '#4a3428';
  const CHIP = '#ffd27a';
  const GROUND = 1500, PX = 540;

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
    function limb(p1, p2, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
    function txt(s, x, y, size, o = {}) {
      if (o.a !== undefined && o.a <= 0.001) return; if (o.scale !== undefined && o.scale <= 0.001) return;
      ctx.save(); ctx.translate(x, y); if (o.scale) ctx.scale(o.scale, o.scale); if (o.rot) ctx.rotate(o.rot);
      ctx.globalAlpha *= (o.a ?? 1);
      ctx.font = `${o.w || 900} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      if (o.stroke !== 0) { ctx.lineWidth = o.stroke ?? 14; ctx.strokeStyle = o.sc || 'rgba(10,14,28,0.85)'; ctx.strokeText(s, 0, 0); }
      ctx.fillStyle = o.color || WHT; ctx.fillText(s, 0, 0); ctx.restore();
    }
    const tw = (s, size, w = 900) => { ctx.font = `${w} ${size}px Inter`; return ctx.measureText(s).width; };
    function tag(s, x, y, size, k, col = CHIP, tc = INK) {
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k));
      const w = tw(s, size) + 60, h = size * 1.5; ctx.fillStyle = col; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
      ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tc; ctx.fillText(s, 0, 2); ctx.restore();
    }
    function strike(x, y, w, k, col = RED) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2 + w * k, y); ctx.stroke(); ctx.restore(); }
    function bubble(x, y, w, h, lines, size, k, tx, ty, col = WHT, tc = INK) {
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(outBack(k), outBack(k));
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-34, h / 2 - 6); ctx.lineTo(tx - x, ty - y); ctx.lineTo(34, h / 2 - 6); ctx.closePath(); ctx.fill();
      rr(-w / 2, -h / 2, w, h, 40); ctx.fill();
      const ls = lines.split('\n'); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = tc;
      ls.forEach((l, i) => ctx.fillText(l, 0, (i - (ls.length - 1) / 2) * size * 1.15));
      ctx.restore();
    }

    // ---------------- cenários ----------------
    const archPath = () => { ctx.beginPath(); ctx.moveTo(250, 1090); ctx.lineTo(250, 640); ctx.arc(540, 640, 290, Math.PI, 0); ctx.lineTo(830, 1090); ctx.closePath(); };
    function room(beam = 0, dim = 0) {
      let g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#1d2a43'); g.addColorStop(1, '#152035'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1110);
      g = ctx.createLinearGradient(0, 1100, 0, H); g.addColorStop(0, '#2a3a52'); g.addColorStop(1, '#121a2b'); ctx.fillStyle = g; ctx.fillRect(0, 1100, W, H - 1100);
      // janela: céu noturno, lua, montanhas, casinhas com luzes
      ctx.save(); archPath(); ctx.clip();
      g = ctx.createLinearGradient(0, 340, 0, 1100); g.addColorStop(0, '#16213a'); g.addColorStop(0.65, '#3d5a7c'); g.addColorStop(1, '#7f98b5'); ctx.fillStyle = g; ctx.fillRect(240, 330, 600, 790);
      const mg = ctx.createRadialGradient(600, 500, 20, 600, 500, 200); mg.addColorStop(0, 'rgba(255,248,215,0.55)'); mg.addColorStop(1, 'rgba(255,248,215,0)'); ctx.fillStyle = mg; ctx.fillRect(240, 330, 600, 790);
      ctx.fillStyle = '#f7f2d8'; ctx.beginPath(); ctx.arc(610, 500, 46, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(200,215,235,0.35)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(330 + i * 220, 430 + i * 40, 70, 9, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#3a5878'; ctx.beginPath(); ctx.moveTo(240, 900); for (let x = 240; x <= 840; x += 40) ctx.lineTo(x, 840 + Math.sin(x * 0.02) * 30 + hash(x) * 20); ctx.lineTo(840, 1100); ctx.lineTo(240, 1100); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#263a58'; for (let i = 0; i < 9; i++) { const x = 240 + i * 68, h = 120 + hash(i + 3) * 150; ctx.fillRect(x, 1100 - h, 60, h); ctx.beginPath(); ctx.moveTo(x - 4, 1100 - h); ctx.lineTo(x + 30, 1100 - h - 40); ctx.lineTo(x + 64, 1100 - h); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,210,122,0.9)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { if (hash(i * 7 + j) > 0.45) ctx.fillRect(240 + i * 68 + 14 + (j % 2) * 20, 1000 + j * 36 - hash(i) * 60, 10, 12); }
      ctx.restore();
      // moldura do arco e peitoril
      ctx.lineWidth = 24; ctx.strokeStyle = '#2c3e5a'; archPath(); ctx.stroke();
      ctx.fillStyle = '#3d5275'; ctx.fillRect(220, 1088, 640, 26);
      if (beam > 0) { ctx.save(); ctx.globalAlpha = 0.28 * beam; const bg2 = ctx.createLinearGradient(0, 1100, 0, H); bg2.addColorStop(0, '#ffe7a3'); bg2.addColorStop(1, 'rgba(255,231,163,0)'); ctx.fillStyle = bg2; ctx.beginPath(); ctx.moveTo(280, 1114); ctx.lineTo(800, 1114); ctx.lineTo(980, H); ctx.lineTo(100, H); ctx.closePath(); ctx.fill(); ctx.restore(); }
      if (dim > 0) { ctx.fillStyle = `rgba(8,12,24,${0.6 * dim})`; ctx.fillRect(0, 0, W, H); }
    }
    function sky(t) { // céu aberto, horizonte para a cena do oriente e ocidente
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#121b30'); g.addColorStop(0.55, '#33507a'); g.addColorStop(1, '#9bb0c8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a3e5e'; ctx.beginPath(); ctx.moveTo(0, 1000); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 960 + Math.sin(x * 0.012) * 40); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.3 + 0.5 * hash(i + 9); ctx.beginPath(); ctx.arc(hash(i) * W, hash(i + 40) * 700, 2 + hash(i + 5) * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    }

    // ---------------- personagem (garoto original, chapado) ----------------
    // pé em (x, y); s = escala; k = 0 em pé, 1 de joelhos; arms: 'down' | 'pray' | 'reach'
    function boy(x, y, s, o = {}) {
      const k = o.k || 0, P = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      const HIP = P([0, -200], [0, -120]), SH = P([0, -300], [10, -220]);
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      // sombra no chão
      ctx.globalAlpha *= 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(20, 2, 120, 14, 0, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.35;
      // pernas
      const bk = P([-22, -100], [-22, -6]), bf = P([-24, 0], [-105, -6]);
      const fk = P([22, -100], [64, -70]), ff = P([24, 0], [70, -4]);
      limb(HIP, bk, PANTS, 30); limb(bk, bf, PANTS, 28);
      limb(HIP, fk, PANTS, 30); limb(fk, ff, PANTS, 28);
      ctx.fillStyle = SHOE; ctx.beginPath(); ctx.ellipse(bf[0] - 10, bf[1] - 2, 22, 11, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(ff[0] + 6, ff[1] - 2, 22, 11, 0, 0, TAU); ctx.fill();
      // tronco (jaqueta)
      limb(HIP, SH, JACKET, 104);
      // cachecol
      limb([SH[0], SH[1] + 4], [SH[0] - 26, SH[1] + 52], SCARF, 28); limb([SH[0] - 24, SH[1] + 52], [SH[0] - 50, SH[1] + 100], SCARF, 22);
      // braços
      if (o.arms === 'pray') {
        const hd = [SH[0] + 6, SH[1] + 74];
        limb([SH[0] - 46, SH[1] + 14], [SH[0] - 30, SH[1] + 86], JACKET, 26); limb([SH[0] - 30, SH[1] + 86], hd, JACKET, 24);
        limb([SH[0] + 46, SH[1] + 14], [SH[0] + 34, SH[1] + 86], JACKET, 26); limb([SH[0] + 34, SH[1] + 86], hd, JACKET, 24);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(hd[0], hd[1], 13, 0, TAU); ctx.fill();
      } else if (o.arms === 'reach') {
        limb([SH[0] - 46, SH[1] + 14], [SH[0] - 56, SH[1] + 100], JACKET, 26); limb([SH[0] - 56, SH[1] + 100], [SH[0] - 62, SH[1] + 170], JACKET, 24);
        limb([SH[0] + 44, SH[1] + 14], [SH[0] + 140, SH[1] + 70], JACKET, 26); limb([SH[0] + 140, SH[1] + 70], [SH[0] + 190, SH[1] + 90], JACKET, 24);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(SH[0] + 196, SH[1] + 92, 13, 0, TAU); ctx.fill();
      } else {
        limb([SH[0] - 46, SH[1] + 14], [SH[0] - 54, SH[1] + 100], JACKET, 26); limb([SH[0] - 54, SH[1] + 100], [SH[0] - 56, SH[1] + 170], JACKET, 24);
        limb([SH[0] + 46, SH[1] + 14], [SH[0] + 54, SH[1] + 100], JACKET, 26); limb([SH[0] + 54, SH[1] + 100], [SH[0] + 56, SH[1] + 170], JACKET, 24);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(SH[0] - 56, SH[1] + 180, 13, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(SH[0] + 56, SH[1] + 180, 13, 0, TAU); ctx.fill();
      }
      // cabeça (inclinação com o tilt)
      const cx = SH[0] + 4, cy = SH[1] - 58;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.tilt || 0);
      ctx.fillStyle = SKIN_D; ctx.beginPath(); ctx.arc(-54, 4, 11, 0, TAU); ctx.fill();
      const hg = ctx.createLinearGradient(-50, -50, 50, 50); hg.addColorStop(0, '#f0c09c'); hg.addColorStop(1, SKIN_D);
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU); ctx.fill();
      ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -6, 60, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(52, -14); ctx.quadraticCurveTo(10, -26, -30, -6); ctx.quadraticCurveTo(-54, -4, -58, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2a2030'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      if (o.eyes === 'closed') {
        for (const ex of [-20, 20]) { ctx.beginPath(); ctx.arc(ex, 4, 9, 0.2, Math.PI - 0.2); ctx.stroke(); }
      } else {
        ctx.fillStyle = '#2a2030'; for (const ex of [-20, 20]) { ctx.beginPath(); ctx.arc(ex, 2, 5, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha *= 0.4; ctx.fillStyle = '#e07a66'; for (const bx of [-30, 30]) { ctx.beginPath(); ctx.arc(bx, 20, 9, 0, TAU); ctx.fill(); } ctx.globalAlpha /= 0.4;
      ctx.beginPath(); ctx.arc(2, 28, 8, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.restore();
      ctx.restore();
      return { head: [x + (cx) * s, y + (cy) * s] };
    }

    // ---------------- âncoras ----------------
    const s1 = { deu: wt('c1', 'deus'), per: wt('c1', 'perdoa') };
    const s2 = { lim: wt('c2', 'limite') };
    const s3 = { qua: wt('c3', 'quanto'), ori: wt('c3', 'oriente'), oci: wt('c3', 'ocidente'), afa: wt('c3', 'afasta') };
    const s4 = { enc: wt('c4', 'encontram'), gua: wt('c4', 'guarda'), con: wt('c4', 'confessou') };
    const s5 = { bas: wt('c5', 'basta'), ver: wt('c5', 'verdade') };
    const s6 = { sal: wt('c6', 'salmos'), cap: wt('c6', 'cento') };
    const s7 = { sen: wt('c7', 'sentiu'), com: wt('c7', 'comenta'), mar: wt('c7', 'marca') };

    // ---------------- cenas ----------------
    function scene1(t) {
      room();
      boy(PX, GROUND, 1.3, { arms: 'down', tilt: 0.18, eyes: 'open' });
      txt('SERÁ QUE DEUS', 540, 250, 96, { scale: outBack(prog(t, s1.deu - 0.2, s1.deu + 0.35)) });
      tag('AINDA PERDOA?', 540, 380, 70, sm(t, s1.per - 0.1, s1.per + 0.3, outBack), CHIP);
    }
    function scene2(t) {
      room();
      boy(PX, GROUND, 1.3, { arms: 'down', tilt: 0.3, eyes: 'open' });
      txt('TEM LIMITE?', 540, 250, 110, { scale: outBack(prog(t, s2.lim - 0.4, s2.lim + 0.1)) });
      strike(540, 250, tw('TEM LIMITE?', 110) + 30, sm(t, s2.lim + 0.2, s2.lim + 0.7, x => x), RED);
    }
    function scene3(t) {
      sky(t);
      const k = sm(t, s3.afa - 0.3, s3.afa + 1.2, x => x);
      txt('QUANTO DISTA?', 540, 240, 100, { scale: outBack(prog(t, s3.qua - 0.2, s3.qua + 0.35)) });
      ctx.save(); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 8; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(190, 780);
      const qx = 540, qy = 220; const ex = lerp(190, 890, k), ey = lerp(780, 780, k);
      ctx.quadraticCurveTo(qx, qy + (1 - k) * 200, ex, ey); ctx.stroke(); ctx.restore();
      txt('ORIENTE', 190, 860, 64, { scale: outBack(prog(t, s3.ori, s3.ori + 0.3)) });
      txt('OCIDENTE', 890, 860, 64, { scale: outBack(prog(t, s3.oci, s3.oci + 0.3)) });
      if (t > s3.afa) tag('TANTO SE AFASTA', 540, 1000, 60, sm(t, s3.afa, s3.afa + 0.4, outBack), CHIP);
    }
    function scene4(t) {
      sky(t);
      const c = [540, 1150];
      const k = sm(t, s4.enc - 0.2, s4.enc + 0.9, x => x);
      limb([c[0], c[1]], [lerp(540, 40, k), lerp(1150, 900, k)], '#ffd27a', 10);
      limb([c[0], c[1]], [lerp(540, 1040, k), lerp(1150, 900, k)], '#ffd27a', 10);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(c[0], c[1], 28 * outBack(prog(t, s4.enc, s4.enc + 0.4)), 0, TAU); ctx.fill();
      txt('NUNCA SE ENCONTRAM', 540, 260, 84, { scale: outBack(prog(t, s4.enc - 0.2, s4.enc + 0.3)) });
      txt('DEUS NÃO GUARDA', 540, 1450, 80, { scale: outBack(prog(t, s4.gua - 0.2, s4.gua + 0.3)), color: GOLD });
      txt('O QUE VOCÊ CONFESSOU', 540, 1560, 60, { color: WHT, a: sm(t, s4.con - 0.1, s4.con + 0.3) });
    }
    function scene5(t) {
      const beam = sm(t, s5.bas - 0.4, s5.bas + 1.4, x => x);
      room(beam);
      const k = sm(t, s5.bas - 0.5, s5.bas + 0.9, inOut);
      boy(PX, GROUND, 1.3, { k, arms: 'pray', tilt: 0.12, eyes: 'closed' });
      txt('BASTA VOLTAR', 540, 250, 96, { scale: outBack(prog(t, s5.bas - 0.2, s5.bas + 0.35)) });
      tag('DIZER A VERDADE', 540, 390, 62, sm(t, s5.ver - 0.1, s5.ver + 0.3, outBack), CHIP);
    }
    function scene6(t) {
      room(0.4, 0.8);
      const k = sm(t, s6.sal - 0.2, s6.sal + 0.5, outBack);
      ctx.save(); ctx.translate(540, 880); ctx.scale(k, k); ctx.fillStyle = CARD; rr(-420, -280, 840, 560, 36); ctx.fill(); ctx.restore();
      txt('SALMOS 103:12', 540, 680, 70, { color: INK, stroke: 0, a: k });
      const lines = ['QUANTO DISTA O ORIENTE', 'DO OCIDENTE, TANTO', 'ELE AFASTA DE NÓS', 'AS NOSSAS TRANSGRESSÕES'];
      lines.forEach((l, i) => txt(l, 540, 800 + i * 70, 50, { color: INK, stroke: 0, a: sm(t, s6.cap - 0.3 + i * 0.05, s6.cap + 0.2 + i * 0.05) }));
    }
    function scene7(t) {
      room();
      boy(PX, GROUND, 1.3, { arms: 'pray', tilt: 0, eyes: 'closed' });
      bubble(540, 740, 800, 200, 'VOCÊ JÁ SENTIU\nESSE PESO?', 68, sm(t, s7.sen - 0.2, s7.sen + 0.1, outBack), 540, 900, WHT, INK);
      tag('COMENTA', 230, 1150, 58, sm(t, s7.com - 0.1, s7.com + 0.3, outBack), CHIP);
      tag('MARCA QUEM', 850, 1150, 58, sm(t, s7.mar - 0.1, s7.mar + 0.3, outBack), RED);
      if (t > s7.mar + 0.2) txt('PRECISA OUVIR', 540, 1600, 52, { color: WHT, a: sm(t, s7.mar + 0.2, s7.mar + 0.5) });
    }

    // ---------------- cues ----------------
    cue(0.2, 'wind', { dur: 3 });
    cue(s1.deu, 'pop'); cue(s1.per, 'ding', { gain: 0.6 });
    cue(B[1], 'swoosh'); cue(s2.lim, 'minus');
    cue(B[2], 'swoosh'); cue(s3.qua, 'pop'); cue(s3.ori, 'tap'); cue(s3.oci, 'tap'); cue(s3.afa, 'whoosh');
    cue(B[3], 'swoosh'); cue(s4.enc, 'reveal'); cue(s4.gua, 'ding', { gain: 0.6 }); cue(s4.con, 'pop');
    cue(B[4], 'swoosh'); cue(s5.bas, 'pop'); cue(s5.ver, 'bell', { gain: 0.6 });
    cue(B[5], 'swoosh'); cue(s6.sal, 'pop'); cue(s6.cap, 'tap');
    cue(B[6], 'swoosh'); cue(s7.sen, 'sms'); cue(s7.com, 'pop'); cue(s7.mar, 'pop'); cue(s7.mar + 0.6, 'success');

    // ---------------- legendas (palavra a palavra) ----------------
    const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push(cur); cur = []; };
      for (const w of TL.words) { if (cur.length && (cur[0].clip !== w.clip || cur.length >= 3 || (cur.map(x => x.text).join(' ') + ' ' + w.text).length > 22)) flush(); cur.push(w); if (/[.,!?:]$/.test(w.text)) flush(); } flush();
      groups.forEach((g, i) => { g.t0 = g[0].start - 0.05; const nx = groups[i + 1]; g.t1 = nx && nx[0].clip === g[0].clip ? nx[0].start - 0.05 : g[g.length - 1].end + 0.25; }); }
    function captions(t) {
      const g = groups.find(g => t >= g.t0 && t < g.t1); if (!g) return; scr();
      const size = 66, words = g.map(w => w.text.replace(/[.,!?:]$/, '').toUpperCase()), ws = words.map(s => tw(s, size)), sp = 18;
      const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), pop = 0.92 + 0.08 * outBack(prog(t, g.t0, g.t0 + 0.12));
      ctx.save(); ctx.translate(540, 1690); ctx.scale(pop, pop); let x = -total / 2;
      g.forEach((w, i) => { const cur = t >= w.start - 0.02 && t < w.end + 0.02; txt(words[i], x + ws[i] / 2, 0, size, { color: cur ? GOLD : WHT, stroke: 14 }); x += ws[i] + sp; });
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
