// ============================================================
//  Dia Menemukan Dompet Berisi Banyak Uang — animasi 2D stickman berwarna
//  Canvas 2D murni, tanpa dependensi. Vertikal 9:16 (1080x1920), 48 detik.
//  Semua pose dihitung dari waktu (update(t)) sehingga deterministik.
//  URL: ?t=12.5 (diam di detik tertentu) | ?thumb (thumbnail dengan teks) | ?mute
// ============================================================
'use strict';
(() => {
const W = 1080, H = 1920, TAU = Math.PI * 2, DUR = 48, FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const canvas = document.getElementById('stage'), ctx = canvas.getContext('2d');
// ---------- warna ----------
const OL = '#1a1226', OLW = 7;
const _c = {};
function rgb(c) { if (_c[c]) return _c[c]; let h = c.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return _c[c] = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
const dk = (c, k) => { const [r, g, b] = rgb(c); return `rgb(${r * (1 - k) | 0},${g * (1 - k) | 0},${b * (1 - k) | 0})`; };
const lt = (c, k) => { const [r, g, b] = rgb(c); return `rgb(${r + (255 - r) * k | 0},${g + (255 - g) * k | 0},${b + (255 - b) * k | 0})`; };
const rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
// ---------- primitif gambar ----------
function limb(p0, p1, w, col, o) {
  o = o || {}; const ol = o.ol == null ? OLW : o.ol;
  ctx.lineCap = o.cap || 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
  if (ol > 0) { ctx.strokeStyle = OL; ctx.lineWidth = w + ol * 2; ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  if (o.shade !== false) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (nx + ny < 0) { nx = -nx; ny = -ny; }
    ctx.beginPath(); ctx.moveTo(p0[0] + nx * w * .27, p0[1] + ny * w * .27); ctx.lineTo(p1[0] + nx * w * .27, p1[1] + ny * w * .27);
    ctx.strokeStyle = dk(col, .2); ctx.lineWidth = w * .4; ctx.stroke();
  }
}
function band(p0, p1, t0, t1, w, col) { const a = [lerp(p0[0], p1[0], t0), lerp(p0[1], p1[1], t0)], b = [lerp(p0[0], p1[0], t1), lerp(p0[1], p1[1], t1)]; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
function circ(x, y, r, fill, o) { o = o || {}; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (o.ol !== 0) { ctx.strokeStyle = OL; ctx.lineWidth = o.ol || OLW; ctx.stroke(); } }
function ell(x, y, rx, ry, fill, o) { o = o || {}; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, o.rot || 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (o.ol !== 0) { ctx.strokeStyle = OL; ctx.lineWidth = o.ol || OLW; ctx.stroke(); } }
function rr(x, y, w, h, r, fill, o) { o = o || {}; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (o.ol !== 0) { ctx.strokeStyle = OL; ctx.lineWidth = o.ol || OLW; ctx.lineJoin = 'round'; ctx.stroke(); } }
function poly(pts, fill, o) { o = o || {}; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (o.ol !== 0) { ctx.strokeStyle = OL; ctx.lineWidth = o.ol || OLW; ctx.lineJoin = 'round'; ctx.stroke(); } }
function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.35, rgba(col, a * .35)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
// ---------- rig stickman 2D ----------
const CH = { thigh: 100, shin: 98, torso: 150, neck: 8, head: 56, ua: 78, fa: 74, sw: 60, hw: 30 };
const SPEC = {
  andi: { s: 1, skin: '#ffcf9f', shirt: '#ff7a1a', pants: '#2c3fae', shoes: '#1d1d28', hat: '#1f6fff', hair: '#2a1b14', pack: '#22b573', stripe: '#eef6fb', brow: '#2a1b14' },
  hasan: { s: .93, skin: '#f3c39b', shirt: '#9a4f2b', inner: '#f2e3b8', pants: '#5b7a58', shoes: '#4a2c18', hat: '#17171d', hair: '#f6f6fa', brow: '#e9e9ef', glasses: true }
};
function basePose() { return { lean: 0, tilt: 0, back: false, a: [{ s: .08, e: .3 }, { s: .08, e: .3 }], l: [{ h: 0, k: .02 }, { h: 0, k: .02 }], ik: [null, null],
  face: { brow: 0, btilt: 0, smile: .15, open: 0, eye: 1, lx: 0, ly: 0, tear: 0, drop: 0, sweat: 0, blush: .35, wob: 0 } }; }
function mergeP(a, b) { for (const k in b) { const v = b[k]; if (v && typeof v === 'object' && !Array.isArray(v)) a[k] = mergeP(a[k] || (Array.isArray(a[k]) ? [] : {}), v); else a[k] = v; } return a; }
const P_ = o => mergeP(basePose(), o || {});
function lerpP(a, b, u) { if (typeof a === 'number') return lerp(a, b, u); if (typeof a === 'boolean' || a == null) return u < .5 ? a : b; if (Array.isArray(a) && typeof a[0] === 'number') return a.map((v, i) => lerp(v, b[i], u)); if (Array.isArray(a)) return a.map((v, i) => lerpP(v, b[i], u)); const o = {}; for (const k in a) o[k] = lerpP(a[k], b[k], u); return o; }
function ik2(S, T, L1, L2, pole) { const dx = T[0] - S[0], dy = T[1] - S[1]; let d = Math.hypot(dx, dy) || 1; const dd = clamp(d, Math.abs(L1 - L2) + 1, L1 + L2 - 1); const ax = [dx / d, dy / d];
  const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); const mid = [S[0] + ax[0] * a, S[1] + ax[1] * a]; let px = -ax[1], py = ax[0]; if (px * pole[0] + py * pole[1] < 0) { px = -px; py = -py; }
  return { el: [mid[0] + px * h, mid[1] + py * h], wr: [S[0] + ax[0] * dd, S[1] + ax[1] * dd] }; }
function solve(sp, P, x, gy, dir, sc) {
  const c = CH, s = sc * sp.s, fd = dir || 1; const sx = i => dir === 0 ? (i === 0 ? -1 : 1) : dir; const vec = (a, i) => [sx(i) * Math.sin(a), Math.cos(a)];
  const hipX = i => dir === 0 ? (i === 0 ? -c.hw : c.hw) * s : 0;
  const legs = [0, 1].map(i => { const l = P.l[i], v1 = vec(l.h, i), v2 = vec(l.h - l.k, i); const knee = [hipX(i) + v1[0] * c.thigh * s, v1[1] * c.thigh * s]; const ank = [knee[0] + v2[0] * c.shin * s, knee[1] + v2[1] * c.shin * s]; return { hip: [hipX(i), 0], knee, ank }; });
  const maxY = Math.max(legs[0].ank[1], legs[1].ank[1]); const hy = gy - 18 * s - maxY; const hip = [x, hy];
  for (const L of legs) { L.hip = [x + L.hip[0], hy]; L.knee = [x + L.knee[0], hy + L.knee[1]]; L.ank = [x + L.ank[0], hy + L.ank[1]]; }
  const ax = [fd * Math.sin(P.lean), -Math.cos(P.lean)]; const neck = [hip[0] + ax[0] * c.torso * s, hip[1] + ax[1] * c.torso * s];
  const perp = [Math.cos(P.lean), Math.sin(P.lean) * fd];
  const shBase = [neck[0] - ax[0] * 16 * s, neck[1] - ax[1] * 16 * s];
  const arms = [0, 1].map(i => {
    const sh = dir === 0 ? [shBase[0] + (i === 0 ? -1 : 1) * c.sw * s * perp[0], shBase[1] + (i === 0 ? -1 : 1) * c.sw * s * perp[1] * .5] : [shBase[0] + (i === 0 ? -1 : 1) * dir * 4 * s, shBase[1]];
    const a = P.a[i], v1 = vec(a.s, i), v2 = vec(a.s + a.e, i); let el = [sh[0] + v1[0] * c.ua * s, sh[1] + v1[1] * c.ua * s], wr = [el[0] + v2[0] * c.fa * s, el[1] + v2[1] * c.fa * s];
    const ik = P.ik[i]; if (ik && ik.w > .001) { const T = [lerp(wr[0], ik.p[0], ik.w), lerp(wr[1], ik.p[1], ik.w)]; const pole = dir === 0 ? [(i === 0 ? -1 : 1) * .55, .83] : [-fd * .4, .92]; const r = ik2(sh, T, c.ua * s, c.fa * s, pole); el = r.el; wr = r.wr; }
    const fdv = [wr[0] - el[0], wr[1] - el[1]], fl = Math.hypot(fdv[0], fdv[1]) || 1; return { sh, el, wr, hand: [wr[0] + fdv[0] / fl * 12 * s, wr[1] + fdv[1] / fl * 12 * s] };
  });
  const hr = c.head * s, hdir = [Math.sin((P.lean * .5 + P.tilt) * fd), -Math.cos(P.lean * .5 + P.tilt)];
  const head = [neck[0] + hdir[0] * (c.neck * s + hr), neck[1] + hdir[1] * (c.neck * s + hr)];
  return { sp, P, x, gy, dir, fd, s, hip, neck, legs, arms, head, hr, rot: (P.lean * .5 + P.tilt) * fd, ax, perp, sc };
}
// ---------- menggambar karakter ----------
function roundPoly(pts, r, fill, o) { o = o || {}; const n = pts.length; ctx.beginPath(); for (let i = 0; i < n; i++) { const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n]; const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]]; const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2); const rr_ = Math.min(r, l1 / 2, l2 / 2);
  const a = [p1[0] + v1[0] / l1 * rr_, p1[1] + v1[1] / l1 * rr_], b = [p1[0] + v2[0] / l2 * rr_, p1[1] + v2[1] / l2 * rr_]; if (i === 0) ctx.moveTo(a[0], a[1]); else ctx.lineTo(a[0], a[1]); ctx.quadraticCurveTo(p1[0], p1[1], b[0], b[1]); } ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (o.ol !== 0) { ctx.strokeStyle = OL; ctx.lineWidth = o.ol || OLW; ctx.lineJoin = 'round'; ctx.stroke(); } }
function drawLeg(J, i) { const sp = J.sp, L = J.legs[i], s = J.s, fd = J.fd;
  limb(L.hip, L.knee, 31 * s, sp.pants); limb(L.knee, L.ank, 27 * s, sp.pants); circ(L.knee[0], L.knee[1], 14 * s, sp.pants, { ol: 5 }); circ(L.knee[0], L.knee[1], 14 * s, null, { ol: 0 });
  band(L.knee, L.ank, .84, .96, 27 * s, dk(sp.pants, .35));
  const toe = J.dir === 0 ? [L.ank[0] + (i === 0 ? -1 : 1) * 30 * s, L.ank[1] + 8 * s] : [L.ank[0] + fd * 32 * s, L.ank[1] + 8 * s]; const heel = [L.ank[0] - (J.dir === 0 ? 0 : fd) * 6 * s, L.ank[1] + 8 * s];
  limb(heel, toe, 25 * s, sp.shoes); band(heel, toe, .05, .95, 6 * s, '#f4f4f8'); }
function hand(J, i) { const A = J.arms[i], s = J.s; circ(A.hand[0], A.hand[1], 15 * s, J.sp.skin, { ol: 6 }); }
function drawArm(J, i) { const sp = J.sp, A = J.arms[i], s = J.s; limb(A.sh, A.el, 25 * s, sp.shirt); limb(A.el, A.wr, 23 * s, sp.shirt); circ(A.el[0], A.el[1], 12 * s, sp.shirt, { ol: 5 }); circ(A.el[0], A.el[1], 12 * s, null, { ol: 0 });
  band(A.el, A.wr, .8, .96, 23 * s, sp.stripe || sp.inner || lt(sp.shirt, .5)); hand(J, i); }
