// Trileçeria website: menu, films, the changing cakes at the top, application form. No libraries.

// Where applications go. The key is the public one, it can only add rows (see supabase/migrations).
const API = {
  url: 'https://tvkkjmeppphyfmtjkvfi.supabase.co/rest/v1/franchise_applications',
  key: 'sb_publishable_4SY1p5FedOFiAImA6umixg_iBrzpkfK',
};
const PREVIEW = document.documentElement.hasAttribute('data-preview'); // set only in preview copies: nothing is sent

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- menu on phones ---------- */
{
  const button = $('.menu'), nav = $('#nav');
  const set = open => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
  };
  button.addEventListener('click', () => {
    set(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) $('a', nav).focus();
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  // leaving the open menu with the keyboard closes it
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.top')) set(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); button.focus(); }
  });
}

/* ---------- films: a still photo is always there, the film starts on top of it while it is on the screen ---------- */
const films = $$('.film');
let still = calm.matches; // true: nothing moves
{
  const save = navigator.connection && navigator.connection.saveData;
  const seen = new Set();
  const pick = v => (v.dataset.tall && v.clientWidth < v.clientHeight * 1.2 ? v.dataset.tall : v.dataset.film); // upright box, upright film: smaller for phones
  const load = v => {
    const name = pick(v);
    if (v.dataset.now === name) return;
    v.dataset.now = name;
    v.classList.remove('on');
    v.replaceChildren();
    // the small file first; Safari takes the second one
    for (const [end, type] of [['webm', 'video/webm; codecs=vp9'], ['mp4', 'video/mp4']]) v.append(Object.assign(document.createElement('source'), { src: `img/${name}.${end}`, type }));
    v.load();
  };
  const run = v => {
    if (still || save || !seen.has(v)) return v.pause();
    load(v);
    v.play().catch(() => {}); // a phone that saves power says no: then the photo stays
  };
  const eye = new IntersectionObserver(all => all.forEach(e => {
    if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
    run(e.target);
  }), { rootMargin: '15% 0px' });
  films.forEach(v => { v.addEventListener('playing', () => v.classList.add('on')); eye.observe(v); });
  addEventListener('films', () => films.forEach(run));
  // the phone was turned: some pictures need their other film
  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => films.forEach(run), 250); });
}

/* ---------- opening: the cakes take turns on the plate ---------- */
{
  const hero = $('.hero'), dish = $('.dish'), now = $('.now'), stop = $('.stop');
  const kinds = $$('.case li[data-k]').map(li => ({ k: li.dataset.k, name: $('h3', li).textContent }));
  let at = 0, busy = false, timer = 0;

  async function go(to, byHand) {
    if (busy) return;
    busy = true;
    now.setAttribute('aria-live', byHand ? 'polite' : 'off'); // read the name aloud only when somebody asked for the next cake
    clearTimeout(timer);
    at = (to + kinds.length) % kinds.length;
    const old = $('.cake', dish), next = old.cloneNode();
    next.src = `img/cake-${kinds[at].k}.webp`;
    next.removeAttribute('fetchpriority');
    await next.decode().catch(() => {});
    dish.append(next);
    now.textContent = kinds[at].name;
    if (!calm.matches) {
      // the old one steps back into the dark while the new one comes into the light
      const out = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 180, easing: 'ease-in', fill: 'forwards' });
      const come = next.animate([{ opacity: 0, transform: 'translateY(-5%)' }, { opacity: 1, transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.2, .7, .2, 1)' });
      await Promise.all([out.finished, come.finished]);
    }
    old.remove();
    busy = false;
    plan();
  }
  function plan() {
    clearTimeout(timer);
    if (!still) timer = setTimeout(() => (document.hidden || hero.getBoundingClientRect().bottom < 120 ? plan() : go(at + 1)), 3800);
  }
  stop.addEventListener('click', () => {
    still = !still;
    stop.setAttribute('aria-pressed', still);
    $('path', stop).setAttribute('d', still ? 'M9 5.5v13l10-6.5z' : 'M9 6v12M15 6v12');
    dispatchEvent(new Event('films'));
    if (still) clearTimeout(timer); else go(at + 1);
  });
  $$('[data-turn]').forEach(b => b.addEventListener('click', () => go(at + Number(b.dataset.turn), true)));
  if (still) stop.hidden = true; else addEventListener('load', plan);
}

