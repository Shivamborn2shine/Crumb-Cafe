import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, ChefHat, Clock, HandPlatter, Plus, Printer, ReceiptText, Smile, Sparkles } from 'lucide-react';
import { fetchSession, sessionAction, useEngage, visitStage, type DiningSession } from '../lib/engage';
import { BillView } from '../components/BillView';
import { WelcomeReward } from '../components/WelcomeReward';
import { startGoogleReview } from '../lib/googleReview';
import { useTray } from '../lib/tray';
import { getTable, setTable } from '../lib/table';
import { useE, type EKey } from '../i18n/engage';
import { formatINR } from '../lib/money';
import { formatTimeIST, formatToken, isUuid } from '../lib/orderTypes';
import { business, hasGoogleListing, tableLabel } from '../data/business';

const LOOK = { placed: [Clock, 'bg-red-deep'], cooking: [ChefHat, 'bg-red-deep'], ready: [Sparkles, 'bg-leaf'], served: [Smile, 'bg-char'], closed: [ReceiptText, 'bg-char'] } as const;

/** Loads the visit in the address. A link opened from WhatsApp may land in a different browser, so its tray is restored here. */
export function useVisit(): { s: DiningSession | null; missing: boolean } {
  const { id = '' } = useParams();
  const { session, setSession } = useEngage();
  const { count, add } = useTray();
  const nav = useNavigate();
  const [missing, setMissing] = useState(false);
  const [offline, setOffline] = useState(0);
  const have = session?.id === id;
  useEffect(() => {
    if (have) return;
    if (!isUuid(id)) { setMissing(true); return; }
    let live = true;
    fetchSession(id).then((s) => {
      if (!live) return;
      if (!s) { setMissing(true); return; }
      setSession(s);
      if (s.status === 'open' && s.table_no && !getTable()) setTable(s.table_no);
      if (!s.orders.length && count === 0) for (const [v, q] of Object.entries(s.tray)) for (let i = 0; i < Math.min(q, 20); i++) add(v);
      if (!s.orders.length && s.status === 'open') nav('/tray', { replace: true });
    }).catch(() => { if (live) setTimeout(() => setOffline((n) => n + 1), 3000); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, have, offline]);
  return { s: have ? session : null, missing };
}

export function VisitMissing() {
  const e = useE();
  return <div className="mx-auto max-w-md px-4 py-16 text-center"><h1 className="h-display text-2xl">{e('gone')}</h1><Link to="/menu" className="btn-red mt-6">{e('add_more')}</Link></div>;
}
export const VisitLoading = () => <div className="mx-auto max-w-lg px-4 py-10"><div className="h-72 animate-pulse rounded-[28px] bg-line/60" /></div>;

export default function Dining() {
  const { s, missing } = useVisit();
  const { config, setSession } = useEngage();
  const e = useE();
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  if (missing) return <VisitMissing />;
  if (!s) return <VisitLoading />;

  const stage = visitStage(s);
  const [Icon, tone] = LOOK[stage];
  const closed = s.status === 'closed';
  const live = s.orders.filter((o) => o.status !== 'cancelled');
  const canRate = live.some((o) => o.served_at || o.status === 'ready' || o.status === 'completed');
  const act = async (name: string, body: Record<string, unknown>) => {
    setBusy(name); setErr('');
    try { setSession((await sessionAction({ id: s.id, ...body })).session); } catch (x) { setErr((x as Error).message); } finally { setBusy(''); }
  };
  const visits = s.visits ?? 0;
  const goal = config?.loyalty_visits ?? 5;

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4">
      <motion.section key={stage} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-[28px] p-6 text-cream ${tone}`} aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <p className="font-bold">{s.order_type === 'takeaway' ? 'Takeaway' : s.table_no ? tableLabel(s.table_no) : business.shortName}</p>
          <Icon className="h-8 w-8 text-amber" />
        </div>
        <h1 className="h-display mt-5 text-[34px] leading-tight">{e(`s_${stage}` as EKey)}</h1>
        <p className="mt-1 text-cream/85">{e(`s_${stage}_sub` as EKey)}</p>
        <p className="mt-4 flex flex-wrap gap-2">{live.map((o) => <span key={o.id} className="h-num rounded-full bg-cream/15 px-3 py-1 text-lg">{formatToken(o.token_no)}</span>)}</p>
      </motion.section>

      {!closed && live.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <Link to="/menu" className="btn-red flex-col !gap-1 !px-2 text-center !text-sm"><Plus className="h-5 w-5" />{e('add_more')}</Link>
          <button type="button" disabled={busy !== '' || !!s.assist_at} onClick={() => act('assist', { action: 'request', kind: 'assist' })} className="btn-ghost flex-col !gap-1 !px-2 text-center !text-sm disabled:!opacity-100"><Bell className={`h-5 w-5 ${s.assist_at ? 'text-leaf' : ''}`} />{e(s.assist_at ? 'help_on' : 'help')}</button>
          <button type="button" disabled={busy !== '' || !!s.bill_at} onClick={() => act('bill', { action: 'request', kind: 'bill' })} className="btn-ghost flex-col !gap-1 !px-2 text-center !text-sm disabled:!opacity-100"><HandPlatter className={`h-5 w-5 ${s.bill_at ? 'text-leaf' : ''}`} />{e(s.bill_at ? 'bill_on' : 'bill')}</button>
        </div>
      )}
      {err && <p role="alert" className="rounded-xl bg-red/10 px-3.5 py-2.5 text-sm font-bold text-red">{err}</p>}

      {!closed && <WelcomeReward seated items={[]} orderType={s.order_type} tableNo={s.table_no} />}

      {canRate && (s.feedback_done
        ? <section className="card p-5"><p className="font-bold">{e('fb_done')}</p>{!closed && s.bill.lines.some((l) => l.kind === 'dining' && l.applied_paise > 0) && <p className="mt-1 text-sm font-bold text-leaf">{e('fb_done_reward')}</p>}</section>
        : <section className="card p-5">
            <h2 className="h-display text-xl">{e('fb_title')}</h2>
            <p className="mt-1 text-sm">{!closed && config?.dining_enabled && config.dining_paise > 0 ? e('fb_reward', { amount: formatINR(config.dining_paise) }) : e('fb_sub')}</p>
            <Link to={`/s/${s.id}/feedback`} className="btn-red mt-3 w-full">{e('fb_open')}</Link>
          </section>)}

      <section id="receipt" className="card p-5">
        <h2 className="h-display text-xl">{e(closed ? 'receipt' : 'running')}</h2>
        {closed && <p className="text-sm text-brown">{business.name} · {new Date(s.closed_at!).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}, {formatTimeIST(s.closed_at!)}</p>}
        {s.orders.map((o) => (
          <div key={o.id} className={`mt-3 ${o.status === 'cancelled' ? 'text-brown' : ''}`}>
            <p className="text-xs font-bold text-brown">{e('round')} {formatToken(o.token_no)} · {formatTimeIST(o.created_at)}{o.status === 'cancelled' && ` · ${e('removed')}${o.cancel_reason ? `: ${o.cancel_reason}` : ''}`}</p>
            <ul>{o.items.map((i, n) => <li key={i.id ?? n} className={`flex justify-between gap-3 py-1 text-sm ${o.status === 'cancelled' ? 'line-through' : ''}`}><span><strong>{i.qty}×</strong> {i.name_snapshot}</span><span className="tabular-nums">{formatINR(i.unit_price_paise * i.qty)}</span></li>)}</ul>
          </div>
        ))}
        <div className="mt-3 border-t border-line pt-3"><BillView bill={s.bill} paid={closed} /></div>
        {closed
          ? <div className="mt-3 flex items-center justify-between gap-2"><span className="text-sm text-brown">{e('paid_by', { method: s.payment_method === 'upi' ? 'UPI' : 'Cash' })}</span><button type="button" onClick={() => window.print()} className="btn-ghost !text-sm"><Printer className="h-4 w-4" />{e('print')}</button></div>
          : s.bill.lines.filter((l) => l.needs_paise > 0 && l.applied_paise === 0).map((l) => <p key={l.kind} className="mt-3 rounded-xl bg-amber/30 px-3 py-2 text-sm font-bold">{e('more', { amount: formatINR(l.needs_paise), label: l.label.toLowerCase() })}</p>)}
      </section>

      {config?.loyalty_enabled && s.wa_verified && !closed && (
        <section className="card p-5">
          <h2 className="h-display text-xl">{e('rewards')}</h2>
          {s.loyalty_ready ? <>
            <p className="mt-1 font-bold text-leaf">{e('loyalty_ready', { amount: formatINR(config.loyalty_paise) })}</p>
            <button type="button" disabled={busy !== ''} onClick={() => act('loyalty', { action: 'loyalty' })} className="btn mt-3 w-full bg-leaf text-cream">{e('use')}</button>
            <p className="mt-2 text-xs text-brown">{e('keep')}</p>
          </> : <>
            <p className="mt-1 text-sm">{e('loyalty', { n: visits % goal, of: goal, amount: formatINR(config.loyalty_paise) })}</p>
            {goal <= 12 && <div className="mt-3 flex gap-1.5" aria-hidden>{Array.from({ length: goal }, (_, i) => <span key={i} className={`h-3 flex-1 rounded-full ${i < visits % goal ? 'bg-red' : 'bg-line'}`} />)}</div>}
          </>}
        </section>
      )}

      {canRate && hasGoogleListing && (
        <section className="px-1 pb-2 text-center">
          <button type="button" onClick={() => startGoogleReview()} className="btn-ghost w-full">{e('gr')}</button>
          <p className="mt-2 text-xs text-brown">{e('gr_sub')}</p>
        </section>
      )}
      {closed && <Link to="/menu" className="btn-red w-full">{e('add_more')}</Link>}
    </div>
  );
}
