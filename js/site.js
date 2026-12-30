{
  const live = /(^|\.)jayaiyercoaching\.com$/.test(location.hostname);
  if (!live) {
    const bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.textContent = 'Draft preview for Jaya. Nothing here is live, and the forms send nothing.';
    document.body.prepend(bar);
  }
  const thanks = {
    message: 'Thank you. Your message is on its way to me, and I\'ll write back personally.',
    contact: 'Thank you. Your intake is on its way to me. I\'ll write back personally, and if it looks like a fit, we\'ll book a time.'
  };
  for (const f of document.querySelectorAll('form[data-form]')) {
    f.addEventListener('submit', async e => {
      const note = f.querySelector('.form-note');
      if (!live) { e.preventDefault(); note.textContent = 'Preview only: this form is not connected here.'; return; }
      const kind = f.dataset.form;
      if (kind === 'newsletter' && !f.getAttribute('action')) {
        e.preventDefault(); note.textContent = 'Thanks. Signups open very soon.'; return;
      }
      if (!thanks[kind] || !window.fetch) return;
      e.preventDefault();
      const btn = f.querySelector('button[type=submit]');
      if (btn) btn.disabled = true;
      note.textContent = 'Sending...';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(String(r.status));
        f.reset();
        for (const el of f.querySelectorAll('input,textarea,select,button')) el.disabled = true;
        note.textContent = thanks[kind];
        note.setAttribute('tabindex', '-1');
        note.focus();
      } catch (err) {
        if (btn) btn.disabled = false;
        note.textContent = 'Sorry, that didn\'t send. Please try again in a minute.';
      }
    });
  }
}
