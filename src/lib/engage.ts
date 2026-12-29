/**
 * Dining session on the guest's phone: one visit, many orders, one running bill.
 * The server decides every reward and total; this file only asks and shows.
 */
import { createContext, useContext } from 'react';
import { business } from '../data/business';
import { store } from './storage';
import { isSupabaseConfigured, supabase } from './supabase';
import { saveRecentOrder } from './orderApi';
import type { OrderRecord } from './orderTypes';

export interface EngagementSettings {
  welcome_enabled: boolean; welcome_paise: number; welcome_min_paise: number; welcome_headline: string;
  rewards_from: string | null; rewards_until: string | null;
  promo_enabled: boolean; promo_label: string; promo_paise: number; promo_min_paise: number;
  dining_enabled: boolean; dining_paise: number; dining_min_paise: number;
  loyalty_enabled: boolean; loyalty_visits: number; loyalty_paise: number;
  max_discount_pct: number; tax_pct: number; tax_label: string;
  instagram_enabled: boolean; instagram_url: string; instagram_text: string;
  checkin_enabled: boolean; checkin_minutes: number;
  msg_checkin: string; msg_welcome: string; msg_returning: string; msg_receipt: string;
}
export type BillKind = 'welcome' | 'promo' | 'dining' | 'loyalty' | 'complimentary' | 'merchant';
export interface BillLine { id: string | null; kind: BillKind; label: string; reason: string; amount_paise: number; applied_paise: number; needs_paise: number }
export interface Bill { subtotal_paise: number; discount_paise: number; charge_paise: number; tax_paise: number; tax_label: string; tax_pct: number; total_paise: number; lines: BillLine[] }
export interface DiningSession {
  id: string; status: 'open' | 'closed'; order_type: 'dine_in' | 'takeaway'; table_no: string; customer_name: string;
  wa_verified: boolean; wa_updates: boolean; mobile_masked: string; claim_status: 'none' | 'pending' | 'granted' | 'returning' | 'off';
  tray: Record<string, number>; assist_at: string | null; bill_at: string | null; served_at: string | null; created_at: string; closed_at: string | null;
  payment_method: string; feedback_done: boolean; visits: number | null; loyalty_ready: boolean; bill: Bill; orders: OrderRecord[];
}
export interface StaffSession {
  id: string; status: 'open' | 'closed'; order_type: string; table_no: string; customer_name: string; mobile: string; wa_verified: boolean;
  assist_at: string | null; bill_at: string | null; served_at: string | null; checkin_sent_at: string | null; created_at: string; closed_at: string | null;
  payment_method: string; payment_reference: string; bill: Bill; visits: number; orders: OrderRecord[] | null;
  feedback: { overall: number; service: number | null; items: { name: string; rating: number }[]; message: string } | null;
}

export class EngageError extends Error {
  constructor(public code: string, message: string) { super(message); }
}

const SID = 'sid';
export const getSessionId = () => store.get<string>(SID) ?? '';
export const setSessionId = (id: string) => (id ? store.set(SID, id) : store.del(SID));

/** null = the engagement engine is not installed yet, so the site uses its simpler checkout. */
export async function fetchEngagement(): Promise<EngagementSettings | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('engagement_settings').select('*').eq('id', 1).maybeSingle();
  return error || !data ? null : ({ ...data, tax_pct: Number(data.tax_pct) } as EngagementSettings);
}

