/* v46: the souls map, the homepage's hero. One dot for each person NDOC holds, gathered at their prison; a prison spreads
   into its housing units (split by each building's floor area, an estimate), and a unit into cells or beds (a drawing of the
   scale, not a floor plan). The youth facilities are a second layer in another colour, from the Legislative Auditor's average
   daily population; a facility with fewer than ten youth is a marker with its count, never dots. Counts only: no names, no
   layouts, nobody's location. Data: souls/souls.json (tools/build_souls.py). Canvas 2D, ~11,000 dots, one path per colour. */
(() => {
  'use strict';
  const BASE = (document.currentScript && document.currentScript.src || '').replace(/souls\.js.*$/, '');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => n.toLocaleString('en-US');
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const IN3D = { NNCC: 'nncc', SCC: 'stewartcamp', LCC: 'lcc', NNTH: 'nnth', ESP: 'ely', PCC: 'pioche', CGTH: 'casa', FMWCC: 'lvn' };
  const INK = '#24405f', YOUTH = '#c0702a', MUTED = '#6b7268', LAND = '#ece6da', EDGE = '#b9ae9b';

  const CSS = `
.sm-opt{margin:12px 0 4px}
.sm[hidden]{display:none!important}
.sm-btn{display:inline-flex;align-items:center;gap:10px;font:600 15px/1.2 inherit;font-family:inherit;color:#24405f;background:#faf7f1;border:1px solid #d9d2c4;border-radius:999px;padding:10px 16px 10px 12px;cursor:pointer;min-height:44px}
.sm-btn:hover{border-color:#24405f}.sm-btn:focus-visible{outline:3px solid #24405f;outline-offset:2px}
.sm-btn i{display:inline-block;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,#24405f 0 2px,transparent 2.5px) 0 0/6px 6px;border:1px solid #24405f55}
.sm-btn small{font-weight:400;color:#5b6573;font-size:13px}
.sm-opt .sm{margin-top:10px}
.sm{margin:18px 0 6px;border:1px solid var(--card-line,#d9d2c4);border-top:3px solid var(--accent,#24405f);border-radius:10px;background:#faf7f1;overflow:hidden}
.sm-hd{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:6px 18px;padding:12px 16px 4px}
.sm-k{font:700 10.5px/1.2 "Spline Sans Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--brick,#9a4a2c)}
.sm-t{font-family:var(--display,inherit);font-size:clamp(20px,2.6vw,28px);line-height:1.05;color:var(--accent,#24405f);margin:3px 0 0;text-transform:none}
.sm-t b{font-weight:inherit}
.sm-sub{margin:4px 0 0;font-size:14px;line-height:1.4;color:#3c443e;max-width:60ch}
.sm-sub .y{color:${YOUTH};font-weight:700}
.sm-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:2px 16px 0;min-height:30px;font:700 13px var(--ui,system-ui)}
.sm-crumb button{border:0;background:none;color:var(--accent,#24405f);font:inherit;text-decoration:underline;text-underline-offset:2px;cursor:pointer;padding:6px 2px;min-height:32px}
.sm-crumb span{color:#2b332e}.sm-crumb i{color:${MUTED};font-style:normal}
.sm-stage{position:relative;aspect-ratio:16/10;touch-action:manipulation;cursor:pointer}
.sm-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.sm-lab{position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;font:700 11.5px/1.15 var(--ui,system-ui);color:#1f2a24;
  text-shadow:0 0 3px #faf7f1,0 0 3px #faf7f1,0 0 2px #faf7f1;transition:opacity .35s}
.sm-lab small{display:block;font-weight:600;color:${MUTED};font-size:10.5px}
.sm-lab.y{color:#7a4313}.sm-lab.c{text-align:center;transform:translateX(-50%)}
.sm-note{position:absolute;left:12px;right:12px;bottom:10px;pointer-events:none;font-size:12.5px;line-height:1.35;color:#3c443e}
.sm-note span{display:inline;background:rgb(250 247 241/.9);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:1px 4px}
.sm-info{position:absolute;right:12px;top:10px;max-width:260px;background:#fff;border:1px solid #d9d2c4;border-left:3px solid ${YOUTH};border-radius:8px;
  padding:9px 11px;font-size:13px;line-height:1.4;box-shadow:0 6px 18px rgb(33 38 31/.14)}
.sm-info b{display:block;color:#7a4313}.sm-info button{float:right;border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:#555;margin:-4px -4px 0 6px}
.sm-ft{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:space-between;padding:6px 16px 12px;font-size:12.5px;line-height:1.4;color:${MUTED}}
.sm-ft p{margin:0;flex:1 1 380px;max-width:none}
.sm-key{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.sm-key i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1px}
.sm-go{border:0;background:var(--accent,#24405f);color:#fff;border-radius:6px;min-height:36px;padding:0 12px;font:700 13px var(--ui,system-ui);cursor:pointer}
.sm-list{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px}
@media (min-width:900px){.sm{display:grid;grid-template-columns:minmax(270px,36%) 1fr;grid-template-rows:auto auto minmax(0,1fr) auto;
  grid-template-areas:"hd stage" "crumb stage" "list stage" "ft ft"}
  .sm-hd{grid-area:hd;padding:16px 18px 6px}.sm-crumb{grid-area:crumb;padding:0 18px}.sm-list{grid-area:list;align-content:flex-start;padding:8px 18px 12px;max-height:min(300px,32vh);overflow:auto}
  .sm-stage{grid-area:stage;aspect-ratio:auto;height:clamp(460px,72vh,640px);border-left:1px solid #ece5d8}.sm-ft{grid-area:ft;border-top:1px solid #ece5d8;padding-top:9px}
  .sm-t{font-size:clamp(22px,2.1vw,29px)}}
.sm-list button{border:1px solid #d3cbbb;background:#fff;border-radius:16px;min-height:34px;padding:0 10px;font:600 12.5px var(--ui,system-ui);color:#2b332e;cursor:pointer}
.sm-list button b{color:var(--accent,#24405f)}.sm-list button.y b{color:#7a4313}
.sm-list button[aria-pressed=true]{background:var(--accent,#24405f);color:#fff;border-color:var(--accent,#24405f)}.sm-list button[aria-pressed=true] b{color:#fff}
@media (max-width:640px){.sm-stage{aspect-ratio:4/5}.sm-hd{padding:10px 12px 2px}.sm-crumb,.sm-ft,.sm-list{padding-left:12px;padding-right:12px}
  .sm-lab{font-size:10.5px}.sm-lab small{font-size:9.5px}.sm-info{left:10px;right:10px;max-width:none}}
`;

  let D, root, cv, g, labs, noteEl, crumbEl, infoEl, listEl, goBtn;
  let watching = false, W = 0, H = 0, dpr = 1, level = 0, curF = null, curU = null, anim = null, started = false;
  // dots: adults first, then youth (only facilities with ten or more)
  let N = 0, X, Y, SX, SY, TX, TY, OWN, DELAY, size = 1.6;
  const groups = [];          // {kind:'a'|'y', i, from, to, col}
  const view = { s: 1, ox: 0, oy: 0 };       // the state's projection
  const P = (lon, lat) => { const C = Math.cos(38.5 * Math.PI / 180); return [(lon + 120) * C, (42 - lat)]; };

  function build() {
    root = document.createElement('section'); root.className = 'sm'; root.id = 'souls'; root.setAttribute('aria-label', 'Where Nevada holds people: one dot for each person');
    const y = D.youth.filter(f => f.dots).length;
    root.innerHTML = `<div class="sm-hd"><div><div class="sm-k">Where they are · NDOC count of ${new Date(D.asof + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
      <h2 class="sm-t"><b>${fmt(D.total)}</b> people in Nevada's prisons, one dot each</h2>
      <p class="sm-sub">Gathered where they are held. Tap a prison to spread it into its housing units, then a unit into cells. <span class="y">${fmt(D.youthTotal)} children</span> in the state's youth facilities on an average day are the second colour.</p></div></div>
      <div class="sm-crumb" aria-live="polite"></div>
      <div class="sm-stage" role="img"><canvas></canvas><div class="sm-labs"></div><div class="sm-note"></div></div>
      <div class="sm-list" role="group" aria-label="Choose a prison"></div>
      <div class="sm-ft"><p class="sm-src"></p><div class="sm-key"><span><i style="background:${INK}"></i>one adult</span><span><i style="background:${YOUTH}"></i>one youth</span><button class="sm-go" type="button" hidden>See it in 3D</button></div></div>`;
    cv = root.querySelector('canvas'); g = cv.getContext('2d'); labs = root.querySelector('.sm-labs'); noteEl = root.querySelector('.sm-note');
    crumbEl = root.querySelector('.sm-crumb'); listEl = root.querySelector('.sm-list'); goBtn = root.querySelector('.sm-go');
    const st = root.querySelector('.sm-stage');
    st.setAttribute('aria-label', `A map of Nevada with ${fmt(D.total)} dots, one for each person NDOC held on ${D.asof}, gathered at ${D.adults.length} prisons, camps and transitional centers, and ${fmt(D.youthTotal)} youth at ${D.youth.length} juvenile facilities.`);
    const el = D.elsewhere.map(e => `${e.c} ${e.n.replace(/^In /, 'in ')}`).join(' and ');
    root.querySelector('.sm-src').innerHTML = `Adults: <a href="${D.src.adults[1]}" target="_blank" rel="noopener">${D.src.adults[0]}</a>${el ? ` (${el}, not drawn)` : ''}. `
      + `Housing units: split by each building's floor area in the <a href="${D.src.units[1]}" target="_blank" rel="noopener">State's list of buildings</a> (2026), an estimate; NDOC does not publish counts by unit. `
      + `Youth: ${D.src.youth[0]}; places are approximate. Not included: youth placed out of state or in private treatment. Counts only, no names.`;
    // the chips: a keyboard and small-screen way in
    listEl.innerHTML = D.adults.slice().sort((a, b) => b.n - a.n).map(a => `<button type="button" data-f="${a.code}" aria-pressed="false">${a.short} <b>${fmt(a.n)}</b></button>`).join('')
      + D.youth.filter(f => f.n >= 10).sort((a, b) => b.n - a.n).map((f, i) => `<button type="button" class="y" data-y="${D.youth.indexOf(f)}">${f.name.replace(/ \(.*\)/, '').replace('Juvenile Detention Center', 'Detention')} <b>${f.n}</b></button>`).join('');
    listEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f) go(1, D.adults.find(a => a.code === b.dataset.f)); else showYouth(D.youth[+b.dataset.y]); });
    st.addEventListener('click', onTap);
    goBtn.addEventListener('click', open3d);
    // dots
    N = D.adults.reduce((s, a) => s + a.n, 0) + D.youth.filter(f => f.dots).reduce((s, f) => s + f.n, 0);
    X = new Float32Array(N); Y = new Float32Array(N); SX = new Float32Array(N); SY = new Float32Array(N); TX = new Float32Array(N); TY = new Float32Array(N);
    OWN = new Uint16Array(N); DELAY = new Float32Array(N);
    let k = 0;
    D.adults.forEach((a, i) => { groups.push({ kind: 'a', i, from: k, to: k + a.n, f: a, al: 1, sal: 1, tal: 1 }); k += a.n; });
    D.youth.forEach((f, i) => { if (!f.dots) return; groups.push({ kind: 'y', i, from: k, to: k + f.n, f, al: 1, sal: 1, tal: 1 }); k += f.n; });
    groups.forEach((gr, gi) => { for (let j = gr.from; j < gr.to; j++) OWN[j] = gi; });
    new ResizeObserver(() => resize()).observe(st);
  }

  // ---- layout ----------------------------------------------------------------------------------------------------------
  function fitState() {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    D.outline.forEach(([lo, la]) => { const [x, y] = P(lo, la); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const pad = W < 640 ? 14 : 22, top = W < 640 ? 10 : 14, bot = W < 640 ? 44 : 40;
    view.s = Math.min((W - 2 * pad) / (x1 - x0), (H - top - bot) / (y1 - y0));
    view.ox = (W - (x1 - x0) * view.s) / 2 - x0 * view.s; view.oy = top - y0 * view.s;
  }
  const S = (lon, lat) => { const [x, y] = P(lon, lat); return [x * view.s + view.ox, y * view.s + view.oy]; };

  // sunflower packing: n points in a disc of radius r around (cx, cy)
  const GA = Math.PI * (3 - Math.sqrt(5));
  function disc(from, n, cx, cy, sp) { for (let j = 0; j < n; j++) { const r = sp * Math.sqrt(j + .5) * .56, a = j * GA; TX[from + j] = cx + r * Math.cos(a); TY[from + j] = cy + r * Math.sin(a); } }
  const discR = (n, sp) => sp * Math.sqrt(n + .5) * .56 + sp * .5;

  let clusters = [];   // state level: where each group's disc sits, after pushing them apart
  function stateTargets() {
    fitState();
    // dot spacing so all the discs together take about a seventh of the state
    let area = 0; D.outline.forEach(([lo, la], i, o) => { const [x1, y1] = S(lo, la), [x2, y2] = S(...o[(i + 1) % o.length]); area += x1 * y2 - x2 * y1; }); area = Math.abs(area) / 2;
    const sp = Math.max(1.05, Math.min(3.2, Math.sqrt(area * .14 / N) * 1.12)); size = Math.max(.9, sp * .72);
    const items = [];
    D.adults.forEach(a => { const [x, y] = S(a.lon, a.lat); items.push({ ax: x, ay: y, x, y, r: discR(a.n, sp), n: a.n, f: a, kind: 'a' }); });
    D.youth.forEach(f => { const [x, y] = S(f.lon, f.lat); items.push({ ax: x, ay: y, x, y, r: f.dots ? discR(f.n, sp) : 6, n: f.n, f, kind: 'y' }); });
    for (let it = 0; it < 220; it++) {                      // push overlapping discs apart, pull each toward its place
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const A = items[i], B = items[j]; let dx = B.x - A.x, dy = B.y - A.y; const d = Math.hypot(dx, dy) || .01, m = A.r + B.r + 3;
        if (d < m) { const p = (m - d) / 2 / d; dx *= p; dy *= p; const wa = B.r / (A.r + B.r), wb = 1 - wa; A.x -= dx * wa * 2; A.y -= dy * wa * 2; B.x += dx * wb * 2; B.y += dy * wb * 2; }
      }
      items.forEach(o => { o.x += (o.ax - o.x) * .04; o.y += (o.ay - o.y) * .04; o.x = Math.max(o.r + 2, Math.min(W - o.r - 2, o.x)); o.y = Math.max(o.r + 2, Math.min(H - o.r - 30, o.y)); });
    }
    clusters = items;
    items.forEach(o => { const gr = groups.find(q => q.f === o.f); if (gr) disc(gr.from, gr.to - gr.from, o.x, o.y, sp); });
    groups.forEach(gr => gr.tal = 1);
    return sp;
  }

  let boxes = [];      // facility level: one box a housing unit
  function facilityTargets(F) {
    const gr = groups.find(q => q.f === F), us = F.units, m = us.length;
    const top = 8, bot = W < 640 ? 64 : 56, pad = 12, aw = W - 2 * pad, ah = H - top - bot;
    // columns so the boxes come out near square
    let best = null;
    for (let c = 1; c <= m; c++) { const r = Math.ceil(m / c), bw = aw / c, bh = ah / r, sq = Math.min(bw, bh); if (!best || sq > best.sq) best = { c, r, bw, bh, sq }; }
    const { c, r, bw, bh } = best, gap = Math.max(6, Math.min(14, bw * .06));
    const maxN = Math.max(...us.map(u => u.c));
    // dot spacing so the biggest unit fills its box
    const iw = bw - gap - 12, ih = bh - gap - 30, fc = Math.max(1, Math.ceil(Math.sqrt(maxN * iw / ih))), sp = Math.max(1.1, Math.min(9, iw / fc, ih / Math.ceil(maxN / fc))); size = Math.max(1, Math.min(4.2, sp * .62));
    boxes = []; let k = gr.from;
    us.forEach((u, i) => {
      const x = pad + (i % c) * bw + gap / 2, y = top + Math.floor(i / c) * bh + gap / 2, w = bw - gap, h = bh - gap;
      boxes.push({ x, y, w, h, u });
      const cols = Math.max(1, Math.min(fc, Math.floor((w - 10) / sp))), rows = Math.ceil(u.c / cols), y0 = y + 22 + Math.max(0, (h - 26 - rows * sp) / 2), x0 = x + (w - Math.min(cols, u.c) * sp) / 2 + sp / 2;
      for (let j = 0; j < u.c; j++, k++) { TX[k] = x0 + (j % cols) * sp; TY[k] = y0 + Math.floor(j / cols) * sp + sp / 2; }
    });
    groups.forEach(q => q.tal = q === gr ? 1 : 0);
  }

  let cells = [];      // unit level: one box a cell (two people) or a pair of bunks in a dorm
  function unitTargets(F, U) {
    const gr = groups.find(q => q.f === F); let k = gr.from;
    for (const u of F.units) { if (u === U) break; k += u.c; }
    const n = U.c, per = 2, nc = Math.ceil(n / per), top = 8, bot = W < 640 ? 64 : 56, pad = 12, aw = W - 2 * pad, ah = H - top - bot;
    const ratio = U.dorm ? 2.2 : 1.35;                              // a cell's width to depth on screen
    let cols = Math.max(1, Math.round(Math.sqrt(nc * aw / ah / ratio)));
    let cw = aw / cols, rows = Math.ceil(nc / cols), ch = Math.min(ah / rows, cw / ratio * 1.4);
    if (rows * ch > ah) { ch = ah / rows; }
    cw = Math.min(cw, ch * ratio * 1.1); const gx = pad + (aw - cols * cw) / 2, gy = top + (ah - rows * ch) / 2;
    cells = []; size = Math.max(1.2, Math.min(7, Math.min(cw / 4, ch / 2.4)));
    for (let i = 0; i < nc; i++) {
      const x = gx + (i % cols) * cw, y = gy + Math.floor(i / cols) * ch; cells.push({ x, y, w: cw, h: ch });
      for (let j = 0; j < per && i * per + j < n; j++, k++) { TX[k] = x + cw * (j ? .7 : .3); TY[k] = y + ch / 2; }
    }
    // the rest of the prison's dots wait off to the side, unseen
    groups.forEach(q => q.tal = q === gr ? 1 : 0);
    return { from: gr.from, to: gr.to, lo: k - n, hi: k };
  }

  // ---- motion ------------------------------------------------------------------------------------------------------------
  let unitRange = null;
  function animate(ms, spread) {
    SX.set(X); SY.set(Y); groups.forEach(q => q.sal = q.al);
    for (let i = 0; i < N; i++) DELAY[i] = spread ? Math.random() * .35 : 0;
    anim = { t0: performance.now(), ms: RM ? 1 : ms };
    requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!anim) return; const T = Math.min(1, (now - anim.t0) / anim.ms);
    for (let i = 0; i < N; i++) { const t = ease(Math.max(0, Math.min(1, (T - DELAY[i]) / (1 - DELAY[i] || 1)))); X[i] = SX[i] + (TX[i] - SX[i]) * t; Y[i] = SY[i] + (TY[i] - SY[i]) * t; }
    groups.forEach(q => q.al = q.sal + (q.tal - q.sal) * ease(T));
    draw(T);
    if (T < 1) requestAnimationFrame(tick); else { anim = null; placeLabels(); }
  }

  function draw(T = 1) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const st = level === 0 ? 1 : 1 - Math.min(1, (anim ? ease(T) : 1));
    if (st > .01 || level === 0) {                                  // the state, fading out as a prison opens
      g.globalAlpha = level === 0 ? 1 : st; g.beginPath();
      D.outline.forEach(([lo, la], i) => { const [x, y] = S(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
      g.fillStyle = LAND; g.fill(); g.strokeStyle = EDGE; g.lineWidth = 1; g.stroke();
      if (level === 0) clusters.forEach(o => {                       // leader lines to where each place really is
        if (Math.hypot(o.x - o.ax, o.y - o.ay) > o.r + 3) { g.beginPath(); g.moveTo(o.ax, o.ay); g.lineTo(o.x, o.y); g.strokeStyle = 'rgba(60,68,62,.35)'; g.stroke(); }
        g.beginPath(); g.arc(o.ax, o.ay, 1.8, 0, 7); g.fillStyle = '#3c443e'; g.fill();
        if (o.kind === 'y' && !o.f.dots) { g.beginPath(); g.arc(o.x, o.y, 5.5, 0, 7); g.strokeStyle = YOUTH; g.lineWidth = 1.6; g.stroke(); g.lineWidth = 1; }
      });
    }
    const op = anim ? ease(T) : 1;
    if (level >= 1 && boxes.length && level === 1) { g.globalAlpha = op; boxes.forEach(b => { g.fillStyle = '#fff'; g.strokeStyle = '#cfc6b5'; rr(b.x, b.y, b.w, b.h, 6); g.fill(); g.stroke(); }); }
    if (level === 2) { g.globalAlpha = op; g.strokeStyle = '#b9ae9b'; g.lineWidth = 1; g.fillStyle = '#fff';
      g.beginPath(); cells.forEach(c => g.rect(c.x + .5, c.y + .5, c.w - 1, c.h - 1)); g.fill(); g.stroke(); }
    // dots
    const s = size, h = s / 2;
    groups.forEach(q => {
      if (q.al < .01) return; g.globalAlpha = q.al; g.fillStyle = q.kind === 'y' ? YOUTH : INK; g.beginPath();
      let a = q.from, b = q.to;
      if (level === 2 && unitRange && q.from === unitRange.from) { a = unitRange.lo; b = unitRange.hi; }
      for (let i = a; i < b; i++) g.rect(X[i] - h, Y[i] - h, s, s);
      g.fill();
    });
    g.globalAlpha = 1;
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---- labels and words ----------------------------------------------------------------------------------------------
  function placeLabels() {
    labs.innerHTML = '';
    const add = (x, y, html, cls = '') => { const d = document.createElement('div'); d.className = 'sm-lab ' + cls; d.innerHTML = html; d.style.transform = `translate(${x}px,${y}px)` + (cls.includes('c') ? ' translateX(-50%)' : ''); labs.appendChild(d); return d; };
    if (level === 0) {
      const small = W < 640, placed = [];
      const hitsDisc = (x, y, w, h, own) => clusters.some(o => { if (o === own) return false; const cx = Math.max(x, Math.min(o.x, x + w)), cy = Math.max(y, Math.min(o.y, y + h)); return Math.hypot(cx - o.x, cy - o.y) < o.r + 1; });
      const hitsLab = (x, y, w, h) => placed.some(p => x < p.x + p.w + 3 && x + w + 3 > p.x && y < p.y + p.h && y + h > p.y);
      clusters.slice().sort((a, b) => (b.kind === 'a') - (a.kind === 'a') || b.n - a.n).forEach(o => {
        if (o.kind === 'y' && small && o.n < 40) return;
        const name = o.kind === 'a' ? o.f.short : o.f.name.replace(/ \(.*\)/, '').replace(' Juvenile Detention Center', ' Detention').replace('Juvenile Justice Center', 'JJC');
        const d = add(0, 0, `${name}<small>${fmt(o.n)}${o.kind === 'y' ? ' youth' : ''}</small>`, o.kind === 'y' ? 'y' : ''), w = d.offsetWidth, h = d.offsetHeight;
        const c = [[o.x + o.r + 4, o.y - h / 2], [o.x - o.r - 4 - w, o.y - h / 2], [o.x - w / 2, o.y - o.r - h - 2], [o.x - w / 2, o.y + o.r + 2],
                   [o.x + o.r * .7 + 3, o.y - o.r * .7 - h], [o.x - o.r * .7 - 3 - w, o.y - o.r * .7 - h], [o.x + o.r * .7 + 3, o.y + o.r * .7], [o.x - o.r * .7 - 3 - w, o.y + o.r * .7]];
        const f = 22; c.push([o.x + o.r + f, o.y - h / 2 - f], [o.x - o.r - f - w, o.y - h / 2 - f], [o.x + o.r + f, o.y + f], [o.x - o.r - f - w, o.y + f]);
        const ok = c.find(([x, y]) => x > 2 && y > 2 && x + w < W - 2 && y + h < H - 2 && !hitsDisc(x, y, w, h, o) && !hitsLab(x, y, w, h))
          || (o.kind === 'a' ? c.find(([x, y]) => x > 2 && y > 2 && x + w < W - 2 && y + h < H - 2 && !hitsLab(x, y, w, h)) : null);
        if (!ok) { d.remove(); return; }
        d.style.transform = `translate(${ok[0]}px,${ok[1]}px)`; placed.push({ x: ok[0], y: ok[1], w, h });
      });
      note('');
    } else if (level === 1) {
      boxes.forEach(b => { const d = add(b.x + 7, b.y + 5, `${b.u.n.replace(/^Dorm Housing Unit /, 'Dorm ').replace(/^Housing Unit /, 'Unit ')} <small style="display:inline">· about ${fmt(b.u.c)}</small>`); d.style.maxWidth = (b.w - 12) + 'px'; d.style.overflow = 'hidden'; d.style.textOverflow = 'ellipsis'; });
      note(`${fmt(curF.n)} people. Each box is a housing building; the split between them is estimated from floor area. Tap a unit.`);
    } else {
      note(`About ${fmt(curU.c)} people in ${curU.n.replace(/^Housing Unit /, 'Unit ')}, drawn ${curU.dorm ? 'two to a pair of bunks' : 'two to a cell'} to show the scale. Not a floor plan.`);
    }
  }
  function note(t) { noteEl.innerHTML = t ? `<span>${t}</span>` : ''; }
  function crumbs() {
    const parts = [level ? `<button type="button" data-l="0">Nevada</button>` : `<span>Nevada</span>`];
    if (level >= 1) parts.push('<i>›</i>', level === 2 ? `<button type="button" data-l="1">${curF.short}</button>` : `<span>${curF.name}</span>`);
    if (level === 2) parts.push('<i>›</i>', `<span>${curU.n}</span>`);
    crumbEl.innerHTML = parts.join('');
    crumbEl.querySelectorAll('button').forEach(b => b.onclick = () => go(+b.dataset.l, curF));
    listEl.querySelectorAll('button[data-f]').forEach(b => b.setAttribute('aria-pressed', String(level > 0 && b.dataset.f === curF.code)));
    goBtn.hidden = !(level > 0 && IN3D[curF.code] && document.querySelector('#nsp3d .n3-open'));
  }

  // ---- moves ---------------------------------------------------------------------------------------------------------
  function go(l, F, U) {
    if (infoEl) { infoEl.remove(); infoEl = null; }
    labs.innerHTML = ''; level = l; curF = F || curF; curU = U || null; unitRange = null;
    if (l === 0) stateTargets(); else if (l === 1) facilityTargets(curF); else unitRange = unitTargets(curF, curU);
    crumbs(); animate(l === 2 ? 900 : 1100, l !== 0);
  }
  function onTap(e) {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (level === 0) {
      let best = null, bd = 1e9;
      clusters.forEach(o => { const d = Math.hypot(o.x - x, o.y - y) - o.r; if (d < 14 && d < bd) { bd = d; best = o; } });
      if (!best) return; if (best.kind === 'a') go(1, best.f); else showYouth(best.f);
    } else if (level === 1) { const b = boxes.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (b) go(2, curF, b.u); }
    else go(1, curF);
  }
  function showYouth(f) {
    if (level) go(0);
    if (infoEl) infoEl.remove();
    infoEl = document.createElement('div'); infoEl.className = 'sm-info';
    infoEl.innerHTML = `<button type="button" aria-label="Close">×</button><b>${f.name}</b>${f.city} · ${f.op}<br>${f.type}, ages ${f.ages}<br>`
      + `<strong>${f.n}</strong> youth on an average day (FY2022), ${f.cap} beds${f.dots ? '' : '. Shown as a count, not dots, because the number is small.'}`;
    infoEl.querySelector('button').onclick = () => { infoEl.remove(); infoEl = null; };
    root.querySelector('.sm-stage').appendChild(infoEl);
  }
  function open3d() {
    const id = IN3D[curF.code], b = document.querySelector('#nsp3d .n3-open'); if (!b) return; b.click();
    const t0 = Date.now(), iv = setInterval(() => { const s = document.querySelector('.n3x-go');
      if (s && s.querySelector(`option[value="${id}"]`)) { clearInterval(iv); s.value = id; s.dispatchEvent(new Event('change')); }
      else if (Date.now() - t0 > 20000) clearInterval(iv); }, 400);
  }

  function resize() {
    const st = root.querySelector('.sm-stage'), r = st.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (!started) return;
    if (level === 0) stateTargets(); else if (level === 1) facilityTargets(curF); else unitRange = unitTargets(curF, curU);
    X.set(TX); Y.set(TY); groups.forEach(q => q.al = q.tal); draw(); placeLabels();
  }
  function start() {                       // the opening: the dots arrive from all over the state and gather where they are held
    if (started) return; started = true; resize(); stateTargets();
    for (let i = 0; i < N; i++) { X[i] = Math.random() * W; Y[i] = Math.random() * H * .9; }
    crumbs(); animate(1800, true);
  }

  // ---- placing it on the overview (the page re-renders its views, so keep putting the same node back) -------------------------
  // v48 (Jarret, 12-18): "That's part of it for sure, like an option, but not the main thing." The 3D model leads; the map
  // waits behind a button under it (or opens straight from a link to #souls)
  let opt = null, btn = null;
  function setOpen(on, scroll) {
    root.hidden = !on; btn.setAttribute('aria-expanded', on); btn.querySelector('span').textContent = on ? 'Hide the map of where people are held' : 'Show where people are held';
    if (on) requestAnimationFrame(() => { resize(); start(); if (scroll) root.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
  }
  function makeOpt() {
    opt = document.createElement('div'); opt.className = 'sm-opt';
    opt.innerHTML = `<button type="button" class="sm-btn" aria-controls="souls" aria-expanded="false"><i aria-hidden="true"></i><span></span> <small>${fmt(D.total)} people, one dot each</small></button>`;
    btn = opt.firstElementChild; opt.appendChild(root);
    btn.addEventListener('click', () => setOpen(root.hidden, root.hidden));
    setOpen(location.hash === '#souls', true);
    addEventListener('hashchange', () => { if (location.hash === '#souls') setOpen(true, true); });
  }
  function mount() {
    const by = document.querySelector('#app .view[data-tab=overview] .v-by'); if (!by || !root) return;
    if (!opt) makeOpt();
    // v47 (Jarret, 12-18): the Nevada State Prison 3D model stays on top; the souls map goes right under it
    let at = by; const view = by.closest('.view'), n3 = view && view.querySelector('#nsp3d');
    if (n3 && n3 !== opt && !opt.contains(n3)) {          // put it just after the 3D model's block, wherever the layout puts that block
      let lca = by.parentElement; while (lca && !lca.contains(n3)) lca = lca.parentElement;
      let a = n3; while (a.parentElement && a.parentElement !== lca) a = a.parentElement;
      if (lca && a.parentElement === lca) at = a;
    }
    if (opt.previousElementSibling !== at) at.after(opt);
  }
  const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  fetch(BASE + 'souls.json').then(r => r.json()).then(d => {
    D = d; build(); mount();
    new MutationObserver(() => mount()).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  }).catch(e => console.warn('souls map:', e));
})();