/* ---------- application form ---------- */
{
  const form = $('#form'), done = $('#done'), alertBox = $('#form-error');
  const steps = $$('.step', form), dots = $$('.progress li', form);
  const back = $('[data-back]', form), next = $('[data-next]', form), send = $('[data-send]', form);
  let at = 0;

  form.classList.add('stepped');

  function show(i, focus = true) {
    at = i;
    steps.forEach((s, n) => { s.hidden = n !== i; });
    dots.forEach((d, n) => {
      d.className = n < i ? 'past' : n === i ? 'on' : '';
      if (n === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    send.hidden = i !== steps.length - 1;
    alertBox.hidden = true;
    if (focus) {
      $('legend', steps[i]).focus({ preventScroll: true });
      if (form.getBoundingClientRect().top < 70) form.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  }

  // One message per question, under the question, tied to its input
  function problem(field) {
    const input = $('input, select, textarea', field);
    if (!input || field.hidden) return '';
    if (input.type === 'radio') return $('input:checked', field) ? '' : field.dataset.msg;
    if (input.type === 'checkbox') return input.checked ? '' : field.dataset.msg;
    const value = input.value.trim();
    if (input.required && value.length < (input.type === 'text' ? 2 : 1) && !input.validity.badInput) return input.dataset.msg;
    if (input.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return input.dataset.bad;
    if (input.type === 'number' && !input.validity.valid) return input.dataset.bad;
    return '';
  }
  function check(field) {
    const msg = problem(field), inputs = $$('input, select, textarea', field);
    let note = $('.error', field);
    if (msg && !note) {
      note = document.createElement('p');
      note.className = 'error';
      note.id = `e-${inputs[0].name}`;
      field.append(note);
    }
    if (note) { note.textContent = msg; note.hidden = !msg; }
    inputs.forEach(i => {
      if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', note.id); }
      else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); }
    });
    return !msg;
  }
  function checkStep(i) {
    const wrong = $$('.field', steps[i]).filter(f => !check(f));
    if (wrong.length) $('input:checked, input, select, textarea', wrong[0]).focus();
    return !wrong.length;
  }

  form.addEventListener('input', e => {
    const field = e.target.closest('.field');
    if (field && $('.error:not([hidden])', field)) check(field);        // clear a message as soon as it is fixed
  });
  form.addEventListener('change', e => {
    if (e.target.name === 'location') $('#size-field').hidden = e.target.value !== 'have';
    const field = e.target.closest('.field');
    if (field && $('.error:not([hidden])', field)) check(field);
  });
  next.addEventListener('click', () => { if (checkStep(at)) show(at + 1); });
  back.addEventListener('click', () => show(at - 1));

  const answer = () => {
    const d = new FormData(form), t = k => (d.get(k) || '').trim();
    return {
      name: t('name'), email: t('email'), phone: t('phone') || null,
      city: t('city'), country: t('country'), format: t('format'), location: t('location'),
      size_m2: t('location') === 'have' && t('size_m2') ? Number(t('size_m2')) : null,
      capital: t('capital'), opening: t('opening'), experience: t('experience'),
      message: t('message') || null, consent: d.get('consent') === 'yes',
    };
  };
  const spoken = name => {
    const el = form.elements[name];
    if (el.tagName === 'SELECT') return el.selectedOptions[0].textContent;
    const label = $(`input[name="${name}"]:checked`, form)?.parentElement;
    return (label && ($('b', label) || $('span', label)).textContent) || '';
  };
  const summary = a => [
    ['Name', a.name], ['Email', a.email], ['Phone', a.phone], ['City', `${a.city}, ${a.country}`],
    ['Size', spoken('format')], ['Location', spoken('location') + (a.size_m2 ? `, ${a.size_m2} m²` : '')],
    ['Own money', spoken('capital')], ['Opening', spoken('opening')], ['Business before', spoken('experience')], ['Message', a.message],
  ].filter(([, v]) => v);

  function fail(text) {
    alertBox.replaceChildren(Object.assign(document.createElement('p'), { textContent: text }));
    const copy = Object.assign(document.createElement('button'), { type: 'button', className: 'link', textContent: 'Copy my answers' });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summary(answer()).map(([k, v]) => `${k}: ${v}`).join('\n'));
        copy.textContent = 'Copied';
      } catch { copy.textContent = 'Copying isn’t allowed in this browser'; }
    });
    alertBox.append(copy);
    alertBox.hidden = false;
  }

  function thank(a) {
    const h = Object.assign(document.createElement('h3'), { textContent: `Thank you, ${a.name.split(/\s+/)[0]}.` });
    const p = Object.assign(document.createElement('p'), {
      textContent: PREVIEW
        ? 'This is a preview, so nothing was sent. On the live site your application would have arrived now.'
        : `Your application for ${a.city} has arrived. We’ll write to ${a.email}.`,
    });
    const dl = document.createElement('dl');
    summary(a).forEach(([k, v]) => {
      const row = document.createElement('div');
      row.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }));
      dl.append(row);
    });
    done.replaceChildren(h, p, dl);
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (at < steps.length - 1) { if (checkStep(at)) show(at + 1); return; }   // Enter moves on, like Next
    for (let i = 0; i < steps.length; i++) {
      const wrong = $$('.field', steps[i]).some(f => problem(f));
      if (wrong) { if (i !== at) show(i, false); checkStep(i); return; }
    }
    const a = answer();
    if (PREVIEW) return thank(a);
    alertBox.hidden = true;
    send.disabled = back.disabled = true;
    send.textContent = 'Sending…';
    try {
      if ((form.elements.hp_note.value || '').trim()) throw new Error('trap');
      const res = await fetch(API.url, {
        method: 'POST',
        headers: { apikey: API.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(a),
        signal: AbortSignal.timeout?.(20000),
      });
      if (!res.ok) throw Object.assign(new Error('refused'), { info: await res.json().catch(() => ({})) });
      thank(a);
    } catch (err) {
      fail({
        'too many applications from this email': 'We already have several applications from this email today, so this one wasn’t stored. We’ll answer the first one.',
        'too many applications this hour': 'Too many applications are coming in right now, so this one wasn’t stored. Your answers are still here: please send again in an hour.',
      }[err.info?.message] || 'That didn’t go through. Your answers are still here: please check your connection and send again.');
    } finally {
      send.disabled = back.disabled = false;
      send.textContent = 'Send application';
    }
  });

  show(0, false);
}
