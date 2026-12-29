import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { business, prettyPhone, tableLabel } from '../data/business';
import { findVariant } from '../data/menu';
import { useI18n } from '../i18n/I18n';
import { formatINR } from '../lib/money';
import { getSavedProfile, saveProfile } from '../lib/orderApi';
import { useTray } from '../lib/tray';
import { orderMessage, waLink } from '../lib/whatsapp';

/** Types the tray into a WhatsApp message to the cafe. Nothing counts as ordered until the guest presses send there. */
export function WhatsAppCheckout({ qrTable }: { qrTable: string }) {
  const { t } = useI18n();
  const { lines, totalPaise, unavailable, getPricePaise, orderingEnabled } = useTray();
  const [name, setName] = useState(() => getSavedProfile().name);
  const [dineIn, setDineIn] = useState(Boolean(qrTable));
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const text = orderMessage({
    lines: Object.entries(lines).flatMap(([id, qty]) => {
      const f = findVariant(id);
      return f ? [{ name: f.dish.name.en, qty, amountPaise: getPricePaise(id, f.variant.pricePaise) * qty }] : [];
    }),
    totalPaise, name, dineIn, table: qrTable, note,
  });
  const blocked = unavailable.length > 0 || !orderingEnabled;
  const onSend = (e: React.MouseEvent) => {
    const problem = unavailable.length ? t('ord_remove_unavail') : !orderingEnabled ? t('ord_paused') : !name.trim() ? t('wa_name_missing') : '';
    setErr(problem);
    if (problem) { e.preventDefault(); if (!name.trim()) document.getElementById('wa-name')?.focus(); return; }
    saveProfile(name, getSavedProfile().mobile);
  };
  const field = 'w-full rounded-2xl border border-line bg-cream/40 px-4 text-[16px] outline-none focus:border-red';
  return (
    <section className="card mt-4 space-y-4 p-5">
      <h2 className="h-display text-2xl">{t('wa_checkout')}</h2>
      <div className="grid grid-cols-2 gap-2">
        {([[false, t('ord_takeaway')], [true, qrTable ? `${t('ord_dine_in')} · ${tableLabel(qrTable)}` : t('ord_dine_in')]] as const).map(([v, label]) => (
          <button key={label} type="button" aria-pressed={dineIn === v} onClick={() => setDineIn(v)} className={`min-h-[48px] rounded-2xl border-2 px-3 font-bold tap ${dineIn === v ? 'border-red bg-red/5 text-red' : 'border-line bg-cream/40'}`}>{label}</button>
        ))}
      </div>
      <div>
        <label htmlFor="wa-name" className="mb-1.5 block text-sm font-semibold">{t('ord_name')}</label>
        <input id="wa-name" autoComplete="name" maxLength={80} value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} placeholder={t('ord_name_ph')} className={`${field} h-12`} />
      </div>
      <div>
        <label htmlFor="wa-note" className="mb-1.5 block text-sm font-semibold">{t('ord_note')}</label>
        <textarea id="wa-note" rows={2} maxLength={250} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('ord_note_ph')} className={`${field} resize-none py-2.5`} />
      </div>
      {err && <p role="alert" className="rounded-xl bg-red/10 px-3.5 py-2.5 text-sm font-bold text-red">{err}</p>}
      <a href={waLink(text, business.orderWhatsapp)} target="_blank" rel="noopener noreferrer" onClick={onSend} aria-disabled={blocked} className={`btn-red w-full ${blocked ? 'opacity-50' : ''}`}>
        <MessageCircle className="h-5 w-5" />{t('wa_send')} · {formatINR(totalPaise)}
      </a>
      <p className="text-center text-sm text-brown">{t('wa_hint')}</p>
      <p className="text-center text-sm text-brown">{t('wa_other')}: <a className="font-bold text-red underline underline-offset-2" href={waLink(text, business.whatsappAlt)} target="_blank" rel="noopener noreferrer" onClick={onSend}>{prettyPhone(business.phoneAlt)}</a></p>
    </section>
  );
}
