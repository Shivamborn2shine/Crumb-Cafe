/** Shared by the serverless functions. No browser code here. */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { business } from '../src/data/business.js';

export type Req = { method?: string; body?: unknown; query?: Record<string, string | string[] | undefined>; headers: Record<string, string | string[] | undefined> };
export type Res = { status: (n: number) => Res; json: (b: unknown) => void; setHeader: (k: string, v: string) => void };

export const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

export function serverDb(): SupabaseClient | null {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SECRET_KEY || '').trim();
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

/** Keyed by connection AND table, so tables sharing the cafe Wi-Fi do not block each other. */
export function hashIp(headers: Req['headers'], table: string): string {
  const ip = String(headers['x-forwarded-for'] ?? '').split(',')[0].trim() || String(headers['x-real-ip'] ?? '').trim() || 'unknown';
  return createHash('sha256').update(`${process.env.ORDER_RATE_LIMIT_SALT || 'orders-v1'}:${ip}:${table}`).digest('hex').slice(0, 32);
}

/** Indian mobile as 10 digits, or '' for anything else. */
export function toMobile(raw: unknown): string {
  let d = String(raw ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** Links in messages always use our own configured address, never one taken from a request. */
export const siteUrl = () => (process.env.SITE_URL || business.siteUrl).replace(/\/$/, '');

/** Fills {name}-style blanks. A missing name drops the comma before it too. */
export function fillMessage(template: string, v: Record<string, string>): string {
  const base = v.name ? template : template.replace(/,?\s*\{name\}/g, '');
  return base.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m);
}

export type SendResult = { sent: true } | { sent: false; reason: string; retry: boolean };

/** Free-form text inside the 24-hour window the guest opened by writing first. */
export async function sendWhatsApp(mobile: string, name: string, text: string): Promise<SendResult> {
  const api = (process.env.MAGNETMATION_URL || '').replace(/\/$/, '');
  const key = process.env.MAGNETMATION_API_KEY || '';
  if (!api || !key) return { sent: false, reason: 'not_configured', retry: true };
  try {
    const r = await fetch(`${api}/api/v1/messages`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ to: `+91${mobile}`, type: 'text', text, ...(name ? { name } : {}) }), signal: AbortSignal.timeout(15_000),
    });
    if (r.ok) return { sent: true };
    const code = ((await r.json().catch(() => ({}))) as { error?: { code?: string } }).error?.code;
    return { sent: false, reason: code ?? 'send_failed', retry: true };
  } catch {
    return { sent: false, reason: 'timeout', retry: false }; // it may have gone out, so never send it twice
  }
}

/** The sender's number. MagnetMation's event names the contact, so we look the number up there. */
export async function contactPhone(contactId: string): Promise<{ mobile: string; name: string } | null> {
  const api = (process.env.MAGNETMATION_URL || '').replace(/\/$/, '');
  const r = await fetch(`${api}/api/v1/contacts/${encodeURIComponent(contactId)}`, {
    headers: { Authorization: `Bearer ${process.env.MAGNETMATION_API_KEY || ''}` }, signal: AbortSignal.timeout(4000),
  });
  if (!r.ok) { console.warn('[wa-webhook] contact lookup failed:', r.status); return null; }
  const c = ((await r.json()) as { data?: { phone?: string; name?: string | null } }).data;
  return c ? { mobile: String(c.phone ?? ''), name: c.name ?? '' } : null;
}

/** MagnetMation signs `${t}.${rawBody}`. Older than five minutes is refused, so a copy cannot be replayed. */
export function verifySignature(header: string, raw: string, secret: string, nowSec = Date.now() / 1000): boolean {
  const m = /t=(\d+)\s*,\s*v1=([0-9a-f]{64})/i.exec(header);
  if (!secret || !m || Math.abs(nowSec - Number(m[1])) > 300) return false;
  const want = createHmac('sha256', secret).update(`${m[1]}.${raw}`).digest();
  return timingSafeEqual(want, Buffer.from(m[2], 'hex'));
}

export async function requireStaff(db: SupabaseClient, headers: Req['headers']): Promise<401 | 403 | null> {
  const jwt = String(headers.authorization ?? '').replace(/^Bearer /, '');
  const { data } = jwt ? await db.auth.getUser(jwt) : { data: { user: null } };
  if (!data.user) return 401;
  const { data: staff } = await db.from('staff_users').select('user_id').eq('user_id', data.user.id).maybeSingle();
  return staff ? null : 403;
}
