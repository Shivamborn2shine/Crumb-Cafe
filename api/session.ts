/**
 * /api/session — a guest's dining session (their tray, orders, running bill, requests and feedback).
 * GET ?id=…   POST { action, … }. The session id is the guest's private key; every rule is enforced in the database.
 */
import { hashIp, isUuid, serverDb, toMobile, type Req, type Res } from '../server/shared.js';

const ERR: [string, number, string, string][] = [
  ['ORDERING_PAUSED', 503, 'ordering_paused', 'Online ordering is paused right now. Please order at the counter.'],
  ['RATE_LIMITED', 429, 'rate_limited', 'Please wait 30 seconds and try again.'],
  ['MAX_ACTIVE_ORDERS', 429, 'max_active_orders', 'You already have 3 orders in the kitchen. Please wait for one to arrive.'],
  ['SESSION_CLOSED', 409, 'session_closed', 'This bill is already closed.'],
  ['ALREADY_CLAIMED', 409, 'already_claimed', 'WhatsApp is already connected for this visit.'],
  ['NOT_ELIGIBLE', 409, 'not_eligible', 'This reward is not available right now.'],
  ['NOT_SERVED', 409, 'not_served', 'You can share feedback once your food arrives.'],
  ['INVALID_ITEMS', 400, 'invalid_items', 'Some items in your tray are out of date. Please refresh the menu and try again.'],
  ['INVALID_INPUT', 400, 'invalid_input', 'Please check your details and try again.'],
];

function fail(res: Res, message: string) {
  if (message.includes('ITEM_UNAVAILABLE')) {
    const item = message.split('ITEM_UNAVAILABLE:')[1]?.trim() || 'An item';
    return res.status(409).json({ error: { code: 'item_unavailable', message: `${item} just sold out. Please remove it and try again.` } });
  }
  const e = ERR.find(([k]) => message.includes(k));
  if (!e) console.error('[session]', message);
  return e ? res.status(e[1]).json({ error: { code: e[2], message: e[3] } })
    : res.status(500).json({ error: { code: 'failed', message: 'That did not go through. Please try again or ask at the counter.' } });
}

/** Tray lines as { menu_item_id, qty }, or null when anything looks wrong. */
export function cleanItems(raw: unknown): { menu_item_id: string; qty: number }[] | null {
  if (!Array.isArray(raw) || !raw.length || raw.length > 30) return null;
  const out = new Map<string, number>();
  for (const l of raw as { menuItemId?: unknown; qty?: unknown }[]) {
    const id = typeof l?.menuItemId === 'string' ? l.menuItemId.trim() : '';
    const qty = (out.get(id) ?? 0) + Number(l?.qty);
    if (!id || id.length > 40 || !Number.isInteger(qty) || qty < 1 || qty > 20) return null;
    out.set(id, qty);
  }
  return [...out].map(([menu_item_id, qty]) => ({ menu_item_id, qty }));
}

export default async function handler(req: Req, res: Res) {
  res.setHeader('Cache-Control', 'no-store');
  const db = serverDb();
  if (!db) return res.status(503).json({ error: { code: 'not_configured', message: 'Ordering is not connected yet.' } });
  const call = async (fn: string, args: Record<string, unknown>) => {
    const { data, error } = await db.rpc(fn, args);
    if (error) throw new Error(error.message);
    return data as unknown;
  };

  try {
    if (req.method === 'GET') {
      const id = req.query?.id;
      const s = isUuid(id) ? await call('session_state', { p_id: id }) : null;
      return s ? res.status(200).json({ session: s }) : res.status(404).json({ error: { code: 'not_found', message: 'We could not find this visit.' } });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: { code: 'method_not_allowed', message: 'Method not allowed.' } });

    const b = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {}) as Record<string, unknown>;
    const orderType = b.orderType === 'takeaway' ? 'takeaway' : 'dine_in';
    const table = orderType === 'dine_in' && typeof b.tableNo === 'string' ? b.tableNo.trim().toUpperCase().slice(0, 16) : '';
    const ip = hashIp(req.headers, table);
    const start = () => call('session_start', { p_order_type: orderType, p_table: table, p_ip_hash: ip }) as Promise<string>;
    /** The guest's open session, or a new one when they have none or the last bill is closed. */
    const openSession = async () => {
      if (isUuid(b.id)) {
        const s = (await call('session_state', { p_id: b.id })) as { status: string } | null;
        if (s?.status === 'open') return b.id;
      }
      return start();
    };

    if (b.action === 'claim') {
      const id = await openSession();
      const tray = Object.fromEntries((cleanItems(b.items) ?? []).map((l) => [l.menu_item_id, l.qty]));
      const code = await call('session_claim', { p_id: id, p_tray: tray });
      return res.status(200).json({ code, session: await call('session_state', { p_id: id }) });
    }
    if (b.action === 'order') {
      const items = cleanItems(b.items);
      if (!items || !isUuid(b.key)) return fail(res, 'INVALID_ITEMS');
      const args = (id: string) => ({
        p_id: id, p_key: b.key, p_name: String(b.name ?? '').trim().replace(/\s+/g, ' ').slice(0, 80), p_mobile: toMobile(b.mobile),
        p_order_type: orderType, p_table: table, p_note: String(b.note ?? '').trim().slice(0, 250), p_items: items, p_ip_hash: ip, p_consent: b.consent === true,
      });
      // A retry after a lost reply must find the first order, so the given session is tried before a new one is opened.
      let session: unknown;
      try { session = isUuid(b.id) ? await call('session_order', args(b.id)) : null; }
      catch (e) { if (!String((e as Error).message).includes('SESSION_CLOSED')) throw e; }
      return res.status(200).json({ session: session ?? await call('session_order', args(await start())) });
    }

    if (!isUuid(b.id)) return fail(res, 'INVALID_INPUT');
    if (b.action === 'request') return res.status(200).json({ session: await call('session_request', { p_id: b.id, p_kind: b.kind === 'bill' ? 'bill' : 'assist' }) });
    if (b.action === 'loyalty') return res.status(200).json({ session: await call('session_redeem_loyalty', { p_id: b.id }) });
    if (b.action === 'feedback') {
      return res.status(200).json({ session: await call('session_feedback_submit', {
        p_id: b.id, p_overall: Number(b.overall) || null, p_service: Number(b.service) || null,
        p_items: Array.isArray(b.items) ? b.items.slice(0, 40).map((i: { id?: unknown; rating?: unknown }) => ({ id: String(i?.id ?? ''), rating: Number(i?.rating) || 0 })) : [],
        p_message: String(b.message ?? ''), p_lang: String(b.lang ?? 'en'),
      }) });
    }
    return fail(res, 'INVALID_INPUT');
  } catch (e) {
    return e instanceof SyntaxError ? fail(res, 'INVALID_INPUT') : fail(res, String((e as Error).message));
  }
}
