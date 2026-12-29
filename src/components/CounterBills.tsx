import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CreditCard, HandPlatter, RefreshCw, Trash2, Wallet } from 'lucide-react';
import { notifyServer, staffAdjust, staffClear, staffServe, staffSessions, staffSettle, staffVoid, type StaffSession } from '../lib/engage';
import { broadcastOrderUpdate } from '../lib/orderApi';
import { formatINR } from '../lib/money';
import { formatElapsed, formatTimeIST, formatToken } from '../lib/orderTypes';
import { tableLabel } from '../data/business';
import { playOrderBell } from '../lib/sound';

/** Open bills for the counter header badge and the Bills tab. Refreshes when orders change and every 10 seconds. */
export function useBills(on: boolean, orderKey: string, sound: boolean) {
  const [list, setList] = useState<StaffSession[] | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const soundRef = useRef(sound); soundRef.current = sound;
  const load = useCallback(async () => {
    if (!on) return;
    try {
      const next = await staffSessions();
      const asks = next.flatMap((s) => [s.assist_at && `a${s.id}${s.assist_at}`, s.bill_at && `b${s.id}${s.bill_at}`].filter(Boolean) as string[]);
      if (seen.current && soundRef.current && asks.some((a) => !seen.current!.has(a))) playOrderBell();
      seen.current = new Set(asks);
      setList(next);
    } catch { /* engine not installed yet, or offline: keep the last list */ }
  }, [on]);
  useEffect(() => { void load(); }, [load, orderKey]);
  useEffect(() => {
    if (!on) return;
    const a = setInterval(() => void load(), 10_000);
    const due = () => void notifyServer({ due: true });
    due();
    const b = setInterval(due, 60_000);
    return () => { clearInterval(a); clearInterval(b); };
  }, [on, load]);
  return { list, load };
}

const input = 'h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-[16px]';

