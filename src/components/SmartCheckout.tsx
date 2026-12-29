import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Pencil, Plus } from 'lucide-react';
import { useTray } from '../lib/tray';
import { useI18n } from '../i18n/I18n';
import { useE } from '../i18n/engage';
import { formatINR } from '../lib/money';
import { needsFlavours } from '../data/menu';
import { tableLabel } from '../data/business';
import { getSavedProfile, saveProfile } from '../lib/orderApi';
import { getCompanionSuggestions, normalizeMobile, TABLE_OPTIONS, type OrderType } from '../lib/orderTypes';
import { previewBill, sessionAction, useEngage } from '../lib/engage';
import { WelcomeReward } from './WelcomeReward';

const newKey = () => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));

/** Checkout for a dining session: one screen, one button, and nothing asked twice. */
export function SmartCheckout({ qrTable }: { qrTable: string }) {
  const { lines, totalPaise, unavailable, add, clear, isAvailable, getPricePaise, orderingEnabled, pauseMessage } = useTray();
  const { config, session, setSession } = useEngage();
  const { t } = useI18n();
  const e = useE();
  const nav = useNavigate();
  const open = session?.status === 'open' ? session : null;
  const placed = open?.orders.filter((o) => o.status !== 'cancelled') ?? [];
  const again = placed.length > 0;
  const saved = getSavedProfile();

  const [name, setName] = useState(saved.name);
  const [mobile, setMobile] = useState(saved.mobile);
  const [editing, setEditing] = useState(!normalizeMobile(saved.mobile));
  const [takeaway, setTakeaway] = useState(open?.order_type === 'takeaway' && again);
  const [table, setTable] = useState(qrTable || (again ? open?.table_no ?? '' : ''));
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const entries = Object.entries(lines);
  const sig = entries.map(([k, q]) => `${k}:${q}`).sort().join('|');
  const key = useRef({ sig, id: newKey() }); // same tray, same key: a second tap can never make a second order
  useEffect(() => { if (key.current.sig !== sig) key.current = { sig, id: newKey() }; }, [sig]);

  if (!config) return null;
  const orderType: OrderType = takeaway ? 'takeaway' : 'dine_in';
  const tableNo = takeaway ? '' : table;
  const items = entries.map(([menuItemId, qty]) => ({ menuItemId, qty }));
  const combo = entries.some(([id]) => needsFlavours(id));
  const p = previewBill(totalPaise, open?.bill ?? null, config);
  const known = open?.wa_verified ? open.mobile_masked : '';
  const pairs = getCompanionSuggestions(Object.keys(lines), isAvailable, getPricePaise, 2);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    if (!orderingEnabled) return setErr(pauseMessage || t('ord_paused'));
    if (unavailable.length) return setErr(t('ord_remove_unavail'));
    if (combo && note.trim().length < 3) { document.getElementById('sc-note')?.focus(); return setErr(t('flav_missing')); }
    const m = normalizeMobile(mobile);
    if (!known && !m) { setEditing(true); return setErr('Please enter a 10-digit mobile number.'); }
    setErr(''); setBusy(true);
    try {
      const r = await sessionAction({ action: 'order', id: session?.id, key: key.current.id, items, name, mobile: m, orderType, tableNo, note, consent });
      if (m) saveProfile(name, m);
      clear(); setSession(r.session);
      nav(`/s/${r.session.id}`, { replace: true });
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="mt-4 space-y-4">
      <WelcomeReward items={items} orderType={orderType} tableNo={tableNo} />

      <AnimatePresence>
        {p.next && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card p-4">
            <p className="text-sm font-bold">{e('more', { amount: formatINR(p.next.needs), label: p.next.label.toLowerCase() })}</p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line/60" aria-hidden>
              <motion.div className="h-full rounded-full bg-leaf" animate={{ width: `${Math.max(6, (100 * (totalPaise + (open?.bill.subtotal_paise ?? 0))) / (totalPaise + (open?.bill.subtotal_paise ?? 0) + p.next.needs))}%` }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {pairs.length > 0 && (
        <div className="hscroll -mx-4 flex gap-2 px-4">
          {pairs.map((s) => (
            <button key={s.variantId} type="button" onClick={() => add(s.variantId)} className="card flex min-h-[52px] shrink-0 items-center gap-2 px-4 py-2 text-left text-sm font-bold tap">
              <Plus className="h-4 w-4 text-red" /><span>{s.name}<span className="block text-xs font-semibold text-brown">{s.reason} · {formatINR(s.pricePaise)}</span></span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="card space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {!takeaway && (qrTable
            ? <span className="chip" aria-pressed="true">{tableLabel(qrTable)}</span>
            : TABLE_OPTIONS.map((tb) => <button key={tb} type="button" aria-pressed={table === tb} onClick={() => setTable(table === tb ? '' : tb)} className="chip min-h-[44px]">{tableLabel(tb)}</button>))}
          {takeaway && <span className="chip" aria-pressed="true">{t('ord_takeaway')}</span>}
          <button type="button" onClick={() => setTakeaway((v) => !v)} className="min-h-[44px] px-1 text-sm font-bold text-red underline underline-offset-2">{takeaway ? t('ord_dine_in') : t('ord_need_takeaway')}</button>
        </div>

        {known || !editing ? (
          <p className="flex flex-wrap items-center gap-x-2 text-sm"><span className="text-brown">{e('as')}</span>
            <strong>{[open?.customer_name || name, known || `••••••${normalizeMobile(mobile).slice(-4)}`].filter(Boolean).join(' · ')}</strong>
            {!known && <button type="button" onClick={() => setEditing(true)} className="inline-flex min-h-[44px] items-center gap-1 font-bold text-red"><Pencil className="h-3.5 w-3.5" />{e('edit')}</button>}
          </p>
        ) : (
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-2 font-extrabold">{e('who')}</legend>
            <label className="text-sm font-bold">{e('mobile')}
              <input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={mobile} onChange={(x) => setMobile(x.target.value)} className="mt-1 h-12 w-full rounded-2xl border border-line bg-cream/60 px-4 text-[16px] tabular-nums" />
              <span className="mt-1 block text-xs font-semibold text-brown">{e('mobile_why')}</span></label>
            <label className="text-sm font-bold">{e('name_opt')}
              <input autoComplete="name" maxLength={80} value={name} onChange={(x) => setName(x.target.value)} className="mt-1 h-12 w-full rounded-2xl border border-line bg-cream/60 px-4 text-[16px]" /></label>
          </fieldset>
        )}

        <label className="block text-sm font-bold">{combo ? `${t('flav_label')} *` : t('ord_note')}
          <textarea id="sc-note" rows={combo ? 2 : 1} maxLength={250} value={note} onChange={(x) => setNote(x.target.value)} placeholder={combo ? t('flav_ph') : t('ord_note_ph')} className="mt-1 w-full resize-none rounded-2xl border border-line bg-cream/60 px-4 py-2.5 text-[16px] font-normal" /></label>

        <dl className="space-y-1.5 border-t border-line pt-3 text-sm tabular-nums">
          {again && <div className="flex justify-between"><dt>{e('already')}</dt><dd className="font-bold">{formatINR(open!.bill.subtotal_paise)}</dd></div>}
          {(again || p.lines.length > 0 || p.tax > 0) && <div className="flex justify-between"><dt>{e('tray')}</dt><dd className="font-bold">{formatINR(totalPaise)}</dd></div>}
          {p.lines.map((l) => <div key={l.label} className="flex justify-between font-bold text-leaf"><dt>{l.label}</dt><dd>−{formatINR(l.paise)}</dd></div>)}
          {p.tax > 0 && <div className="flex justify-between"><dt>{config.tax_label} ({config.tax_pct}%)</dt><dd className="font-bold">{formatINR(p.tax)}</dd></div>}
          <div className="flex items-baseline justify-between"><dt className="font-bold">{e('to_pay')}</dt><dd className="h-num text-3xl">{formatINR(p.total)}</dd></div>
          <p className="text-xs text-brown">{takeaway ? e('pay_counter') : e('pay_end')}</p>
        </dl>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-brown"><input type="checkbox" checked={consent} onChange={(x) => setConsent(x.target.checked)} className="h-5 w-5 accent-red" />{t('ord_wa_optin')}</label>
        {err && <p role="alert" className="rounded-xl bg-red/10 px-3.5 py-2.5 text-sm font-bold text-red">{err}</p>}
        <button type="submit" disabled={busy || !orderingEnabled || unavailable.length > 0 || totalPaise <= 0} className="btn-red w-full">{busy ? e('sending') : e(again ? 'add_round' : 'place')}<ArrowRight className="h-5 w-5" /></button>
      </form>
    </div>
  );
}