function drawTorso(J) { const sp = J.sp, s = J.s, P = J.P;
  if (J.dir === 0) {
    const T = [J.neck[0] - J.ax[0] * 14 * s, J.neck[1] - J.ax[1] * 14 * s], B = J.hip, pp = J.perp; const tw = (CH.sw + 16) * s, bw = (CH.hw + 22) * s;
    const pts = [[T[0] - pp[0] * tw, T[1] - pp[1] * tw * .5], [T[0] + pp[0] * tw, T[1] + pp[1] * tw * .5], [B[0] + pp[0] * bw, B[1] + pp[1] * bw * .3 + 6 * s], [B[0] - pp[0] * bw, B[1] - pp[1] * bw * .3 + 6 * s]];
    if (P.back && sp.pack) { roundPoly(pts, 26 * s, sp.shirt); const c = [(T[0] + B[0]) / 2, (T[1] + B[1]) / 2 - 6 * s]; rr(c[0] - 56 * s, c[1] - 72 * s, 112 * s, 140 * s, 28 * s, sp.pack); rr(c[0] - 56 * s, c[1] - 72 * s, 112 * s, 140 * s, 28 * s, null); rr(c[0] - 36 * s, c[1] + 6 * s, 72 * s, 46 * s, 14 * s, dk(sp.pack, .18)); band([c[0], c[1] - 72 * s], [c[0], c[1] + 68 * s], .38, .46, 112 * s, sp.stripe); return; }
    roundPoly(pts, 26 * s, sp.shirt);
    ctx.save(); roundPoly(pts, 26 * s, sp.shirt, { ol: 0 }); ctx.clip();
    ctx.fillStyle = dk(sp.shirt, .2); const mx = (pts[1][0] + pts[2][0]) / 2; ctx.beginPath(); ctx.moveTo(mx - 20 * s, pts[1][1] - 20); ctx.lineTo(pts[1][0] + 30, pts[1][1] - 20); ctx.lineTo(pts[2][0] + 30, pts[2][1] + 20); ctx.lineTo(mx - 6 * s, pts[2][1] + 20); ctx.fill();
    if (sp.stripe) { ctx.fillStyle = sp.stripe; const y0 = lerp(T[1], B[1], .5); ctx.fillRect(T[0] - 200, y0 - 9 * s, 400, 18 * s); ctx.fillStyle = dk(sp.stripe, .15); ctx.fillRect(T[0] - 200, y0 + 5 * s, 400, 4 * s); }
    if (sp.inner) { ctx.fillStyle = sp.inner; ctx.fillRect(T[0] - 20 * s, T[1], 40 * s, 140 * s); }
    ctx.restore(); roundPoly(pts, 26 * s, null);
    ctx.beginPath(); ctx.moveTo(T[0], T[1] + 6 * s); ctx.lineTo(B[0], B[1] + 4 * s); ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.stroke();
    if (sp.pack) { for (const sd of [-1, 1]) limb([T[0] + sd * 40 * s * pp[0], T[1] + 6 * s], [B[0] + sd * 44 * s, B[1] - 20 * s], 9 * s, dk(sp.pack, .2), { ol: 3, shade: false }); }
    circ(T[0], T[1] + 2 * s, 20 * s, sp.shirt, { ol: 0 });
  } else {
    const mid = [lerp(J.hip[0], J.neck[0], .5), lerp(J.hip[1], J.neck[1], .5)];
    if (sp.pack) { const c = [lerp(J.hip[0], J.neck[0], .55) - J.fd * 50 * s, lerp(J.hip[1], J.neck[1], .55)]; ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(-J.fd * .08); rr(-30 * s, -62 * s, 60 * s, 124 * s, 24 * s, sp.pack); rr(-18 * s, 2 * s, 36 * s, 40 * s, 12 * s, dk(sp.pack, .2)); ctx.restore(); }
    limb(J.hip, mid, 80 * s, sp.shirt); limb(mid, [J.neck[0] - J.ax[0] * 6 * s, J.neck[1] - J.ax[1] * 6 * s], 88 * s, sp.shirt);
    if (sp.stripe) band(J.hip, J.neck, .5, .6, 88 * s, sp.stripe); if (sp.inner) band(J.hip, J.neck, .8, 1, 20 * s, sp.inner);
    circ(J.neck[0] - J.ax[0] * 6 * s, J.neck[1] - J.ax[1] * 6 * s, 44 * s, sp.shirt, { ol: 0 });
    // belt
    band(J.hip, J.neck, .02, .1, 80 * s, dk(sp.pants, .3));
  }
}
function eye(x, y, rx, ry, J, f, side) { const sp = J.sp; ell(x, y, rx, ry, '#fff', { ol: 4 }); const lx = f.lx * rx * .45, ly = f.ly * ry * .4; const pr = Math.min(rx, ry) * .62; ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip(); circ(x + lx, y + ly, pr, '#2a1a12', { ol: 0 }); circ(x + lx, y + ly, pr * .55, '#0c0608', { ol: 0 }); circ(x + lx - pr * .3, y + ly - pr * .35, pr * .28, '#fff', { ol: 0 }); ctx.restore();
  if (f.tear > 0) { ctx.fillStyle = 'rgba(160,215,255,.75)'; ctx.beginPath(); ctx.ellipse(x, y + ry * .78, rx * .95, ry * .34 * f.tear, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(x - rx * .3, y + ry * .62, rx * .14, '#fff', { ol: 0 }); } }
function drawFace(J) { const hr = J.hr, f = J.P.face, sp = J.sp, fd = J.P.hfd || J.fd, front = J.dir === 0 && !J.P.hfd, s = J.s;
  const E = clamp(f.eye, 0, 1.2); const ex = front ? [-.4 * hr, .4 * hr] : [fd * .2 * hr, fd * .62 * hr], er = front ? [.19 * hr, .19 * hr] : [.14 * hr, .19 * hr]; const ey = -.04 * hr;
  const brw = [0, 1].map(i => ({ x: ex[i], y: ey - er[i] * 1.9 / 1.0 * .85 - f.brow * .13 * hr }));
  ctx.lineCap = 'round';
  // blush
  ctx.fillStyle = `rgba(255,110,130,${.28 * f.blush})`; for (const x of front ? [-.62 * hr, .62 * hr] : [fd * .5 * hr]) { ctx.beginPath(); ctx.ellipse(x, .34 * hr, .17 * hr, .1 * hr, 0, 0, TAU); ctx.fill(); }
  // eyes
  for (let i = 0; i < 2; i++) eye(ex[i], ey, er[i], er[i] * 1.28 * Math.max(.1, E), J, f, i);
  if (sp.glasses) { ctx.strokeStyle = '#303030'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(ex[i], ey, er[i] * 1.55, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(ex[0] + er[0] * 1.55, ey); ctx.lineTo(ex[1] - er[1] * 1.55, ey); ctx.stroke(); }
  // brows
  for (let i = 0; i < 2; i++) { const bx = brw[i].x, by = brw[i].y, w = er[i] * 1.25, a = Math.sin(f.btilt * .5) * w * .9; const innerRight = front ? i === 0 : fd > 0;
    const yO = by + a, yI = by - a; ctx.beginPath(); ctx.moveTo(bx - w, innerRight ? yO : yI); ctx.lineTo(bx + w, innerRight ? yI : yO); ctx.strokeStyle = sp.brow; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; ctx.stroke(); }
  // nose
  if (!front) circ(fd * .98 * hr, .1 * hr, .12 * hr, sp.skin, { ol: 5 }); else { ctx.beginPath(); ctx.arc(0, .16 * hr, .06 * hr, 0, Math.PI); ctx.strokeStyle = dk(sp.skin, .35); ctx.lineWidth = 4; ctx.stroke(); }
  // mustache (Pak Hasan)
  const mc = front ? [0, .44 * hr] : [fd * .56 * hr, .5 * hr], mw = (front ? .3 : .2) * hr;
  if (sp.glasses) { ctx.fillStyle = sp.hair; ctx.strokeStyle = OL; ctx.lineWidth = 4; for (const sd of front ? [-1, 1] : [fd]) { ctx.beginPath(); ctx.ellipse(mc[0] + sd * (front ? .17 : .06) * hr, mc[1] - .13 * hr, .2 * hr, .08 * hr, sd * .2, 0, TAU); ctx.fill(); ctx.stroke(); } }
  // mouth
  const sm = clamp(f.smile, -1, 1), op = clamp(f.open, 0, 1), wob = Math.sin(J.P.__t * 38) * f.wob * .03 * hr; const cy = mc[1] + .06 * hr;
  const cl = [mc[0] - mw, cy - sm * .12 * hr + wob], cr = [mc[0] + mw, cy - sm * .12 * hr - wob], cp = [mc[0], cy + sm * .3 * hr + op * .5 * hr];
  if (op > .08) { ctx.beginPath(); ctx.moveTo(cl[0], cl[1]); ctx.quadraticCurveTo(mc[0], cy - sm * .1 * hr - .08 * hr, cr[0], cr[1]); ctx.quadraticCurveTo(mc[0], cp[1] + .2 * hr * op, cl[0], cl[1]); ctx.fillStyle = '#7a1630'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ff7b95'; ctx.beginPath(); ctx.ellipse(mc[0], cp[1] + .12 * hr * op, mw * .6, .1 * hr * op, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  else { ctx.beginPath(); ctx.moveTo(cl[0], cl[1]); ctx.quadraticCurveTo(cp[0], cp[1], cr[0], cr[1]); ctx.strokeStyle = OL; ctx.lineWidth = 5.5; ctx.stroke(); }
  if (f.sweat > 0) { const sy = -.55 * hr + f.sweat * .5 * hr, sx = (front ? .66 : -fd * .55) * hr; ctx.fillStyle = 'rgba(140,210,255,.92)'; ctx.strokeStyle = '#2b6aa8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy - .2 * hr); ctx.quadraticCurveTo(sx + .14 * hr, sy + .02 * hr, sx, sy + .1 * hr); ctx.quadraticCurveTo(sx - .14 * hr, sy + .02 * hr, sx, sy - .2 * hr); ctx.fill(); ctx.stroke(); }
  if (f.drop > 0) { const dx = (front ? ex[1] : ex[1]) + er[1] * .6, dy = ey + er[1] * 1.3 + f.drop * .75 * hr; ctx.fillStyle = 'rgba(170,225,255,.95)'; ctx.strokeStyle = '#3f86c4'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(dx, dy - .1 * hr); ctx.quadraticCurveTo(dx + .07 * hr, dy + .03 * hr, dx, dy + .08 * hr); ctx.quadraticCurveTo(dx - .07 * hr, dy + .03 * hr, dx, dy - .1 * hr); ctx.fill(); ctx.stroke(); }
}
function drawHead(J) { const sp = J.sp, hr = J.hr, fd = J.P.hfd || J.fd, front = J.dir === 0 && !J.P.hfd, back = J.P.back, s = J.s; ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.rot);
  limb([0, hr * .8], [0, hr * 1.4], 26 * s, sp.skin, { shade: false });
  if (sp.glasses) { for (const sd of front ? [-1, 1] : [-fd]) circ(sd * hr * .9, hr * .02, hr * .3, sp.hair); }
  circ(0, 0, hr, back ? sp.hair : sp.skin);
  if (!back) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.clip(); ctx.fillStyle = dk(sp.skin, .16); ctx.fillRect(-hr, -hr, 2 * hr, 2 * hr); ctx.fillStyle = sp.skin; ctx.beginPath(); ctx.arc(-hr * .16, -hr * .16, hr * .92, 0, TAU); ctx.fill(); ctx.restore(); circ(0, 0, hr, null);
    for (const sd of front ? [-1, 1] : [-fd]) { circ(sd * hr * .98, hr * .06, hr * .17, sp.skin, { ol: 5 }); } }
  if (!back) drawFace(J);
  if (sp === SPEC.andi) { // topi biru
    ctx.beginPath(); ctx.arc(0, -hr * .06, hr * 1.06, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = sp.hat; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = OLW; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, -hr * .06, hr * 1.06, Math.PI, TAU); ctx.clip(); ctx.fillStyle = dk(sp.hat, .22); ctx.fillRect(hr * .15, -hr * 1.3, hr, hr * 1.4); ctx.restore();
    if (front) { ell(0, -hr * .1, hr * 1.02, hr * .16, dk(sp.hat, .15)); circ(0, -hr * 1.08, hr * .1, lt(sp.hat, .3), { ol: 4 }); }
    else if (back) { circ(0, -hr * 1.08, hr * .1, lt(sp.hat, .3), { ol: 4 }); }
    else { rr(fd > 0 ? hr * .2 : -hr * 1.5, -hr * .22, hr * 1.3, hr * .2, hr * .1, dk(sp.hat, .1)); circ(0, -hr * 1.08, hr * .1, lt(sp.hat, .3), { ol: 4 }); }
    if (!back) for (const sd of front ? [-1, 1] : [-fd]) circ(sd * hr * .86, -hr * .1, hr * .14, sp.hair, { ol: 4 });
  } else { // peci Pak Hasan
    poly([[-hr * .86, -hr * .3], [-hr * .74, -hr * 1.22], [hr * .74, -hr * 1.22], [hr * .86, -hr * .3]], sp.hat); band([-hr * .84, -hr * .42], [hr * .84, -hr * .42], 0, 1, hr * .1, '#d8b24a');
  }
  ctx.restore(); }
function drawChar(sp, P, x, gy, dir, sc, opt) { opt = opt || {}; P.__t = opt.t || 0; const J = solve(sp, P, x, gy, dir, sc);
  if (!opt.noShadow) { ctx.fillStyle = 'rgba(8,6,24,.38)'; ctx.beginPath(); ctx.ellipse(x + (opt.shx || 0), gy + 6, 120 * J.s, 15 * J.s, 0, 0, TAU); ctx.fill(); }
  drawLeg(J, 0); if (J.dir !== 0) drawArm(J, 0); drawLeg(J, 1); drawTorso(J); drawHead(J); if (J.dir === 0) drawArm(J, 0); drawArm(J, 1); return J; }
// ---------- properti ----------
const BILL = ['#e0405a', '#3b82e0', '#e0405a', '#3fbf7a'];
function bill(x, y, rot, w, h, col, sc) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc || 1, sc || 1); rr(-w / 2, -h, w, h, 6, col, { ol: 4 }); rr(-w / 2 + 8, -h + 10, w - 16, h - 20, 4, lt(col, .35), { ol: 0 }); circ(0, -h / 2, w * .2, dk(col, .1), { ol: 3 }); ctx.restore(); }
function fan(x, y, rot, spread, sc, n) { n = n || 9; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * spread; bill(0, 0, a, 74, 150, BILL[k % 4], 1); } circ(0, 0, 9, '#caa24a', { ol: 4 }); ctx.restore(); }
function wallet(x, y, rot, sc, open, o) { o = o || {}; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); const L = '#9b5628', Ld = '#6e3a18', Lt = '#d49a5e';
  if (open < .08) { // tertutup, uang menyembul
    if (o.bills !== false) for (let k = 0; k < 4; k++) bill(-30 + k * 20, -30, -.28 + k * .2, 54, 78, BILL[k], 1);
    rr(-66, -42, 132, 84, 16, L); rr(-66, -42, 132, 30, 16, lt(L, .12)); rr(-56, -32, 112, 64, 10, null, { ol: 0 }); ctx.setLineDash([8, 7]); ctx.strokeStyle = Lt; ctx.lineWidth = 3; ctx.strokeRect(-55, -31, 110, 62); ctx.setLineDash([]); circ(0, -2, 9, '#e8c24a', { ol: 4 });
  } else { // terbuka
    const w = 126; rr(-w - 4, -48, w, 96, 14, Lt); rr(-w - 4, -48, w, 96, 14, null);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-w + 6, -24 + k * 24); ctx.lineTo(-14, -24 + k * 24); ctx.strokeStyle = Ld; ctx.lineWidth = 4; ctx.stroke(); }
    const sx = Math.max(.02, open); ctx.save(); ctx.translate(4, 0); ctx.scale(sx, 1); rr(0, -48, w, 96, 14, sx < .5 ? L : Lt); if (sx >= .5) { rr(8, -36, w - 16, 72, 8, null, { ol: 3 }); } ctx.restore();
    if (o.card !== false) { ctx.save(); ctx.translate(-w * .55, -6); idCard(0, 0, 0, .56, 0); ctx.restore(); }
    if (o.stack !== false && sx > .6) for (let k = 0; k < 5; k++) bill(60 + k * 3, 30 - k * 3, 0, 96, 70, BILL[k % 4], 1);
  } ctx.restore(); }
