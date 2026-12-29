import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sessionAction, useEngage } from '../lib/engage';
import { useI18n } from '../i18n/I18n';
import { useE, type EKey } from '../i18n/engage';
import { formatINR } from '../lib/money';
import { useVisit, VisitLoading, VisitMissing } from './Dining';

const FACES = ['😞', '😕', '😐', '🙂', '😍'];

function Faces({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const e = useE();
  return (
    <fieldset>
      <legend className="font-extrabold">{label}</legend>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {FACES.map((f, i) => (
          <button key={f} type="button" aria-pressed={value === i + 1} aria-label={e(`r${i + 1}` as EKey)} onClick={() => onChange(i + 1)}
            className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border-2 text-2xl tap ${value === i + 1 ? 'border-red bg-red/10' : 'border-line bg-cream/50'}`}>
            <span aria-hidden>{f}</span><span className="mt-0.5 text-[11px] font-bold leading-tight">{e(`r${i + 1}` as EKey)}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Private feedback about what this table really ordered. Everyone sees the same screen and gets the same reward. */
export default function DiningFeedback() {
  const { s, missing } = useVisit();
  const { config, setSession } = useEngage();
  const { lang } = useI18n();
  const e = useE();
  const nav = useNavigate();
  const [dish, setDish] = useState<Record<string, number>>({});
  const [service, setService] = useState(0);
  const [overall, setOverall] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (missing) return <VisitMissing />;
  if (!s) return <VisitLoading />;
  const live = s.orders.filter((o) => o.status !== 'cancelled');
  const dishes = [...new Map(live.flatMap((o) => o.items).map((i) => [i.menu_item_id, i.name_snapshot])).entries()].slice(0, 6);
  const back = `/s/${s.id}`;
  const ready = live.some((o) => o.served_at || o.status === 'ready' || o.status === 'completed');

  if (s.feedback_done || !ready) {
    return <div className="mx-auto max-w-lg px-4 py-10 text-center"><h1 className="h-display text-2xl">{e(s.feedback_done ? 'fb_done' : 'fb_wait')}</h1><Link to={back} className="btn-red mt-5">{e('my_table')}</Link></div>;
  }
  const send = async () => {
    if (!overall) return setErr(e('fb_pick'));
    setBusy(true); setErr('');
    try {
      const r = await sessionAction({ action: 'feedback', id: s.id, overall, service, message, lang, items: Object.entries(dish).map(([id, rating]) => ({ id, rating })) });
      setSession(r.session); nav(back, { replace: true });
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-lg space-y-5 px-4">
      <header><h1 className="h-display text-3xl">{e('fb_title')}</h1><p className="mt-1">{e('fb_sub')}</p>
        {s.status === 'open' && config?.dining_enabled && config.dining_paise > 0 && <p className="mt-2 rounded-2xl bg-amber/35 px-4 py-3 text-sm font-bold">{e('fb_reward', { amount: formatINR(config.dining_paise) })}</p>}
      </header>
      <div className="card space-y-6 p-5">
        {dishes.map(([id, name]) => <Faces key={id} label={e('fb_dish', { name })} value={dish[id] ?? 0} onChange={(n) => setDish((d) => ({ ...d, [id]: n }))} />)}
        <Faces label={e('fb_service')} value={service} onChange={setService} />
        <Faces label={e('fb_overall')} value={overall} onChange={setOverall} />
        <label className="block font-extrabold">{e('fb_note')}<textarea rows={3} maxLength={700} value={message} onChange={(x) => setMessage(x.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-cream/60 px-4 py-3 text-[16px] font-normal" /></label>
        {err && <p role="alert" className="rounded-xl bg-red/10 px-3.5 py-2.5 text-sm font-bold text-red">{err}</p>}
        <button type="button" onClick={send} disabled={busy} className="btn-red w-full">{busy ? e('sending') : e('fb_send')}</button>
      </div>
    </div>
  );
}
