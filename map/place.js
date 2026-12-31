/* v85: /map/?place=spooner opens the statewide map at that place. It works the map's own controls. */
(() => {
  const q = new URLSearchParams(location.search), place = q.get('place'), deep = false; if (!place) return;
  const $ = s => document.querySelector(s), ms = $('#ms'), t0 = Date.now();
  const until = (f, then) => { const k = () => { const v = f(); if (v) then(v); else if (Date.now() - t0 < 120000) setTimeout(k, 150); else ms.textContent = 'The map did not load. Try again on a faster connection.'; }; k(); };
  addEventListener('load', () => {
    ms.textContent = 'Loading the map.';
    until(() => $('#nsp3d').hidden ? 'none' : $('#nsp3d').classList.contains('ready') && 'ready', s => {
      if (s === 'none') { ms.textContent = 'This browser could not start the 3D map. The film and the pages below still work.'; return; }
      $('#nsp3d .n3-open').click(); ms.textContent = 'Drag to turn, scroll or pinch to zoom, pick a place to go there.';
      if (place) until(() => { const g = $('.n3x-go'), o = g && [...g.options].find(o => o.value === place); if (g && !o) return 'gone'; return o && !o.disabled && !o.hidden && !(o.parentElement.localName === 'optgroup' && o.parentElement.disabled) && g; }, g => { if (g === 'gone') return; g.value = place; g.dispatchEvent(new Event('change')); });
      if (deep) until(() => $('.n3x-go option[value=valley]:not([disabled])'), () => { const t = $('.x-time'); if (t.getAttribute('aria-pressed') !== 'true') t.click(); until(() => { const b = $('.x-deep'); return b && !b.hidden && !b.disabled && b; }, b => b.click()); });
    });
  });
})();