function idCard(x, y, rot, sc, hl) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); rr(-110, -70, 220, 140, 14, '#d4ecfb'); rr(-110, -70, 220, 34, 14, '#2a62c9'); rr(-110, -48, 220, 12, 0, '#2a62c9', { ol: 0 });
  circ(-88, -53, 8, '#ffd84a', { ol: 3 }); rr(40, -22, 56, 70, 6, '#e0505a', { ol: 4 }); circ(68, -2, 14, '#ffd0a0', { ol: 3 }); ell(68, 40, 24, 16, '#2a62c9', { ol: 3 });
  for (let k = 0; k < 5; k++) { const on = hl > 0 ? clamp(1 - Math.abs(hl * 5.6 - k - .3), 0, 1) : 0; rr(-96, -20 + k * 17, 112 - (k % 2) * 28, 8, 4, on > .05 ? `rgb(${255},${Math.round(190 + on * 50)},${Math.round(60 + on * 40)})` : '#4a5b78', { ol: 0 }); if (on > .1) { ctx.fillStyle = `rgba(255,230,120,${on * .35})`; ctx.fillRect(-100, -24 + k * 17, 130, 16); } }
  ctx.restore(); }
function envelope(x, y, rot, sc) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); rr(-60, -38, 120, 76, 8, '#fff2cf'); poly([[-60, -38], [60, -38], [0, 6]], '#ffe2a0'); bill(-8, -26, .15, 40, 46, BILL[1], 1); rr(-28, 14, 56, 12, 4, '#e8a33a', { ol: 0 }); ctx.restore(); }
function cane(hand, gy, s) { const t = [hand[0] + 6 * s, gy]; limb(hand, t, 11 * s, '#b0702e', { shade: false, ol: 5 }); ctx.beginPath(); ctx.arc(hand[0] - 6 * s, hand[1] - 4 * s, 18 * s, Math.PI, TAU * .9); ctx.strokeStyle = OL; ctx.lineWidth = 11 * s + 10; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#b0702e'; ctx.lineWidth = 11 * s; ctx.stroke(); }
function cloud(x, y, r, a) { ctx.save(); ctx.globalAlpha = a; const pts = [[-.9, .1, .55], [-.35, -.35, .7], [.35, -.3, .75], [.95, .1, .55], [0, .25, .75]]; for (const [px, py, pr] of pts) circ(x + px * r, y + py * r, pr * r, '#fff', { ol: 0 }); ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.beginPath(); for (const [px, py, pr] of pts) { ctx.moveTo(x + px * r + pr * r, y + py * r); ctx.arc(x + px * r, y + py * r, pr * r, 0, TAU); } ctx.restore(); }
function thoughtBubble(x, y, r, a, fromX, fromY) { if (a <= .01) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.2); for (let k = 0; k < 3; k++) { const t = (k + 1) / 4; circ(lerp(fromX, x, t * .8), lerp(fromY, y + r * .6, t * .8), 8 + k * 9, '#fff', { ol: 5 }); }
  const pts = [[-.9, .1, .5], [-.4, -.4, .62], [.35, -.38, .66], [.95, .05, .52], [.5, .5, .6], [-.35, .5, .6]];
  ctx.fillStyle = '#fff'; ctx.strokeStyle = OL; ctx.lineWidth = 7; for (const [px, py, pr] of pts) { ctx.beginPath(); ctx.arc(x + px * r * a, y + py * r * a, pr * r * a, 0, TAU); ctx.fill(); }
  for (const [px, py, pr] of pts) { ctx.beginPath(); ctx.arc(x + px * r * a, y + py * r * a, pr * r * a, 0, TAU); ctx.stroke(); } for (const [px, py, pr] of pts) { ctx.beginPath(); ctx.arc(x + px * r * a, y + py * r * a, Math.max(0, pr * r * a - 3), 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore(); }
function sparkle(x, y, r, a, col) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col || '#fff6c8'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rad = i % 2 ? r * .22 : r; const ang = i * Math.PI / 4; ctx.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad); } ctx.closePath(); ctx.fill(); ctx.restore(); }
// ---------- latar belakang ----------
const GY = 1330, SW0 = 1200, CURB = 1440;   // garis kaki karakter, tepi belakang trotoar, tepi jalan
const BPAL = ['#3d3b86', '#5d3f86', '#2f6396', '#85405f', '#2f8080', '#93602f', '#46508f'];
const WIN = ['#ffd27a', '#ffe9a8', '#ffb25a', '#8fd8ff'];
let CAM = { x: 1000, y: 1050, z: 1 }, NOW = 0;
function layer(p, fn) { ctx.save(); ctx.translate(CAM.x * (1 - p), 0); fn(CAM.x * p - 540 / CAM.z - 200, CAM.x * p + 540 / CAM.z + 200); ctx.restore(); }
function drawSky(S) { // ruang layar
  const g = ctx.createLinearGradient(0, 0, 0, H); const c = S.sky; g.addColorStop(0, c[0]); g.addColorStop(.55, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cl = S.cover; if (S.moon > .01) { const mx = 780, my = 300 - S.moon * 40; glow(mx, my, 330, '#fff3c0', .5 * S.moon); circ(mx, my, 78, '#fff6d4', { ol: 0 }); circ(mx - 22, my - 14, 14, '#f0e2b0', { ol: 0 }); circ(mx + 24, my + 20, 10, '#f0e2b0', { ol: 0 });
    for (let i = 0; i < 60; i++) { const a = (1 - cl) * S.moon * (.4 + .6 * Math.abs(Math.sin(NOW * 2 + i))); sparkle(hash(i) * W, hash(i + 90) * 900, 4 + hash(i + 7) * 5, a * .9, '#fff'); } }
  ctx.save(); for (let i = 0; i < 7; i++) { const x = ((hash(i) * 1600 + NOW * (8 + i * 2)) % 1500) - 200, y = 140 + hash(i + 20) * 700; const r = 120 + hash(i + 40) * 140; ctx.globalAlpha = .55 * cl; ell(x, y, r * 1.5, r * .4, S.cloudCol, { ol: 0 }); ell(x + r * .5, y - r * .2, r, r * .35, S.cloudCol, { ol: 0 }); } ctx.restore(); }
function skyline() { layer(.2, (a, b) => { const i0 = Math.floor(a / 150), i1 = Math.ceil(b / 150); for (let i = i0; i <= i1; i++) { const h = 360 + hash(i) * 520, x = i * 150; ctx.fillStyle = ['#2a2a5e', '#33336e', '#2b3a70'][i % 3]; ctx.fillRect(x, SW0 - h, 146, h + 40);
    ctx.fillStyle = 'rgba(255,214,130,.55)'; for (let wy = SW0 - h + 30; wy < SW0 - 30; wy += 44) for (let wx = x + 14; wx < x + 130; wx += 34) if (hash(i * 31 + wx * .7 + wy * .3) > .62) ctx.fillRect(wx, wy, 14, 20); } }); }
function shops(S) { layer(.55, (a, b) => { const cw = 380, i0 = Math.floor(a / cw), i1 = Math.ceil(b / cw);
  for (let i = i0; i <= i1; i++) { const x = i * cw, h = 640 + hash(i + 5) * 330, col = BPAL[Math.floor(hash(i + 2) * BPAL.length)], top = SW0 - h;
    ctx.fillStyle = col; ctx.fillRect(x, top, cw - 10, h + 20); ctx.fillStyle = dk(col, .25); ctx.fillRect(x + cw - 40, top, 30, h + 20); ctx.fillStyle = lt(col, .12); ctx.fillRect(x, top, cw - 10, 16);
    for (let wy = top + 50; wy < SW0 - 330; wy += 120) for (let wx = x + 30; wx < x + cw - 90; wx += 100) { const lit = hash(i * 17 + wx * .13 + wy * .07) > .45; ctx.fillStyle = lit ? WIN[Math.floor(hash(wx + wy + i) * 4)] : dk(col, .5); ctx.fillRect(wx, wy, 58, 76); ctx.strokeStyle = dk(col, .6); ctx.lineWidth = 5; ctx.strokeRect(wx, wy, 58, 76); if (lit) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(wx + 4, wy + 4, 14, 68); } }
    const ty = Math.floor(hash(i + 9) * 4), sy = SW0 - 300;
    if (ty === 0) { ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x + 30, sy + 30, cw - 90, 240); glow(x + cw / 2, sy + 150, 220, '#ffb35a', .35); for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? '#ff4d6d' : '#fff3df'; ctx.beginPath(); ctx.moveTo(x + 20 + k * 34, sy); ctx.lineTo(x + 54 + k * 34, sy); ctx.lineTo(x + 54 + k * 34, sy + 40); ctx.arc(x + 37 + k * 34, sy + 40, 17, 0, Math.PI); ctx.closePath(); ctx.fill(); } }
    else if (ty === 1) { ctx.fillStyle = '#7d869e'; ctx.fillRect(x + 20, sy + 10, cw - 70, 270); ctx.strokeStyle = '#59627a'; ctx.lineWidth = 5; for (let yy = sy + 24; yy < sy + 280; yy += 22) { ctx.beginPath(); ctx.moveTo(x + 20, yy); ctx.lineTo(x + cw - 50, yy); ctx.stroke(); } }
    else if (ty === 2) { const nc = hash(i + 3) > .5 ? '#ff4fa3' : '#38e1ff'; ctx.fillStyle = '#243a5a'; ctx.fillRect(x + 30, sy + 40, cw - 90, 230); glow(x + cw / 2, sy + 20, 190, nc, .55); rr(x + 50, sy - 20, cw - 130, 56, 20, nc, { ol: 4 }); for (let k = 0; k < 3; k++) rr(x + 76 + k * 66, sy - 6, 44, 28, 10, '#fff', { ol: 0 }); }
    else { ctx.fillStyle = '#6b3d1b'; ctx.fillRect(x + 40, sy + 60, 120, 240); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x + 200, sy + 90, 100, 120); glow(x + 250, sy + 150, 140, '#ffb35a', .3); }
  } ctx.strokeStyle = 'rgba(20,16,40,.7)'; ctx.lineWidth = 4; ctx.beginPath(); for (let k = i0 * cw; k < i1 * cw; k += cw) { ctx.moveTo(k, 520); ctx.quadraticCurveTo(k + cw / 2, 590, k + cw, 520); } ctx.stroke(); }); }
