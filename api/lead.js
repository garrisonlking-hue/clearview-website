// api/lead.js  —  Vercel serverless function
// Receives quote-builder submissions and creates a LEAD in Flyra by
// submitting to the org's public lead form. Nothing is booked or
// scheduled — the requested time lives in the lead notes, and we
// call/text to confirm before putting anything on the schedule.
// The form submission also triggers Flyra's new-lead automations
// (auto-text to the customer + a follow-up task for us).

const FORM_ID = 'rappydf6';

/* Guards. Memory is per server instance, so limits and duplicate checks are best effort. */
const VERSION = 'v5';
const LIMIT = 30, WINDOW = 10 * 60 * 1000;   // loose on purpose: phone carriers share one IP
const DUP_TTL = 5 * 60 * 1000, TIMEOUT = 12000, MAX_BODY = 20000;
const hits = new Map(), recent = new Map();

function log(level, event, extra) {
  (level === 'error' ? console.error : console.log)(JSON.stringify({ at: new Date().toISOString(), api: 'lead', level, event, ...extra }));
}
function ipOf(req) {
  return String((req.headers && (req.headers['x-real-ip'] || req.headers['x-forwarded-for'])) || 'unknown').split(',')[0].trim();
}
function limited(ip, now) {
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  list.push(now); hits.set(ip, list);
  return list.length > LIMIT;
}
const clip = (v, n) => (v == null ? v : String(v).slice(0, n));

async function sendToFlyra(payload) {
  // No automatic retry: every accepted submit can text the customer.
  try {
    const r = await fetch(`https://app.flyra.io/api/forms/public/${FORM_ID}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const text = await r.text();
    if (!r.ok) {
      log('error', 'flyra_rejected', { status: r.status, detail: text.slice(0, 300) });
      return { code: 502, body: { error: 'Could not save your request. Please call (860) 966-3149.' } };
    }
    return { code: 200, body: { ok: true } };
  } catch (e) {
    const slow = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
    log('error', slow ? 'flyra_timeout' : 'flyra_unreachable', { detail: String((e && e.message) || e).slice(0, 200) });
    return { code: slow ? 504 : 500, body: { error: 'Could not reach our system. Please call (860) 966-3149.' } };
  }
}

const SERVICE_VALUES = {
  'exterior windows': 'exterior_windows',
  'interior windows': 'interior_windows',
  'sill & track detailing': 'sill_track_detailing',
  'screen cleaning': 'screen_cleaning',
  'solar panel cleaning': 'solar_panel_cleaning',
  'solar panels': 'solar_panel_cleaning',
  'pressure washing': 'pressure_washing',
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-CV-Api', VERSION);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};

  if (typeof b !== 'object' || Array.isArray(b)) b = {};
  if (JSON.stringify(b).length > MAX_BODY) {
    log('error', 'too_large', {});
    return res.status(413).json({ error: 'That message is too long. Please call (860) 966-3149.' });
  }

  if (!b.phone && !b.email) {
    return res.status(400).json({ error: 'Phone or email required' });
  }

  const now = Date.now();
  if (limited(ipOf(req), now)) {
    log('error', 'rate_limited', {});
    res.setHeader('Retry-After', '600');
    return res.status(429).json({ error: 'Too many requests. Please call (860) 966-3149.' });
  }

  // Normalize US phone to a clean form
  let phone = String(b.phone || '').replace(/[^\d+]/g, '');
  if (phone && !phone.startsWith('+')) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length === 10) phone = '+1' + digits;
    else if (digits.length === 11 && digits.startsWith('1')) phone = '+' + digits;
  }

  // Map the builder's service list onto the lead form's select values
  const rawService = String(b.service || '').toLowerCase().trim();
  let service_type = 'other';
  if (rawService.includes(',')) service_type = 'multiple_services';
  else if (SERVICE_VALUES[rawService]) service_type = SERVICE_VALUES[rawService];

  // Send only the first name to Flyra so texts can say "Hey Jane".
  // Any last name goes into the notes so it isn't lost.
  const fullName = String(b.name || '').trim().slice(0, 120);
  const [firstOnly, ...restName] = fullName.split(/\s+/);
  const lastName = restName.join(' ');
  const notesWithLast = [lastName ? `Last name: ${lastName}` : '', b.notes || ''].filter(Boolean).join('\n');

  const payload = {
    first_name: firstOnly || 'Website Lead',
    phone: phone.slice(0, 20) || undefined,
    email: clip(b.email, 200) || undefined,
    address: clip(b.address, 300) || undefined,
    service_type,
    preferred_date: b.scheduled_start ? String(b.scheduled_start).slice(0, 10) : undefined,
    notes: notesWithLast.slice(0, 6000) || undefined,
    sms_consent: !!b.sms_consent,
  };

  // An identical submission within a few minutes (double tap, resend) is sent to Flyra only once.
  const key = JSON.stringify(payload);
  recent.forEach((v, k) => { if (now - v.at > DUP_TTL) recent.delete(k); });
  let entry = recent.get(key);
  const duplicate = !!entry;
  if (!entry) { entry = { at: now, result: sendToFlyra(payload) }; recent.set(key, entry); }
  const out = await entry.result;
  if (out.code !== 200) recent.delete(key);      // failures can be retried right away
  log('info', duplicate ? 'duplicate_ignored' : 'lead', { status: out.code });
  return res.status(out.code).json(duplicate && out.code === 200 ? { ok: true, duplicate: true } : out.body);
}
