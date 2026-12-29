import { useEffect, useState } from 'react';
import { fetchEngagement, saveEngagement, type EngagementSettings } from '../lib/engage';

type K = keyof EngagementSettings;
const field = 'mt-1 h-11 w-full rounded-xl border border-line bg-cream/60 px-3 text-[16px] font-normal';

/** Every rule of the engagement flow. Nothing about rewards is fixed in the code. */
export function CounterRewards({ onError }: { onError: (m: string) => void }) {
  const [c, setC] = useState<EngagementSettings | null>(null);
  const [state, setState] = useState<'loading' | 'missing' | 'idle' | 'dirty' | 'saving' | 'saved'>('loading');
  useEffect(() => { fetchEngagement().then((x) => { setC(x); setState(x ? 'idle' : 'missing'); }).catch(() => setState('missing')); }, []);
  if (!c) return <div className="card p-8 text-center font-bold">{state === 'loading' ? 'Loading…' : 'Install the engagement database update to use rewards.'}</div>;
  const set = (k: K, v: unknown) => { setC({ ...c, [k]: v }); setState('dirty'); };

  const Toggle = (k: K, title: string, sub: string) => (
    <label className="flex min-h-[44px] cursor-pointer items-start gap-3"><input type="checkbox" checked={c[k] as boolean} onChange={(e) => set(k, e.target.checked)} className="mt-1 h-5 w-5 accent-red" /><span><span className="h-display block text-lg leading-tight">{title}</span><span className="text-sm text-brown">{sub}</span></span></label>
  );
  const Money = (k: K, label: string) => <label className="text-sm font-bold">{label}<input type="number" min={0} step={1} value={(c[k] as number) / 100} onChange={(e) => set(k, Math.max(0, Math.round(Number(e.target.value) * 100)))} className={field} /></label>;
  const Num = (k: K, label: string, min: number, max: number, step = 1) => <label className="text-sm font-bold">{label}<input type="number" min={min} max={max} step={step} value={c[k] as number} onChange={(e) => set(k, Math.min(max, Math.max(min, Number(e.target.value))))} className={field} /></label>;
  const Text = (k: K, label: string, max: number) => <label className="block text-sm font-bold">{label}<input value={c[k] as string} maxLength={max} onChange={(e) => set(k, e.target.value)} className={field} /></label>;
  const Msg = (k: K, label: string, blanks: string) => <label className="block text-sm font-bold">{label}<textarea rows={2} maxLength={600} value={c[k] as string} onChange={(e) => set(k, e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-cream/60 px-3 py-2 text-[16px] font-normal" /><span className="text-xs font-semibold text-brown">Fills in by itself: {blanks}</span></label>;
  const Day = (k: K, label: string) => <label className="text-sm font-bold">{label}<input type="date" value={(c[k] as string | null) ?? ''} onChange={(e) => set(k, e.target.value || null)} className={field} /></label>;
  const box = 'card space-y-3 p-5';
  const two = 'grid gap-3 sm:grid-cols-2';

  const save = async () => {
    setState('saving');
    try { await saveEngagement(c); setState('saved'); } catch (e) { setState('dirty'); onError((e as Error).message); }
  };
  return (
    <div className="space-y-4 pb-24">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className={box}>{Toggle('welcome_enabled', 'Welcome reward', 'First visit only, confirmed by a WhatsApp message.')}<div className={two}>{Money('welcome_paise', 'Money off (₹)')}{Money('welcome_min_paise', 'Smallest bill (₹)')}</div>{Text('welcome_headline', 'Headline on the tray', 120)}</section>
        <section className={box}>{Toggle('dining_enabled', 'Thank-you for private feedback', 'Same reward for any answer, good or bad. Never for Google reviews, which Google forbids.')}<div className={two}>{Money('dining_paise', 'Money off (₹)')}{Money('dining_min_paise', 'Smallest bill (₹)')}</div></section>
        <section className={box}>{Toggle('loyalty_enabled', 'Loyalty', 'A reward after a number of paid visits. Needs WhatsApp, so nobody can use another person’s visits.')}<div className={two}>{Num('loyalty_visits', 'Every how many visits', 2, 50)}{Money('loyalty_paise', 'Money off (₹)')}</div></section>
        <section className={box}>{Toggle('promo_enabled', 'Offer for everyone', 'Comes off every bill that reaches the minimum.')}<div className={two}>{Money('promo_paise', 'Money off (₹)')}{Money('promo_min_paise', 'Smallest bill (₹)')}</div>{Text('promo_label', 'Name on the bill', 40)}</section>
        <section className={box}><h3 className="h-display text-lg">Limits and tax</h3><div className={two}>{Num('max_discount_pct', 'Most rewards can take off (%)', 0, 100)}{Num('tax_pct', 'Tax added to the bill (%)', 0, 30, 0.01)}{Day('rewards_from', 'Rewards start (optional)')}{Day('rewards_until', 'Rewards end (optional)')}</div>{Text('tax_label', 'Tax name on the bill', 30)}<p className="text-sm text-brown">Keep tax at 0 unless the cafe is registered to charge it.</p></section>
        <section className={box}>{Toggle('instagram_enabled', 'Instagram invitation', 'Shown once after WhatsApp connects. Following is never required.')}{Text('instagram_url', 'Profile link (empty = the cafe’s usual one)', 120)}{Text('instagram_text', 'Invitation', 160)}</section>
        <section className={`${box} lg:col-span-2`}>{Toggle('checkin_enabled', 'Mid-meal check-in', 'One WhatsApp message after food is marked served. The counter page must be open for it to send.')}<div className={two}>{Num('checkin_minutes', 'Minutes after serving', 1, 120)}</div>{Msg('msg_checkin', 'Check-in message', '{name} {link} {cafe}')}</section>
        <section className={`${box} lg:col-span-2`}><h3 className="h-display text-lg">Other WhatsApp messages</h3>{Msg('msg_welcome', 'Reward unlocked', '{amount} {link} {name} {cafe}')}{Msg('msg_returning', 'Returning guest', '{link} {name} {cafe}')}{Msg('msg_receipt', 'Receipt', '{total} {link} {name} {cafe}')}</section>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper p-3"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-1"><span className="text-sm font-bold" role="status">{state === 'dirty' ? 'Not saved yet' : state === 'saved' ? 'Saved. Live for guests now.' : ''}</span><button type="button" onClick={save} disabled={state !== 'dirty'} className="btn-red">{state === 'saving' ? 'Saving…' : 'Save rewards'}</button></div></div>
    </div>
  );
}