function lampPositions(loc) { const a = []; if (loc === 'A') for (let k = -3; k <= 5; k++) a.push(1150 + k * 1250); else { a.push(1480, 2640, 360, 3700); } return a; }
function drawLamp(x, S) { const top = GY - 640; limb([x, SW0 + 60], [x, top], 22, '#3a3562', { shade: false, ol: 5 }); limb([x, top], [x + 90, top - 20], 14, '#3a3562', { shade: false, ol: 5 }); rr(x + 60, top - 38, 70, 24, 12, '#4a4478', { ol: 5 }); ell(x + 96, top - 12, 26, 9, '#fff0b0', { ol: 0 }); }
function lampLight(x, S) { const hx = x + 96, hy = GY - 650; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, hy, 0, GY + 100); g.addColorStop(0, `rgba(255,190,100,${.34 * S.lamp})`); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx - 16, hy); ctx.lineTo(hx + 16, hy); ctx.lineTo(hx + 330, GY + 110); ctx.lineTo(hx - 330, GY + 110); ctx.fill();
  glow(hx, hy, 230, '#ffc766', .8 * S.lamp); const pg = ctx.createRadialGradient(hx, GY + 20, 10, hx, GY + 20, 420); pg.addColorStop(0, `rgba(255,196,110,${.42 * S.lamp})`); pg.addColorStop(1, 'rgba(255,196,110,0)'); ctx.save(); ctx.translate(hx, GY + 20); ctx.scale(1, .22); ctx.translate(-hx, -(GY + 20)); ctx.fillStyle = pg; ctx.fillRect(hx - 430, GY - 420, 860, 880); ctx.restore(); ctx.restore(); }
function ground(S) { // trotoar + jalan
  const x0 = CAM.x - 540 / CAM.z - 50, x1 = CAM.x + 540 / CAM.z + 50, y1 = CAM.y + 960 / CAM.z + 50;
  let g = ctx.createLinearGradient(0, SW0, 0, CURB); g.addColorStop(0, '#767ba4'); g.addColorStop(1, '#5b5f88'); ctx.fillStyle = g; ctx.fillRect(x0, SW0, x1 - x0, CURB - SW0);
  ctx.strokeStyle = 'rgba(35,32,70,.45)'; ctx.lineWidth = 4; for (let k = Math.floor(x0 / 150) * 150; k < x1; k += 150) { ctx.beginPath(); ctx.moveTo(k, SW0); ctx.lineTo(k - 60, CURB); ctx.stroke(); } for (const yy of [SW0 + 70, SW0 + 150]) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); }
  ctx.fillStyle = '#9ca0c6'; ctx.fillRect(x0, CURB - 10, x1 - x0, 14); ctx.fillStyle = '#34345e'; ctx.fillRect(x0, CURB + 4, x1 - x0, 30);
  g = ctx.createLinearGradient(0, CURB + 30, 0, y1); g.addColorStop(0, '#2b2c58'); g.addColorStop(1, '#1d1d44'); ctx.fillStyle = g; ctx.fillRect(x0, CURB + 30, x1 - x0, y1 - CURB);
  ctx.fillStyle = 'rgba(255,224,130,.55)'; for (let k = Math.floor(x0 / 320) * 320; k < x1; k += 320) ctx.fillRect(k, CURB + 330, 170, 12);
  // genangan + riak hujan
  for (let i = Math.floor(x0 / 420); i < x1 / 420; i++) { const px = i * 420 + hash(i) * 250, py = CURB + 120 + hash(i + 8) * 360, rw = 120 + hash(i + 3) * 110; ell(px, py, rw, rw * .13, 'rgba(120,150,230,.35)', { ol: 0 }); ell(px - rw * .2, py - 2, rw * .55, rw * .05, 'rgba(255,255,255,.18)', { ol: 0 });
    for (let k = 0; k < 2; k++) { const ph = (NOW * .9 + hash(i * 3 + k) * 5) % 1; ctx.strokeStyle = `rgba(210,225,255,${(1 - ph) * .5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px + (k - .5) * rw * .8, py + k * 6, ph * 46, ph * 8, 0, 0, TAU); ctx.stroke(); } }
  for (let i = Math.floor(x0 / 300); i < x1 / 300; i++) { const px = i * 300 + hash(i + 40) * 200, py = SW0 + 60 + hash(i + 41) * 150; ell(px, py, 90, 10, 'rgba(160,185,255,.32)', { ol: 0 }); const ph = (NOW * 1.1 + hash(i) * 5) % 1; ctx.strokeStyle = `rgba(230,240,255,${(1 - ph) * .5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py, ph * 40, ph * 6, 0, 0, TAU); ctx.stroke(); }
  // pantulan lampu di jalan basah
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const lx of lampPositions(S.loc)) { const hx = lx + 96; for (let k = 0; k < 22; k++) { const yy = CURB + 50 + k * 26, w = (150 - k * 4) * (.7 + .3 * Math.sin(NOW * 2 + k)); ctx.fillStyle = `rgba(255,190,100,${.22 * S.lamp * (1 - k / 26)})`; ctx.fillRect(hx - w / 2 + Math.sin(NOW * 1.5 + k * .8) * 6, yy, w, 12); } } ctx.restore(); }
function tree(x) { limb([x, SW0 + 70], [x, GY - 330], 34, '#5a3a24', { shade: true }); for (const [dx, dy, r, c] of [[0, -470, 130, '#2e9a58'], [-100, -400, 100, '#27854c'], [100, -400, 104, '#35a864'], [-40, -540, 90, '#3db070']]) circ(x + dx, GY + dy, r, c, { ol: 6 }); }
function nearProps(S) { const xs = lampPositions(S.loc); if (S.loc === 'A') { for (const k of [-3, -2, -1, 0, 1, 2, 3, 4]) { tree(1150 + k * 1250 + 620); } for (const x of xs) drawLamp(x, S);
    for (const k of [-2, 0, 2, 4]) { const bx = 1150 + k * 1250 - 460; rr(bx, GY - 40, 160, 22, 8, '#8d5a2b', { ol: 5 }); rr(bx, GY - 110, 160, 18, 8, '#9b6733', { ol: 5 }); limb([bx + 20, GY - 20], [bx + 20, GY + 40], 10, '#2f2c4a', { ol: 4, shade: false }); limb([bx + 140, GY - 20], [bx + 140, GY + 40], 10, '#2f2c4a', { ol: 4, shade: false }); }
    for (const k of [-1, 1, 3]) { const bx = 1150 + k * 1250 - 300; rr(bx, GY - 70, 56, 90, 12, '#1fa05a', { ol: 5 }); rr(bx - 5, GY - 84, 66, 18, 8, '#18804a', { ol: 5 }); }
  } }
