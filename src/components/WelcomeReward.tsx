import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Gift, Instagram, MessageCircle } from 'lucide-react';
import { claimUrl, sessionAction, useEngage, withinDates } from '../lib/engage';
import { formatINR } from '../lib/money';
import { store, session as tab } from '../lib/storage';
import { useE } from '../i18n/engage';
import { business } from '../data/business';

/**
 * Welcome reward: offer → waiting for WhatsApp → unlocked → Instagram (once, optional).
 * It never blocks ordering. If the message arrives late, the reward still joins the bill.
 */
export function WelcomeReward({ items, orderType, tableNo, seated }: { seated?: boolean; items: { menuItemId: string; qty: number }[]; orderType: string; tableNo: string }) {
  const { config, session, setSession } = useEngage();
  const e = useE();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [code, setCode] = useState(() => tab.get('claim') ?? '');
  const [hidden, setHidden] = useState(() => tab.get('noWelcome') === '1');
  const [igDone, setIgDone] = useState(() => store.get<boolean>('igSeen') ?? false);
  if (!config || session?.status === 'closed' && !config.welcome_enabled) return null;
  const open = session?.status === 'open' ? session : null;
  const status = open?.claim_status ?? 'none';
  const amount = formatINR(config.welcome_paise);

  const claim = async () => {
    // The tab must open inside the tap itself, or phones block it as a pop-up.
    const w = window.open('', '_blank');
    setBusy(true); setErr('');
    try {
      const r = await sessionAction<{ code: string }>({ action: 'claim', id: open?.id, items, orderType, tableNo });
      setSession(r.session); setCode(r.code); tab.set('claim', r.code);
      if (w) { w.opener = null; w.location.href = claimUrl(r.code); } else window.location.href = claimUrl(r.code);
    } catch (x) { w?.close(); setErr((x as Error).message); } finally { setBusy(false); }
  };

  if (status === 'granted' || status === 'returning' || status === 'off') {
    const line = open?.bill.lines.find((l) => l.kind === 'welcome');
    const ig = config.instagram_enabled && !igDone && (config.instagram_url || business.instagram);
    if (seated && !ig) return null; // the bill already shows the reward
    const seen = () => { store.set('igSeen', true); setIgDone(true); };
    return (
      <motion.section initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="overflow-hidden rounded-[22px] bg-char text-cream" aria-live="polite">
        <div className="flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber text-char">{status === 'granted' ? <Gift className="h-5 w-5" /> : <Check className="h-5 w-5" />}</span>
          <div>
            <h2 className="h-display text-lg leading-tight">{e(status === 'granted' ? 'unlocked' : status === 'returning' ? 'back' : 'connected')}</h2>
            <p className="text-sm text-cream/85">{status === 'granted' ? e('unlocked_sub', { amount: formatINR(line?.amount_paise ?? config.welcome_paise) }) : e(status === 'returning' ? 'back_sub' : 'connected_sub')}</p>
          </div>
        </div>
        {ig && (
          <div className="border-t border-cream/15 bg-red-deep p-4">
            <p className="font-bold">{config.instagram_text}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <a href={ig} target="_blank" rel="noopener noreferrer" onClick={seen} className="btn bg-cream text-char"><Instagram className="h-5 w-5" />{e('ig_btn')}</a>
              <button type="button" onClick={seen} className="btn border border-cream/40">{e('ig_skip')}</button>
            </div>
            <p className="mt-2 text-xs text-cream/80">{e('ig_note')}</p>
          </div>
        )}
      </motion.section>
    );
  }

  if (status === 'pending') {
    return (
      <section className="rounded-[22px] bg-amber/35 p-4 ring-1 ring-amber" aria-live="polite">
        <h2 className="flex items-center gap-2 font-extrabold"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red" />{e('waiting')}</h2>
        <p className="mt-1 text-sm">{e('waiting_sub')}</p>
        {code && <a href={claimUrl(code)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-red underline underline-offset-2"><MessageCircle className="h-4 w-4" />{e('reopen')}</a>}
      </section>
    );
  }

  if (hidden || !config.welcome_enabled || !withinDates(config)) return null;
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-red-deep p-5 text-cream">
      <span aria-hidden className="absolute -right-5 -top-6 h-28 w-28 rounded-full bg-amber/20" />
      <h2 className="h-display relative max-w-[20rem] text-xl leading-snug">{config.welcome_headline}</h2>
      <p className="relative mt-1 font-bold text-amber">{config.welcome_min_paise > 0 ? e('off_from', { amount, min: formatINR(config.welcome_min_paise) }) : e('off', { amount })}</p>
      <button type="button" onClick={claim} disabled={busy} className="btn relative mt-4 w-full bg-[#1F7A45] text-white"><MessageCircle className="h-5 w-5" />{e('claim')}</button>
      <p className="mt-2 text-xs text-cream/85">{e('claim_note')}</p>
      {err && <p role="alert" className="mt-2 rounded-xl bg-cream px-3 py-2 text-sm font-bold text-red">{err}</p>}
      <button type="button" onClick={() => { tab.set('noWelcome', '1'); setHidden(true); }} className="mt-1 min-h-[44px] w-full text-sm font-bold underline underline-offset-2">{e('later')}</button>
    </section>
  );
}
