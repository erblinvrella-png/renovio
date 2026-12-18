/* Renovio – App mit Supabase-Login und -Datenbank */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://tvkkjmeppphyfmtjkvfi.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_4SY1p5FedOFiAImA6umixg_iBrzpkfK';
  var GEWERKE = ['Elektro', 'Sanitär', 'Heizung', 'Maler', 'Bodenarbeiten', 'Fliesen', 'Dach', 'Trockenbau', 'Schreiner', 'Garten', 'Umzug', 'Sonstiges'];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var dt = function (t) { return t ? new Date(t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : ''; };
  var day = function (t) { return t ? new Date(t).toLocaleDateString('de-DE', { dateStyle: 'medium' }) : ''; };
  var initials = function (s) { return esc(String(s || '?').split(/\s+/).map(function (p) { return p[0] || ''; }).join('').slice(0, 2).toUpperCase()); };
  var val = function (id) { var e = $(id); return e ? e.value.trim() : ''; };

  if (!window.supabase) {
    $('app').innerHTML = '<div class="msg err">Renovio konnte nicht geladen werden. Bitte prüfe deine Internetverbindung und lade die Seite neu.</div>';
    return;
  }
  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });

  var S = { user: null, role: null, kunde: null, betrieb: null, details: null, unread: 0, authMsg: null, recovery: false, filter: { gewerk: '', ort: '', tab: 'fuer', lt: 'prog' } };
  var channels = [];

  /* ---------- Hilfen ---------- */
  function toast(t) { var e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { e.hidden = true; }, 2800); }
  function sheet(html) { $('sheet').innerHTML = html ? '<div class="sheet" data-close><div class="sh" role="dialog" aria-modal="true">' + html + '</div></div>' : ''; var f = $('sheet').querySelector('input,textarea,select'); if (f) f.focus(); }
  function sheetHead(t) { return '<div class="sh-h"><h2>' + esc(t) + '</h2><button class="x" data-close aria-label="Schließen">×</button></div>'; }
  function loading() { $('app').innerHTML = '<div class="load"><span class="spin"></span>Lädt …</div>'; }
  function route() { var h = location.hash.slice(1); return /access_token|error=|type=/.test(h) ? '' : h; }
  function go(r) { if (location.hash.slice(1) === r) render(); else location.hash = r; }
  function busy(btn, on, label) { if (!btn) return; if (on) { btn.dataset.l = btn.textContent; btn.disabled = true; btn.textContent = label || 'Bitte warten …'; } else { btn.disabled = false; if (btn.dataset.l) btn.textContent = btn.dataset.l; } }
  function fail(e, fallback) {
    var m = (e && e.message) || '';
    var de = {
      'Invalid login credentials': 'E-Mail oder Passwort ist falsch.',
      'Email not confirmed': 'Bitte bestätige zuerst deine E-Mail-Adresse mit dem Code.',
      'User already registered': 'Zu dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.',
      'Password should be at least 6 characters': 'Das Passwort muss mindestens 8 Zeichen haben.',
      'Email rate limit exceeded': 'Es wurden gerade zu viele E-Mails verschickt. Bitte versuche es in einigen Minuten erneut.'
    };
    for (var k in de) if (m.indexOf(k) > -1) return de[k];
    if (/rate limit/i.test(m)) return de['Email rate limit exceeded'];
    if (/fetch|network/i.test(m)) return 'Keine Verbindung. Bitte prüfe dein Internet.';
    return fallback || 'Das hat nicht geklappt. Bitte versuche es erneut.';
  }
  function field(id, l, v, o) {
    o = o || {};
    var input = o.area ? '<textarea id="' + id + '" rows="' + (o.rows || 4) + '"' + (o.req ? ' required' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>' + esc(v) + '</textarea>'
      : o.opts ? '<select id="' + id + '"' + (o.req ? ' required' : '') + '>' + (o.ph ? '<option value="">' + esc(o.ph) + '</option>' : '') + o.opts.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>'
      : '<input id="' + id + '" type="' + (o.type || 'text') + '" value="' + esc(v) + '"' + (o.req ? ' required' : '') + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.min ? ' minlength="' + o.min + '"' : '') + '>';
    return '<div class="f"><label for="' + id + '">' + esc(l) + (o.req ? '' : ' <span class="mu">(optional)</span>') + '</label>' + input + (o.hint ? '<small>' + esc(o.hint) + '</small>' : '') + '</div>';
  }
  async function konto(body) {
    try {
      var r = await sb.functions.invoke('konto', { body: body });
      if (r.error) return { ok: false, fehler: fail(r.error, 'Verbindung zu Renovio fehlgeschlagen. Bitte versuche es erneut.') };
      return r.data || { ok: false, fehler: 'Keine Antwort erhalten.' };
    } catch (e) { return { ok: false, fehler: fail(e) }; }
  }
  var eur = function (v) { return Number(v).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: Number(v) % 1 ? 2 : 0 }); };
  var ICONS = { compass: '<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.2A8 8 0 1 1 21 12z"/>', brief: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', plus: '<path d="M12 5v14M5 12h14"/>', pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', send: '<path d="M5 12h14M13 6l6 6-6 6"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' };
  function ic(n, sz) { sz = sz || 22; return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>'; }
  var VERLAUF = ['#4a2a22,#151212', '#2a3a4a,#111418', '#3a3a24,#141410', '#24402f,#101512', '#3a2440,#141016', '#4a3a22,#161310'];
  function verlauf(t) { var h = 0; String(t || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return VERLAUF[h % VERLAUF.length]; }
  function stadt() { var x = S.kunde ? (S.kunde.adresse || '').split(',').pop().replace(/\d+/g, '').trim() : S.betrieb ? S.betrieb.standort : ''; return x || ''; }
  function gewerkName(j) { return j.gewerk === 'Sonstiges' && j.gewerk_text ? j.gewerk_text : (j.gewerk || 'Sonstiges'); }
  function preisPill(j) { return j.preis_vorschlag ? '<span class="pill price" title="Preisvorschlag des Kunden">' + esc(eur(j.preis_vorschlag)) + ' · ' + (j.preis_art === 'festpreis' ? 'Festpreis' : 'VB') + '</span>' : ''; }
  function statusPill(s) {
    var m = { offen: ['Offen', 'warn'], angenommen: ['Angenommen', 'ok'], abgelehnt: ['Abgelehnt', 'bad'], vergeben: ['Vergeben', 'ok'], erledigt: ['Erledigt', ''] }[s] || [s, ''];
    return '<span class="pill ' + m[1] + '">' + esc(m[0]) + '</span>';
  }

  /* ---------- Sitzung und Profil ---------- */
  async function loadProfile() {
    var uid = S.user.id;
    var r = await Promise.all([
      sb.from('kunden').select('*').eq('id', uid).maybeSingle(),
      sb.from('betriebe').select('*').eq('id', uid).maybeSingle(),
      sb.from('betrieb_details').select('*').eq('id', uid).maybeSingle()
    ]);
    S.kunde = r[0].data; S.betrieb = r[1].data; S.details = r[2].data;
    S.role = S.kunde ? 'kunde' : S.betrieb ? 'betrieb' : null;
    await loadUnread();
  }
  async function loadUnread() {
    if (!S.user) return;
    var r = await sb.from('benachrichtigungen').select('id', { count: 'exact', head: true }).eq('gelesen', false);
    S.unread = r.count || 0; top();
  }
  function listen() {
    channels.forEach(function (c) { sb.removeChannel(c); }); channels = [];
    if (!S.user) return;
    channels.push(sb.channel('n-' + S.user.id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'benachrichtigungen', filter: 'user_id=eq.' + S.user.id }, function (p) {
      S.unread++; top(); if (p.new && p.new.titel) toast(p.new.titel);
      if (p.new && p.new.art === 'freigabe') loadProfile().then(render);
    }).subscribe());
  }
  async function setSession(session) {
    var before = S.user && S.user.id;
    S.user = session ? session.user : null;
    if (!S.user) { S.role = S.kunde = S.betrieb = S.details = null; S.unread = 0; listen(); return; }
    if (before !== S.user.id) { await loadProfile(); listen(); }
  }

  /* ---------- Rahmen ---------- */
  var NAV = {
    kunde: [['auftraege', 'brief', 'Aufträge'], ['nachrichten', 'chat', 'Nachrichten'], ['profil', 'user', 'Profil']],
    betrieb: [['entdecken', 'compass', 'Entdecken'], ['anfragen', 'clock', 'Laufend'], ['nachrichten', 'chat', 'Nachrichten'], ['profil', 'user', 'Profil']]
  };
  function top() {
    var r = $('topr');
    if (!S.user || !S.role) { r.innerHTML = S.user ? '<button class="btn g sm" data-a="logout">Abmelden</button>' : ''; return; }
    var c = stadt();
    r.innerHTML = (c ? '<span class="loc">' + ic('pin', 22) + ' ' + esc(c) + '</span>' : '') +
      '<button class="bell" data-go="mitteilungen" aria-label="Mitteilungen' + (S.unread ? ', ' + S.unread + ' neu' : '') + '">' + ic('bell', 20) + (S.unread ? '<i>' + (S.unread > 99 ? '99+' : S.unread) + '</i>' : '') + '</button>' +
      (S.role === 'kunde' && !blocked() ? '<button class="plus" data-a="newjob" aria-label="Auftrag einstellen">' + ic('plus') + '</button>' : '');
  }
  function nav(cur) {
    var n = $('nav');
    if (!S.role || blocked()) { n.hidden = true; n.innerHTML = ''; return; }
    n.hidden = false;
    n.innerHTML = NAV[S.role].map(function (x) { var on = cur === x[0] || (x[0] === 'nachrichten' && cur === 'chat') || (x[0] === 'auftraege' && cur === 'auftrag'); return '<button class="' + (on ? 'on' : '') + '" data-go="' + x[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(x[1]) + x[2] + '</button>'; }).join('');
  }
  function blocked() { return (S.kunde && S.kunde.gesperrt) || (S.betrieb && S.betrieb.gesperrt); }

  async function render() {
    var r = route(), parts = r.split('/'), view = parts[0], arg = parts[1];
    if (S.recovery) { nav(); top(); return vReset(); }
    if (!S.user) { nav(); top(); return view === 'code' && S.pending ? vCode() : view === 'registrieren' ? vRegister() : view === 'passwort' ? vForgot() : view === 'anmelden' ? vLogin() : vStart(); }
    if (!S.user.email_confirmed_at) { await sb.auth.signOut(); S.authMsg = { t: 'Bitte melde dich an und bestätige deine E-Mail mit dem Code.' }; nav(); top(); return vLogin(); }
    top();
    if (!S.role) { nav(); return vOnboarding(); }
    if (blocked()) { nav(); $('app').innerHTML = '<div class="empty"><div class="ico">!</div><h2>Konto gesperrt</h2><p class="mu">Dein Konto wurde von Renovio gesperrt. Bitte wende dich an den Support.</p><button class="btn g" data-a="logout">Abmelden</button></div>'; return; }
    if (S.role === 'betrieb' && S.betrieb.status !== 'angenommen' && view !== 'profil' && view !== 'mitteilungen') { nav('profil'); return vBetriebUnvollstaendig(); }
    var def = S.role === 'kunde' ? 'auftraege' : 'entdecken';
    var V = S.role === 'kunde'
      ? { auftraege: vKundeAuftraege, auftrag: vKundeAuftrag, nachrichten: vChats, chat: vChat, mitteilungen: vMitteilungen, profil: vProfil }
      : { entdecken: vEntdecken, anfragen: vBetriebAnfragen, nachrichten: vChats, chat: vChat, mitteilungen: vMitteilungen, profil: vProfil };
    if (!V[view]) view = def;
    nav(view);
    try { await V[view](arg); } catch (e) { console.error(e); $('app').innerHTML = '<div class="msg err">' + esc(fail(e, 'Die Seite konnte nicht geladen werden.')) + '</div><button class="btn g" data-a="reload">Erneut versuchen</button>'; }
  }

  /* ---------- Anmelden / Registrieren ---------- */
  function authMsg() { var m = S.authMsg; S.authMsg = null; return m ? '<div class="msg ' + (m.ok ? 'ok' : 'err') + '">' + esc(m.t) + '</div>' : ''; }
  function vStart() {
    $('app').innerHTML = authMsg() + '<div class="eb">Willkommen bei Renovio</div><h1>Dein Projekt. Die richtigen Hände<span class="dotred">.</span></h1>' +
      '<div class="hero"><div class="eb">Lokales Handwerk. Direkter Kontakt.</div><h1>Gute Arbeit.<br>Ganz in deiner Nähe.</h1><p>Stell deinen Auftrag kostenlos ein und erhalte Anfragen von geprüften Betrieben aus deiner Region.</p></div>' +
      '<button class="btn w" data-go="anmelden">Anmelden</button><p class="mu" style="margin-top:22px">Neu hier? Jetzt registrieren:</p>' +
      '<div class="stack"><button class="btn w" data-a="startrolle" data-i="kunde">Ich suche Handwerker (Kunde)</button><button class="btn g w" data-a="startrolle" data-i="betrieb">Ich bin ein Betrieb</button></div>' +
      '<p class="mu">Kunden stellen Aufträge ein. Nur Betriebe sehen diese Aufträge und können Kunden anschreiben.</p>' +
      '<ul class="feats"><li>Echte E-Mail, bestätigt mit 4-stelligem Code</li><li>Betriebe mit Gewerbeschein-Nachweis</li><li>Chat erst, wenn du eine Anfrage annimmst</li></ul>';
  }
  function vLogin() {
    $('app').innerHTML = '<div class="auth"><div class="eb">Willkommen zurück</div><h1>Anmelden</h1>' + authMsg() +
      '<form id="fLogin" novalidate>' + field('le', 'E-Mail', '', { type: 'email', req: true, ac: 'email' }) + field('lp', 'Passwort', '', { type: 'password', req: true, ac: 'current-password' }) +
      '<button class="btn w" type="submit">Anmelden</button></form>' +
      '<p style="margin-top:14px" class="row"><button class="link" data-go="passwort">Passwort vergessen?</button><span class="mu sm">·</span><button class="link" data-go="registrieren">Neu hier? Registrieren</button></p></div>';
  }
  function vRegister() {
    $('app').innerHTML = '<div class="auth"><div class="eb">Konto erstellen</div><h1>Registrieren</h1>' + authMsg() +
      '<div class="seg" role="radiogroup" aria-label="Ich bin"><button type="button" role="radio" aria-checked="' + (S.regRolle !== 'betrieb') + '" class="' + (S.regRolle !== 'betrieb' ? 'on' : '') + '" data-a="rolle" data-i="kunde">Ich suche Handwerker</button><button type="button" role="radio" aria-checked="' + (S.regRolle === 'betrieb') + '" class="' + (S.regRolle === 'betrieb' ? 'on' : '') + '" data-a="rolle" data-i="betrieb">Ich bin ein Betrieb</button></div>' +
      '<form id="fReg" novalidate><input type="hidden" id="rr" value="' + (S.regRolle === 'betrieb' ? 'betrieb' : 'kunde') + '">' + field('re', 'E-Mail', '', { type: 'email', req: true, ac: 'email' }) + field('rp', 'Passwort', '', { type: 'password', req: true, ac: 'new-password', min: 8, hint: 'Mindestens 8 Zeichen.' }) +
      '<div class="f"><label class="chk"><input type="checkbox" id="ragb">Ich stimme zu, dass Renovio meine Angaben zur Vermittlung von Aufträgen speichert.</label></div>' +
      '<button class="btn w" type="submit">Konto erstellen</button></form>' +
      '<p class="mu sm" style="margin-top:12px">Wir schicken dir einen 4-stelligen Code an deine E-Mail. Erst mit diesem Code wird dein Konto geöffnet.</p><button class="link" data-go="anmelden">Schon registriert? Anmelden</button></div>';
  }
  function vForgot() {
    $('app').innerHTML = '<div class="auth"><h1>Passwort vergessen</h1>' + authMsg() + '<p class="mu">Gib deine E-Mail ein. Wir schicken dir einen Link, mit dem du ein neues Passwort setzen kannst.</p><form id="fForgot" novalidate>' + field('fe', 'E-Mail', '', { type: 'email', req: true, ac: 'email' }) + '<button class="btn w" type="submit">Link senden</button></form><button class="link" data-go="anmelden">Zurück zur Anmeldung</button></div>';
  }
  function vReset() {
    $('app').innerHTML = '<div class="auth"><h1>Neues Passwort</h1>' + authMsg() + '<form id="fReset" novalidate>' + field('np', 'Neues Passwort', '', { type: 'password', req: true, ac: 'new-password', min: 8, hint: 'Mindestens 8 Zeichen.' }) + '<button class="btn w" type="submit">Passwort speichern</button></form></div>';
  }
  function vCode() {
    var P = S.pending || {};
    $('app').innerHTML = '<div class="auth"><div class="steps"><i class="on"></i><i></i></div><div class="eb">E-Mail bestätigen</div><h1>Code eingeben</h1>' + authMsg() +
      '<p class="mu">Wir haben einen 4-stelligen Code an <b style="color:var(--tx)">' + esc(P.email) + '</b> geschickt. Gib ihn hier ein, um dein Konto zu öffnen. Schau auch im Spam-Ordner nach.</p>' +
      '<form id="fCode" novalidate><div class="otp" role="group" aria-label="4-stelliger Code">' + [0, 1, 2, 3].map(function (i) { return '<input class="otp-d" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="' + (i ? 'off' : 'one-time-code') + '" aria-label="Ziffer ' + (i + 1) + '" data-o="' + i + '">'; }).join('') + '</div>' +
      '<button class="btn w" type="submit">Bestätigen</button></form>' +
      '<div class="row" style="margin-top:14px;justify-content:space-between"><button class="link" data-a="codeneu" id="codeneu">Code erneut senden</button><button class="link" data-a="anderemail">Andere E-Mail</button></div>' +
      '<p class="mu sm" style="margin-top:14px">Der Code ist 10 Minuten gültig. Ohne Bestätigung wird das Konto nach 24 Stunden gelöscht.</p></div>';
    var f = document.querySelector('.otp-d'); if (f) f.focus();
    codeTimer(P.warten || 60);
  }
  function codeTimer(sek) {
    clearInterval(codeTimer.h);
    var b = $('codeneu'); if (!b) return;
    var end = Date.now() + sek * 1000;
    var tick = function () {
      var b2 = $('codeneu'); if (!b2) return clearInterval(codeTimer.h);
      var rest = Math.ceil((end - Date.now()) / 1000);
      if (rest > 0) { b2.disabled = true; b2.textContent = 'Neuer Code in ' + rest + ' s'; } else { b2.disabled = false; b2.textContent = 'Code erneut senden'; clearInterval(codeTimer.h); }
    };
    tick(); codeTimer.h = setInterval(tick, 1000);
  }
  async function zumCode(email, pw, senden) {
    S.pending = { email: email, pw: pw, warten: 60 };
    if (senden) {
      var r = await konto({ aktion: 'code_senden', email: email });
      if (!r.ok && !r.warten) { S.authMsg = { t: r.fehler }; }
      if (r.warten) S.pending.warten = r.warten;
    }
    location.hash = 'code'; vCode();
  }
  var redirectTo = function () { return location.origin + location.pathname; };

  /* ---------- Onboarding ---------- */
  function vOnboarding() {
    var rolle = (S.user.user_metadata && S.user.user_metadata.rolle) || S.pickRole;
    if (!rolle) {
      $('app').innerHTML = '<div class="auth"><h1>Wie nutzt du Renovio?</h1><div class="list"><button class="item" data-a="pickrole" data-i="kunde"><span class="av">K</span><span class="t"><b>Ich suche Handwerker</b><br><span class="mu sm">Aufträge einstellen und Betriebe finden</span></span></button><button class="item" data-a="pickrole" data-i="betrieb"><span class="av">B</span><span class="t"><b>Ich bin ein Betrieb</b><br><span class="mu sm">Aufträge finden und Kunden anschreiben</span></span></button></div></div>';
      return;
    }
    if (rolle === 'kunde') {
      $('app').innerHTML = '<div class="auth"><div class="steps"><i class="on"></i><i class="on"></i></div><div class="eb">Fast geschafft</div><h1>Deine Angaben</h1><p class="mu">Betriebe sehen nur deinen Namen und den Ort deines Auftrags. Deine Adresse teilst du erst, wenn du willst.</p>' +
        '<form id="fKunde" novalidate>' + field('kn', 'Vor- und Nachname', '', { req: true, ac: 'name' }) + field('kt', 'Handynummer', '', { type: 'tel', req: true, ac: 'tel' }) + field('ka', 'Adresse', '', { req: true, ac: 'street-address', ph: 'Straße Nr., PLZ Ort' }) +
        '<button class="btn w" type="submit">Konto fertigstellen</button></form><p style="margin-top:12px"><button class="link" data-a="logout">Abmelden</button></p></div>';
      return;
    }
    $('app').innerHTML = betriebForm(null, null, true);
  }
  function betriebForm(b, d, first) {
    b = b || {}; d = d || {};
    return '<div class="auth">' + (first ? '<div class="steps"><i class="on"></i><i class="on"></i></div>' : '') + '<div class="eb">Betrieb ' + (first ? 'registrieren' : 'vervollständigen') + '</div><h1>Angaben zum Betrieb</h1><p class="mu">Sobald alle Pflichtangaben und dein Gewerbeschein da sind, wird dein Betrieb automatisch freigeschaltet.</p>' +
      '<form id="fBetrieb" novalidate>' + field('bn', 'Firmenname', b.name, { req: true, ac: 'organization' }) + field('bs', 'Standort (Ort)', b.standort, { req: true, ac: 'address-level2' }) +
      '<div class="grid2">' + field('bi', 'Inhaber', d.inhaber, { req: true }) + field('bt', 'Telefon', d.telefon, { type: 'tel', req: true, ac: 'tel' }) + field('bk', 'Kontaktperson', d.kontaktperson) + field('ba', 'Wer nimmt Aufträge an?', d.annehmer) + field('bg', 'Größe des Betriebs', d.groesse, { opts: ['1 Person', '2–5 Mitarbeiter', '6–20 Mitarbeiter', 'über 20 Mitarbeiter'], ph: 'Bitte wählen' }) + field('bw', 'Gewerbeschein-Nr.', d.gewerbeschein_nr, { req: true }) + '</div>' +
      field('bb', 'Kurzbeschreibung', b.bio, { area: true, rows: 3, ph: 'Was macht dein Betrieb besonders?' }) +
      '<div class="f"><label for="bf">Foto oder PDF vom Gewerbeschein' + (d.gewerbeschein_pfad ? ' <span class="pill ok">hochgeladen</span>' : '') + '</label><input id="bf" type="file" accept="image/*,application/pdf"><small>Max. 10 MB. Nur Renovio kann das Dokument sehen.</small></div>' +
      '<button class="btn w" type="submit">' + (first ? 'Betrieb registrieren' : 'Speichern') + '</button></form>' + (first ? '<p style="margin-top:12px"><button class="link" data-a="logout">Abmelden</button></p>' : '') + '</div>';
  }
  function vBetriebUnvollstaendig() {
    $('app').innerHTML = '<div class="card hi"><h2>Noch nicht freigeschaltet</h2><p class="mu" style="margin:0">Es fehlen noch Angaben oder der Gewerbeschein. Ergänze sie hier, dann wirst du sofort freigeschaltet.</p></div>' + betriebForm(S.betrieb, S.details, false);
  }
  async function saveBetrieb(form) {
    var btn = form.querySelector('button[type=submit]');
    var b = { name: val('bn'), standort: val('bs'), bio: val('bb') || null };
    var d = { inhaber: val('bi'), telefon: val('bt'), kontaktperson: val('bk') || null, annehmer: val('ba') || null, groesse: val('bg') || null, gewerbeschein_nr: val('bw'), email: S.user.email };
    var file = $('bf').files[0];
    if (!b.name || !b.standort || !d.inhaber || !d.telefon || !d.gewerbeschein_nr) return toast('Bitte alle Pflichtfelder ausfüllen');
    if (!file && !(S.details && S.details.gewerbeschein_pfad)) return toast('Bitte lade deinen Gewerbeschein hoch');
    if (file && file.size > 10 * 1024 * 1024) return toast('Die Datei ist größer als 10 MB');
    busy(btn, true, 'Wird gespeichert …');
    try {
      var uid = S.user.id, e;
      if (!S.betrieb) { e = (await sb.from('betriebe').insert(Object.assign({ id: uid }, b))).error; }
      else { e = (await sb.from('betriebe').update(b).eq('id', uid)).error; }
      if (e) throw e;
      if (file) {
        var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
        var path = uid + '/gewerbeschein-' + Date.now() + '.' + ext;
        e = (await sb.storage.from('gewerbescheine').upload(path, file, { contentType: file.type || undefined, upsert: false })).error;
        if (e) throw e;
        d.gewerbeschein_pfad = path;
      }
      e = S.details ? (await sb.from('betrieb_details').update(d).eq('id', uid)).error : (await sb.from('betrieb_details').insert(Object.assign({ id: uid }, d))).error;
      if (e) throw e;
      await loadProfile();
      if (S.betrieb && S.betrieb.status === 'angenommen') { toast('Dein Betrieb ist freigeschaltet'); go('entdecken'); }
      else { toast('Gespeichert'); render(); }
    } catch (err) { console.error(err); toast(fail(err, 'Speichern fehlgeschlagen')); busy(btn, false); }
  }

  /* ---------- Kunde ---------- */
  async function vKundeAuftraege() {
    loading();
    var r = await sb.from('auftraege').select('*, anfragen(id,status)').eq('kunde_id', S.user.id).order('erstellt', { ascending: false });
    if (r.error) throw r.error;
    var l = r.data || [];
    var bilder = await bilderLaden(l.map(function (j) { return j.id; }));
    $('app').innerHTML = '<div class="eb">Deine Projekte. Dein Überblick.</div><h1>Alles in deiner Hand<span class="dotred">.</span></h1><p class="mu">Verwalte deine Aufträge. Betriebe melden sich bei dir.</p><button class="btn" data-a="newjob">' + ic('plus', 20) + ' Auftrag einstellen</button>' +
      '<div class="tabs"><button class="on">Meine Aufträge <span class="n">' + l.length + '</span></button></div>' +
      (l.length ? l.map(function (j) {
        var n = (j.anfragen || []).filter(function (a) { return a.status === 'offen'; }).length;
        return jobKarte(j, bilder[j.id], '<div class="meta">' + statusPill(j.status) + preisPill(j) + '<span>' + ic('clock', 18) + ' ' + day(j.erstellt) + '</span>' + (n ? '<span class="pill rd">' + n + ' neue Anfrage' + (n > 1 ? 'n' : '') + '</span>' : '') + '</div>' +
          '<p class="mu" style="margin:0 0 14px">' + esc(j.ort) + '</p><button class="btn g" data-go="auftrag/' + j.id + '">Anfragen ansehen ' + ic('send', 18) + '</button>');
      }).join('')
        : '<div class="empty"><div class="ico">' + ic('brief', 36) + '</div><h2>Was steht bei dir an?</h2><p class="mu">Leuchten anbringen, Laminat verlegen oder Wände streichen: Stell dein erstes Projekt ein.</p><button class="btn" data-a="newjob">Auftrag einstellen</button></div>');
  }
  function newJob() {
    S.jobFiles = [];
    sheet(sheetHead('Auftrag einstellen') + '<form id="fJob" novalidate>' + field('jt', 'Titel', '', { req: true, ph: 'z. B. Laminat im Wohnzimmer verlegen' }) +
      '<div class="grid2">' + field('jg', 'Welcher Handwerker?', '', { opts: GEWERKE, req: true, ph: 'Bitte wählen' }) + field('jo', 'Ort', (S.kunde && (S.kunde.adresse || '').split(',').pop().replace(/\d+/g, '').trim()) || '', { req: true, ph: 'z. B. Stuttgart' }) + '</div>' +
      '<div id="jgxw" hidden>' + field('jgx', 'Was für einen Handwerker oder welche Arbeit brauchst du?', '', { req: true, ph: 'z. B. Fenster abdichten, Möbel montieren, Zaun bauen' }) + '</div>' +
      field('jd', 'Beschreibung', '', { area: true, req: true, ph: 'Was genau soll gemacht werden? Größe, Material, Zeitraum …' }) +
      '<div class="f"><label for="jp">Dein Preisvorschlag <span class="mu">(optional)</span></label><div class="price-in"><input id="jp" inputmode="decimal" placeholder="z. B. 450" autocomplete="off"><span aria-hidden="true">€</span></div>' +
      '<div class="seg sm" role="radiogroup" aria-label="Art des Preises" style="margin-top:8px"><button type="button" role="radio" aria-checked="true" class="on" data-a="preisart" data-i="verhandelbar">Verhandelbar</button><button type="button" role="radio" aria-checked="false" data-a="preisart" data-i="festpreis">Festpreis</button></div><input type="hidden" id="jpa" value="verhandelbar">' +
      '<small>Betriebe sehen deinen Vorschlag und können darauf antworten.</small></div>' +
      '<div class="f"><label>Bilder <span class="mu">(optional, bis zu 8)</span></label><div class="pics" id="jpics"></div>' +
      '<label class="btn g sm pickbtn" for="jbf">+ Bilder hinzufügen</label><input id="jbf" type="file" accept="image/*" multiple hidden><small>Fotos helfen Betrieben, den Aufwand einzuschätzen.</small></div>' +
      field('ja', 'Adresse des Auftrags', (S.kunde && S.kunde.adresse) || '', { hint: 'Bleibt privat. Du kannst sie im Chat für den Betrieb freigeben, dem du zusagst.' }) +
      '<button class="btn w" type="submit">Auftrag veröffentlichen</button></form>');
  }
  function bildVerkleinern(file) {
    return new Promise(function (res) {
      if (!/^image\//.test(file.type || '')) return res(null);
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var m = 1600, s = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { res(b); }, 'image/jpeg', 0.82);
      };
      img.onerror = function () { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  function picsRender() {
    var box = $('jpics'); if (!box) return;
    box.innerHTML = S.jobFiles.map(function (f, i) { return '<div class="pic"><img src="' + f.url + '" alt="Bild ' + (i + 1) + '"><button type="button" class="pic-x" data-a="picdel" data-i="' + i + '" aria-label="Bild ' + (i + 1) + ' entfernen">×</button></div>'; }).join('');
  }
  async function bilderHochladen(jobId, blobs, onStep) {
    var uid = S.user.id, ok = 0;
    for (var i = 0; i < blobs.length; i++) {
      if (onStep) onStep(i + 1, blobs.length);
      var path = uid + '/' + jobId + '/' + Date.now() + '-' + i + '.jpg';
      var up = await sb.storage.from('auftrag-bilder').upload(path, blobs[i], { contentType: 'image/jpeg', upsert: false });
      if (up.error) { console.error(up.error); continue; }
      var ins = await sb.from('auftrag_bilder').insert({ auftrag_id: jobId, pfad: path });
      if (ins.error) { console.error(ins.error); await sb.storage.from('auftrag-bilder').remove([path]); toast(fail(ins.error, 'Bild konnte nicht gespeichert werden')); continue; }
      ok++;
    }
    return ok;
  }
  async function bilderLaden(ids) {
    var out = {};
    if (!ids.length) return out;
    var r = await sb.from('auftrag_bilder').select('id,auftrag_id,pfad,erstellt').in('auftrag_id', ids).order('erstellt');
    var l = r.data || [];
    if (!l.length) return out;
    var s = await sb.storage.from('auftrag-bilder').createSignedUrls(l.map(function (b) { return b.pfad; }), 3600);
    var urls = {}; (s.data || []).forEach(function (x) { if (x.signedUrl) urls[x.path] = x.signedUrl; });
    l.forEach(function (b) { if (!urls[b.pfad]) return; (out[b.auftrag_id] = out[b.auftrag_id] || []).push({ id: b.id, pfad: b.pfad, url: urls[b.pfad] }); });
    return out;
  }
  function jobKarte(j, bilder, body) {
    var b = bilder && bilder[0];
    return '<article class="card job"><div class="ph" style="background:' + (b ? 'linear-gradient(180deg,rgba(0,0,0,.05) 30%,rgba(0,0,0,.8)),url(\'' + esc(b.url) + '\') center/cover' : 'linear-gradient(160deg,' + verlauf(j.titel) + ')') + '"' + (b ? ' data-a="bild" data-i="' + esc(b.url) + '" role="button" tabindex="0" aria-label="Bild groß ansehen"' : '') + '><span class="tag">' + ic('bolt', 18) + esc(gewerkName(j)) + '</span>' + (bilder && bilder.length > 1 ? '<span class="cnt">' + bilder.length + ' Bilder</span>' : '') + '<span class="pt">' + esc(j.titel) + '</span></div><div class="cb">' + body + '</div></article>';
  }
  function galerie(list, opts) {
    opts = opts || {};
    if (!list || !list.length) return '';
    var max = opts.max || list.length, more = list.length - max;
    return '<div class="gal' + (opts.klein ? ' sm' : '') + '">' + list.slice(0, max).map(function (b, i) {
      return '<div class="gi"><button type="button" class="gb" data-a="bild" data-i="' + esc(b.url) + '" aria-label="Bild ' + (i + 1) + ' groß ansehen"><img src="' + esc(b.url) + '" alt="" loading="lazy"></button>' +
        (i === max - 1 && more > 0 ? '<span class="more">+' + more + '</span>' : '') +
        (opts.loeschen ? '<button type="button" class="pic-x" data-a="bilddel" data-i="' + esc(b.id) + '" data-p="' + esc(b.pfad) + '" aria-label="Bild löschen">×</button>' : '') + '</div>';
    }).join('') + '</div>';
  }
  async function saveJob(form) {
    var btn = form.querySelector('button[type=submit]');
    var j = { titel: val('jt'), gewerk: val('jg'), ort: val('jo'), beschreibung: val('jd'), preis_art: val('jpa') || 'verhandelbar' };
    if (!j.titel || !j.gewerk || !j.ort || !j.beschreibung) return toast('Bitte alle Pflichtfelder ausfüllen');
    if (j.gewerk === 'Sonstiges') {
      j.gewerk_text = val('jgx').slice(0, 80);
      if (j.gewerk_text.length < 3) return toast('Bitte beschreibe, was für einen Handwerker du brauchst');
    }
    var pr = val('jp').replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    if (pr) {
      var n = Number(pr);
      if (!isFinite(n) || n <= 0 || n >= 1000000) return toast('Bitte gib einen gültigen Preis in Euro ein');
      j.preis_vorschlag = Math.round(n * 100) / 100;
    }
    busy(btn, true, 'Wird veröffentlicht …');
    var r = await sb.from('auftraege').insert(j).select('id').single();
    if (r.error) { busy(btn, false); return toast(fail(r.error, 'Auftrag konnte nicht gespeichert werden')); }
    if (val('ja')) await sb.from('auftrag_adressen').insert({ auftrag_id: r.data.id, adresse: val('ja') });
    var files = S.jobFiles || [];
    if (files.length) {
      var ok = await bilderHochladen(r.data.id, files.map(function (f) { return f.blob; }), function (i, n) { btn.textContent = 'Bild ' + i + ' von ' + n + ' wird hochgeladen …'; });
      if (ok < files.length) toast((files.length - ok) + ' Bild(er) konnten nicht hochgeladen werden');
    }
    files.forEach(function (f) { URL.revokeObjectURL(f.url); }); S.jobFiles = [];
    sheet(''); toast('Auftrag veröffentlicht'); go('auftrag/' + r.data.id);
  }
  async function vKundeAuftrag(id) {
    loading();
    var r = await Promise.all([
      sb.from('auftraege').select('*').eq('id', id).maybeSingle(),
      sb.from('anfragen').select('*, betriebe(id,name,standort,bio,tarif)').eq('auftrag_id', id).order('erstellt', { ascending: false }),
      sb.from('auftrag_adressen').select('*').eq('auftrag_id', id).maybeSingle(),
      bilderLaden([id])
    ]);
    var j = r[0].data, an = r[1].data || [], ad = r[2].data, bilder = r[3][id] || [];
    if (!j) { $('app').innerHTML = '<div class="msg err">Auftrag nicht gefunden.</div><button class="btn g" data-go="auftraege">Zurück</button>'; return; }
    var zu = an.filter(function (a) { return a.status === 'angenommen'; })[0];
    $('app').innerHTML = '<button class="link" data-go="auftraege">← Meine Aufträge</button><h1>' + esc(j.titel) + '</h1><div class="meta">' + statusPill(j.status) + '<span>' + esc(gewerkName(j)) + ' · ' + esc(j.ort) + '</span>' + preisPill(j) + '<span>eingestellt ' + day(j.erstellt) + '</span></div>' +
      '<div class="card"><p style="white-space:pre-wrap;margin:0">' + esc(j.beschreibung || '') + '</p>' +
      (bilder.length ? galerie(bilder, { loeschen: j.status === 'offen' }) : '') +
      (j.status === 'offen' && bilder.length < 8 ? '<label class="btn g sm pickbtn" for="addimg" style="margin-top:12px">+ Bilder hinzufügen</label><input id="addimg" type="file" accept="image/*" multiple hidden data-i="' + esc(j.id) + '" data-n="' + bilder.length + '">' : '') + (ad ? '<hr><p class="sm" style="margin:0"><span class="mu">Adresse:</span> ' + esc(ad.adresse) + ' · ' + (ad.freigegeben ? '<span class="pill ok">für den Betrieb freigegeben</span>' : '<span class="pill">privat</span>') + '</p>' : '') + '</div>' +
      (zu ? '<div class="card hi"><h3>Vergeben an ' + esc(zu.betriebe ? zu.betriebe.name : 'Betrieb') + '</h3><div class="row" style="margin-top:10px"><button class="btn sm" data-go="chat/' + zu.id + '">Zum Chat</button>' + (ad && !ad.freigegeben ? '<button class="btn g sm" data-a="shareaddr" data-i="' + j.id + '">Adresse freigeben</button>' : '') + '<button class="btn g sm" data-a="rate" data-i="' + zu.id + '">Betrieb bewerten</button></div></div>' : '') +
      '<h2 style="margin-top:22px">Anfragen von Betrieben <span class="mu">(' + an.length + ')</span></h2>' +
      (an.length ? '<div class="list">' + an.map(function (a) {
        var b = a.betriebe || {};
        return '<div class="card" style="margin:0"><div class="row" style="justify-content:space-between"><div class="row"><span class="av">' + initials(b.name) + '</span><div><b>' + esc(b.name || 'Betrieb') + '</b><br><span class="mu sm">' + esc(b.standort || '') + ' · ' + dt(a.erstellt) + '</span></div></div>' + statusPill(a.status) + '</div>' +
          (a.text ? '<p style="white-space:pre-wrap;margin:12px 0 0">' + esc(a.text) + '</p>' : '') + (b.bio ? '<p class="mu sm" style="margin:8px 0 0">' + esc(b.bio) + '</p>' : '') +
          (a.status === 'offen' && j.status === 'offen' ? '<div class="row" style="margin-top:12px"><button class="btn sm" data-a="accept" data-i="' + a.id + '">Annehmen</button><button class="btn g sm" data-a="decline" data-i="' + a.id + '">Ablehnen</button></div>' : '') +
          (a.status === 'angenommen' ? '<div class="row" style="margin-top:12px"><button class="btn sm" data-go="chat/' + a.id + '">Chat öffnen</button></div>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="empty"><p class="mu" style="margin:0">Noch keine Anfragen. Betriebe aus deiner Region werden benachrichtigt, sobald sie deinen Auftrag sehen.</p></div>') +
      (j.status === 'offen' ? '<p style="margin-top:22px"><button class="link" data-a="deljob" data-i="' + j.id + '">Auftrag löschen</button></p>' : '');
  }

  /* ---------- Betrieb ---------- */
  async function vEntdecken() {
    loading();
    var f = S.filter;
    var q = sb.from('auftraege').select('id,titel,gewerk,gewerk_text,preis_vorschlag,preis_art,ort,beschreibung,erstellt,status').eq('status', 'offen').order('erstellt', { ascending: false }).limit(100);
    if (f.gewerk) q = q.eq('gewerk', f.gewerk);
    if (f.ort) q = q.ilike('ort', '%' + f.ort.replace(/[%_,()]/g, '') + '%');
    var r = await Promise.all([q, sb.from('anfragen').select('auftrag_id,status').eq('betrieb_id', S.user.id)]);
    if (r[0].error) throw r[0].error;
    var mine = {}; (r[1].data || []).forEach(function (a) { mine[a.auftrag_id] = a.status; });
    var l = r[0].data || [];
    var bilder = await bilderLaden(l.map(function (j) { return j.id; }));
    var nah = f.tab === 'nah', meinOrt = (S.betrieb && S.betrieb.standort || '').toLowerCase();
    if (nah && meinOrt) l = l.filter(function (j) { return (j.ort || '').toLowerCase().indexOf(meinOrt) > -1 || meinOrt.indexOf((j.ort || '').toLowerCase()) > -1; });
    $('app').innerHTML = '<div class="eb">Dein Handwerk. Deine Chancen.</div><h1>Gute Arbeit beginnt hier<span class="dotred">.</span></h1>' +
      '<div class="hero"><div class="eb">Lokales Handwerk. Direkter Kontakt.</div><h1>Gute Arbeit.<br>Ganz in deiner Nähe.</h1><p>Finde den nächsten Auftrag für deinen Betrieb.</p><button class="btn" data-a="zurliste">Aufträge finden ' + ic('send', 18) + '</button></div>' +
      '<div class="tabs" id="liste"><button class="' + (!nah ? 'on' : '') + '" data-a="ftab" data-i="fuer">Für dich</button><button class="' + (nah ? 'on' : '') + '" data-a="ftab" data-i="nah">In der Nähe</button></div>' +
      '<form id="fOrt" class="srch"><span>' + ic('search', 20) + '</span><input id="fo" placeholder="Ort suchen, z. B. Stuttgart" value="' + esc(f.ort) + '" aria-label="Nach Ort filtern"><button class="btn g sm" type="submit">Suchen</button></form>' +
      '<div class="chips" role="toolbar" aria-label="Gewerk filtern">' + [''].concat(GEWERKE).map(function (g) { return '<button class="chip' + (f.gewerk === g ? ' on' : '') + '" data-a="fgew" data-i="' + esc(g) + '">' + esc(g || 'Alle Gewerke') + '</button>'; }).join('') + '</div>' +
      '<p style="margin:0 0 14px"><b>' + l.length + '</b> passende Aufträge' + (nah && meinOrt ? ' in ' + esc(S.betrieb.standort) : '') + '</p>' +
      (l.length ? l.map(function (j) {
        var st = mine[j.id], bl = bilder[j.id] || [];
        return jobKarte(j, bl, '<div class="meta">' + (preisPill(j) || '<span class="pill">Preis offen</span>') + '<span>' + ic('clock', 18) + ' ' + day(j.erstellt) + '</span></div>' +
          '<p class="mu" style="margin:0 0 6px">' + ic('pin', 16) + ' ' + esc(j.ort) + '</p><p class="desc">' + esc((j.beschreibung || '').slice(0, 220)) + ((j.beschreibung || '').length > 220 ? ' …' : '') + '</p>' +
          (bl.length > 1 ? galerie(bl.slice(1), { max: 4, klein: true }) : '') +
          (st ? '<span class="pill ' + (st === 'angenommen' ? 'ok' : st === 'abgelehnt' ? 'bad' : 'warn') + '">Anfrage ' + (st === 'offen' ? 'gesendet' : st) + '</span>' : '<div class="row"><button class="btn" data-a="ask" data-i="' + j.id + '" data-t="' + esc(j.titel) + '" data-p="' + esc(j.preis_vorschlag ? eur(j.preis_vorschlag) + (j.preis_art === 'festpreis' ? ' (Festpreis)' : ' (verhandelbar)') : '') + '">Anfrage senden</button></div>'));
      }).join('') : '<div class="empty"><div class="ico">' + ic('compass', 36) + '</div><h2>Keine Treffer</h2><p class="mu" style="margin:0">Ändere die Filter oder schau später wieder vorbei.</p></div>');
  }
  function askJob(id, t, preis) {
    sheet(sheetHead('Anfrage senden') + '<p class="mu">Für „' + esc(t) + '“.' + (preis ? ' Preisvorschlag des Kunden: <b style="color:var(--tx)">' + esc(preis) + '</b>.' : '') + ' Der Kunde sieht deinen Betrieb und deine Nachricht. Chatten könnt ihr, sobald er annimmt.</p><form id="fAsk" data-i="' + esc(id) + '" novalidate>' +
      field('at', 'Deine Nachricht', 'Guten Tag, wir übernehmen den Auftrag gern. ', { area: true, req: true, rows: 5, hint: 'Nenne gern einen Preisrahmen und wann du Zeit hast.' }) + '<button class="btn w" type="submit">Anfrage senden</button></form>');
  }
  async function saveAsk(form) {
    var btn = form.querySelector('button[type=submit]'), t = val('at');
    if (t.length < 10) return toast('Bitte schreib eine kurze Nachricht');
    busy(btn, true, 'Wird gesendet …');
    var e = (await sb.from('anfragen').insert({ auftrag_id: form.dataset.i, text: t })).error;
    if (e) { busy(btn, false); return toast(fail(e, 'Anfrage konnte nicht gesendet werden')); }
    sheet(''); toast('Anfrage gesendet'); render();
  }
  async function vBetriebAnfragen() {
    loading();
    var r = await sb.from('anfragen').select('*, auftraege(id,titel,ort,gewerk,gewerk_text,preis_vorschlag,preis_art,status)').eq('betrieb_id', S.user.id).order('erstellt', { ascending: false });
    if (r.error) throw r.error;
    var l = r.data || [];
    var prog = l.filter(function (a) { return a.status === 'angenommen'; }), rest = l.filter(function (a) { return a.status !== 'angenommen'; });
    var lt = S.filter.lt === 'sent' ? 'sent' : 'prog', show = lt === 'prog' ? prog : rest;
    $('app').innerHTML = '<div class="eb">Deine Arbeit. Dein Überblick.</div><h1>Was läuft, bleibt im Blick<span class="dotred">.</span></h1><p class="mu">Verfolge beauftragte Arbeiten und deine gesendeten Anfragen.</p>' +
      '<div class="tabs"><button class="' + (lt === 'prog' ? 'on' : '') + '" data-a="ltab" data-i="prog">In Bearbeitung <span class="n">' + prog.length + '</span></button><button class="' + (lt === 'sent' ? 'on' : '') + '" data-a="ltab" data-i="sent">Angefragt <span class="n">' + rest.length + '</span></button></div>' +
      (show.length ? '<div class="list">' + show.map(function (a) {
        var j = a.auftraege;
        return '<div class="card" style="margin:0"><div class="row" style="justify-content:space-between"><b>' + esc(j ? j.titel : 'Auftrag nicht mehr verfügbar') + '</b>' + statusPill(a.status) + '</div><div class="meta">' + (j ? '<span>' + esc(gewerkName(j)) + ' · ' + esc(j.ort) + '</span>' + preisPill(j) : '') + '<span>gesendet ' + dt(a.erstellt) + '</span></div>' +
          (a.status === 'angenommen' ? '<button class="btn sm" data-go="chat/' + a.id + '">Zum Chat</button>' : a.status === 'offen' ? '<p class="mu sm" style="margin:0">Wartet auf Antwort des Kunden.</p>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="empty"><div class="ico">' + ic('brief', 36) + '</div><h2>' + (lt === 'prog' ? 'Hier läuft bald dein nächstes Projekt.' : 'Noch keine Anfragen') + '</h2><p class="mu">' + (lt === 'prog' ? 'Sobald ein Kunde deine Anfrage annimmt, erscheint der Auftrag automatisch hier.' : 'Finde passende Aufträge und schreib Kunden an.') + '</p><button class="btn" data-go="entdecken">Aufträge finden ' + ic('send', 18) + '</button></div>');
  }

  /* ---------- Nachrichten ---------- */
  async function chatList() {
    var q = S.role === 'kunde'
      ? sb.from('anfragen').select('id, erstellt, auftraege!inner(id,titel,kunde_id), betriebe(name)').eq('status', 'angenommen').eq('auftraege.kunde_id', S.user.id)
      : sb.from('anfragen').select('id, erstellt, auftraege(id,titel)').eq('status', 'angenommen').eq('betrieb_id', S.user.id);
    var r = await q.order('erstellt', { ascending: false });
    if (r.error) throw r.error;
    return (r.data || []).map(function (a) { return { id: a.id, titel: a.auftraege ? a.auftraege.titel : 'Auftrag', name: S.role === 'kunde' ? (a.betriebe ? a.betriebe.name : 'Betrieb') : 'Kunde', auftrag: a.auftraege && a.auftraege.id }; });
  }
  async function vChats() {
    loading();
    var l = await chatList();
    $('app').innerHTML = '<div class="eb">Kurzer Draht</div><h1>Kurzer Draht. Klare Absprachen<span class="dotred">.</span></h1><p class="mu">Besprich Projekte, kläre Details und halte Absprachen an einem Ort fest.</p>' +
      '<div class="box"><div class="box-h"><h2>Nachrichten</h2><span class="n">' + l.length + '</span></div>' +
      (l.length ? l.map(function (c) { return '<button class="lrow" data-go="chat/' + c.id + '"><span class="av">' + initials(c.name) + '</span><span class="t"><b>' + esc(c.name) + '</b><br><span class="mu">' + esc(c.titel) + '</span></span>' + ic('send', 18) + '</button>'; }).join('') : '<p class="mu" style="padding:18px;margin:0">Noch keine Gespräche.</p>') +
      '<p class="mu sm box-f">' + (S.role === 'kunde' ? 'Anfragen von Betrieben erscheinen bei deinen Aufträgen. Erst wenn du annimmst, könnt ihr chatten.' : 'Betriebe senden Anfragen. Chatten ist erst möglich, wenn der Kunde annimmt.') + '</p></div>';
  }
  var chatSub = null;
  async function vChat(id) {
    loading();
    var l = await chatList(), c = l.filter(function (x) { return x.id === id; })[0];
    if (!c) { $('app').innerHTML = '<div class="msg err">Dieses Gespräch gibt es nicht oder es ist noch nicht freigegeben.</div><button class="btn g" data-go="nachrichten">Zurück</button>'; return; }
    var r = await Promise.all([sb.from('nachrichten').select('*').eq('anfrage_id', id).order('erstellt', { ascending: true }).limit(500), c.auftrag ? sb.from('auftrag_adressen').select('adresse,freigegeben').eq('auftrag_id', c.auftrag).maybeSingle() : { data: null }]);
    var msgs = r[0].data || [], ad = r[1].data;
    var bubble = function (m) { return '<div class="bub' + (m.von === S.user.id ? ' me' : '') + '">' + esc(m.text) + '<small>' + dt(m.erstellt) + '</small></div>'; };
    $('app').innerHTML = '<button class="link" data-go="nachrichten">← Nachrichten</button><h2 style="margin-top:6px">' + esc(c.name) + '</h2><p class="mu sm">' + esc(c.titel) + (ad && (ad.freigegeben || S.role === 'kunde') ? ' · 📍 ' + esc(ad.adresse) + (S.role === 'kunde' && !ad.freigegeben ? ' (privat)' : '') : '') + '</p>' +
      '<div class="chat" id="chat">' + (msgs.length ? msgs.map(bubble).join('') : '<p class="mu" id="chatempty">Schreibt euch hier, um Termin und Details zu klären.</p>') + '</div>' +
      '<div class="composer"><form id="fMsg" data-i="' + esc(id) + '"><input id="mt" placeholder="Nachricht schreiben …" autocomplete="off" aria-label="Nachricht" maxlength="4000"><button class="btn" type="submit" aria-label="Senden">Senden</button></form></div>';
    var box = $('chat'); window.scrollTo(0, document.body.scrollHeight);
    if (chatSub) sb.removeChannel(chatSub);
    chatSub = sb.channel('chat-' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nachrichten', filter: 'anfrage_id=eq.' + id }, function (p) {
      if (!$('chat') || route() !== 'chat/' + id || document.querySelector('[data-mid="' + p.new.id + '"]')) return;
      var e = $('chatempty'); if (e) e.remove();
      box.insertAdjacentHTML('beforeend', bubble(p.new).replace('<div ', '<div data-mid="' + esc(p.new.id) + '" '));
      window.scrollTo(0, document.body.scrollHeight);
    }).subscribe();
  }
  async function sendMsg(form) {
    var t = val('mt'); if (!t) return;
    var btn = form.querySelector('button'); busy(btn, true, '…');
    var r = await sb.from('nachrichten').insert({ anfrage_id: form.dataset.i, text: t }).select('*').single();
    busy(btn, false);
    if (r.error) return toast(fail(r.error, 'Nachricht konnte nicht gesendet werden'));
    $('mt').value = '';
    if (!document.querySelector('[data-mid="' + r.data.id + '"]')) {
      var e = $('chatempty'); if (e) e.remove();
      $('chat').insertAdjacentHTML('beforeend', '<div data-mid="' + esc(r.data.id) + '" class="bub me">' + esc(r.data.text) + '<small>' + dt(r.data.erstellt) + '</small></div>');
      window.scrollTo(0, document.body.scrollHeight);
    }
    $('mt').focus();
  }

  /* ---------- Mitteilungen ---------- */
  async function vMitteilungen() {
    loading();
    var r = await sb.from('benachrichtigungen').select('*').order('erstellt', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    var l = r.data || [];
    $('app').innerHTML = '<div class="row" style="justify-content:space-between"><h1>Mitteilungen</h1>' + (l.some(function (n) { return !n.gelesen; }) ? '<button class="btn g sm" data-a="readall">Alle gelesen</button>' : '') + '</div>' +
      (l.length ? '<div class="list">' + l.map(function (n) {
        var target = n.anfrage_id ? (n.art === 'nachricht' || n.art === 'zusage' ? 'chat/' + n.anfrage_id : S.role === 'kunde' ? 'auftraege' : 'anfragen') : S.role === 'betrieb' ? 'profil' : 'auftraege';
        return '<button class="item note' + (n.gelesen ? ' read' : '') + '" data-a="note" data-i="' + n.id + '" data-t="' + esc(target) + '"><span class="dot"></span><span class="t"><b>' + esc(n.titel) + '</b>' + (n.text ? '<br><span class="mu sm">' + esc(n.text) + '</span>' : '') + '<br><span class="mu sm">' + dt(n.erstellt) + '</span></span></button>';
      }).join('') + '</div>' : '<div class="empty"><div class="ico">' + ic('bell', 36) + '</div><h2>Alles ruhig</h2><p class="mu" style="margin:0">Hier erscheinen neue Anfragen, Zusagen und Nachrichten.</p></div>');
  }

  /* ---------- Profil ---------- */
  async function vProfil() {
    var k = S.kunde, b = S.betrieb, d = S.details || {}, Z = null;
    var stat = await (k ? sb.from('auftraege').select('id', { count: 'exact', head: true }).eq('kunde_id', S.user.id) : sb.from('anfragen').select('id', { count: 'exact', head: true }).eq('betrieb_id', S.user.id).eq('status', 'angenommen'));
    var html = '<div class="box prof"><div class="banner"><span class="eb">Dein Projekt. Die richtigen Hände.</span></div><div class="prof-top"><div class="big">' + initials(k ? k.name : b.name) + '</div><button class="btn g" data-a="' + (k ? 'editkunde' : 'editbetrieb') + '">Profil bearbeiten</button></div>' +
      '<div class="prof-b"><h1>' + esc(k ? k.name : b.name) + '</h1><div class="row"><span class="pill">' + (k ? 'Kunde' : 'Betrieb') + '</span>' + (b ? statusPill(b.status) : '') + '</div>' + (stadt() ? '<p class="mu" style="margin:12px 0 0">' + ic('pin', 20) + ' ' + esc(stadt()) + '</p>' : '') + '%STATS%</div></div>';
    if (k) {
      html = html.replace('%STATS%', '<div class="stats"><div><b>' + (stat.count || 0) + '</b><span class="mu">Aufträge</span></div><div><b>' + new Date(k.erstellt).getFullYear() + '</b><span class="mu">Dabei seit</span></div><div><b>Kunde</b><span class="mu">Kontoart</span></div></div>');
      html += '<div class="card"><dl class="kv"><dt>E-Mail</dt><dd>' + esc(k.email) + '</dd><dt>Telefon</dt><dd>' + esc(k.telefon) + '</dd><dt>Adresse</dt><dd>' + esc(k.adresse) + '</dd><dt>Dabei seit</dt><dd>' + day(k.erstellt) + '</dd></dl></div>' +
        '<div class="plan-c">' + ic('crown', 34) + '<div><b>Auftraggeber kostenlos</b><p class="mu" style="margin:6px 0 0">Stelle Aufträge ein, Betriebe schreiben dich an.</p></div></div>';
    } else {
      var rt = await sb.from('bewertungen').select('sterne,text,erstellt,anfragen!inner(betrieb_id)').eq('anfragen.betrieb_id', S.user.id).order('erstellt', { ascending: false });
      var R = rt.data || [], avg = R.length ? (R.reduce(function (s, x) { return s + x.sterne; }, 0) / R.length).toFixed(1).replace('.', ',') : null;
      html = html.replace('%STATS%', '<div class="stats"><div><b>' + (stat.count || 0) + '</b><span class="mu">Aufträge</span></div><div><b>' + (avg || '–') + '</b><span class="mu">★ ' + R.length + ' Bewertungen</span></div><div><b>' + (b.tarif === 'pro' ? 'Pro' : b.tarif === 'basis' ? 'Basis' : 'Betrieb') + '</b><span class="mu">Tarif</span></div></div>');
      html += '<div class="card"><dl class="kv"><dt>Standort</dt><dd>' + esc(b.standort) + '</dd><dt>Inhaber</dt><dd>' + esc(d.inhaber) + '</dd><dt>E-Mail</dt><dd>' + esc(d.email || S.user.email) + '</dd><dt>Telefon</dt><dd>' + esc(d.telefon) + '</dd><dt>Gewerbeschein</dt><dd>' + esc(d.gewerbeschein_nr || '–') + '</dd><dt>Bewertung</dt><dd>' + (avg ? '<span class="stars">★</span> ' + avg + ' (' + R.length + ')' : 'Noch keine') + '</dd></dl>' + (b.bio ? '<p class="mu" style="margin:12px 0 0">' + esc(b.bio) + '</p>' : '') + '</div>';
      Z = null;
      var zr = await sb.from('zahlungen').select('id,plan,betrag,status,erstellt,bezahlt_am').eq('betrieb_id', S.user.id).order('erstellt', { ascending: false }).limit(5);
      Z = zr.data || []; var aktiv = b.tarif !== 'keiner', frei = b.status === 'angenommen';
      var planBox = function (id, name, preis, text) {
        var cur = aktiv && b.tarif === id;
        return '<div class="plan' + (cur ? ' on' : '') + '"><b>' + name + '</b><b class="pr">' + preis + '</b><span class="mu sm">pro Monat</span><p class="sm" style="margin:10px 0 14px">' + text + '</p>' +
          (frei ? '<button class="btn w' + (cur ? ' g' : '') + '" data-a="zahlen" data-i="' + id + '">' + (cur ? 'Um 1 Monat verlängern' : aktiv ? 'Zu ' + name + ' wechseln' : 'Mit Mollie bezahlen') + '</button>' : '<button class="btn w g" disabled>Nach Freischaltung</button>') + '</div>';
      };
      html += '<div class="plan-c">' + ic('crown', 34) + '<div><b>' + (aktiv ? 'Renovio ' + (b.tarif === 'pro' ? 'Pro · 24,99 €' : 'Basis · 14,99 €') + ' / Monat' : 'Noch kein Tarif · ab 14,99 € / Monat') + '</b><p class="mu" style="margin:6px 0 0">' + (aktiv ? 'Dein Tarif ist aktiv' + (b.bezahlt_bis ? ' bis ' + day(b.bezahlt_bis) : '') + '.' : frei ? 'Wähle deinen Tarif und bezahle sicher mit Mollie.' : 'Erst nach Freischaltung deines Betriebs kannst du einen Tarif buchen.') + '</p></div></div>' +
        '<h2 style="margin-top:22px">Tarife für Betriebe</h2>' +
        '<div class="plans">' + planBox('basis', 'Basis', '14,99 €', 'Aufträge sehen, Kunden anschreiben, Bilder im Profil.') + planBox('pro', 'Pro', '24,99 €', 'Alles aus Basis, dazu Videos und Beiträge im Profil.') + '</div>' +
        '<p class="mu sm" style="margin-top:10px">Sichere Zahlung per Karte, PayPal oder Klarna über Mollie. Nach der Zahlung wird dein Tarif automatisch für 30 Tage freigeschaltet.</p>' +
        (Z.length ? '<div class="card"><b>Deine Zahlungen</b>' + Z.map(function (z) {
          var st = { paid: ['Bezahlt', 'ok'], open: ['Offen', ''], pending: ['In Bearbeitung', ''], authorized: ['In Bearbeitung', ''], canceled: ['Abgebrochen', 'bad'], expired: ['Abgelaufen', 'bad'], failed: ['Fehlgeschlagen', 'bad'] }[z.status] || [z.status, ''];
          return '<div class="row" style="justify-content:space-between;margin-top:10px"><span>' + (z.plan === 'pro' ? 'Pro' : 'Basis') + ' · ' + eur(z.betrag) + '<br><span class="mu sm">' + dt(z.bezahlt_am || z.erstellt) + '</span></span><span class="pill ' + st[1] + '">' + st[0] + '</span></div>';
        }).join('') + '</div>' : '') +
        (R.length ? '<h2 style="margin-top:22px">Bewertungen</h2>' + R.slice(0, 10).map(function (x) { return '<div class="card"><span class="stars">' + '★'.repeat(x.sterne) + '</span> <span class="mu sm">' + day(x.erstellt) + '</span>' + (x.text ? '<p style="margin:6px 0 0">' + esc(x.text) + '</p>' : '') + '</div>'; }).join('') : '');
    }
    html += '<hr><div class="row"><button class="btn g" data-a="pwchange">Passwort ändern</button></div><p style="margin-top:22px"><button class="link" data-a="logout">Abmelden</button></p>';
    $('app').innerHTML = html;
    // Rückkehr von Mollie: kurz warten, bis Mollie die Zahlung gemeldet hat
    var wartet = S.betrieb && Z && Z[0] && /^(open|pending|authorized)$/.test(Z[0].status) && Date.now() - new Date(Z[0].erstellt) < 30 * 60000;
    if (wartet && (vProfil.n = (vProfil.n || 0) + 1) <= 8) setTimeout(function () { if (route() === 'profil') loadProfile().then(render); }, 4000);
    else if (!wartet) vProfil.n = 0;
  }

  /* ---------- Ereignisse ---------- */
  document.addEventListener('click', async function (e) {
    var el = e.target.closest('[data-go],[data-a],[data-close]');
    if (!el) return;
    if (el.hasAttribute('data-close')) { if (e.target === el) sheet(''); return; }
    var goTo = el.getAttribute('data-go');
    if (goTo) { e.preventDefault(); sheet(''); go(goTo === 'start' ? '' : goTo); return; }
    var a = el.getAttribute('data-a'), i = el.getAttribute('data-i');
    if (a === 'logout') { await sb.auth.signOut(); S.pickRole = null; location.hash = ''; render(); }
    else if (a === 'reload') render();
    else if (a === 'zahlen') {
      el.disabled = true; var alt = el.textContent; el.textContent = 'Mollie wird geöffnet …';
      var zurueck = location.origin + location.pathname + '#profil';
      var zr2 = await sb.functions.invoke('zahlung', { body: { aktion: 'starten', plan: i, zurueck: zurueck } });
      var zd = zr2.data || {};
      if (zr2.error || !zd.ok || !zd.url) { el.disabled = false; el.textContent = alt; toast(zd.fehler || 'Bezahlung gerade nicht möglich. Bitte später erneut versuchen.'); return; }
      location.href = zd.url;
    }
    else if (a === 'rolle') { document.querySelectorAll('[data-a=rolle]').forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); $('rr').value = i; }
    else if (a === 'pickrole') { S.pickRole = i; await sb.auth.updateUser({ data: { rolle: i } }); render(); }
    else if (a === 'codeneu') {
      if (!S.pending) return go('anmelden');
      busy(el, true, 'Wird gesendet …');
      var rc = await konto({ aktion: 'code_senden', email: S.pending.email });
      busy(el, false);
      if (rc.ok) { toast('Neuer Code wurde gesendet'); codeTimer(rc.warten || 60); }
      else { toast(rc.fehler); if (rc.warten) codeTimer(rc.warten); if (rc.angemeldet) { S.pending = null; go('anmelden'); } }
    }
    else if (a === 'anderemail') { S.pending = null; go('registrieren'); }
    else if (a === 'newjob') newJob();
    else if (a === 'startrolle') { S.regRolle = i; go('registrieren'); }
    else if (a === 'zurliste') { var li = $('liste'); if (li) li.scrollIntoView({ behavior: 'smooth' }); }
    else if (a === 'ftab') { S.filter.tab = i; render(); }
    else if (a === 'ltab') { S.filter.lt = i; render(); }
    else if (a === 'preisart') { el.parentNode.querySelectorAll('[data-a=preisart]').forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); $('jpa').value = i; }
    else if (a === 'picdel') { var rm = S.jobFiles.splice(+i, 1)[0]; if (rm) URL.revokeObjectURL(rm.url); picsRender(); }
    else if (a === 'bild') { $('sheet').innerHTML = '<div class="sheet lb" data-close><button class="x lbx" data-close aria-label="Schließen">×</button><img src="' + esc(i) + '" alt="Bild zum Auftrag"></div>'; }
    else if (a === 'bilddel') {
      if (el.dataset.c !== '1') { el.dataset.c = '1'; el.classList.add('sure'); el.setAttribute('aria-label', 'Wirklich löschen? Nochmal tippen'); toast('Zum Löschen nochmal auf × tippen'); return; }
      var rd = await sb.from('auftrag_bilder').delete().eq('id', i);
      if (rd.error) return toast(fail(rd.error, 'Bild konnte nicht gelöscht werden'));
      await sb.storage.from('auftrag-bilder').remove([el.getAttribute('data-p')]);
      toast('Bild gelöscht'); render();
    }
    else if (a === 'ask') askJob(i, el.getAttribute('data-t'), el.getAttribute('data-p'));
    else if (a === 'fgew') { S.filter.gewerk = i; render(); }
    else if (a === 'accept' || a === 'decline') {
      busy(el, true);
      var r2 = await sb.from('anfragen').update({ status: a === 'accept' ? 'angenommen' : 'abgelehnt' }).eq('id', i);
      if (r2.error) { busy(el, false); return toast(fail(r2.error)); }
      if (a === 'accept') { toast('Angenommen. Ihr könnt jetzt chatten.'); go('chat/' + i); } else { toast('Anfrage abgelehnt'); render(); }
    }
    else if (a === 'shareaddr') { var r3 = await sb.from('auftrag_adressen').update({ freigegeben: true }).eq('auftrag_id', i); toast(r3.error ? fail(r3.error) : 'Adresse für den Betrieb freigegeben'); render(); }
    else if (a === 'deljob') {
      if (el.dataset.c !== '1') { el.dataset.c = '1'; el.textContent = 'Wirklich löschen? Nochmal tippen'; return; }
      var bl = await sb.from('auftrag_bilder').select('pfad').eq('auftrag_id', i);
      if (bl.data && bl.data.length) await sb.storage.from('auftrag-bilder').remove(bl.data.map(function (b) { return b.pfad; }));
      await sb.from('auftrag_adressen').delete().eq('auftrag_id', i);
      var r4 = await sb.from('auftraege').delete().eq('id', i);
      if (r4.error) return toast(fail(r4.error, 'Löschen nicht möglich'));
      toast('Auftrag gelöscht'); go('auftraege');
    }
    else if (a === 'rate') {
      var ex = await sb.from('bewertungen').select('anfrage_id').eq('anfrage_id', i).maybeSingle();
      if (ex.data) return toast('Du hast diesen Betrieb schon bewertet');
      sheet(sheetHead('Betrieb bewerten') + '<form id="fRate" data-i="' + esc(i) + '">' + field('rs', 'Sterne', '5 – sehr gut', { opts: ['5 – sehr gut', '4 – gut', '3 – okay', '2 – mäßig', '1 – schlecht'], req: true }) + field('rt', 'Kommentar', '', { area: true, rows: 3 }) + '<button class="btn w" type="submit">Bewertung abgeben</button></form>');
    }
    else if (a === 'note') { await sb.from('benachrichtigungen').update({ gelesen: true }).eq('id', i); await loadUnread(); go(el.getAttribute('data-t')); }
    else if (a === 'readall') { await sb.from('benachrichtigungen').update({ gelesen: true }).eq('gelesen', false); await loadUnread(); render(); }
    else if (a === 'editkunde') { var k = S.kunde; sheet(sheetHead('Angaben ändern') + '<form id="fKundeEdit">' + field('kn', 'Name', k.name, { req: true }) + field('kt', 'Telefon', k.telefon, { type: 'tel', req: true }) + field('ka', 'Adresse', k.adresse, { req: true }) + '<button class="btn w" type="submit">Speichern</button></form>'); }
    else if (a === 'editbetrieb') sheet(sheetHead('Angaben ändern') + betriebForm(S.betrieb, S.details, false).replace('<div class="auth">', '<div>'));
    else if (a === 'pwchange') sheet(sheetHead('Passwort ändern') + '<form id="fReset">' + field('np', 'Neues Passwort', '', { type: 'password', req: true, ac: 'new-password', min: 8 }) + '<button class="btn w" type="submit">Speichern</button></form>');
  });

  document.addEventListener('submit', async function (e) {
    var f = e.target; e.preventDefault();
    var btn = f.querySelector('button[type=submit]');
    if (f.id === 'fLogin') {
      var em = val('le'), pw = $('lp').value;
      if (!em || !pw) return toast('Bitte E-Mail und Passwort eingeben');
      busy(btn, true, 'Anmelden …');
      var r = await sb.auth.signInWithPassword({ email: em, password: pw });
      if (r.error && /not confirmed/i.test(r.error.message)) { busy(btn, false); return zumCode(em.toLowerCase(), pw, true); }
      if (r.error) { busy(btn, false); S.authMsg = { t: fail(r.error) }; vLogin(); $('le').value = em; return; }
      if (r.data.user && !r.data.user.email_confirmed_at) { await sb.auth.signOut(); busy(btn, false); return zumCode(em.toLowerCase(), pw, true); }
      await setSession(r.data.session); go('');
    }
    else if (f.id === 'fReg') {
      var re = val('re'), rp = $('rp').value, rolle = $('rr').value;
      if (!/^\S+@\S+\.\S+$/.test(re)) return toast('Bitte eine gültige E-Mail eingeben');
      if (rp.length < 8) return toast('Das Passwort muss mindestens 8 Zeichen haben');
      if (!$('ragb').checked) return toast('Bitte stimme der Speicherung zu');
      busy(btn, true, 'E-Mail wird geprüft …');
      var r5 = await konto({ aktion: 'registrieren', email: re, passwort: rp, rolle: rolle });
      if (!r5.ok) { busy(btn, false); S.authMsg = { t: r5.fehler }; if (r5.angemeldet) return go('anmelden'); vRegister(); $('re').value = re; return; }
      S.pending = { email: r5.email || re.toLowerCase(), pw: rp, warten: r5.warten || 60 };
      location.hash = 'code'; vCode();
    }
    else if (f.id === 'fCode') {
      var P = S.pending; if (!P) return go('anmelden');
      var code = Array.prototype.map.call(f.querySelectorAll('.otp-d'), function (x) { return x.value; }).join('');
      if (!/^\d{4}$/.test(code)) return toast('Bitte gib alle 4 Ziffern ein');
      busy(btn, true, 'Wird geprüft …');
      var rk = await konto({ aktion: 'code_pruefen', email: P.email, code: code, passwort: P.pw });
      if (!rk.ok) {
        busy(btn, false); toast(rk.fehler);
        f.querySelectorAll('.otp-d').forEach(function (x) { x.value = ''; }); f.querySelector('.otp-d').focus();
        if (rk.angemeldet || rk.neu_anmelden) { S.pending = null; S.authMsg = { t: rk.fehler }; go('anmelden'); }
        return;
      }
      var rs = await sb.auth.signInWithPassword({ email: P.email, password: P.pw });
      S.pending = null;
      if (rs.error) { S.authMsg = { ok: 1, t: 'E-Mail bestätigt. Bitte melde dich jetzt an.' }; return go('anmelden'); }
      await setSession(rs.data.session); toast('E-Mail bestätigt. Willkommen bei Renovio!'); location.hash = ''; render();
    }
    else if (f.id === 'fForgot') {
      var fe = val('fe'); if (!fe) return toast('Bitte E-Mail eingeben');
      busy(btn, true, 'Wird gesendet …');
      var r6 = await sb.auth.resetPasswordForEmail(fe, { redirectTo: redirectTo() });
      busy(btn, false);
      S.authMsg = r6.error ? { t: fail(r6.error) } : { ok: 1, t: 'Wenn es ein Konto zu dieser E-Mail gibt, haben wir dir einen Link geschickt.' }; vForgot();
    }
    else if (f.id === 'fReset') {
      var np = $('np').value; if (np.length < 8) return toast('Mindestens 8 Zeichen');
      busy(btn, true);
      var r7 = await sb.auth.updateUser({ password: np });
      busy(btn, false);
      if (r7.error) return toast(fail(r7.error));
      sheet(''); S.recovery = false; toast('Passwort gespeichert'); go('');
    }
    else if (f.id === 'fKunde' || f.id === 'fKundeEdit') {
      var k = { name: val('kn'), telefon: val('kt'), adresse: val('ka') };
      if (!k.name || !k.telefon || !k.adresse) return toast('Bitte alle Felder ausfüllen');
      busy(btn, true, 'Wird gespeichert …');
      var r8 = f.id === 'fKunde' ? await sb.from('kunden').insert(Object.assign({ id: S.user.id, email: S.user.email }, k)) : await sb.from('kunden').update(k).eq('id', S.user.id);
      if (r8.error) { busy(btn, false); return toast(fail(r8.error, 'Speichern fehlgeschlagen')); }
      sheet(''); await loadProfile(); toast(f.id === 'fKunde' ? 'Willkommen bei Renovio!' : 'Gespeichert'); render();
    }
    else if (f.id === 'fBetrieb') { await saveBetrieb(f); if (!S.betrieb || S.betrieb.status === 'angenommen') sheet(''); }
    else if (f.id === 'fJob') saveJob(f);
    else if (f.id === 'fAsk') saveAsk(f);
    else if (f.id === 'fMsg') sendMsg(f);
    else if (f.id === 'fOrt') { S.filter.ort = val('fo'); render(); }
    else if (f.id === 'fRate') {
      busy(btn, true);
      var r9 = await sb.from('bewertungen').insert({ anfrage_id: f.dataset.i, sterne: parseInt(val('rs'), 10), text: val('rt') || null });
      if (r9.error) { busy(btn, false); return toast(fail(r9.error, 'Bewertung nicht möglich')); }
      sheet(''); toast('Danke für deine Bewertung!');
    }
  });
  document.addEventListener('change', async function (e) {
    var t = e.target;
    if (t.id === 'jg') { var w = $('jgxw'); if (w) { w.hidden = t.value !== 'Sonstiges'; if (!w.hidden) $('jgx').focus(); } }
    else if (t.id === 'jbf') {
      var files = Array.prototype.slice.call(t.files || []); t.value = '';
      var frei = 8 - S.jobFiles.length;
      if (files.length > frei) toast('Maximal 8 Bilder pro Auftrag');
      for (var k = 0; k < Math.min(frei, files.length); k++) {
        var b = await bildVerkleinern(files[k]);
        if (!b) { toast('Diese Datei ist kein Bild'); continue; }
        S.jobFiles.push({ blob: b, url: URL.createObjectURL(b) });
      }
      picsRender();
    }
    else if (t.id === 'addimg') {
      var fl = Array.prototype.slice.call(t.files || []), jobId = t.dataset.i, frei2 = 8 - (+t.dataset.n || 0);
      t.value = ''; if (!fl.length) return;
      if (fl.length > frei2) toast('Maximal 8 Bilder pro Auftrag');
      var lab = document.querySelector('label[for=addimg]'); if (lab) lab.textContent = 'Wird hochgeladen …';
      var blobs = [];
      for (var m = 0; m < Math.min(frei2, fl.length); m++) { var bb = await bildVerkleinern(fl[m]); if (bb) blobs.push(bb); }
      var n = await bilderHochladen(jobId, blobs, function (i, all) { if (lab) lab.textContent = 'Bild ' + i + ' von ' + all + ' …'; });
      toast(n ? n + (n === 1 ? ' Bild' : ' Bilder') + ' hinzugefügt' : 'Bilder konnten nicht hochgeladen werden'); render();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('sheet').innerHTML) sheet('');
    var t = e.target;
    if (t.classList && t.classList.contains('otp-d') && e.key === 'Backspace' && !t.value && t.previousElementSibling) { t.previousElementSibling.focus(); t.previousElementSibling.value = ''; e.preventDefault(); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains('otp-d')) return;
    var d = t.value.replace(/\D/g, '');
    if (d.length > 1) { // eingefügt oder automatisch ausgefüllt
      var all = t.form.querySelectorAll('.otp-d'), start = +t.dataset.o;
      d.slice(0, 4 - start).split('').forEach(function (z, k) { all[start + k].value = z; });
      var last = all[Math.min(3, start + d.length - 1)]; last.focus();
    } else { t.value = d; if (d && t.nextElementSibling) t.nextElementSibling.focus(); }
    var code = Array.prototype.map.call(t.form.querySelectorAll('.otp-d'), function (x) { return x.value; }).join('');
    if (/^\d{4}$/.test(code)) t.form.requestSubmit();
  });
  document.addEventListener('paste', function (e) {
    var t = e.target;
    if (!t.classList || !t.classList.contains('otp-d')) return;
    var d = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 4);
    if (!d) return;
    e.preventDefault();
    var all = t.form.querySelectorAll('.otp-d'); d.split('').forEach(function (z, k) { if (all[k]) all[k].value = z; });
    if (d.length === 4) t.form.requestSubmit(); else all[d.length].focus();
  });
  window.addEventListener('hashchange', function () { if (chatSub && !/^chat\//.test(route())) { sb.removeChannel(chatSub); chatSub = null; } render(); window.scrollTo(0, 0); });

  /* ---------- Start ---------- */
  (async function boot() {
    var h = location.hash;
    if (/error_code=otp_expired|error=access_denied/.test(h)) { S.authMsg = { t: 'Der Link ist abgelaufen oder wurde schon benutzt. Melde dich an oder fordere einen neuen an.' }; history.replaceState(null, '', location.pathname); }
    var isRecovery = /type=recovery/.test(h);
    sb.auth.onAuthStateChange(function (ev, session) {
      if (ev === 'PASSWORD_RECOVERY') { S.recovery = true; }
      setTimeout(async function () {
        if (ev === 'SIGNED_OUT') { await setSession(null); render(); }
        else if (ev === 'PASSWORD_RECOVERY') { await setSession(session); render(); }
        else if (ev === 'SIGNED_IN' || ev === 'USER_UPDATED') { var was = S.user && S.user.id; await setSession(session); if (!was) render(); }
      }, 0);
    });
    var s = await sb.auth.getSession();
    if (isRecovery) S.recovery = true;
    await setSession(s.data.session);
    if (/access_token|type=/.test(location.hash)) history.replaceState(null, '', location.pathname);
    if (s.data.session && /type=signup|type=email/.test(h)) toast('E-Mail bestätigt. Willkommen!');
    render();
  })();
})();