function drawLampsLight(S) { for (const x of lampPositions(S.loc)) lampLight(x, S); }
// ----- rumah Pak Hasan -----
const DX = 2000;
function house(S) { const open = S.door; // 0..1
  layer(.55, (a, b) => { for (const [x, c] of [[760, '#5a7bc9'], [1180, '#c9657b'], [2800, '#6bb58a'], [3260, '#d0a45a']]) { rr(x - 200, 760, 380, 450, 4, c, { ol: 0 }); poly([[x - 220, 770], [x - 10, 640], [x + 200, 770]], dk(c, .3), { ol: 0 }); for (const wx of [x - 130, x + 40]) { ctx.fillStyle = '#ffe29a'; ctx.fillRect(wx, 850, 78, 100); glow(wx + 39, 900, 110, '#ffb85a', .25); } } });
  const wall = '#f6dba8'; ctx.fillStyle = wall; ctx.fillRect(1480, 700, 1040, 510); ctx.fillStyle = 'rgba(160,110,60,.18)'; ctx.fillRect(2340, 700, 180, 510);
  poly([[1410, 710], [2000, 500], [2590, 710]], '#c4553a', { ol: 6 }); ctx.save(); ctx.beginPath(); ctx.moveTo(1410, 710); ctx.lineTo(2000, 500); ctx.lineTo(2590, 710); ctx.clip(); ctx.strokeStyle = 'rgba(80,20,10,.35)'; ctx.lineWidth = 4; for (let yy = 540; yy < 710; yy += 26) { ctx.beginPath(); ctx.moveTo(1400, yy); ctx.lineTo(2600, yy); ctx.stroke(); } ctx.restore();
  rr(1400, 700, 1200, 24, 6, '#8a3a26', { ol: 5 });
  for (const wx of [1600, 2250]) { rr(wx - 6, 820, 172, 240, 8, '#7b4a28', { ol: 6 }); ctx.fillStyle = '#ffe29a'; ctx.fillRect(wx + 8, 834, 144, 212); glow(wx + 80, 940, 240, '#ffb85a', .35); ctx.fillStyle = '#e85d6f'; ctx.fillRect(wx + 8, 834, 40, 212); ctx.fillRect(wx + 112, 834, 40, 212); ctx.fillStyle = '#7b4a28'; ctx.fillRect(wx + 76, 834, 8, 212); ctx.fillRect(wx + 8, 936, 144, 8); }
  // pintu + interior
  const dx0 = 1900, dx1 = 2100, dy0 = 770;
  if (open > 0.01) { ctx.save(); ctx.beginPath(); ctx.rect(dx0, dy0, dx1 - dx0, SW0 - dy0); ctx.clip(); const g = ctx.createLinearGradient(0, dy0, 0, SW0); g.addColorStop(0, '#ffd790'); g.addColorStop(1, '#f5b36a'); ctx.fillStyle = g; ctx.fillRect(dx0, dy0, 200, 440);
    ctx.fillStyle = '#9b6a3e'; ctx.fillRect(dx0, 1120, 200, 90); for (let k = 0; k < 6; k++) { ctx.strokeStyle = 'rgba(60,30,10,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx0 + k * 40, 1120); ctx.lineTo(dx0 + k * 40 - 20, 1210); ctx.stroke(); }
    rr(1914, 830, 52, 64, 4, '#e58a5a', { ol: 4 }); circ(1940, 856, 12, '#ffd0a0', { ol: 3 });
    rr(1990, 800, 100, 78, 4, '#5aa0d8', { ol: 4 }); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(2040, 800); ctx.lineTo(2040, 878); ctx.moveTo(1990, 839); ctx.lineTo(2090, 839); ctx.stroke();
    rr(2008, 948, 90, 12, 3, '#7a4a28', { ol: 4 }); rr(2016, 912, 34, 36, 4, '#fff', { ol: 4 }); rr(2030, 918, 6, 24, 0, '#e0405a', { ol: 0 }); rr(2020, 927, 26, 6, 0, '#e0405a', { ol: 0 }); rr(2060, 920, 16, 28, 4, '#ff9a3d', { ol: 4 }); rr(2080, 928, 12, 20, 4, '#4fd1c5', { ol: 4 }); glow(2050, 930, 120, '#ffd070', .35);
    rr(1992, 1086, 118, 46, 8, '#8b5a2e', { ol: 5 }); rr(1996, 1062, 112, 38, 10, '#f4efe6', { ol: 5 }); rr(1996, 1070, 84, 34, 8, '#4f9fe0', { ol: 4 }); ell(2088, 1062, 22, 12, '#fff', { ol: 4 });
    circ(2084, 1042, 17, '#ffd5a8', { ol: 4 }); circ(2090, 1026, 11, '#d6d9e2', { ol: 3 }); circ(2100, 1020, 8, '#d6d9e2', { ol: 3 }); ctx.beginPath(); ctx.arc(2080, 1044, 5, .2, Math.PI - .2); ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.stroke(); ctx.beginPath(); ctx.moveTo(2074, 1038); ctx.lineTo(2082, 1038); ctx.stroke();
    rr(1904, 1060, 50, 70, 6, '#7a4a28', { ol: 5 }); poly([[1908, 1060], [1950, 1060], [1944, 1018], [1914, 1018]], '#ffe69a', { ol: 4 }); glow(1929, 1040, 140, '#ffd070', .5);
    ctx.restore(); }
  rr(dx0 - 14, dy0 - 14, 228, 448, 8, null, { ol: 10 }); ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 16; ctx.strokeRect(dx0 - 8, dy0 - 8, 216, 438);
  const sk = S.shake || 0, w = lerp(200, 34, open) + sk; poly([[dx0, dy0], [dx0 + w, dy0 + open * 22], [dx0 + w, SW0 - open * 18], [dx0, SW0]], '#8a4a22', { ol: 5 });
  if (open < .5) { rr(dx0 + 20, dy0 + 24, 70, 150, 6, null, { ol: 4 }); rr(dx0 + 110, dy0 + 24, 70, 150, 6, null, { ol: 4 }); rr(dx0 + 20, dy0 + 214, 160, 190, 6, null, { ol: 4 }); circ(dx0 + w - 24, 1000, 11, '#f0c84a', { ol: 4 }); }
  rr(2160, 820, 22, 40, 6, '#44406a', { ol: 4 }); circ(2171, 874, 14, '#fff3c0', { ol: 3 }); glow(2171, 874, 220, '#ffc766', .8 * S.lamp); rr(2130, 770, 60, 34, 6, '#fff', { ol: 4 }); rr(2146, 780, 10, 14, 0, '#333', { ol: 0 }); rr(2164, 780, 10, 14, 0, '#333', { ol: 0 });
  // cahaya tumpah dari pintu
  if (open > .01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, SW0, 0, GY + 200); g.addColorStop(0, `rgba(255,190,100,${.5 * open})`); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(dx0 + 20, SW0); ctx.lineTo(dx1, SW0); ctx.lineTo(dx1 + 250, GY + 200); ctx.lineTo(dx0 - 130, GY + 200); ctx.fill(); ctx.restore(); }
  for (const [px, c] of [[1700, '#e05f8a'], [1830, '#f0b13a'], [2240, '#e05f8a'], [2380, '#7ad06a']]) { limb([px, SW0 + 70], [px, SW0 + 10], 54, '#c05a36', { ol: 5 }); for (const [ox, oy, r] of [[0, -46, 36], [-26, -34, 28], [26, -34, 28]]) circ(px + ox, SW0 + oy - 6, r, '#2fa85c', { ol: 5 }); circ(px, SW0 - 70, 11, c, { ol: 3 }); }
  ctx.fillStyle = '#a8764a'; for (let x = 1150; x < 1870; x += 40) { rr(x, SW0 + 40, 26, 90, 6, '#c79a68', { ol: 4 }); } for (let x = 2150; x < 2560; x += 40) rr(x, SW0 + 40, 26, 90, 6, '#c79a68', { ol: 4 });
}
// ---------- koreografi ----------
const TL = { hook: 3.6, s1: 10.4, s2: 17.4, s3: 25.4, s4: 33.4, s5: 40.4 };
const WX = 1230, T_DROP = 1.3, T_LAND = 1.69;
const BEATS = (() => { const a = []; let t = 17.4; while (t < 24) { a.push(+t.toFixed(3)); const bpm = 72 + 38 * ss(17.4, 21.5, t) - 40 * ss(22.4, 24, t); t += 60 / bpm; } return a; })();
const KNOCKS = [32.05, 32.5, 32.95];
function walkP(dist, amp, lean) { const ph = dist / 380 * TAU, sn = Math.sin(ph), cs = Math.cos(ph); const p = P_({ lean: (lean == null ? .09 : lean) * Math.min(1, amp + .3) });
  p.l[0] = { h: -.5 * amp * sn, k: .12 + .95 * amp * Math.max(0, -cs) }; p.l[1] = { h: .5 * amp * sn, k: .12 + .95 * amp * Math.max(0, cs) };
  p.a[0] = { s: .45 * amp * sn, e: .3 + .3 * amp }; p.a[1] = { s: -.45 * amp * sn, e: .3 + .3 * amp }; return p; }
const ikp = (p, i, x, y, w) => { p.ik[i] = { p: [x, y], w: w == null ? 1 : w }; };
const pulse = (t, a, b, c, d) => ss(a, b, t) * (1 - ss(c, d, t));
function newS(t) { return { t, loc: 'A', cam: { x: 1000, y: 1050, z: 1 }, items: [], sky: ['#161c5a', '#2e2c82', '#6a3f92'], cloudCol: '#4a4796', cover: .85, moon: 0, lamp: 1, rain: 1, door: 0, heart: 0, gold: 0, blue: 0, fade: 0, vig: .5, flare: null, lampPool: true, extra: [] }; }
function put(S, spec, P, x, dir, sc, after, o) { o = o || {}; const J = solve(spec, P, x, GY, dir, sc); S.items.push(() => { drawChar(spec, P, x, GY, dir, sc, { t: S.t, shx: o.shx }); if (after) after(J); }); return J; }
function walletPath(t) { if (t < T_DROP) return null; const tau = t - T_DROP, x0 = 800 + 230 * T_DROP - 20, y0 = GY - 195, g = 2400, tl = T_LAND - T_DROP;
  if (tau < tl) return { x: x0 + 230 * tau, y: y0 + .5 * g * tau * tau, r: tau * 14 };
  const u = tau - tl, xl = x0 + 230 * tl, yl = GY + 8; const x = lerp(xl, WX, 1 - Math.pow(1 - clamp(u / .6), 2.4)); const hop = u < .2 ? 46 * Math.sin(Math.PI * u / .2) : (u < .36 ? 14 * Math.sin(Math.PI * (u - .2) / .16) : 0);
  return { x, y: yl - hop, r: lerp(14 * tl, .1, 1 - Math.pow(1 - clamp(u / .5), 2)) }; }
// ---- adegan ----
function sHook(S, t) { S.loc = 'A';
  const hx = 800 + 230 * t, P = walkP(hx - 800, .6, .3); P.a[1] = { s: .5, e: -.1 }; P.face.smile = -.15; P.face.eye = .8; P.face.brow = -.1; P.face.btilt = .3; P.tilt = .08;
  S.items.push(() => { const J = drawChar(SPEC.hasan, P, hx, GY, 1, 1, { t, shx: -30 }); cane(J.arms[1].hand, GY, J.s); circ(J.arms[1].hand[0], J.arms[1].hand[1], 15 * J.s, SPEC.hasan.skin, { ol: 6 }); });
  const w = walletPath(t); S.items.push(() => { if (t < T_DROP) return; const q = t < 1.9 ? w : w; ctx.save(); const rest = t > T_LAND + .9; wallet(rest ? WX : w.x, rest ? GY + 10 : w.y, rest ? .06 : w.r, .62, 0); ctx.restore(); });
  if (t < 1.9) { S.cam = { x: 1100 + t * 45, y: 1030, z: 1.3 }; } else { const u = (t - 1.9) / 1.7; S.cam = { x: WX - 60 - u * 20, y: 1262, z: lerp(2.9, 3.5, u) }; S.flare = { x: WX, y: GY - 6, k: ss(2.3, 3.0, t) * (1 - ss(3.3, 3.6, t)) }; }
  S.fade = 1 - ss(0, .3, t); }
