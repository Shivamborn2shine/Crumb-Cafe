/**
 * POST /api/notify { orderId } — staff only.
 * Sends the order's current status through MagnetMation's API, inside the 24-hour window the guest
 * opened by messaging first. Sends at most once per order and status, and only if the guest asked.
 */
import { createClient } from '@supabase/supabase-js';
import { business, tableLabel } from '../src/data/business.js';

type Req = { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> };
type Res = { status: (n: number) => Res; json: (b: unknown) => void; setHeader: (k: string, v: string) => void };
export type NotifyOrder = { token_no: number; order_type: string; table_no: string; total_paise: number; payment_status: string; status: string; cancel_reason: string };

export function statusMessage(o: NotifyOrder): string | null {
  const token = `CC-${String(o.token_no).padStart(3, '0')}`;
  const where = o.order_type === 'dine_in' && o.table_no ? ` (${tableLabel(o.table_no)})` : '';
  const pay = o.payment_status === 'paid' ? '' : ` Please pay ₹${(o.total_paise / 100).toLocaleString('en-IN')} at the counter.`;
  if (o.status === 'preparing') return `Your Coco Crumb order ${token}${where} is confirmed. We're making it now.`;
  if (o.status === 'ready') return `Your Coco Crumb order ${token}${where} is ready!${pay}`;
  if (o.status === 'completed') return `Thanks for visiting Coco Crumb! How was it? An honest Google review, good or bad, really helps us:\n${business.googleReviewUrl}`;
  if (o.status === 'cancelled') return `Your Coco Crumb order ${token}${where} was cancelled${o.cancel_reason ? `: ${o.cancel_reason}` : ''}. Please ask at the counter if you need help.`;
  return null;
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SECRET_KEY || '';
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const jwt = String(req.headers.authorization ?? '').replace(/^Bearer /, '');
  const { data: auth } = jwt ? await db.auth.getUser(jwt) : { data: { user: null } };
  if (!auth.user) return res.status(401).json({ error: 'sign_in_required' });
  const { data: staff } = await db.from('staff_users').select('user_id').eq('user_id', auth.user.id).maybeSingle();
  if (!staff) return res.status(403).json({ error: 'staff_only' });

  const id = String((req.body as { orderId?: unknown } | undefined)?.orderId ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'invalid_order' });
  const { data: o } = await db.from('orders').select('token_no, order_type, table_no, total_paise, payment_status, status, cancel_reason, mobile, customer_name, wa_updates').eq('id', id).maybeSingle();
  if (!o) return res.status(404).json({ error: 'not_found' });

  const text = statusMessage(o);
  if (!text || !o.mobile || !o.wa_updates) return res.status(200).json({ sent: false, reason: 'not_requested' });
  const api = (process.env.MAGNETMATION_URL || '').replace(/\/$/, '');
  const apiKey = process.env.MAGNETMATION_API_KEY || '';
  if (!api || !apiKey) return res.status(200).json({ sent: false, reason: 'not_configured' });

  const { error: dup } = await db.from('order_notifications').insert({ order_id: id, status: o.status });
  if (dup) return res.status(200).json({ sent: false, reason: dup.code === '23505' ? 'already_sent' : 'record_failed' });

  let reason = 'send_failed';
  try {
    const r = await fetch(`${api}/api/v1/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ to: `+91${o.mobile}`, type: 'text', text, name: o.customer_name }),
      signal: AbortSignal.timeout(15_000),
    });
    if (r.ok) return res.status(200).json({ sent: true });
    reason = ((await r.json().catch(() => ({}))) as { error?: { code?: string } }).error?.code ?? reason;
    // Definitely not sent, so allow another try. A timeout is left recorded: it may have gone out.
    await db.from('order_notifications').delete().eq('order_id', id).eq('status', o.status);
  } catch { reason = 'timeout'; }
  console.warn('[notify] not sent:', reason);
  return res.status(200).json({ sent: false, reason });
}
