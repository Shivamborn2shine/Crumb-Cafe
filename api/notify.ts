/**
 * POST /api/notify — staff only. Three jobs, each message sent at most once and only to guests who asked:
 *   { orderId }   the order's current status
 *   { sessionId } the receipt link after a bill is paid
 *   { due: true } any mid-meal check-ins whose time has come (the open counter asks once a minute)
 */
import { business, tableLabel } from '../src/data/business.js';
import { fillMessage, isUuid, requireStaff, rupees, sendWhatsApp, serverDb, siteUrl, type Req, type Res } from '../server/shared.js';

export type NotifyOrder = { token_no: number; order_type: string; table_no: string; total_paise: number; payment_status: string; status: string; cancel_reason: string; session_id?: string | null };

export function statusMessage(o: NotifyOrder): string | null {
  const token = `CC-${String(o.token_no).padStart(3, '0')}`;
  const where = o.order_type === 'dine_in' && o.table_no ? ` (${tableLabel(o.table_no)})` : '';
  const pay = o.payment_status === 'paid' ? '' : ` Please pay ₹${(o.total_paise / 100).toLocaleString('en-IN')} at the counter.`;
  if (o.status === 'preparing') return `Your Coco Crumb order ${token}${where} is confirmed. We're making it now.`;
  // On a running bill the guest pays once at the end, so no amount is asked for here.
  if (o.status === 'ready' && o.session_id) return `Your Coco Crumb order ${token}${where} is ready!`;
  if (o.status === 'ready') return `Your Coco Crumb order ${token}${where} is ready!${pay}`;
  if (o.status === 'completed') return `Thanks for visiting Coco Crumb! How was it? An honest Google review, good or bad, really helps us:\n${business.googleReviewUrl}`;
  if (o.status === 'cancelled') return `Your Coco Crumb order ${token}${where} was cancelled${o.cancel_reason ? `: ${o.cancel_reason}` : ''}. Please ask at the counter if you need help.`;
  return null;
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const db = serverDb();
  if (!db) return res.status(503).json({ error: 'not_configured' });
  const denied = await requireStaff(db, req.headers);
  if (denied) return res.status(denied).json({ error: denied === 401 ? 'sign_in_required' : 'staff_only' });
  const b = (req.body ?? {}) as { orderId?: unknown; sessionId?: unknown; due?: unknown };

  if (b.due === true) {
    const { data, error } = await db.rpc('engage_due');
    if (error) return res.status(200).json({ sent: 0, reason: 'not_ready' });
    const rows = (data ?? []) as { id: string; mobile: string; name: string; message: string }[];
    const results = await Promise.all(rows.map((r) => sendWhatsApp(r.mobile, r.name,
      fillMessage(r.message, { cafe: business.shortName, name: r.name.split(' ')[0], link: `${siteUrl()}/s/${r.id}/feedback` }))));
    for (const r of results) if (!r.sent) console.warn('[notify] check-in not sent:', r.reason);
    return res.status(200).json({ sent: results.filter((r) => r.sent).length });
  }

  if (isUuid(b.sessionId)) {
    const { data } = await db.rpc('session_receipt', { p_id: b.sessionId });
    if (!data) return res.status(200).json({ sent: false, reason: 'not_requested' });
    const r = data as { mobile: string; name: string; message: string; total_paise: number };
    return res.status(200).json(await sendWhatsApp(r.mobile, r.name,
      fillMessage(r.message, { cafe: business.shortName, name: r.name.split(' ')[0], total: rupees(r.total_paise), link: `${siteUrl()}/s/${b.sessionId}` })));
  }

  if (!isUuid(b.orderId)) return res.status(400).json({ error: 'invalid_order' });
  const id = b.orderId;
  const { data: o } = await db.from('orders').select('*').eq('id', id).maybeSingle();
  if (!o) return res.status(404).json({ error: 'not_found' });
  const text = o.status === 'completed' && o.session_id ? null : statusMessage(o);
  if (!text || !o.mobile || !o.wa_updates) return res.status(200).json({ sent: false, reason: 'not_requested' });

  const { error: dup } = await db.from('order_notifications').insert({ order_id: id, status: o.status });
  if (dup) return res.status(200).json({ sent: false, reason: dup.code === '23505' ? 'already_sent' : 'record_failed' });
  const r = await sendWhatsApp(o.mobile, o.customer_name, text);
  if (!r.sent) {
    console.warn('[notify] not sent:', r.reason);
    if (r.retry) await db.from('order_notifications').delete().eq('order_id', id).eq('status', o.status);
  }
  return res.status(200).json(r.sent ? { sent: true } : { sent: false, reason: r.reason });
}