function andiX1(t) { if (t < 5.6) return 250 + 330 * (t - 3.6); const d = Math.min(t - 5.6, 1.8); return 910 + 330 * (d - d * d / 3.6); }
function sS1(S, t) { S.loc = 'A'; const x = andiX1(t), v = t < 5.6 ? 330 : 330 * Math.max(0, 1 - (t - 5.6) / 1.8), amp = clamp(v / 330);
  let P = walkP(x - 250, amp); const f = P.face; f.eye = .85; f.smile = -.08; f.brow = -.1;
  const nt = ss(5.4, 5.8, t); f.eye = lerp(f.eye, 1.15, nt); f.brow = nt; f.btilt = .25 * nt; f.ly = .9 * nt; P.tilt = .12 * nt;
  const look = pulse(t, 7.4, 7.7, 8.3, 8.6); if (look > 0) { const sw = Math.sin((t - 7.4) * 5.2); P.hfd = sw > 0 ? 1 : -1; f.lx = sw * .8; f.brow = .6; f.ly = 0; P.tilt = 0; }
  const c = ss(8.4, 9.1, t) - ss(9.5, 10.2, t); const crouch = P_({ lean: .62, l: [{ h: 1.0, k: 1.9 }, { h: 1.15, k: 2.0 }], a: [{ s: .6, e: .5 }, { s: .8, e: .2 }] }); const cf = P.face, cH = P.hfd; P = lerpP(P, crouch, c); P.hfd = cH; P.face = cf; if (c > .2) { P.face.ly = .9; P.tilt = .1; }
  const near = (x, y) => ikp(P, 1, x, y, ss(8.5, 9.0, t)); const hold = ss(9.5, 10.2, t);
  const grab = [WX - 12, GY - 20]; const chest = [x + 78, GY - 262]; ikp(P, 1, lerp(grab[0], chest[0], hold), lerp(grab[1], chest[1], hold), ss(8.5, 9.0, t)); ikp(P, 0, x + 96, GY - 252, hold);
  P.lean += .01 * Math.sin(t * 2.4);
  const J = put(S, SPEC.andi, P, x, 1, 1, J => { if (t >= 9.1) { wallet(J.arms[1].hand[0] + 6, J.arms[1].hand[1] - 14, .1, .52, 0, { bills: true }); hand(J, 1); if (hold > .5) hand(J, 0); } });
  S.items.unshift(() => { if (t < 9.1) wallet(WX, GY + 10, .06, .62, 0); });
  if (t < 7.4) S.cam = { x: x + 180, y: 1040, z: 1.1 }; else { const u = ss(7.4, 9.0, t); S.cam = { x: lerp(x + 180, WX + 70, u), y: lerp(1040, 1130, u), z: lerp(1.1, 1.65, u) }; }
}
const A2 = { x: 1230 };
function frontP(t) { const P = P_({ lean: 0 }); P.a[0] = { s: .12, e: .35 }; P.a[1] = { s: .12, e: .35 }; P.l[0] = { h: .05, k: .02 }; P.l[1] = { h: -.05, k: .02 }; P.tilt = .02 * Math.sin(t * 1.3); return P; }
function sS2(S, t) { S.loc = 'A'; const P = frontP(t), f = P.face; const x = A2.x, wy = 1062, o = ss(10.9, 11.8, t); const wl = [x - 62, wy];
  ikp(P, 0, x - 78, wy + 14, 1); const sp = ss(13.3, 14.2, t), lift = ss(13.0, 13.9, t); let rx = x + 62, ry = wy + 18;
  if (t >= 12.6) { const hp = [x + 80, wy - 8], up = [x + 90, wy - 150]; rx = lerp(hp[0], up[0], lift); ry = lerp(hp[1], up[1], lift); }
  if (t >= 14.0) { rx = lerp(x + 90, x + 100, ss(14, 14.8, t)); ry = lerp(wy - 150, wy - 190, ss(14, 14.8, t)); }
  if (t < 12.6) { rx = x + 70 + 20 * Math.sin(t * 5) * (t > 10.9 && t < 11.8 ? 1 : 0); ry = wy + 20; } ikp(P, 1, rx, ry, 1);
  f.eye = .9; f.smile = -.05; f.ly = .9 * (1 - ss(11.6, 12.0, t)); const sh = ss(11.7, 12.0, t); f.eye = lerp(.9, 1.2, sh); f.brow = sh; f.btilt = .2 * sh; f.open = .3 * ss(11.9, 12.6, t) + .35 * ss(14.6, 15.2, t); f.smile = lerp(-.05, 0, sh);
  const cmp = ss(15.0, 15.4, t), sw = Math.sin((t - 15.4) * 3.0); if (t > 15) { f.lx = sw * .9; f.ly = -.5; f.brow = 1; f.open = .6; P.tilt = .05 * sw * cmp; }
  const J = put(S, SPEC.andi, P, x, 0, 1, J => {
    if (t < 12.6 || true) wallet(x - 60, wy + 4, 0, .95, Math.max(o, .0001) < .08 && t < 10.9 ? 0 : o, { stack: t < 13.0 });
    hand(J, 0); if (t >= 12.6) { const h = J.arms[1].hand; fan(h[0], h[1] + 10, .02, lerp(.25, 1.7, sp), .95, 11); hand(J, 1); } else hand(J, 1); });
  if (t > 14.9 && t < 17.0) { const a = ss(14.9, 15.4, t) * (1 - ss(16.6, 17.0, t)); S.items.push(() => { thoughtBubble(x - 215, 760, 100, a, x - 80, 880); if (a > .3) { ctx.save(); ctx.globalAlpha = a; envelope(x - 215, 765, -.1 + .05 * Math.sin(t * 3), .85); ctx.restore(); } }); }
  if (t > 13.3) S.extra.push(() => { glow(x + 100, wy - 100, 280, '#ffc766', .35 * ss(13.3, 14.2, t)); });
  if (t < 12.6) S.cam = { x: x, y: 1040, z: lerp(1.85, 2.0, (t - 10.4) / 2.2) }; else if (t < 14.6) S.cam = { x: x + 20, y: 1060, z: lerp(3.0, 3.3, (t - 12.6) / 2) }; else S.cam = { x: x + 10, y: 1000, z: lerp(2.0, 2.2, (t - 14.6) / 2.8) };
  for (const sp2 of [t < 12.6 ? 0 : 1]) ; }
function sS3(S, t) { S.loc = 'A'; const P = frontP(t), f = P.face, x = A2.x, wy = 1062;
  const greed = ss(17.4, 18.4, t) * (1 - ss(19.3, 19.8, t)), worry = ss(19.4, 20.0, t) * (1 - ss(22.0, 22.6, t)), calm = ss(22.2, 23.2, t);
  let rx = x + 100, ry = wy - 190; if (t < 19.2) { const u = ss(18.2, 19.1, t); rx = lerp(x + 100, x + 130, u); ry = lerp(wy - 190, wy + 40, u); } else if (t < 20.5) { rx = x + 130; ry = wy + 40; } else if (t < 22.0) { const u = ss(20.5, 22.0, t); rx = lerp(x + 130, x + 100, u); ry = lerp(wy + 40, wy - 190, u); } else { const u = ss(22.5, 23.2, t); rx = lerp(x + 100, x - 40, u); ry = lerp(wy - 190, wy + 4, u); }
  ry += 4 * Math.sin(t * 5); ikp(P, 0, x - 78, wy + 14, 1); ikp(P, 1, rx, ry, 1);
  f.eye = 1.1; f.smile = .55 * greed - .3 * worry + .3 * calm; f.btilt = -.5 * greed + .8 * worry - .2 * calm; f.brow = .3 * greed + .8 * worry; f.lx = .9 * greed; f.ly = -.2 * greed + .5 * worry; f.open = .18 * worry; f.sweat = ss(19.6, 21.2, t) * (1 - ss(22.6, 23, t)); P.tilt = .05 * greed + .02 * Math.sin(t * 1.4) * worry; if (t > 20) f.eye = 1.1 - .1 * Math.sin(t * 20) * worry;
  const o = 1 - ss(23.4, 24.0, t), gone = ss(22.7, 23.1, t);
  put(S, SPEC.andi, P, x, 0, 1, J => { wallet(x - 60, wy + 4, 0, .95, o < .98 ? Math.max(o, .0001) * (o > .05 ? 1 : 0) : 1, { stack: false }); hand(J, 0); if (gone < .99) { const h = J.arms[1].hand; fan(h[0], h[1] + 10, .02 + .02 * Math.sin(t * 4) * worry, lerp(1.5, .15, gone), .95, 11); } hand(J, 1); });
  let h = 0; for (const b of BEATS) h += Math.exp(-Math.pow((t - b) / .09, 2)) + .6 * Math.exp(-Math.pow((t - b - .22) / .1, 2)); S.heart = clamp(h, 0, 1) * ss(17.4, 17.8, t) * (1 - ss(23.8, 24.3, t));
  S.gold = greed * (.85 + .15 * Math.sin(t * 23)); S.blue = worry + calm * (1 - ss(24.2, 25.4, t));
  const bs = ss(19.4, 20.3, t) * (1 - ss(22.0, 22.4, t)); const bx = x + 250, by = 700; if (bs > .01) S.items.push(() => { thoughtBubble(bx, by, 175, bs, x + 70, 840); if (bs > .5) { ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 150, 0, TAU); ctx.clip(); const g = ctx.createLinearGradient(0, by - 150, 0, by + 150); g.addColorStop(0, '#4c5aa8'); g.addColorStop(1, '#8aa0d8'); ctx.globalAlpha = bs; ctx.fillStyle = g; ctx.fillRect(bx - 160, by - 160, 320, 320);
      const MP = P_({ lean: .45, tilt: .1 }); MP.l[0] = { h: .15, k: .3 }; MP.l[1] = { h: .05, k: .2 }; MP.a[0] = { s: .1, e: .3 }; ikp(MP, 1, bx + 28, by - 40, 1); MP.face.smile = -.9; MP.face.btilt = 1; MP.face.brow = .7; MP.face.tear = .8; MP.face.eye = 1.1; MP.face.sweat = 0;
      drawChar(SPEC.hasan, MP, bx - 30, by + 118, 1, .5, { noShadow: true, t }); ctx.strokeStyle = 'rgba(210,225,255,.7)'; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { const rx2 = bx - 150 + hash(k) * 300, ry2 = by - 150 + ((hash(k + 3) * 300 + t * 380) % 300); ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 7, ry2 + 24); ctx.stroke(); }
      rr(bx + 58, by - 96, 70, 70, 10, '#fff', { ol: 5 }); rr(bx + 88, by - 88, 10, 54, 2, '#e0305a', { ol: 0 }); rr(bx + 66, by - 66, 54, 10, 2, '#e0305a', { ol: 0 }); ctx.restore(); thoughtBubbleRim(bx, by, 175 * bs); } });
  if (t > 22.0 && t < 22.7) { const a = 1 - (t - 22.0) / .7; S.items.push(() => { for (let k = 0; k < 8; k++) { const ang = k / 8 * TAU; sparkle(bx + Math.cos(ang) * (60 + 200 * (1 - a)), by + Math.sin(ang) * (60 + 200 * (1 - a)), 22, a, '#cfe6ff'); } }); }
  const z0 = lerp(2.0, 2.6, ss(17.4, 22.2, t)); if (t < 24.2) S.cam = { x: x + 50 + 90 * ss(19, 20, t) * (1 - ss(22, 23, t)), y: lerp(1010, 930, ss(17.4, 22.2, t)), z: z0 * (1 + .015 * S.heart) }; else { const u = ss(24.2, 25.4, t); S.cam = { x: lerp(x + 50, x + 10, u), y: lerp(930, 1040, u), z: lerp(2.5, 1.45, u) }; }
}
function thoughtBubbleRim(x, y, r) { ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 152, 0, TAU); ctx.stroke(); }
function splash(x, y, t) { ctx.save(); for (let k = 0; k < 6; k++) { const ph = (t * 3 + k / 6) % 1, a = -1.2 + k * .5, px = x + Math.cos(a) * 90 * ph * .5, py = y - Math.sin(Math.abs(a) + .6) * 150 * ph + 260 * ph * ph; ctx.globalAlpha = 1 - ph; circ(px, py, 5 * (1 - ph) + 2, '#bfe2ff', { ol: 0 }); } ctx.restore(); }
function sS4(S, t) {
  if (t < 27.6) { S.loc = 'A'; const P = frontP(t), f = P.face, x = A2.x, wy = 1062; const out = ss(25.4, 26.0, t), hl = ss(26.0, 27.2, t), cp = [lerp(x - 62, x + 175, out), lerp(wy - 10, 1000, out)];
    ikp(P, 0, x - 78, wy + 14, 1); ikp(P, 1, lerp(x + 40, x + 135, out), lerp(wy + 20, 1060, out), 1);
    f.eye = 1; f.smile = .1 + .35 * ss(27.0, 27.4, t); f.brow = .3; f.btilt = -.1; f.lx = lerp(-.8, .9, ss(26.0, 27.0, t)) * (t < 27.1 ? 1 : 0) + .5 * (t >= 27.1 ? 1 : 0); f.ly = .35; P.tilt = .03 + .1 * pulse(t, 27.1, 27.3, 27.4, 27.6);
    put(S, SPEC.andi, P, x, 0, 1, J => { wallet(x - 62, wy + 6, 0, .9, 0, { bills: false }); hand(J, 0); idCard(cp[0], cp[1], -.1, 1.0, hl); hand(J, 1); S.extra.push(() => { glow(cp[0], cp[1], 220, '#fff0b0', .28 * hl); }); });
    S.cam = { x: x + 70, y: 990, z: lerp(2.5, 2.9, (t - 25.4) / 2.2) };
  } else if (t < 29.6) { S.loc = 'A'; const x = 1300 + 420 * (t - 27.6); const P = walkP(x - 1300, 1, .14); P.face.smile = .35; P.face.eye = 1; P.face.btilt = -.15; P.tilt = .03;
    const J = put(S, SPEC.andi, P, x, 1, 1, J => { if (t < 28.25 || t > 29.0) for (const i of [0, 1]) if (J.legs[i].ank[1] > GY - 40) splash(J.legs[i].ank[0], GY + 10, t); });
    if (t < 28.25) S.cam = { x: x + 90, y: GY - 120, z: 2.6 }; else if (t < 28.95) S.cam = { x: x + 140, y: 1060, z: 1.5 }; else S.cam = { x: x + 260, y: 990, z: .95 };
    S.sky = ['#161c5a', '#2e2c82', '#6a3f92'];
  } else { S.loc = 'B';
    if (t < 31.4) { const x = 1050 + 380 * (t - 29.6); const P = walkP(x - 1050, 1, .1); P.face.smile = .15; P.face.eye = 1; put(S, SPEC.andi, P, x, 1, 1); S.cam = { x: x + 380, y: 1000, z: .92 }; }
    else { const x = 1830, P = frontP(t); P.back = true; const f = P.face; P.tilt = .17 * pulse(t, 31.4, 31.7, 31.95, 32.0) + .04;
      let hit = 0; for (const k of KNOCKS) hit = Math.max(hit, Math.exp(-Math.pow((t - k) / .055, 2))); S.shake = hit * 4;
      const rise = ss(31.95, 32.0, t) * (1 - ss(33.2, 33.4, t)); ikp(P, 1, lerp(1925, 1956, hit), 1082 - 6 * hit, rise); ikp(P, 0, x + 40 - 60, 1010, 0);
      put(S, SPEC.andi, P, x, 0, 1); S.cam = { x: 1930, y: 1010, z: lerp(1.55, 1.8, (t - 31.4) / 2) }; }
  }
}
function sS5(S, t) { S.loc = 'B'; S.door = ss(33.5, 34.7, t); S.shake = 0; const ax = 1830; const PA = frontP(t); PA.back = true;
  const ex = ss(34.9, 35.6, t), take = ss(36.9, 37.5, t), chest = ss(37.6, 38.5, t); let hx = 2000 - 50 * ss(38.6, 39.3, t);
  let wp = [lerp(ax + 60, 1938, ex), lerp(1020, 1052, ex)]; wp = [lerp(wp[0], hx, take), lerp(wp[1], 1052, take)]; wp = [lerp(wp[0], hx, chest), lerp(wp[1], 1040, chest)];
  const aw = ex * (1 - ss(37.2, 37.8, t)); ikp(PA, 0, wp[0] - 24, wp[1] + 10, aw); ikp(PA, 1, wp[0] + 8, wp[1] + 12, aw); PA.lean = 0; PA.tilt = 0;
  const PH = frontP(t), f = PH.face; PH.lean = .0; const mouth = [hx - 24, 978];
  const gasp = pulse(t, 35.6, 36.0, 36.3, 36.7), tk = ss(36.7, 37.3, t); ikp(PH, 0, lerp(mouth[0], wp[0] - 30, tk), lerp(mouth[1], wp[1] + 10, tk), Math.max(gasp, tk)); ikp(PH, 1, wp[0] + 30, wp[1] + 12, tk);
  const conf = ss(34.8, 35.3, t), rec = ss(35.5, 36.1, t); f.eye = lerp(.9, 1.2, rec); f.brow = .35 * conf + .65 * rec; f.btilt = .25 * conf + .8 * ss(36.4, 37.2, t); f.smile = -.15 * conf + .45 * ss(38.4, 39.4, t) - .6 * ss(36.4, 37.2, t) * (1 - ss(38.4, 39.2, t)); f.open = .45 * rec * (1 - ss(36.8, 37.3, t)); f.tear = ss(36.1, 36.9, t); f.drop = ss(37.1, 39.0, t) * .9; f.wob = ss(36.6, 37.2, t) * (1 - ss(38.6, 39.4, t)); f.ly = .3 * rec; f.blush = .5; if (t > 37.8) f.eye = Math.min(f.eye, .95); PH.tilt = .05 * ss(37, 38, t);
  PA.face.smile = .2 + .3 * ss(37.2, 38, t);
  const vis = S.door > .35; put(S, SPEC.andi, PA, ax, 0, 1);
  if (vis) put(S, SPEC.hasan, PH, hx, 0, 1, J => { const caneOn = t < 36.2; if (caneOn) { cane(J.arms[1].hand, GY, J.s); hand(J, 1); } else { limb([2128, GY + 4], [2118, 900], 11, '#b0702e', { shade: false, ol: 5 }); }
    if (t >= 34.9) { ctx.save(); wallet(wp[0], wp[1], 0, .72, 0, { bills: true }); ctx.restore(); hand(J, 0); if (!caneOn) hand(J, 1); } });
  if (t < 34.8) S.cam = { x: 1960, y: 1030, z: lerp(1.3, 1.45, (t - 33.4) / 1.4) }; else if (t < 36.4) S.cam = { x: 1960, y: 1010, z: lerp(1.9, 2.1, (t - 34.8) / 1.6) }; else if (t < 38.6) S.cam = { x: 2000, y: 940, z: lerp(2.9, 3.2, (t - 36.4) / 2.2) };
  else { const u = ss(38.6, 39.6, t); S.cam = { x: lerp(2000, 2045, u), y: lerp(940, 1020, u), z: lerp(3.1, 2.4, u) }; } }