function BillCard({ s, reload, onError }: { s: StaffSession; reload: () => Promise<void>; onError: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [panel, setPanel] = useState<'' | 'adjust' | 'cash' | 'upi'>('');
  const [mode, setMode] = useState<'discount' | 'free' | 'charge'>('discount');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [item, setItem] = useState('');
  const [ref, setRef] = useState('');
  const open = s.status === 'open';
  const orders = (s.orders ?? []).filter((o) => o.status !== 'cancelled');
  const cooking = orders.some((o) => o.status === 'received' || o.status === 'preparing');
  const dishes = [...new Map(orders.flatMap((o) => o.items).map((i) => [i.menu_item_id, i])).values()];
  const run = async (f: () => Promise<unknown>) => {
    setBusy(true);
    try { await f(); setPanel(''); setAmount(''); setReason(''); setItem(''); setRef(''); for (const o of orders) void broadcastOrderUpdate(o.id); }
    catch (e) { onError((e as Error).message); }
    finally { await reload(); setBusy(false); }
  };
  const paise = Math.round(Number(amount) * 100);
  const canAdjust = reason.trim().length > 0 && (mode === 'free' ? !!item : Number.isFinite(paise) && paise > 0);

  return (
    <article className={`card p-4 ${s.assist_at || s.bill_at ? 'ring-2 ring-amber' : ''}`}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="h-display text-2xl leading-none">{s.order_type === 'takeaway' ? 'Takeaway' : s.table_no ? tableLabel(s.table_no) : 'No table'}</h3>
          <p className="mt-1.5 text-sm font-bold">{s.customer_name || 'Guest'} <span className="font-semibold text-brown">· {s.mobile || 'no number'}{s.wa_verified && ' ✓'}</span></p>
          <p className="text-xs text-brown">{open && `${s.visits > 0 ? `${s.visits} earlier visit${s.visits === 1 ? '' : 's'}` : 'First visit'} · `}{open ? `${formatElapsed(s.created_at).label} here` : `Paid ${formatTimeIST(s.closed_at!)}`}</p>
        </div>
        <p className="h-num text-3xl">{formatINR(s.bill.total_paise)}</p>
      </header>

      {open && (s.assist_at || s.bill_at) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {s.assist_at && <button type="button" disabled={busy} onClick={() => run(() => staffClear(s.id, 'assist'))} className="btn !min-h-[44px] flex-1 bg-amber !py-2 !text-sm"><Bell className="h-4 w-4" />Needs help · tap when done</button>}
          {s.bill_at && <button type="button" disabled={busy} onClick={() => run(() => staffClear(s.id, 'bill'))} className="btn !min-h-[44px] flex-1 bg-amber !py-2 !text-sm"><HandPlatter className="h-4 w-4" />Wants the bill · tap when seen</button>}
        </div>
      )}

      {orders.map((o) => (
        <div key={o.id} className="mt-3 border-t border-line pt-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-red">{formatToken(o.token_no)} <span className="font-semibold text-brown">{o.served_at ? 'served' : o.status}</span></span>
            {open && o.status === 'ready' && !o.served_at && <button type="button" disabled={busy} onClick={() => run(() => staffServe(o.id))} className="min-h-[40px] rounded-full bg-leaf px-4 text-xs font-extrabold text-cream tap">Mark served</button>}
          </div>
          {o.items.map((i, n) => <p key={i.id ?? n} className="flex justify-between gap-2 py-0.5"><span>{i.qty}× {i.name_snapshot}</span><span className="tabular-nums">{formatINR(i.unit_price_paise * i.qty)}</span></p>)}
        </div>
      ))}

      <dl className="mt-3 space-y-1 border-t border-line pt-2 text-sm tabular-nums">
        <div className="flex justify-between"><dt>Food</dt><dd>{formatINR(s.bill.subtotal_paise)}</dd></div>
        {s.bill.lines.map((l, i) => (
          <div key={l.id ?? i} className={`flex items-start justify-between gap-2 ${l.applied_paise > 0 ? 'text-leaf' : l.applied_paise === 0 ? 'text-brown' : ''}`}>
            <dt><strong>{l.label}</strong><span className="block text-xs">{l.reason}{l.applied_paise === 0 && (l.needs_paise > 0 ? ` · not applied, needs ${formatINR(l.needs_paise)} more` : ' · not applied, discount limit reached')}</span></dt>
            <dd className="flex shrink-0 items-center gap-1 font-bold">{l.applied_paise > 0 ? '−' : l.applied_paise < 0 ? '+' : ''}{formatINR(Math.abs(l.applied_paise))}
              {open && l.id && <button type="button" disabled={busy} aria-label={`Remove ${l.label}`} onClick={() => { if (window.confirm(`Remove "${l.label}" from this bill?`)) void run(() => staffVoid(l.id!)); }} className="grid h-9 w-9 place-items-center text-brown hover:text-red"><Trash2 className="h-4 w-4" /></button>}</dd>
          </div>
        ))}
        {s.bill.tax_paise > 0 && <div className="flex justify-between"><dt>{s.bill.tax_label} ({s.bill.tax_pct}%)</dt><dd>{formatINR(s.bill.tax_paise)}</dd></div>}
      </dl>

      {s.feedback && <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-sm"><strong>Feedback {s.feedback.overall}/5</strong>{s.feedback.service ? ` · service ${s.feedback.service}/5` : ''}{s.feedback.items.map((i) => ` · ${i.name} ${i.rating}/5`).join('')}{s.feedback.message && <span className="block">“{s.feedback.message}”</span>}</p>}

      {!open ? <p className="mt-3 text-sm font-bold text-leaf">Paid by {s.payment_method === 'upi' ? 'UPI' : 'cash'}{s.payment_reference && ` · ${s.payment_reference}`}</p> : <>
        {panel === 'adjust' && (
          <div className="mt-3 space-y-2 rounded-2xl bg-cream/70 p-3">
            <div className="flex flex-wrap gap-2">{([['discount', 'Discount'], ['free', 'Free item'], ['charge', 'Extra charge']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className="chip">{l}</button>)}</div>
            {mode === 'free'
              ? <select aria-label="Item to give free" value={item} onChange={(e) => setItem(e.target.value)} className={input}><option value="">Which item is free?</option>{dishes.map((d) => <option key={d.menu_item_id} value={d.menu_item_id}>{d.name_snapshot} ({formatINR(d.unit_price_paise)})</option>)}</select>
              : <input aria-label="Amount in rupees" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount in ₹" className={input} />}
            <input aria-label="Reason" maxLength={120} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, shown on the bill" className={input} />
            <button type="button" disabled={busy || !canAdjust} onClick={() => run(() => mode === 'free' ? staffAdjust(s.id, 'complimentary', null, reason, item) : staffAdjust(s.id, 'merchant', mode === 'charge' ? -paise : paise, reason))} className="btn-red w-full">Add to bill</button>
          </div>
        )}
        {(panel === 'cash' || panel === 'upi') && (
          <div className="mt-3 space-y-2 rounded-2xl bg-cream/70 p-3">
            <p className="font-bold">Received {formatINR(s.bill.total_paise)} by {panel === 'upi' ? 'UPI' : 'cash'}?</p>
            {panel === 'upi' && <input aria-label="UPI reference" maxLength={60} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="UPI reference (optional)" className={input} />}
            <div className="flex gap-2"><button type="button" onClick={() => setPanel('')} className="btn-ghost flex-1">Not yet</button>
              <button type="button" disabled={busy} onClick={() => run(async () => { await staffSettle(s.id, panel, ref, s.bill.total_paise); void notifyServer({ sessionId: s.id }); })} className="btn flex-1 bg-leaf text-cream">Yes, close bill</button></div>
          </div>
        )}
        {panel === '' && (cooking
          ? <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-brown">Payment opens when every order is ready.</p>
          : <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" disabled={busy} onClick={() => setPanel('cash')} className="btn bg-char text-cream"><Wallet className="h-4 w-4" />Cash</button><button type="button" disabled={busy} onClick={() => setPanel('upi')} className="btn bg-char text-cream"><CreditCard className="h-4 w-4" />UPI</button></div>)}
        <button type="button" onClick={() => setPanel(panel === 'adjust' ? '' : 'adjust')} className="mt-1 min-h-[44px] w-full text-sm font-bold text-red underline underline-offset-2">{panel === 'adjust' ? 'Close' : 'Change this bill'}</button>
      </>}
    </article>
  );
}

export function CounterBills({ list, reload, onError }: { list: StaffSession[] | null; reload: () => Promise<void>; onError: (m: string) => void }) {
  if (!list) return <div className="card p-8 text-center"><p className="font-bold">Bills are not available yet</p><p className="mt-1 text-sm text-brown">The engagement database update has not been installed, or you are offline.</p></div>;
  const open = list.filter((s) => s.status === 'open').sort((a, b) => Number(!!b.bill_at || !!b.assist_at) - Number(!!a.bill_at || !!a.assist_at));
  const closed = list.filter((s) => s.status === 'closed');
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="h-display text-2xl">Open bills</h2><button type="button" onClick={() => void reload()} aria-label="Refresh bills" className="grid h-11 w-11 place-items-center rounded-full border border-line bg-paper"><RefreshCw className="h-4 w-4" /></button></div>
      {open.length ? <div className="grid items-start gap-3 md:grid-cols-2">{open.map((s) => <BillCard key={s.id} s={s} reload={reload} onError={onError} />)}</div> : <p className="card p-8 text-center text-brown">No open bills. A bill opens by itself when a guest orders from their table.</p>}
      {closed.length > 0 && <details><summary className="min-h-[44px] cursor-pointer font-bold">Paid recently ({closed.length})</summary><div className="mt-2 grid items-start gap-3 md:grid-cols-2">{closed.map((s) => <BillCard key={s.id} s={s} reload={reload} onError={onError} />)}</div></details>}
    </div>
  );
}
