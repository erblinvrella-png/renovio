// Renovio: Bezahlung der Tarife über Mollie.
// Jeder Klick erzeugt eine eigene Mollie-Zahlung (keine Einmal-Links mehr).
//  POST {aktion:'starten', plan, zurueck}  mit Login  → {ok, url}  (Supabase-App, wird automatisch verbucht)
//  GET  ?plan=basis|pro&zurueck=…                     → Weiterleitung zu Mollie (für Links ohne Login)
//  POST id=tr_…  (application/x-www-form-urlencoded)  → Webhook von Mollie
import { createClient } from 'npm:@supabase/supabase-js@2';

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const MOLLIE_KEY = Deno.env.get('MOLLIE_API_KEY') || '';
const STANDARD_ZURUECK = Deno.env.get('APP_URL') || 'https://claude.ai/artifact/2i8Rsu2iTcq5DxphYiEidy';
// Übergang, solange MOLLIE_API_KEY fehlt: einfache Mollie-Zahlungslinks (ohne automatische Verbuchung)
const NOTLINK: Record<string, string> = {
  basis: 'https://payment-links.mollie.com/payment/wSZa6zMzGpBaTsZNiYRyi',
  pro: 'https://payment-links.mollie.com/payment/Z8dgiwMVy49GURkcqd3Nh',
};
const WEBHOOK = `${SB_URL}/functions/v1/zahlung`;
const db = createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

const PLAENE: Record<string, { betrag: string; name: string }> = {
  basis: { betrag: '14.99', name: 'Renovio Basis – 1 Monat' },
  pro: { betrag: '24.99', name: 'Renovio Pro – 1 Monat' },
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (o: Record<string, unknown>) =>
  new Response(JSON.stringify(o), { headers: { ...CORS, 'Content-Type': 'application/json' } });
const fehler = (t: string) => json({ ok: false, fehler: t });

function seite(titel: string, text: string, status = 200) {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
  return new Response(
    `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Renovio</title></head>` +
    `<body style="margin:0;background:#101113;color:#f4f1ee;font:16px/1.5 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh">` +
    `<div style="max-width:420px;padding:28px;text-align:center"><div style="font-weight:800;font-size:28px">Reno<b style="color:#ef4a43">vio</b></div>` +
    `<h1 style="font-size:22px">${esc(titel)}</h1><p style="color:#9a9aa5">${esc(text)}</p></div></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

function sichereZurueck(u: unknown): string {
  try {
    const url = new URL(String(u || ''));
    if (url.username || url.password) return STANDARD_ZURUECK;
    if (url.protocol === 'https:' || (url.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/.test(url.hostname))) return url.toString();
  } catch (_) { /* ungültig */ }
  return STANDARD_ZURUECK;
}

async function mollie(pfad: string, init: RequestInit = {}) {
  const r = await fetch(`https://api.mollie.com/v2/${pfad}`, {
    ...init,
    headers: { Authorization: `Bearer ${MOLLIE_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(10000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Mollie ${r.status}: ${j.detail || j.title || 'Fehler'}`);
  return j;
}

async function zahlungAnlegen(plan: string, zurueck: string, betriebId: string | null, email?: string) {
  const p = PLAENE[plan];
  const body: Record<string, unknown> = {
    amount: { currency: 'EUR', value: p.betrag },
    description: p.name,
    redirectUrl: zurueck,
    cancelUrl: zurueck,
    webhookUrl: WEBHOOK,
    locale: 'de_DE',
    metadata: { plan, betrieb_id: betriebId },
  };
  if (email) body.billingAddress = { email };
  const z = await mollie('payments', { method: 'POST', body: JSON.stringify(body) });
  const { error } = await db.from('zahlungen').insert({ id: z.id, betrieb_id: betriebId, plan, betrag: Number(p.betrag), status: z.status });
  if (error) console.error('zahlungen insert', error.message);
  return z._links.checkout.href as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const typ = req.headers.get('content-type') || '';

  try {
    /* Webhook von Mollie */
    if (req.method === 'POST' && typ.includes('application/x-www-form-urlencoded')) {
      const id = String((await req.formData()).get('id') || '');
      if (!/^tr_[A-Za-z0-9]+$/.test(id) || !MOLLIE_KEY) return new Response('ok');
      const z = await mollie(`payments/${id}`); // Status immer direkt bei Mollie abfragen
      const plan = z.metadata?.plan;
      if (PLAENE[plan]) {
        // Zahlung anlegen, falls sie (z. B. über GET) noch fehlt
        await db.from('zahlungen').upsert({ id, betrieb_id: z.metadata?.betrieb_id || null, plan, betrag: Number(z.amount.value), status: z.status }, { onConflict: 'id', ignoreDuplicates: true });
        const { data, error } = await db.rpc('zahlung_verbuchen', { p_id: id, p_status: z.status, p_methode: z.method || null });
        if (error) console.error('verbuchen', error.message); else console.log(id, z.status, data);
      }
      return new Response('ok');
    }

    /* Link ohne Login (z. B. alte App): direkt zu Mollie weiterleiten */
    if (req.method === 'GET') {
      const plan = url.searchParams.get('plan') || '';
      if (!PLAENE[plan]) return seite('Tarif nicht gefunden', 'Bitte wähle Basis oder Pro in der Renovio-App.', 400);
      if (!MOLLIE_KEY) return new Response(null, { status: 303, headers: { Location: NOTLINK[plan] } });
      const ziel = await zahlungAnlegen(plan, sichereZurueck(url.searchParams.get('zurueck')), null);
      return new Response(null, { status: 303, headers: { Location: ziel } });
    }

    /* App mit Login */
    if (req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (b.aktion !== 'starten') return fehler('Unbekannte Aktion.');
      if (!PLAENE[b.plan]) return fehler('Bitte wähle Basis oder Pro.');
      const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
      const { data: u } = await db.auth.getUser(token);
      if (!u?.user) return fehler('Bitte melde dich erneut an.');
      const { data: betrieb } = await db.from('betriebe').select('id,status,gesperrt').eq('id', u.user.id).maybeSingle();
      if (!betrieb) return fehler('Nur Betriebe können einen Tarif buchen.');
      if (betrieb.gesperrt) return fehler('Dein Konto ist gesperrt.');
      if (betrieb.status !== 'angenommen') return fehler('Bezahlen ist möglich, sobald dein Betrieb freigeschaltet ist.');
      if (!MOLLIE_KEY) return json({ ok: true, url: NOTLINK[b.plan], manuell: true });
      const ziel = await zahlungAnlegen(b.plan, sichereZurueck(b.zurueck), betrieb.id, u.user.email);
      return json({ ok: true, url: ziel });
    }
    return fehler('Nicht unterstützt.');
  } catch (e) {
    console.error(e);
    if (req.method === 'GET') return seite('Bezahlung gerade nicht möglich', 'Mollie hat nicht geantwortet. Bitte versuche es gleich noch einmal.', 502);
    if (typ.includes('application/x-www-form-urlencoded')) return new Response('Fehler', { status: 500 }); // Mollie versucht es erneut
    return fehler('Mollie hat nicht geantwortet. Bitte versuche es gleich noch einmal.');
  }
});
