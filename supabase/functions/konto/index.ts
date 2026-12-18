// Renovio: Registrierung mit 4-stelligem E-Mail-Code
import { createClient } from 'npm:@supabase/supabase-js@2';

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND_KEY = Deno.env.get('RESEND_API_KEY') || '';
const MAIL_FROM = Deno.env.get('MAIL_FROM') || 'Renovio <onboarding@resend.dev>';
const db = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const antwort = (o: Record<string, unknown>) =>
  new Response(JSON.stringify(o), { headers: { ...CORS, 'Content-Type': 'application/json' } });
const fehler = (t: string, extra: Record<string, unknown> = {}) => antwort({ ok: false, fehler: t, ...extra });

const GUELTIG_MIN = 10, MAX_VERSUCHE = 5, PAUSE_SEK = 60, MAX_PRO_STUNDE = 5;

/* ---------- E-Mail prüfen ---------- */
const WEGWERF = new Set(['mailinator.com', '10minutemail.com', 'guerrillamail.com', 'guerrillamail.de', 'sharklasers.com', 'yopmail.com', 'yopmail.fr', 'trashmail.com', 'trashmail.de', 'tempmail.com', 'temp-mail.org', 'tempmail.de', 'getnada.com', 'dispostable.com', 'maildrop.cc', 'mailnesia.com', 'mintemail.com', 'throwawaymail.com', 'fakeinbox.com', 'emailondeck.com', 'mohmal.com', 'spamgourmet.com', 'wegwerfmail.de', 'wegwerfmail.net', 'einrot.com', 'byom.de', 'trash-mail.com', 'mytemp.email', 'tempr.email', 'discard.email', 'moakt.com', 'mail.tm', 'emailfake.com', 'example.com', 'example.org', 'example.net', 'test.com', 'test.de']);
let liste: Set<string> | null = null;
async function wegwerfListe(): Promise<Set<string>> {
  if (liste) return liste;
  try {
    const r = await fetch('https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/master/disposable_email_blocklist.conf', { signal: AbortSignal.timeout(4000) });
    if (r.ok) liste = new Set((await r.text()).split('\n').map((s) => s.trim().toLowerCase()).filter(Boolean));
  } catch (_) { /* eingebaute Liste reicht */ }
  return liste || new Set();
}
async function hatMailserver(domain: string): Promise<boolean | null> {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`, { signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const j = await r.json();
      if (j.Status === 3) return false; // Domain existiert nicht
      const mx = (j.Answer || []).filter((a: { type: number; data: string }) => a.type === 15);
      if (!mx.length) return false;
      if (mx.every((a: { data: string }) => /^0\s+\.?$/.test(String(a.data).trim()))) return false; // „Null MX“: nimmt keine Mails an
      return true;
    }
  } catch (_) { /* zweiter Versuch */ }
  try { return (await Deno.resolveDns(domain, 'MX')).length > 0; } catch (e) {
    if (e instanceof Deno.errors.NotFound) return false;
    return null; // nicht prüfbar: der Code beweist das Postfach ohnehin
  }
}
async function emailPruefen(roh: unknown): Promise<{ email?: string; fehler?: string }> {
  const email = String(roh || '').trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9._%+-]+@([a-z0-9-]+\.)+[a-z]{2,}$/.test(email)) return { fehler: 'Bitte gib eine gültige E-Mail-Adresse ein.' };
  const domain = email.split('@')[1];
  if (WEGWERF.has(domain) || (await wegwerfListe()).has(domain)) return { fehler: 'Wegwerf-Adressen sind nicht erlaubt. Bitte nutze deine echte E-Mail-Adresse.' };
  if ((await hatMailserver(domain)) === false) return { fehler: `Die Adresse ${domain} kann keine E-Mails empfangen. Bitte prüfe die Schreibweise.` };
  return { email };
}

/* ---------- Code ---------- */
function neuerCode(): string {
  const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= 4294960000); // gleichverteilt
  return String(a[0] % 10000).padStart(4, '0');
}
async function hash(uid: string, code: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SB_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(uid + ':' + code));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function gleich(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

function mailHtml(code: string) {
  const ziffern = code.split('').map((z) => `<td style="width:52px;height:60px;border:1px solid #e5e2dc;border-radius:12px;background:#faf8f5;font:700 30px/60px Arial,sans-serif;color:#111;text-align:center">${z}</td><td style="width:8px"></td>`).join('');
  return `<!doctype html><html lang="de"><body style="margin:0;background:#f3f1ee;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#222">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:16px;padding:32px" cellpadding="0" cellspacing="0">
<tr><td style="font:800 26px Arial,sans-serif;color:#111">Reno<span style="color:#e5484d">vio</span></td></tr>
<tr><td style="padding-top:24px;font:700 20px Arial,sans-serif;color:#111">Dein Bestätigungscode</td></tr>
<tr><td style="padding-top:8px;font:15px/1.55 Arial,sans-serif;color:#555">Gib diesen Code in der Renovio-App ein, um deine E-Mail-Adresse zu bestätigen und dein Konto zu öffnen.</td></tr>
<tr><td style="padding:24px 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${ziffern}</tr></table></td></tr>
<tr><td style="font:13px/1.55 Arial,sans-serif;color:#777">Der Code ist ${GUELTIG_MIN} Minuten gültig. Wenn du dich nicht bei Renovio registriert hast, kannst du diese E-Mail ignorieren.</td></tr>
<tr><td style="padding-top:28px;border-top:1px solid #eee;font:12px Arial,sans-serif;color:#999">Renovio · Lokales Handwerk. Direkter Kontakt.</td></tr>
</table></td></tr></table></body></html>`;
}

async function codeSenden(uid: string, email: string): Promise<{ fehler?: string; warten?: number }> {
  const { data: alt } = await db.from('email_codes').select('*').eq('user_id', uid).maybeSingle();
  const jetzt = Date.now();
  let fensterStart = jetzt, sendungen = 1;
  if (alt) {
    const seit = (jetzt - new Date(alt.gesendet_am).getTime()) / 1000;
    if (seit < PAUSE_SEK) return { fehler: `Bitte warte noch ${Math.ceil(PAUSE_SEK - seit)} Sekunden, bevor du einen neuen Code anforderst.`, warten: Math.ceil(PAUSE_SEK - seit) };
    const fs = new Date(alt.fenster_start).getTime();
    if (jetzt - fs < 3600_000) {
      if (alt.sendungen >= MAX_PRO_STUNDE) return { fehler: 'Du hast zu viele Codes angefordert. Bitte versuche es in einer Stunde erneut.' };
      fensterStart = fs; sendungen = alt.sendungen + 1;
    }
  }
  const code = neuerCode();
  const { error } = await db.from('email_codes').upsert({
    user_id: uid, code_hash: await hash(uid, code), gueltig_bis: new Date(jetzt + GUELTIG_MIN * 60_000).toISOString(),
    versuche: 0, gesendet_am: new Date(jetzt).toISOString(), fenster_start: new Date(fensterStart).toISOString(), sendungen,
  });
  if (error) { console.error(error); return { fehler: 'Der Code konnte nicht erstellt werden. Bitte versuche es erneut.' }; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: MAIL_FROM, to: [email], subject: `${code} ist dein Renovio-Code`, html: mailHtml(code),
      text: `Dein Renovio-Code: ${code}\n\nGib ihn in der App ein, um dein Konto zu öffnen. Er ist ${GUELTIG_MIN} Minuten gültig.\nWenn du dich nicht registriert hast, ignoriere diese E-Mail.`,
    }),
  });
  if (!r.ok) {
    console.error('Resend', r.status, await r.text());
    await db.from('email_codes').update({ gesendet_am: new Date(0).toISOString() }).eq('user_id', uid);
    return { fehler: 'Die E-Mail konnte nicht gesendet werden. Bitte prüfe die Adresse oder versuche es später erneut.' };
  }
  return {};
}

/* ---------- Aktionen ---------- */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fehler('Nur POST');
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch (_) { return fehler('Ungültige Anfrage.'); }
  const aktion = String(body.aktion || '');

  if (aktion === 'registrieren' || aktion === 'code_senden') {
    if (!RESEND_KEY) return fehler('Der E-Mail-Versand von Renovio ist noch nicht eingerichtet. Bitte versuche es später erneut.');
  }

  if (aktion === 'registrieren') {
    const p = await emailPruefen(body.email);
    if (p.fehler) return fehler(p.fehler);
    const email = p.email!, passwort = String(body.passwort || ''), rolle = body.rolle === 'betrieb' ? 'betrieb' : 'kunde';
    if (passwort.length < 8 || passwort.length > 72) return fehler('Das Passwort muss 8 bis 72 Zeichen haben.');
    const { data: ex } = await db.rpc('konto_finden', { p_email: email });
    let uid: string;
    if (ex && ex[0]) {
      if (ex[0].bestaetigt) return fehler('Zu dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.', { angemeldet: true });
      uid = ex[0].id;
      await db.auth.admin.updateUserById(uid, { user_metadata: { rolle } });
    } else {
      const { data, error } = await db.auth.admin.createUser({ email, password: passwort, email_confirm: false, user_metadata: { rolle } });
      if (error || !data.user) { console.error(error); return fehler('Das Konto konnte nicht erstellt werden. Bitte versuche es erneut.'); }
      uid = data.user.id;
    }
    const s = await codeSenden(uid, email);
    if (s.fehler && !s.warten) return fehler(s.fehler);
    return antwort({ ok: true, email, warten: s.warten || PAUSE_SEK });
  }

  if (aktion === 'code_senden') {
    const email = String(body.email || '').trim().toLowerCase();
    const { data: ex } = await db.rpc('konto_finden', { p_email: email });
    if (!ex || !ex[0]) return fehler('Zu dieser E-Mail gibt es kein Konto. Bitte registriere dich.');
    if (ex[0].bestaetigt) return fehler('Diese E-Mail ist schon bestätigt. Bitte melde dich an.', { angemeldet: true });
    const s = await codeSenden(ex[0].id, email);
    if (s.fehler) return fehler(s.fehler, { warten: s.warten });
    return antwort({ ok: true, warten: PAUSE_SEK });
  }

  if (aktion === 'code_pruefen') {
    const email = String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').replace(/\D/g, '');
    const passwort = String(body.passwort || '');
    if (code.length !== 4) return fehler('Bitte gib den 4-stelligen Code ein.');
    if (passwort.length < 8 || passwort.length > 72) return fehler('Bitte melde dich erneut an.', { neu_anmelden: true });
    const { data: ex } = await db.rpc('konto_finden', { p_email: email });
    if (!ex || !ex[0]) return fehler('Zu dieser E-Mail gibt es kein Konto.');
    if (ex[0].bestaetigt) return fehler('Diese E-Mail ist schon bestätigt. Bitte melde dich an.', { angemeldet: true });
    const uid = ex[0].id;
    const { data: c } = await db.from('email_codes').select('*').eq('user_id', uid).maybeSingle();
    if (!c || new Date(c.gueltig_bis).getTime() < Date.now() || c.versuche >= MAX_VERSUCHE) return fehler('Der Code ist abgelaufen. Bitte fordere einen neuen an.', { abgelaufen: true });
    if (!gleich(await hash(uid, code), c.code_hash)) {
      const rest = MAX_VERSUCHE - c.versuche - 1;
      await db.from('email_codes').update({ versuche: c.versuche + 1 }).eq('user_id', uid);
      return rest > 0 ? fehler(`Der Code stimmt nicht. Noch ${rest} ${rest === 1 ? 'Versuch' : 'Versuche'}.`) : fehler('Zu viele falsche Versuche. Bitte fordere einen neuen Code an.', { abgelaufen: true });
    }
    // Wer den Code hat, besitzt das Postfach: Er bestätigt das Konto und setzt sein Passwort.
    const { error } = await db.auth.admin.updateUserById(uid, { email_confirm: true, password: passwort });
    if (error) { console.error(error); return fehler('Die Bestätigung hat nicht geklappt. Bitte versuche es erneut.'); }
    await db.from('email_codes').delete().eq('user_id', uid);
    return antwort({ ok: true });
  }

  return fehler('Unbekannte Aktion.');
});
