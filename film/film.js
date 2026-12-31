/* v80: the hero film. It plays without sound when the page opens; the line under it names what is on screen and links to that page */
(() => {
  const F = document.getElementById('hf'); if (!F) return;
  /* start second, color, name, words, link, link words */
  const C = [
    [0, '#2c6da6', 'People in prison', 'One block is 500 people. 10,916 at year end, 2025', '/nevada-prison-record/people/', 'Open People'],
    [9.6, '#15181a', 'Nevada Prison Record', 'Eleven strands of public record', '#jj', 'Go to the strands'],
    [14, '#4d9a3f', 'Prisons and camps', '3,436 people held at High Desert State Prison, June 30, 2019', '/nevada-prison-record/prisons/', 'Open Prisons'],
    [16, '#6d62ab', 'Deaths in custody', '76 people, 2025', '/nevada-prison-record/deaths-in-custody/', 'Open Deaths'],
    [18, '#1f7a6d', 'Money', '$392M approved budget, fiscal year 2025, in 2025 dollars', '/nevada-prison-record/money/', 'Open Money'],
    [20, '#dc9a1c', 'Staff', '2,763 approved positions, fiscal year 2025', '/nevada-prison-record/staff/', 'Open Staff'],
    [22, '#b34a80', 'Parole', '53.3% of decided discretionary hearings granted, 2025', '/nevada-prison-record/parole/', 'Open Parole'],
    [24, '#3b5bbd', 'Education and programs', '11 of 18 facilities with GED or high school classes, 2019', '/nevada-prison-record/education/', 'Open Education'],
    [26, '#64809a', 'Laws and rules', '19 prison bills, 2025 session', '/nevada-prison-record/laws/', 'Open Laws'],
    [28, '#9c9226', 'Board of Prison Commissioners', '23 speakers at public comment, October 2026', '/nevada-prison-record/board-of-prison-commissioners/', 'Open Board'],
    [30, '#927664', 'Documents', '928 saved statistics and fact sheets, of 4,093 files', '/nevada-prison-record/documents/', 'Open Documents'],
    [32, '#b5553f', 'History', '6 dated events in the 2020s', '/nevada-prison-record/history/', 'Open History'],
    [34, '#15181a', 'One year, side by side', 'Sharing a year does not mean one measure caused another', '#app', 'Open all sections'],
    [38, '#2c6da6', 'One block, one person', '10,577 people held at 11 sites, September 30, 2026', '/nevada-prison-record/map/#map', 'Open the state map'],
    [44, '#a8895a', 'Lovelock Correctional Center', 'Pershing County, opened 1995', '/nevada-prison-record/prisons/each/#p=LCC', 'Open its record'],
    [47.5, '#b89a6a', 'Ely State Prison', 'White Pine County, opened 1989', '/nevada-prison-record/prisons/each/#p=ESP', 'Open its record'],
    [50, '#a8895a', 'High Desert State Prison', 'Clark County, opened 2000', '/nevada-prison-record/prisons/each/#p=HDSP', 'Open its record'],
    [52.5, '#b89a6a', 'Tonopah Conservation Camp', 'Nye County, 1991 to 2022', '/nevada-prison-record/map/#map', 'Open the state map'],
    [53.5, '#a8895a', 'Wells Conservation Camp', 'Elko County, 1985 to 2025', '/nevada-prison-record/map/#map', 'Open the state map'],
    [54.5, '#b89a6a', 'Pioche Conservation Camp', 'Lincoln County, opened 1980', '/nevada-prison-record/prisons/each/#p=PCC', 'Open its record'],
    [55.5, '#a8895a', 'Southern Nevada Correctional Center', 'Clark County, 1978 to 2008', '/nevada-prison-record/map/#map', 'Open the state map'],
    [56.5, '#b89a6a', 'Florence McClure Women’s Correctional Center', 'Clark County, opened 1997', '/nevada-prison-record/prisons/each/#p=FMWCC', 'Open its record'],
    [57.6, '#6b4a34', 'Nevada State Prison', 'Carson City, 1862 to 2012', '/nevada-prison-record/prison/', 'Open it in 3D'],
    [62, '#8a5a3c', 'Nevada State Prison, year by year', '1862 to 2012', '/nevada-prison-record/nsp-timeline/', 'Open the timeline'],
    [66, '#3a3566', 'The recreation yard', 'Nevada State Prison, sunset to sunrise', '/nevada-prison-record/prison/', 'Open it in 3D'],
    [77, '#1d4f7c', 'Every figure sourced', '62 charts and 4,093 saved documents', '#app', 'Open all sections'],
    [84.4, '#15181a', 'Nevada Prison Record', 'Eleven strands of public record', '#jj', 'Now move the strands yourself']], T = 90;
  const $ = i => document.getElementById(i), v = $('fv'), st = F.querySelector('.hfs'), g = $('fg'), x = g.getContext('2d', { alpha: false }), r = F.querySelector('.hfr'), s = $('fi'), n = F.querySelector('.hfn'), P = $('fp'), A = $('fa'), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, save = navigator.connection && navigator.connection.saveData, small = matchMedia('(max-width: 760px)').matches || Math.min(screen.width, screen.height) <= 480;
  const smooth = still ? 'instant' : 'smooth';
  r.style.setProperty('--ch', 'linear-gradient(90deg,' + C.map((c, i) => c[1] + ' ' + (c[0] / T * 100).toFixed(2) + '% calc(' + ((C[i + 1] ? C[i + 1][0] : T) / T * 100).toFixed(2) + '% - 2px),#eef2f1 0 ' + ((C[i + 1] ? C[i + 1][0] : T) / T * 100).toFixed(2) + '%').join() + ')');
  const vb = document.querySelector('.vb'), fit = () => { root.style.setProperty('--vb', (vb ? vb.offsetHeight : 0) + 'px'); if (v.readyState > 1) glow(); };

  /* the words under the film */
  let at = -1; const [nm, tx, ln] = n.children;
  const say = t => {
    let i = C.length - 1; while (i && C[i][0] > t) i--;
    if (i !== at) { at = i; const c = C[i]; nm.textContent = c[2]; tx.textContent = c[3]; ln.textContent = c[5]; ln.href = c[4]; s.setAttribute('aria-valuetext', c[2]); }
    r.style.setProperty('--p', (t / T * 100).toFixed(2) + '%'); s.value = t;
  };
  const jump = e => { const h = e.currentTarget.getAttribute('href'); if (h[0] !== '#') return; const d = document.querySelector(h); if (!d) return; e.preventDefault(); scrollTo({ top: d.getBoundingClientRect().top + scrollY - 57, behavior: smooth }); };
  ln.onclick = jump; $('fd').onclick = jump;

  /* the light around it: the outer slivers of the picture, where there are never words, spread out to the window's edges and blurred */
  let gt = 0; const glow = (q = v) => {
    const w = st.clientWidth, f = v.clientWidth, a = 128 * (w - f) / 2 / w + 4, W = q.videoWidth || q.naturalWidth, H = q.videoHeight || q.naturalHeight; if (!W || w - f < 4) return;
    try { x.drawImage(q, a - 6, 0, 140 - 2 * a, 72); x.drawImage(q, 0, 0, W * .045, H, 0, 0, a, 72); x.drawImage(q, W * .955, 0, W * .045, H, 128 - a, 0, a, 72); } catch (e) { }
  };
  let wants = !(still || save), seen = true, run = false;                       // wants: the reader has it playing. seen: it is on screen
  const tick = now => { if (!run) return; requestAnimationFrame(tick); say(v.currentTime); if (now - gt > 60) { gt = now; if (!document.fullscreenElement) glow(); } };
  const label = () => { P.textContent = v.ended ? 'Play again' : v.paused ? 'Play' : 'Pause'; P.classList.toggle('on', v.ended); A.textContent = v.muted ? 'Play with sound' : 'Sound off'; };
  const go = () => { const p = v.play(); if (p) p.catch(() => { wants = false; label(); }); };
  const load = async () => {
    if (v.src) return; let f = small ? 'film-540' : 'film-720';
    if (!small) try {                                                             // the sharpest copy only where the machine plays it without strain
      const q = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.09M.10"', width: 1920, height: 1080, bitrate: 3e6, framerate: 60 } });
      if (q.supported && q.smooth && q.powerEfficient) f = 'film-1080';
    } catch (e) { }
    if (!v.src) v.src = '/nevada-prison-record/film/' + f + '.mp4';
  };
  v.muted = true; v.addEventListener('play', () => { run = true; label(); requestAnimationFrame(tick); });
  for (const e of ['pause', 'ended']) v.addEventListener(e, () => { run = false; label(); say(v.currentTime); });
  v.addEventListener('seeked', () => { say(v.currentTime); glow(); }); v.addEventListener('volumechange', label); v.addEventListener('loadeddata', () => { if (wants) glow(); });
  const toggle = async () => { await load(); if (v.paused) { wants = true; go(); } else { wants = false; v.pause(); } };
  P.onclick = toggle; v.onclick = toggle;
  A.onclick = async () => { await load(); if (v.muted) { v.muted = false; v.currentTime = 0; wants = true; go(); } else v.muted = true; label(); };
  s.oninput = async () => { const t = +s.value; say(t); await load(); if (v.readyState) v.currentTime = t; else v.addEventListener('loadedmetadata', () => { v.currentTime = t; }, { once: true }); };
  $('ff').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (st.requestFullscreen) st.requestFullscreen().catch(() => { }); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
  /* it rests while it is off screen, and carries on from the same place */
  new IntersectionObserver(q => { seen = q[q.length - 1].intersectionRatio > .25; if (!v.src || v.ended) return; if (!seen) v.pause(); else if (wants && v.paused) go(); }, { threshold: [0, .25, .5] }).observe(st);
  fit(); new ResizeObserver(fit).observe(st);
  say(0); label();
  if (wants) load().then(() => { if (seen) go(); });
  else { v.poster = '/nevada-prison-record/film/title.jpg'; const i = new Image; i.onload = () => glow(i); i.src = '/nevada-prison-record/film/title.jpg'; }
})();
