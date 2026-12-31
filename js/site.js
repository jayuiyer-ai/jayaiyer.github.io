{
  const live = /(^|\.)jayaiyercoaching\.com$/.test(location.hostname);
  if (!live) {
    const bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.textContent = 'Draft preview for Jaya. Nothing here is live, and the forms send nothing.';
    document.body.prepend(bar);
  }
  // Signups join these MailerLite lists. If MailerLite can't be reached, the signup is emailed to Jaya through Formspree instead.
  const listUrl = {
    newsletter: 'https://assets.mailerlite.com/jsonp/2839889/forms/208327588713596744/subscribe',
    reminder: 'https://assets.mailerlite.com/jsonp/2839889/forms/208327589502125916/subscribe'
  };
  const signupUrl = 'https://formspree.io/f/mqejrpkz';
  const signupSubject = {
    newsletter: 'Newsletter signup from jayaiyercoaching.com',
    reminder: 'Pattern map reminder signup from jayaiyercoaching.com'
  };
  const thanks = {
    newsletter: 'You\'re in. Week one will come to your inbox soon.',
    reminder: 'You\'re in. The retro questions will come to your inbox.',
    message: 'Thank you. Your message is on its way to me, and I\'ll write back personally.',
    contact: 'Thank you. Your intake is on its way to me. I\'ll write back personally, and if it looks like a fit, we\'ll book a time.'
  };
  const post = async (url, body) => {
    const r = await fetch(url, { method: 'POST', body, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(String(r.status));
    return r;
  };
  const joinList = async (kind, data) => {
    const body = new FormData();
    body.append('fields[email]', data.get('email'));
    if (data.has('topics')) body.append('fields[coaching_topics]', data.get('topics'));
    body.append('ml-submit', '1');
    body.append('anticsrf', 'true');
    const result = await (await post(listUrl[kind], body)).json();
    if (!result.success) throw new Error('not added');
  };
  for (const f of document.querySelectorAll('form[data-form]')) {
    f.addEventListener('submit', async e => {
      const note = f.querySelector('.form-note');
      if (!live) { e.preventDefault(); note.textContent = 'Preview only: this form is not connected here.'; return; }
      const kind = f.dataset.form;
      if (!thanks[kind] || !window.fetch) return;
      e.preventDefault();
      const data = new FormData(f);
      const signup = signupSubject[kind];
      if (signup) {
        const topics = data.getAll('topics').join(', ');
        data.delete('topics');
        data.append('_subject', signup);
        data.append('list', kind);
        if (kind === 'newsletter') data.append('topics', topics || (f.querySelector('.topics') ? 'none ticked' : 'not asked'));
        if (kind === 'newsletter') data.append('page', location.pathname);
      }
      const btn = f.querySelector('button[type=submit]');
      if (btn) btn.disabled = true;
      note.textContent = 'Sending...';
      try {
        if (signup) await joinList(kind, data).catch(() => post(signupUrl, data));
        else await post(f.action, data);
        if (!signup) f.reset();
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
