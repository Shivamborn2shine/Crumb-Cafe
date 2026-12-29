/**
 * POST /api/wa-webhook — MagnetMation tells us about each incoming WhatsApp message (signed).
 * We act only on a welcome code, STOP or START. Everything else is left to the inbox.
 * Uses the web-standard signature because the raw body is needed to check the signature.
 */
import { business } from '../src/data/business.js';
import { contactPhone, fillMessage, rupees, sendWhatsApp, serverDb, siteUrl, toMobile, verifySignature } from '../server/shared.js';

const done = (result: string, status = 200) => Response.json({ result }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text();
  if (!verifySignature(request.headers.get('x-magnetmation-signature') ?? '', raw, (process.env.MAGNETMATION_WEBHOOK_SECRET || '').trim())) return done('bad_signature', 401);
  let evt: { event?: string; data?: { contact_id?: string; text?: string | null } };
  try { evt = JSON.parse(raw); } catch { return done('bad_json', 400); }
  const text = (evt.data?.text ?? '').trim();
  const contactId = evt.data?.contact_id;
  if (evt.event !== 'message.received' || !contactId || !text) return done('ignored');

  const code = /\bW[0-9A-F]{9}\b/i.exec(text)?.[0];
  const word = text.toUpperCase().replace(/[.!]+$/, '');
  if (!code && word !== 'STOP' && word !== 'START') return done('ignored');

  const db = serverDb();
  if (!db) return done('not_configured', 503);
  const who = await contactPhone(contactId).catch(() => null);
  if (!who) return done('contact_unavailable', 502);
  const mobile = toMobile(who.mobile);

  if (!code) {
    if (mobile) await db.rpc('wa_preference', { p_mobile: mobile, p_opt_out: word === 'STOP' });
    return done('preference');
  }
  const { data, error } = await db.rpc('claim_verify', { p_code: code, p_mobile: mobile || 'x', p_name: who.name === who.mobile ? '' : who.name });
  if (error) { console.error('[wa-webhook] claim failed:', error.message); return done('failed', 500); }
  const r = data as { result: string; session_id?: string; amount_paise?: number; name?: string };
  if (!mobile || r.result === 'repeat' || r.result === 'unsupported') return done(r.result);

  const link = r.session_id ? `${siteUrl()}/s/${r.session_id}` : `${siteUrl()}/menu`;
  let reply = `That code has expired. Open your tray and tap the welcome button again: ${siteUrl()}/tray`;
  if (r.result !== 'unknown') {
    const { data: c } = await db.from('engagement_settings').select('msg_welcome, msg_returning').eq('id', 1).single();
    reply = fillMessage((r.result === 'granted' ? c?.msg_welcome : c?.msg_returning) ?? 'You are connected. Your tray: {link}',
      { cafe: business.shortName, amount: rupees(r.amount_paise ?? 0), link, name: r.name ?? '' });
  }
  const sent = await sendWhatsApp(mobile, who.name, reply);
  if (!sent.sent) console.warn('[wa-webhook] reply not sent:', sent.reason);
  return done(r.result);
}