function sS6(S, t) { S.loc = 'B'; S.door = 1; S.shake = 0; const ax0 = 1690, hx = 1865;
  const clasp = ss(40.9, 41.5, t) * (1 - ss(43.0, 43.4, t)), off = ss(43.2, 43.8, t) * (1 - ss(44.7, 45.1, t)), ref = ss(43.5, 44.0, t) * (1 - ss(44.9, 45.2, t));
  let ax = ax0, ad = 1; if (t >= 46.1) { ad = -1; ax = ax0 - 340 * (t - 46.1); }
  const PA = P_({ lean: .02 }); PA.a[0] = { s: .1, e: .3 }; PA.a[1] = { s: .1, e: .3 }; const PH = P_({ lean: .12 }); PH.a[1] = { s: .1, e: .3 }; PH.a[0] = { s: .1, e: .3 };
  const M = [1778, 1052]; const fa = PA.face, fh = PH.face;
  // Hasan
  fh.tear = t < 43 ? 1 : lerp(1, .35, ss(43, 44.5, t)); fh.drop = t < 42 ? .5 + .4 * Math.sin(t) : 0; fh.smile = .45 + .2 * ss(41.5, 42.5, t); fh.btilt = .6 * (1 - ss(41.5, 43, t)); fh.brow = .3; fh.eye = .95; fh.blush = .5; fh.wob = .4 * (1 - ss(41.5, 43, t));
  const bow = clasp * (.5 + .5 * Math.sin((t - 41.4) * 3.4)); PH.lean = .1 + .22 * bow; PH.tilt = .05 * bow;
  if (t < 41.0) { ikp(PH, 0, hx - 70, 1050, 1); ikp(PH, 1, hx - 60, 1040, 1); }
  if (clasp > .01) { ikp(PH, 0, M[0] + 26, M[1] + 12, clasp); ikp(PH, 1, M[0] + 18, M[1] - 12, clasp); ikp(PA, 1, M[0] - 12, M[1], clasp); }
  if (t >= 43.2 && t < 45.1) { ikp(PH, 0, hx - 70, 1056, ss(43.2, 43.6, t) * (1 - ss(44.8, 45.1, t))); ikp(PH, 1, lerp(hx - 90, ax0 + 120, off), 1030, off); const pr = ref; ikp(PA, 0, ax0 + 70, 1060, pr); ikp(PA, 1, ax0 + 96, 1030, pr); PA.tilt = .14 * Math.sin((t - 43.8) * 7) * pr; fa.smile = .8; fa.eye = .55; }
  if (t < 43) { fa.smile = .25 + .55 * ss(41.4, 42.2, t); fa.eye = .95; fa.btilt = .4 * clasp; fa.brow = .2; PA.tilt = .06 * clasp; }
  let wave = 0; if (t >= 45.1) { wave = pulse(t, 45.1, 45.4, 45.95, 46.3); fa.smile = .85; fa.eye = .55; fh.smile = .7; fh.tear = .3; fh.drop = 0; fh.eye = .9;
    const wv = Math.sin((t - 45.2) * 9) * 38; if (ad === 1) ikp(PA, 1, ax + 30 + wv, 790, wave);
    const hw = ss(45.2, 45.6, t); ikp(PH, 1, hx - 70 + Math.sin((t - 45.3) * 8) * 28, 830, hw); }
  let walkAmp = 0; if (t >= 46.4) { walkAmp = ss(46.4, 46.8, t); const w = walkP(-(ax - ax0), walkAmp, .1); w.face = PA.face; PA.a = w.a; PA.l = w.l; PA.lean = w.lean; PA.ik = [null, null]; }
  const hop = t > 46.0 && t < 46.2 ? -16 * Math.sin((t - 46) / .2 * Math.PI) : 0;
  // emas hati
  const gw = ss(43.8, 46.5, t); let sparkAt = null;
  const JA = solve(SPEC.andi, PA, ax, GY, ad, 1);
  put(S, SPEC.hasan, PH, hx, -1, 1, J => { if (t < 41.0) { wallet(hx - 56, 1050, .1, .68, 0); hand(J, 0); hand(J, 1); } else if (t >= 43.2 && t < 45.1) { wallet(hx - 72, 1060, .1, .68, 0); hand(J, 0); const h = J.arms[1].hand; bill(h[0] + 14, h[1] + 6, 1.2, 62, 120, BILL[0], 1); hand(J, 1); } });
  S.items.push(() => { if (gw > .01) { glow(JA.neck[0] + ad * 14, JA.neck[1] + 70, 200, '#ffc84a', .6 * gw * (.85 + .15 * Math.sin(t * 3))); } });
  put(S, SPEC.andi, PA, ax, ad, 1, null, { shx: 0 });
  S.items.push(() => { if (gw > .01) for (let k = 0; k < 16; k++) { const ph = (t * .35 + k * .137) % 1, ang = k * 2.4 + t * 1.1; sparkle(ax + Math.cos(ang) * (70 + 40 * ph) + ad * 10, GY - 120 - ph * 380, 12 + hash(k) * 12, gw * (1 - ph) * .95, k % 3 ? '#ffe27a' : '#fff6c8'); } });
  S.rain = 1 - ss(44.0, 46.5, t); const clr = ss(44.3, 47.5, t); S.cover = lerp(.85, .15, clr); S.moon = clr; S.sky = [lerpHex('#161c5a', '#0b1744', clr), lerpHex('#2e2c82', '#2d3a8e', clr), lerpHex('#6a3f92', '#7a5aa8', clr)]; S.cloudCol = lerpHex('#4a4796', '#2c3a80', clr);
  if (t < 43.0) S.cam = { x: 1775, y: 1020, z: lerp(1.55, 1.7, (t - 40.4) / 2.6) }; else if (t < 45.0) S.cam = { x: 1770, y: 1020, z: lerp(1.75, 1.85, (t - 43) / 2) };
  else { const u = ss(45.0, 48, t); S.cam = { x: lerp(1770, 1500, u), y: lerp(1030, 900, u), z: lerp(1.5, .82, u) }; }
  S.fade = ss(47.4, 48, t); }
function lerpHex(a, b, t) { const A = rgb(a), B = rgb(b); return `rgb(${A[0] + (B[0] - A[0]) * t | 0},${A[1] + (B[1] - A[1]) * t | 0},${A[2] + (B[2] - A[2]) * t | 0})`; }
function update(t) { const S = newS(t); S.shake = 0;
  if (t < TL.hook) sHook(S, t); else if (t < TL.s1) sS1(S, t); else if (t < TL.s2) sS2(S, t); else if (t < TL.s3) sS3(S, t); else if (t < TL.s4) sS4(S, t); else if (t < TL.s5) sS5(S, t); else sS6(S, t);
  // gerakan kamera tangan
  S.cam = { x: S.cam.x + 1.6 * Math.sin(t * 1.7), y: S.cam.y + 1.6 * Math.sin(t * 2.3 + 1), z: S.cam.z }; return S; }
