import type { Bill } from '../lib/engage';
import { formatINR } from '../lib/money';
import { useE } from '../i18n/engage';

/** The bill exactly as the server worked it out, with the reason for every change. */
export function BillView({ bill, paid }: { bill: Bill; paid?: boolean }) {
  const e = useE();
  const row = 'flex items-start justify-between gap-3';
  const used = bill.lines.filter((l) => l.applied_paise !== 0);
  return (
    <dl className="space-y-1.5 text-sm tabular-nums">
      {(used.length > 0 || bill.tax_paise > 0) && <div className={row}><dt>{e('subtotal')}</dt><dd className="font-bold">{formatINR(bill.subtotal_paise)}</dd></div>}
      {used.map((l, i) => (
        <div key={l.id ?? i} className={`${row} ${l.applied_paise > 0 ? 'text-leaf' : ''}`}>
          <dt><span className="font-bold">{l.label}</span>{l.reason && <span className="block text-xs opacity-80">{l.reason}</span>}</dt>
          <dd className="shrink-0 font-bold">{l.applied_paise > 0 ? '−' : '+'}{formatINR(Math.abs(l.applied_paise))}</dd>
        </div>
      ))}
      {bill.tax_paise > 0 && <div className={row}><dt>{bill.tax_label} ({bill.tax_pct}%)</dt><dd className="font-bold">{formatINR(bill.tax_paise)}</dd></div>}
      <div className={`${row} items-baseline border-t border-line pt-2`}><dt className="font-bold">{paid ? e('paid') : e('total')}</dt><dd className="h-num text-3xl">{formatINR(bill.total_paise)}</dd></div>
    </dl>
  );
}
