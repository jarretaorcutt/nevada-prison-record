/* Records walls, prison picker, bill list and old addresses. */
(() => {
  const old = { overview: '/', people: '/nevada-prison-record/people/', prisons: '/nevada-prison-record/prisons/', deaths: '/nevada-prison-record/deaths-in-custody/', money: '/nevada-prison-record/money/', staff: '/nevada-prison-record/staff/', parole: '/nevada-prison-record/parole/', education: '/nevada-prison-record/education/', laws: '/nevada-prison-record/laws/', board: '/nevada-prison-record/board-of-prison-commissioners/', library: '/nevada-prison-record/documents/', history: '/nevada-prison-record/history/', map: '/nevada-prison-record/map/' };
  if (location.pathname === '/') {
    const h = location.hash.slice(1).split(':')[0];
    if (h === 'overview') history.replaceState(null, '', '/');
    else if (old[h]) { location.replace(old[h]); return; }
  }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const words = v => v.toLowerCase().split(/\s+/).filter(Boolean);

  const filter = (box, sel, label) => {
    const L = $$(sel, box); if (L.length < 20) return;
    const T = L.map(x => x.textContent.toLowerCase()), f = document.createElement('div');
    f.className = 'rf'; f.innerHTML = `<label>${label}<input type="search" autocomplete="off"></label><p role="status"></p>`;
    const run = () => {
      const w = words($('input', f).value); let n = 0;
      L.forEach((x, i) => { const y = w.every(q => T[i].includes(q)); x.hidden = !y; n += y; });
      $('p', f).textContent = n + ' of ' + L.length + ' shown';
    };
    $('input', f).addEventListener('input', run); const l = box.querySelector('.lede'); if (l) l.after(f); else box.prepend(f); run();
  };

  const bills = (b, d) => {
    const O = { enacted: 'Enacted', vetoed: 'Vetoed', died: 'Did not pass' }, cap = s => s[0].toUpperCase() + s.slice(1).replace('/', ' and ');
    const opt = (k, f = x => x) => [...new Set(d.map(x => x[k]))].sort().map(x => `<option value="${esc(x)}">${esc(f(x))}</option>`).join('');
    b.innerHTML = `<div class="rf"><label>Find a bill<input type="search" autocomplete="off" placeholder="Try SB 22, parole or fees"></label><label>Session<select data-k="sess"><option value="">Every session</option>${opt('sess')}</select></label><label>Topic<select data-k="topic"><option value="">Every topic</option>${opt('topic', cap)}</select></label><label>Outcome<select data-k="outcome"><option value="">Every outcome</option>${opt('outcome', x => O[x])}</select></label></div><p role="status"></p><div class="bl"></div>`;
    const T = d.map(x => Object.values(x).join(' ').toLowerCase());
    const run = () => {
      const w = words($('input', b).value), s = $$('select', b).filter(x => x.value);
      const l = d.filter((x, i) => w.every(q => T[i].includes(q)) && s.every(q => x[q.dataset.k] === q.value)).sort((a, c) => (c.bill.toLowerCase() === w.join(' ')) - (a.bill.toLowerCase() === w.join(' ')) || c.yr - a.yr);
      $('[role=status]', b).textContent = l.length + ' of ' + d.length + ' bills';
      $('.bl', b).innerHTML = l.map(x => {
        const kv = [['Topic', cap(x.topic)], ['Reference', x.ref], ['In effect', x.eff], ['Fiscal note', x.fiscal]].filter(q => q[1]).map(q => `<dt>${q[0]}</dt><dd>${esc(q[1])}</dd>`).join('');
        const src = (x.src || []).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">${/NELIS/.test(u) ? 'Bill page, Nevada Legislature' : /SoL|Statutes/i.test(u) ? 'Statutes of Nevada' : 'Source ' + (i + 1)}</a>`).join('');
        return `<details><summary><b>${esc(x.bill)}</b><span>${esc(x.title)}</span><span class="sub">${esc(x.sess)}. ${O[x.outcome]}.</span></summary><div class="mt-body"><p>${esc(x.does)}</p><dl class="kv">${kv}</dl><p class="links">${src}</p></div></details>`;
      }).join('');
    };
    b.addEventListener('input', run); b.addEventListener('change', run); run();
  };

  const lazy = async p => {
    const u = p.dataset.src; if (!u) return; delete p.dataset.src;
    const b = $('.rb', p); b.innerHTML = '<p>Loading.</p>';
    try {
      const r = await fetch(u); if (!r.ok) throw new Error(r.status);
      if (u.endsWith('.json')) bills(b, await r.json());
      else { b.innerHTML = await r.text(); filter(b, b.querySelector('details') ? 'details' : '.plain li', 'Find in this list'); }
    } catch (e) { p.dataset.src = u; b.innerHTML = '<p>This list did not load. Close it and open it again.</p>'; }
  };

  const init = () => {
    const phone = () => innerWidth < 821;
    const pick = (k, go) => {
      const t = $$('.rw button'); if (!t.some(x => x.dataset.r === k)) return;
      t.forEach(x => x.setAttribute('aria-expanded', x.dataset.r === k));
      $$('.rx[data-r]').forEach(p => { p.hidden = p.dataset.r !== k; if (!p.hidden) { lazy(p); if (go) p.scrollIntoView({ block: 'start' }); } });
    };
    const fac = (k, go) => {
      const P = $$('.pl button'); if (!P.some(x => x.dataset.f === k)) return;
      P.forEach(x => x.setAttribute('aria-pressed', x.dataset.f === k));
      $$('.pr>div').forEach(x => { x.hidden = x.dataset.f !== k; });
      if (go) $(phone() ? '.pr' : '#each').scrollIntoView({ block: 'start' });
    };
    const W = $('.rw'), L = $('.pl');
    if (W) W.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pick(b.dataset.r, phone()); history.replaceState(null, '', '#r=' + b.dataset.r); });
    if (L) L.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fac(b.dataset.f, phone()); history.replaceState(null, '', '#p=' + b.dataset.f); });
    const at = () => { const h = location.hash.slice(1); if (h.startsWith('r=')) pick(h.slice(2), true); if (h.startsWith('p=')) fac(h.slice(2), true); };
    addEventListener('hashchange', at);
    const o = $('.rw button[aria-expanded=true]'); if (o) pick(o.dataset.r); setTimeout(at, 60);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(init)); else setTimeout(init);
})();