// ---------- render + efek layar ----------
function post(S) { const t = S.t; ctx.save();
  if (S.flare) { const sx = 540 + (S.flare.x - CAM.x) * CAM.z, sy = 960 + (S.flare.y - CAM.y) * CAM.z, k = S.flare.k; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(sx - 520, 0, sx + 520, 0); g.addColorStop(0, 'rgba(255,210,130,0)'); g.addColorStop(.5, `rgba(255,240,190,${.9 * k})`); g.addColorStop(1, 'rgba(255,210,130,0)'); ctx.fillStyle = g; ctx.fillRect(sx - 520, sy - 3 - 5 * k, 1040, 6 + 10 * k); glow(sx, sy, 160, '#fff1b8', .9 * k); sparkle(sx, sy, 70 * k + 10, k, '#fff8d8'); ctx.globalCompositeOperation = 'source-over'; }
  if (S.gold > .01) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 900, 20, 0, 900, 900); g.addColorStop(0, `rgba(255,190,60,${.55 * S.gold})`); g.addColorStop(1, 'rgba(255,190,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (S.blue > .01) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W, 900, 20, W, 900, 950); g.addColorStop(0, `rgba(90,150,255,${.5 * Math.min(1, S.blue)})`); g.addColorStop(1, 'rgba(90,150,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (S.rain > .01) { const n = Math.floor(70 * S.rain); ctx.lineCap = 'round'; for (let L = 0; L < 3; L++) { const sp = [2300, 1600, 1000][L], ln = [200, 120, 70][L]; ctx.beginPath(); for (let q = 0; q < n; q++) { const i = q * 3 + L, x0 = hash(i * 1.31) * (W + 300) - 100, y0 = hash(i * 2.17) * (H + 300); const yy = ((y0 + t * sp * (.9 + .2 * hash(i))) % (H + 300)) - 150, xx = x0 - yy * .1; ctx.moveTo(xx, yy); ctx.lineTo(xx - ln * .1, yy + ln); }
      ctx.strokeStyle = `rgba(205,225,255,${[.5, .34, .22][L] * Math.min(1, S.rain * 1.3)})`; ctx.lineWidth = [3.4, 2.4, 1.6][L]; ctx.stroke(); } }
  // vinyet
  const vg = ctx.createRadialGradient(W / 2, H * .5, H * .25, W / 2, H * .5, H * .72); vg.addColorStop(0, 'rgba(10,6,30,0)'); vg.addColorStop(1, `rgba(10,6,30,${.55 * S.vig / .5 + .35 * S.heart})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (S.heart > .01) { ctx.globalCompositeOperation = 'lighter'; const hv = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); hv.addColorStop(0, 'rgba(0,0,0,0)'); hv.addColorStop(1, `rgba(190,30,50,${S.heart * .42})`); ctx.fillStyle = hv; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  if (S.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${S.fade})`; ctx.fillRect(0, 0, W, H); } ctx.restore(); }
let PS = 1;
function render(t) { NOW = t; const S = update(t); CAM = S.cam; ctx.setTransform(PS, 0, 0, PS, 0, 0); ctx.clearRect(0, 0, W, H); drawSky(S);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(CAM.z, CAM.z); ctx.translate(-CAM.x, -CAM.y);
  skyline(); if (S.loc === 'A') { shops(S); ground(S); } else { ground(S); house(S); }
  drawLampsLight(S); nearProps(S); for (const f of S.items) f(); for (const f of S.extra) f();
  if (S.rain > .01) { ctx.fillStyle = 'rgba(200,225,255,.55)'; for (let i = 0; i < 40; i++) { const sx = CAM.x - 540 / CAM.z + hash(i * 3.1) * 1080 / CAM.z, ph = (t * 2.2 + hash(i)) % 1; ctx.globalAlpha = (1 - ph) * .7 * S.rain; ctx.beginPath(); ctx.ellipse(sx, GY + 40 + hash(i + 5) * 380, 6 + ph * 22, 2 + ph * 5, 0, 0, TAU); ctx.strokeStyle = 'rgba(210,230,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore(); post(S); return S; }
// ---------- audio WebAudio (disintesis) ----------
function scheduleAudio(ac, out, t0, from) {
  const rnd = Math.random, dry = ac.createGain(), wet = ac.createGain(); wet.gain.value = .4; dry.connect(out); wet.connect(out);
  const rev = ac.createConvolver(); { const len = Math.floor(ac.sampleRate * 1.6), b = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2); } rev.buffer = b; } rev.connect(wet);
  const mus = ac.createGain(); mus.gain.value = .5; mus.connect(dry); mus.connect(rev); t0 -= from;
  out.gain.setValueAtTime(0, t0 + from); out.gain.linearRampToValueAtTime(.9, t0 + from + 1.5); out.gain.setValueAtTime(.9, t0 + 46.5); out.gain.linearRampToValueAtTime(0, t0 + 48);
  const nbuf = sec => { const b = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; return b; };
  const ok = s => s >= t0 + from - .01;
  const env = (g, s, dur, vol, att) => { g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + (att || .004)); g.gain.exponentialRampToValueAtTime(.0001, s + dur); };
  const osc = (type, f0, f1, s, dur, vol, dest, att) => { if (!ok(s)) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, s + dur); env(g, s, dur, vol, att); o.connect(g); g.connect(dest); o.start(s); o.stop(s + dur + .05); };
  const burst = (s, dur, vol, lo, hi, dest) => { if (!ok(s)) return; const n = ac.createBufferSource(); n.buffer = nbuf(dur + .1); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = Math.sqrt(lo * hi); f.Q.value = Math.sqrt(lo * hi) / (hi - lo); const g = ac.createGain(); env(g, s, dur, vol, .003); n.connect(f); f.connect(g); g.connect(dest); n.start(s); n.stop(s + dur + .1); };
  { const n = ac.createBufferSource(); n.buffer = nbuf(3); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3800; f.Q.value = .35; const g = ac.createGain(); g.gain.setValueAtTime(.09, t0); g.gain.setValueAtTime(.09, t0 + 44); g.gain.linearRampToValueAtTime(.012, t0 + 46.8); n.connect(f); f.connect(g); g.connect(out); n.start(ac.currentTime); n.stop(t0 + 48);
    for (let i = 0; i < 220; i++) { const at = t0 + rnd() * 47.5; osc('sine', 2000 + rnd() * 2400, 900, at, .03, .012 * (at - t0 > 44 ? .15 : 1), out); } }
  osc('sine', 130, 42, t0 + T_LAND, .35, .55, out); burst(t0 + T_LAND, .14, .4, 300, 2200, out); osc('sine', 90, 45, t0 + T_LAND + .17, .2, .2, out); burst(t0 + T_LAND + .01, .08, .15, 2500, 7000, out);
  for (const b of BEATS) { const fade = 1 - ss(23, 24.3, b); osc('sine', 62, 40, t0 + b, .2, .6 * fade, out, .006); osc('sine', 50, 36, t0 + b + .22, .2, .42 * fade, out, .006); }
  for (const k of KNOCKS) { const at = t0 + k; osc('sine', 180, 120, at, .2, .5, out, .002); osc('sine', 340, 260, at, .12, .3, out, .002); burst(at, .06, .35, 800, 5000, out); }
  { const a = t0 + 33.5; if (ok(a)) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(380, a); o.frequency.linearRampToValueAtTime(650, a + 1.2); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 3; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.05, a + .3); g.gain.linearRampToValueAtTime(0, a + 1.4); o.connect(f); f.connect(g); g.connect(out); o.start(a); o.stop(a + 1.5); } }
  const mf = m => 440 * Math.pow(2, (m - 69) / 12), CHD = { Am: [57, 60, 64], F: [53, 57, 60], C: [48, 52, 55], G: [55, 59, 62], Dm: [50, 53, 57] };
  const piano = (f, at, vol) => { osc('triangle', f, f, at, 2.2, vol, mus, .006); osc('sine', f * 2, f * 2, at, 1.2, vol * .35, mus, .006); };
  const pad = (f, at, dur, vol) => { if (at + dur < t0 + from) return; for (const d of [-.004, 0, .004]) { const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f * (1 + d); lp.type = 'lowpass'; lp.frequency.value = 900; const s = Math.max(at, ac.currentTime); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 1.2); g.gain.setValueAtTime(vol, Math.max(s + 1.2, at + dur - 1)); g.gain.linearRampToValueAtTime(0, at + dur + .4); o.connect(lp); lp.connect(g); g.connect(mus); o.start(s); o.stop(at + dur + .5); } };
  const violin = (f, at, dur, vol) => { if (!ok(at)) return; const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = 5.2; lg.gain.value = f * .006; l.connect(lg); lg.connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .25); g.gain.setValueAtTime(vol, at + dur - .3); g.gain.linearRampToValueAtTime(0, at + dur); o.connect(lp); lp.connect(g); g.connect(mus); o.start(at); l.start(at); o.stop(at + dur + .1); l.stop(at + dur + .1); };
  const prog = [[0, 3.6, ['Am'], .5], [3.6, 17.4, ['Am', 'F', 'C', 'G'], .8], [17.4, 24.2, ['Dm', 'Am', 'Dm', 'Am'], .9], [24.2, 33.4, ['F', 'C', 'G', 'Am'], .9], [33.4, 40.4, ['Am', 'F', 'C', 'G'], 1.2], [40.4, 48, ['C', 'G', 'F', 'C'], 1.2]];
  for (const [a, b, chs, lv] of prog) { const seg = (b - a) / chs.length; chs.forEach((c, i) => { const ns = CHD[c], s0 = a + i * seg; pad(mf(ns[0] - 12), t0 + s0, seg + .6, .035 * lv); const step = a >= 3.6 ? .5 : 1; let j = 0; for (let x = s0; x < s0 + seg - .01; x += step, j++) { const m = ns[[0, 1, 2, 1][j % 4]] + 12 * (j % 8 >= 4 ? 1 : 0); piano(mf(m + 12), t0 + x, .11 * lv); }
    if (a >= 33.4) for (let q = 0; q < 2; q++) violin(mf(ns[[2, 1][q]] + 24), t0 + s0 + q * seg / 2, seg / 2 + .2, .05 * lv); }); }
  pad(mf(48), t0 + 43, 5, .05); pad(mf(60), t0 + 43, 5, .035); pad(mf(64), t0 + 43, 5, .03);
}
// ---------- thumbnail (terpisah dari video; satu-satunya teks) ----------
function thumbnail() { render(37.0); ctx.save(); ctx.setTransform(PS, 0, 0, PS, 0, 0); ctx.font = '900 150px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; const lines = ['UANG ITU', 'BUKAN', 'MILIKNYA!']; lines.forEach((s, i) => { const y = 230 + i * 165; ctx.lineWidth = 26; ctx.strokeStyle = '#140a28'; ctx.strokeText(s, W / 2, y); ctx.fillStyle = i === 2 ? '#ff3b4e' : '#ffe14a'; ctx.fillText(s, W / 2, y); }); ctx.restore(); }
// ---------- UI ----------
if (!canvas || !ctx || !ctx.roundRect) { document.getElementById('fallback').hidden = false; return; }
function resize() { const box = document.getElementById('wrap').getBoundingClientRect(); const cssW = Math.min(box.width, box.height * 9 / 16); const dpr = Math.min(window.devicePixelRatio || 1, 2); PS = clamp(cssW * dpr / W, .45, 1); canvas.width = Math.round(W * PS); canvas.height = Math.round(H * PS); canvas.style.width = cssW + 'px'; canvas.style.height = cssW * 16 / 9 + 'px'; if (!playing) render(clock); }
const q = new URLSearchParams(location.search), btnPlay = document.getElementById('play'), btnSnd = document.getElementById('snd'), info = document.getElementById('info');
let playing = true, clock = q.has('t') ? +q.get('t') : 0, last = performance.now(), ac = null;
function stopAudio() { if (ac) { ac.close(); ac = null; } btnSnd.textContent = '🔊 Suara'; }
function startAudio() { stopAudio(); ac = new (window.AudioContext || window.webkitAudioContext)(); const m = ac.createGain(); m.connect(ac.destination); scheduleAudio(ac, m, ac.currentTime + .1, clock); btnSnd.textContent = '🔇 Matikan'; }
btnPlay.onclick = () => { playing = !playing; btnPlay.textContent = playing ? '⏸ Jeda' : '▶ Putar'; last = performance.now(); if (!playing) stopAudio(); };
btnSnd.onclick = () => { if (ac) stopAudio(); else { playing = true; btnPlay.textContent = '⏸ Jeda'; last = performance.now(); startAudio(); } };
document.getElementById('restart').onclick = () => { clock = 0; last = performance.now(); if (ac) startAudio(); };
function tick(now) { if (playing && !document.hidden) { clock += Math.min(.1, (now - last) / 1000); if (clock >= DUR) { clock = 0; if (ac) startAudio(); } render(clock); info.textContent = clock.toFixed(1) + ' / ' + DUR + ' dtk'; } last = now; requestAnimationFrame(tick); }
window.addEventListener('resize', resize);
window.renderAt = t => { render(t); return true; }; window.DURATION = DUR;
resize();
if (q.has('thumb')) { playing = false; thumbnail(); document.getElementById('bar').hidden = true; }
else if (q.has('t')) { playing = false; btnPlay.textContent = '▶ Putar'; render(clock); }
else requestAnimationFrame(tick);
})();
