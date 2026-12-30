
(() => {
  const f = document.getElementById('pm-form');
  if (!f) return;
  const out = document.getElementById('pm-result'), mapBox = document.getElementById('pm-map');
  const err = document.getElementById('pm-error'), note = document.getElementById('pm-copy-note');
  const P = window.PM;
  const q = new URLSearchParams(location.search).get('r');
  if (q && P.responses[q]) { const el = f.querySelector(`input[name=response][value="${q}"]`); if (el) el.checked = true; }
  const val = k => (f.elements[k] ? f.elements[k].value.trim() : '');
  let lastText = '';
  function rows() {
    const r = P.responses[f.querySelector('input[name=response]:checked').value];
    const blank = s => s || 'Not filled in';
    return [
      ['Incident', blank(val('incident'))], ['Trigger', blank(val('trigger'))],
      ['Response', `${r.label} (${r.plain})`], ['Root cause', blank(val('rootcause'))],
      ['Impact', blank(val('impact'))], ['Action item', `${r.action}. ${r.text}`],
      ['Day-7 retro', P.retro.join(' ')]
    ];
  }
  f.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    const picked = f.querySelector('input[name=response]:checked');
    if (!val('incident') || !picked) {
      err.textContent = !val('incident') && !picked ? 'Add a line about what happened, and pick a response.' : (!picked ? 'Pick the response closest to what you did.' : 'Add a line about what happened.');
      (!val('incident') ? f.elements.incident : f.querySelector('input[name=response]')).focus();
      return;
    }
    const rs = rows();
    const box = document.createElement('div'); box.className = 'map';
    const h = document.createElement('h3'); h.className = 'map-title'; h.textContent = 'Your pattern map'; box.appendChild(h);
    const dl = document.createElement('dl');
    for (const [k, v] of rs) { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd); }
    box.appendChild(dl);
    mapBox.replaceChildren(box);
    lastText = 'My pattern map\n\n' + rs.map(([k, v]) => `${k}: ${v}`).join('\n\n');
    out.hidden = false; note.textContent = '';
    const hd = document.getElementById('pm-result-h'); hd.focus();
    if (hd.scrollIntoView) hd.scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  f.addEventListener('reset', () => { out.hidden = true; mapBox.replaceChildren(); err.textContent = ''; lastText = ''; setTimeout(() => f.elements.incident.focus(), 0); });
  document.getElementById('pm-print').addEventListener('click', () => window.print());
  document.getElementById('pm-copy').addEventListener('click', async () => {
    const text = lastText || mapBox.innerText;
    try { await navigator.clipboard.writeText(text); note.textContent = 'Copied. Paste it somewhere you\u2019ll see it in seven days.'; }
    catch (e) {
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      t.remove();
      note.textContent = ok ? 'Copied. Paste it somewhere you\u2019ll see it in seven days.' : 'Copy didn\u2019t work here. Select the map and copy it by hand, or print it.';
    }
  });
})();