export async function saveEngagement(patch: Partial<EngagementSettings>): Promise<void> {
  const { data, error } = await supabase!.from('engagement_settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1).select('id');
  if (error) throw new EngageError('save_failed', 'Not saved. Please check the values and try again.');
  if (!data?.length) throw new EngageError('admin_only', 'Only an admin login can change rewards.');
}

export async function fetchSession(id: string): Promise<DiningSession | null> {
  const r = await fetch(`/api/session?id=${encodeURIComponent(id)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new EngageError('offline', 'Could not refresh.');
  return remember(((await r.json()) as { session: DiningSession }).session);
}

function remember(s: DiningSession): DiningSession {
  s.orders.forEach(saveRecentOrder);
  return s;
}

export async function sessionAction<T = { session: DiningSession }>(body: Record<string, unknown>): Promise<T & { session: DiningSession }> {
  let r: Response;
  try {
    r = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new EngageError('offline', 'No connection. Check your internet and tap again. You will not get two orders.');
  }
  const j = (await r.json().catch(() => ({}))) as T & { session?: DiningSession; error?: { code: string; message: string } };
  if (!r.ok || !j.session) throw new EngageError(j.error?.code ?? 'failed', j.error?.message ?? 'That did not go through. Please try again.');
  remember(j.session);
  return j as T & { session: DiningSession };
}

/** The guest's own first message: it opens the free reply window and says plainly what they are asking for. */
export const claimUrl = (code: string) =>
  `https://wa.me/${business.orderWhatsapp}?text=${encodeURIComponent(`Hi ${business.shortName}! Please add my welcome reward and send my order updates here. My code: ${code}`)}`;

/** An estimate for food still in the tray. The real bill always comes from the server. */
export function previewBill(trayPaise: number, bill: Bill | null, c: EngagementSettings): { discount: number; tax: number; total: number; lines: { label: string; paise: number }[]; next: { label: string; needs: number } | null } {
  const sub = trayPaise + (bill?.subtotal_paise ?? 0);
  let left = sub, cap = Math.floor((sub * c.max_discount_pct) / 100), charge = 0;
  const lines: { label: string; paise: number }[] = [];
  let next: { label: string; needs: number } | null = null;
  const rows = (bill?.lines ?? []).map((l) => ({ kind: l.kind as string, label: l.label, amount: l.amount_paise, min: l.applied_paise === 0 && l.needs_paise ? (bill?.subtotal_paise ?? 0) + l.needs_paise : 0 }));
  if (!rows.some((r) => r.kind === 'promo') && c.promo_enabled && c.promo_paise > 0 && withinDates(c)) rows.push({ kind: 'promo', label: c.promo_label, amount: c.promo_paise, min: c.promo_min_paise });
  const pos = (k: string) => ['complimentary', 'merchant', 'welcome', 'promo', 'dining', 'loyalty'].indexOf(k);
  for (const r of rows.sort((a, b) => pos(a.kind) - pos(b.kind))) {
    if (r.amount < 0) { charge -= r.amount; continue; }
    if (sub < r.min) { if (!next || r.min - sub < next.needs) next = { label: r.label, needs: r.min - sub }; continue; }
    let v = Math.min(r.amount, left);
    if (r.kind !== 'complimentary' && r.kind !== 'merchant') { v = Math.min(v, cap); cap -= v; }
    left -= v;
    if (v) lines.push({ label: r.label, paise: v });
  }
  const discount = sub - left, tax = Math.round(((left + charge) * c.tax_pct) / 100);
  return { discount, tax, total: left + charge + tax, lines, next };
}

export function withinDates(c: Pick<EngagementSettings, 'rewards_from' | 'rewards_until'>, now = new Date()): boolean {
  const d = new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
  return (!c.rewards_from || d >= c.rewards_from) && (!c.rewards_until || d <= c.rewards_until);
}

/** One step the guest understands, for the whole visit rather than for each order. */
export function visitStage(s: DiningSession): 'placed' | 'cooking' | 'ready' | 'served' | 'closed' {
  if (s.status === 'closed') return 'closed';
  const live = s.orders.filter((o) => o.status !== 'cancelled');
  if (live.some((o) => o.status === 'received')) return 'placed';
  if (live.some((o) => o.status === 'preparing')) return 'cooking';
  if (live.some((o) => o.status === 'ready' && !o.served_at)) return 'ready';
  return live.length ? 'served' : 'placed';
}

export interface EngageCtx {
  config: EngagementSettings | null; ready: boolean; session: DiningSession | null;
  setSession: (s: DiningSession | null) => void; refresh: () => Promise<void>;
}
export const EngageContext = createContext<EngageCtx>({ config: null, ready: !isSupabaseConfigured, session: null, setSession: () => {}, refresh: async () => {} });
export const useEngage = () => useContext(EngageContext);

// ── Counter ──
async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase!.rpc(fn, args);
  if (error) {
    const known: Record<string, string> = {
      ORDERS_OPEN: 'Some food is still new or being prepared. Finish or cancel it first.', BILL_CHANGED: 'The bill just changed. Check the new total and try again.',
      REASON_REQUIRED: 'Please write a reason. It is shown on the bill.', NOT_ON_BILL: 'That item is not on this bill, or is already free.', SESSION_CLOSED: 'This bill is already closed.',
    };
    throw new EngageError('staff', known[Object.keys(known).find((k) => error.message.includes(k)) ?? ''] ?? 'That did not work. Please refresh and try again.');
  }
  return data as T;
}
export const staffSessions = () => rpc<StaffSession[]>('staff_sessions');
export const staffServe = (orderId: string) => rpc<void>('staff_serve_order', { p_order: orderId });
export const staffAdjust = (id: string, kind: 'merchant' | 'complimentary', amountPaise: number | null, reason: string, menuItem: string | null = null) =>
  rpc<StaffSession>('staff_adjust', { p_id: id, p_kind: kind, p_amount_paise: amountPaise, p_reason: reason, p_menu_item: menuItem });
export const staffVoid = (adj: string) => rpc<StaffSession>('staff_void_adjustment', { p_adj: adj, p_reason: 'Removed at the counter' });
export const staffClear = (id: string, kind: 'assist' | 'bill') => rpc<void>('staff_clear_request', { p_id: id, p_kind: kind });
export const staffSettle = (id: string, method: 'cash' | 'upi', reference: string, expected: number) =>
  rpc<StaffSession>('staff_settle', { p_id: id, p_method: method, p_reference: reference, p_expected_paise: expected });

export async function notifyServer(body: { sessionId: string } | { due: true }): Promise<void> {
  try {
    const token = (await supabase?.auth.getSession())?.data.session?.access_token;
    if (token) await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  } catch { /* messages are a bonus; the counter must never wait for them */ }
}
